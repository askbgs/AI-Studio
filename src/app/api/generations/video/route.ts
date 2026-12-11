import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { videoGenerationSchema } from "@/lib/validations";
import { getVideoProvider } from "@/lib/ai/registry";
import { getVideoModelCredits } from "@/lib/ai/video-models";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import {
  InsufficientCreditsError,
  refundReservedCredits,
  reserveCredits,
  settleReservedCredits,
} from "@/lib/credits";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSafeErrorMessage } from "@/lib/utils";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rl = checkRateLimit(`vid-gen:${user.id}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  const body = await req.json();
  const parsed = videoGenerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  let provider;
  try {
    provider = getVideoProvider();
  } catch (err) {
    if (err instanceof ProviderNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    throw err;
  }

  const modelRecord = await prisma.aIModel.findUnique({
    where: { modelKey: input.model },
  });
  const cost = modelRecord?.creditCost ?? getVideoModelCredits(input.model);

  try {
    await reserveCredits(user.id, cost, `Video generation (${input.model})`);
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: err.message }, { status: 402 });
    }
    throw err;
  }

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      generationType: "VIDEO",
      prompt: input.prompt,
      model: input.model,
      parameters: input,
      status: "QUEUED",
      creditsReserved: cost,
    },
  });

  try {
    const job = await provider.generateVideo!({
      prompt: input.prompt,
      model: input.model,
      aspectRatio: input.aspectRatio,
      duration: input.duration,
      motionIntensity: input.motionIntensity,
      cameraMovement: input.cameraMovement,
      style: input.style,
    });

    if (job.status === "COMPLETED" && job.videoUrl) {
      await prisma.generatedAsset.create({
        data: {
          generationId: generation.id,
          userId: user.id,
          assetType: "VIDEO",
          storageUrl: job.videoUrl,
          metadata: { aspectRatio: input.aspectRatio, duration: input.duration },
        },
      });
      await settleReservedCredits(
        user.id,
        cost,
        cost,
        `Video generation completed (${input.model})`,
        generation.id
      );
      const updated = await prisma.generation.update({
        where: { id: generation.id },
        data: {
          status: "COMPLETED",
          providerJobId: job.providerJobId,
          creditsCharged: cost,
          completedAt: new Date(),
        },
        include: { assets: true },
      });
      return NextResponse.json({ generation: updated });
    }

    const updated = await prisma.generation.update({
      where: { id: generation.id },
      data: {
        status: "PROCESSING",
        providerJobId: job.providerJobId,
      },
      include: { assets: true },
    });

    return NextResponse.json({ generation: updated }, { status: 202 });
  } catch (err) {
    await refundReservedCredits(user.id, cost, "Refund: video generation failed", generation.id);
    await prisma.generation.update({
      where: { id: generation.id },
      data: { status: "FAILED", errorMessage: getSafeErrorMessage(err) },
    });
    return NextResponse.json({ error: getSafeErrorMessage(err) }, { status: 502 });
  }
}
