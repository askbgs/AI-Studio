import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { adCreatorSchema } from "@/lib/validations";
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
  const parsed = adCreatorSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  const cost = input.generateVisual ? 6 : 1;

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
    await reserveCredits(user.id, cost, `AI Ad Creator (${input.platform})`);
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: err.message }, { status: 402 });
    }
    throw err;
  }

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      generationType: "AD",
      prompt: `${input.platform} Ad for ${input.productName}: ${input.campaignGoal}`,
      model: textProvider.name,
      parameters: input,
      status: "PROCESSING",
      creditsReserved: cost,
    },
  });

  try {
    const rawJson = await textProvider.generateText!({
      jsonSchemaHint: "json",
      systemPrompt: `You are a performance marketing copywriter.
Create a complete ${input.platform} advertisement package in ${input.language}.
Return ONLY valid JSON:
{
  "headline": "...",
  "primaryCopy": "...",
  "shortDescription": "...",
  "ctaSuggestions": ["...", "...", "..."],
  "hashtags": ["#...", "#..."],
  "variations": [
    { "angle": "...", "headline": "...", "copy": "..." },
    { "angle": "...", "headline": "...", "copy": "..." }
  ],
  "visualPrompt": "commercial ad photography prompt"
}`,
      userPrompt: JSON.stringify(input),
    });

    const adPackage = JSON.parse(rawJson);
    let imageUrl: string | undefined;

    if (input.generateVisual && adPackage.visualPrompt) {
      const { provider: imgProvider, model: imgModel } = resolveImageModel();
      const aspectRatio =
        input.platform === "TikTok" || input.platform === "WhatsApp"
          ? "9:16"
          : input.platform === "YouTube" || input.platform === "Website banner"
          ? "16:9"
          : "4:5";

      const images = await imgProvider.generateImage!({
        prompt: adPackage.visualPrompt,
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
      `Ad Creator completed (${input.platform})`,
      generation.id
    );

    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        enhancedPrompt: adPackage.visualPrompt,
        status: "COMPLETED",
        creditsCharged: cost,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      generationId: generation.id,
      adPackage,
      imageUrl,
    });
  } catch (err) {
    await refundReservedCredits(user.id, cost, "Refund: ad generation failed", generation.id);
    await prisma.generation.update({
      where: { id: generation.id },
      data: { status: "FAILED", errorMessage: getSafeErrorMessage(err) },
    });
    const status = err instanceof ProviderNotConfiguredError ? 503 : 502;
    return NextResponse.json({ error: getSafeErrorMessage(err) }, { status });
  }
}
