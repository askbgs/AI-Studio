import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { adminAdjustCredits } from "@/lib/credits";
import { z } from "zod";

const patchUserSchema = z.object({
  targetUserId: z.string().min(1),
  status: z.enum(["ACTIVE", "SUSPENDED"]).optional(),
  creditDelta: z.number().int().min(-100000).max(100000).optional(),
  reason: z.string().max(200).optional(),
});

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = patchUserSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  const { targetUserId, status, creditDelta, reason } = parsed.data;

  if (status) {
    await prisma.$transaction([
      prisma.user.update({
        where: { id: targetUserId },
        data: { status },
      }),
      prisma.auditLog.create({
        data: {
          actorId: user.id,
          action: "ADMIN_USER_STATUS_CHANGE",
          target: targetUserId,
          details: { status },
        },
      }),
    ]);
  }

  let newBalance: number | undefined;
  if (typeof creditDelta === "number" && creditDelta !== 0) {
    newBalance = await adminAdjustCredits(
      user.id,
      targetUserId,
      creditDelta,
      reason || "Admin credit adjustment"
    );
  }

  return NextResponse.json({ updated: true, newBalance });
}
