import { NextResponse } from "next/server";
import { GenerationType } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get("type");
  const search = searchParams.get("search")?.trim();
  const favoritesOnly = searchParams.get("favorites") === "true";
  const page = Math.max(1, Number(searchParams.get("page") || "1"));
  const limit = Math.min(48, Math.max(1, Number(searchParams.get("limit") || "12")));

  const where: Record<string, unknown> = {
    userId: user.id,
  };

  if (type && type !== "ALL" && Object.values(GenerationType).includes(type as GenerationType)) {
    where.generationType = type as GenerationType;
  }

  if (search) {
    where.OR = [
      { prompt: { contains: search, mode: "insensitive" } },
      { enhancedPrompt: { contains: search, mode: "insensitive" } },
    ];
  }

  if (favoritesOnly) {
    where.favorites = { some: { userId: user.id } };
  }

  const [items, total] = await Promise.all([
    prisma.generation.findMany({
      where,
      include: {
        assets: true,
        favorites: {
          where: { userId: user.id },
          select: { id: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.generation.count({ where }),
  ]);

  return NextResponse.json({
    items: items.map((item) => ({
      ...item,
      isFavorited: item.favorites.length > 0,
    })),
    total,
    page,
    totalPages: Math.ceil(total / limit),
  });
}
