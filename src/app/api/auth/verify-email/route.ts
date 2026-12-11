import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const token = searchParams.get("token");
    const email = searchParams.get("email");

    if (!token || !email) {
      return NextResponse.redirect(new URL("/login?error=InvalidToken", req.url));
    }

    const record = await prisma.verificationToken.findUnique({
      where: {
        identifier_token: {
          identifier: email,
          token,
        },
      },
    });

    if (!record || record.expires < new Date()) {
      return NextResponse.redirect(new URL("/login?error=ExpiredToken", req.url));
    }

    await prisma.$transaction([
      prisma.user.update({
        where: { email },
        data: { emailVerified: new Date() },
      }),
      prisma.verificationToken.delete({
        where: {
          identifier_token: {
            identifier: email,
            token,
          },
        },
      }),
    ]);

    return NextResponse.redirect(new URL("/login?verified=true", req.url));
  } catch (err) {
    console.error("Email verification error:", err);
    return NextResponse.redirect(new URL("/login?error=VerificationFailed", req.url));
  }
}
