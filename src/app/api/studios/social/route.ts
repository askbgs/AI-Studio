import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { socialMediaSchema } from "@/lib/validations";
import { resolveImageModel, getTextProvider } from "@/lib/ai/registry";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import {
  InsufficientCreditsError,
  refundReservedCredits,
  reserveCredits,
  settleReservedCredits,
} from "@/lib/credits";
import { getSafeErrorMessage } from "@/lib/utils";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const parsed = socialMediaSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const cost = input.generateImage ? 6 : 1;

  let textProvider;
  try {
    textProvider = getTextProvider();
  } catch (err) {
    if (err instanceof ProviderNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    throw err;
  }

  try {
    await reserveCredits(user.id, cost, `Social Media Studio (${input.platform})`);
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: err.message }, { status: 402 });
    }
    throw err;
  }

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      generationType: "SOCIAL",
      prompt: `${input.platform} post: ${input.topic}`,
      model: textProvider.name,
      parameters: input,
      status: "PROCESSING",
      creditsReserved: cost,
    },
  });

  try {
    const rawJson = await textProvider.generateText!({
      jsonSchemaHint: "json",
      systemPrompt: `You are a social media strategist.
Create a complete ${input.platform} post package in ${input.language} with tone "${input.tone}".
Return ONLY valid JSON:
{
  "mainCaption": "...",
  "captionVariations": ["...", "..."],
  "hashtags": ["#...", "#..."],
  "formatRecommendation": "...",
  "calendarDraft": [
    { "day": "Day 1", "pillar": "...", "hook": "..." },
    { "day": "Day 3", "pillar": "...", "hook": "..." },
    { "day": "Day 5", "pillar": "...", "hook": "..." }
  ],
  "visualPrompt": "scroll-stopping social visual prompt"
}`,
      userPrompt: JSON.stringify(input),
    });

    const socialPackage = JSON.parse(rawJson);
    let imageUrl: string | undefined;

    if (input.generateImage && socialPackage.visualPrompt) {
      const { provider: imgProvider, model: imgModel } = resolveImageModel();
      const aspectRatio =
        input.platform === "TikTok"
          ? "9:16"
          : input.platform === "YouTube" || input.platform === "X"
          ? "16:9"
          : "1:1";

      const images = await imgProvider.generateImage!({
        prompt: socialPackage.visualPrompt,
        model: imgModel,
        aspectRatio,
        numberOfImages: 1,
      });

      if (images[0]) {
        imageUrl = images[0].url;
        await prisma.generatedAsset.create({
          data: {
            generationId: generation.id,
            userId: user.id,
            assetType: "IMAGE",
            storageUrl: images[0].url,
            thumbnailUrl: images[0].thumbnailUrl,
            metadata: { platform: input.platform },
          },
        });
      }
    }

    await settleReservedCredits(
      user.id,
      cost,
      cost,
      `Social Media Studio completed (${input.platform})`,
      generation.id
    );

    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        enhancedPrompt: socialPackage.visualPrompt,
        status: "COMPLETED",
        creditsCharged: cost,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      generationId: generation.id,
      socialPackage,
      imageUrl,
    });
  } catch (err) {
    await refundReservedCredits(user.id, cost, "Refund: social post generation failed", generation.id);
    await prisma.generation.update({
      where: { id: generation.id },
      data: { status: "FAILED", errorMessage: getSafeErrorMessage(err) },
    });
    const status = err instanceof ProviderNotConfiguredError ? 503 : 502;
    return NextResponse.json({ error: getSafeErrorMessage(err) }, { status });
  }
}
