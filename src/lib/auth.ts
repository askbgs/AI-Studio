import NextAuth from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { loginSchema } from "@/lib/validations";

const providers = [];

if (process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET) {
  providers.push(
    Google({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      allowDangerousEmailAccountLinking: true,
    })
  );
}

providers.push(
  Credentials({
    name: "credentials",
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const parsed = loginSchema.safeParse(credentials);
      if (!parsed.success) return null;

      const user = await prisma.user.findUnique({
        where: { email: parsed.data.email },
      });

      if (!user || !user.passwordHash) return null;
      if (user.status === "SUSPENDED") {
        throw new Error("Account suspended. Contact support.");
      }

      const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
      if (!valid) return null;

      return {
        id: user.id,
        name: user.name,
        email: user.email,
        image: user.image,
        role: user.role,
      };
    },
  })
);

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers,
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as { role?: string }).role ?? "USER";
      } else if (token.id) {
        const dbUser = await prisma.user.findUnique({
          where: { id: token.id as string },
          select: { role: true, status: true },
        });
        if (dbUser) {
          token.role = dbUser.role;
          token.status = dbUser.status;
        }
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user && token.id) {
        session.user.id = token.id as string;
        session.user.role = (token.role as "USER" | "ADMIN") ?? "USER";
      }
      return session;
    },
  },
  events: {
    async createUser({ user }) {
      if (!user.id) return;
      const existingWallet = await prisma.creditWallet.findUnique({
        where: { userId: user.id },
      });
      if (!existingWallet) {
        const wallet = await prisma.creditWallet.create({
          data: {
            userId: user.id,
            balance: 100,
            lifetimeEarned: 100,
          },
        });
        await prisma.creditTransaction.create({
          data: {
            walletId: wallet.id,
            userId: user.id,
            amount: 100,
            balanceAfter: 100,
            type: "INITIAL_GRANT",
            description: "Welcome bonus credits",
          },
        });
      }
      const existingSub = await prisma.subscription.findFirst({
        where: { userId: user.id },
      });
      if (!existingSub) {
        await prisma.subscription.create({
          data: {
            userId: user.id,
            planName: "Free",
            monthlyCredits: 100,
            priceUsdCents: 0,
            status: "ACTIVE",
          },
        });
      }
    },
  },
});
