import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const patchModelSchema = z.object({
  modelId: z.string().min(1),
  isEnabled: z.boolean().optional(),
  creditCost: z.number().int().min(1).max(500).optional(),
});

export async function PATCH(req: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = patchModelSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }

  const updated = await prisma.aIModel.update({
    where: { id: parsed.data.modelId },
    data: {
      isEnabled: parsed.data.isEnabled,
      creditCost: parsed.data.creditCost,
    },
  });

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "ADMIN_MODEL_UPDATE",
      target: updated.modelKey,
      details: {
        isEnabled: updated.isEnabled,
        creditCost: updated.creditCost,
      },
    },
  });

  return NextResponse.json({ model: updated });
}
