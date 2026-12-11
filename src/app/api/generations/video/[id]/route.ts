import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { getVideoProvider } from "@/lib/ai/registry";
import { refundReservedCredits, settleReservedCredits } from "@/lib/credits";
import { getSafeErrorMessage } from "@/lib/utils";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { id } = await context.params;
  const generation = await prisma.generation.findUnique({
    where: { id },
    include: { assets: true },
  });

  if (!generation || generation.userId !== user.id) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (
    generation.status === "COMPLETED" ||
    generation.status === "FAILED" ||
    !generation.providerJobId
  ) {
    return NextResponse.json({ generation });
  }

  try {
    const provider = getVideoProvider();
    const status = await provider.getGenerationStatus!(generation.providerJobId);

    if (status.status === "COMPLETED" && status.videoUrl) {
      await prisma.generatedAsset.create({
        data: {
          generationId: generation.id,
          userId: user.id,
          assetType: "VIDEO",
          storageUrl: status.videoUrl,
        },
      });
      await settleReservedCredits(
        user.id,
        generation.creditsReserved,
        generation.creditsReserved,
        `Video generation completed (${generation.model})`,
        generation.id
      );
      const updated = await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "COMPLETED",
          creditsCharged: generation.creditsReserved,
          completedAt: new Date(),
        },
        include: { assets: true },
      });
      return NextResponse.json({ generation: updated });
    }

    if (status.status === "FAILED") {
      await refundReservedCredits(
        user.id,
        generation.creditsReserved,
        "Refund: video generation failed",
        generation.id
      );
      const updated = await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "FAILED",
          errorMessage: status.errorMessage || "Video generation failed.",
        },
        include: { assets: true },
      });
      return NextResponse.json({ generation: updated });
    }

    return NextResponse.json({ generation });
  } catch (err) {
    return NextResponse.json({ error: getSafeErrorMessage(err) }, { status: 500 });
  }
}
