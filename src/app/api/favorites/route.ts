import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const toggleSchema = z.object({
  generationId: z.string().min(1),
});

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  const parsed = toggleSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid generationId" }, { status: 400 });
  }

  const generation = await prisma.generation.findUnique({
    where: { id: parsed.data.generationId },
    select: { id: true, userId: true },
  });

  if (!generation || generation.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const existing = await prisma.favorite.findUnique({
    where: {
      userId_generationId: {
        userId: user.id,
        generationId: generation.id,
      },
    },
  });

  if (existing) {
    await prisma.favorite.delete({ where: { id: existing.id } });
    return NextResponse.json({ favorited: false });
  }

  await prisma.favorite.create({
    data: {
      userId: user.id,
      generationId: generation.id,
    },
  });

  return NextResponse.json({ favorited: true });
}
