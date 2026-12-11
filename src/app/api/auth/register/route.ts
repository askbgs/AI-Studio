import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { registerSchema } from "@/lib/validations";
import { checkRateLimit } from "@/lib/rate-limit";

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") ?? "local";
    const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many registration attempts. Please try again shortly." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "Invalid input" },
        { status: 400 }
      );
    }

    const { name, email, password } = parsed.data;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const setting = await prisma.adminSetting.findUnique({
      where: { key: "system_config" },
    });
    const configVal = setting?.value as { defaultSignupCredits?: number } | null;
    const initialCredits = configVal?.defaultSignupCredits ?? 100;

    const user = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name,
          email,
          passwordHash,
          role: "USER",
          status: "ACTIVE",
        },
      });

      const wallet = await tx.creditWallet.create({
        data: {
          userId: created.id,
          balance: initialCredits,
          lifetimeEarned: initialCredits,
        },
      });

      await tx.creditTransaction.create({
        data: {
          walletId: wallet.id,
          userId: created.id,
          amount: initialCredits,
          balanceAfter: initialCredits,
          type: "INITIAL_GRANT",
          description: "Welcome bonus credits",
        },
      });

      await tx.subscription.create({
        data: {
          userId: created.id,
          planName: "Free",
          monthlyCredits: initialCredits,
          priceUsdCents: 0,
          status: "ACTIVE",
        },
      });

      const token = crypto.randomBytes(32).toString("hex");
      await tx.verificationToken.create({
        data: {
          identifier: email,
          token,
          expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        },
      });

      return { created, verificationToken: token };
    });

    return NextResponse.json(
      {
        message: "Account created successfully.",
        user: {
          id: user.created.id,
          name: user.created.name,
          email: user.created.email,
        },
        verificationUrl:
          process.env.NODE_ENV !== "production"
            ? `/api/auth/verify-email?token=${user.verificationToken}&email=${encodeURIComponent(email)}`
            : undefined,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("Registration error:", err);
    return NextResponse.json(
      { error: "Unable to create account. Please try again." },
      { status: 500 }
    );
  }
}
