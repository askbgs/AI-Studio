import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { imageGenerationSchema } from "@/lib/validations";
import { getImageProvider } from "@/lib/ai/registry";
import { getImageModelCredits } from "@/lib/ai/image-models";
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
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`img-gen:${user.id}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = imageGenerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;

  let provider;
  try {
    provider = getImageProvider(input.model);
  } catch (err) {
    if (err instanceof ProviderNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    throw err;
  }

  if (!provider.generateImage) {
    return NextResponse.json(
      { error: "Image generation is not supported by the active provider." },
      { status: 503 }
    );
  }

  const modelRecord = await prisma.aIModel.findUnique({
    where: { modelKey: input.model },
  });
  const unitCost = modelRecord?.creditCost ?? getImageModelCredits(input.model);
  const totalCost = unitCost * input.numberOfImages;

  try {
    await reserveCredits(
      user.id,
      totalCost,
      `Image generation (${input.numberOfImages}x ${input.model})`
    );
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: err.message }, { status: 402 });
    }
    throw err;
  }

  const styledPrompt = `${input.prompt}. Style: ${input.style}. High quality, crisp composition.`;

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      generationType: "IMAGE",
      prompt: input.prompt,
      enhancedPrompt: styledPrompt,
      model: input.model,
      parameters: {
        style: input.style,
        aspectRatio: input.aspectRatio,
        resolution: input.resolution,
        numberOfImages: input.numberOfImages,
        creativity: input.creativity,
        seed: input.seed,
        negativePrompt: input.negativePrompt,
      },
      status: "PROCESSING",
      creditsReserved: totalCost,
    },
  });

  try {
    const outputs = await provider.generateImage({
      prompt: styledPrompt,
      negativePrompt: input.negativePrompt,
      model: input.model,
      aspectRatio: input.aspectRatio,
      resolution: input.resolution,
      numberOfImages: input.numberOfImages,
      seed: input.seed,
    });

    const createdAssets = await Promise.all(
      outputs.map((out) =>
        prisma.generatedAsset.create({
          data: {
            generationId: generation.id,
            userId: user.id,
            assetType: "IMAGE",
            storageUrl: out.url,
            thumbnailUrl: out.thumbnailUrl,
            metadata: (out.metadata ?? {}) as object,
          },
        })
      )
    );

    const actualCost = unitCost * createdAssets.length;
    await settleReservedCredits(
      user.id,
      totalCost,
      actualCost,
      `Image generation completed (${createdAssets.length} images)`,
      generation.id
    );

    const updated = await prisma.generation.update({
      where: { id: generation.id },
      data: {
        status: "COMPLETED",
        creditsCharged: actualCost,
        completedAt: new Date(),
      },
      include: { assets: true },
    });

    return NextResponse.json({ generation: updated });
  } catch (err) {
    await refundReservedCredits(
      user.id,
      totalCost,
      "Refund: image generation failed",
      generation.id
    );
    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        status: "FAILED",
        errorMessage: getSafeErrorMessage(err),
      },
    });

    return NextResponse.json(
      { error: getSafeErrorMessage(err) },
      { status: 502 }
    );
  }
}
