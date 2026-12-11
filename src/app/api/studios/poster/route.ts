import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { posterMakerSchema } from "@/lib/validations";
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
  const parsed = posterMakerSchema.safeParse(body);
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
    await reserveCredits(user.id, cost, `Poster Maker (${input.category})`);
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: err.message }, { status: 402 });
    }
    throw err;
  }

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      generationType: "POSTER",
      prompt: `${input.category}: ${input.businessName} — ${input.purpose}`,
      model: textProvider.name,
      parameters: input,
      status: "PROCESSING",
      creditsReserved: cost,
    },
  });

  try {
    const rawJson = await textProvider.generateText!({
      jsonSchemaHint: "json",
      systemPrompt: `You are an award-winning poster art director and copywriter.
Generate poster copy and a clean background visual prompt (leave clean negative space for typography overlays) in ${input.language}.
Return ONLY valid JSON:
{
  "headline": "...",
  "subheadline": "...",
  "bodyCopy": "...",
  "ctaText": "...",
  "visualPrompt": "detailed background visual prompt without garbled text"
}`,
      userPrompt: JSON.stringify(input),
    });

    const copy = JSON.parse(rawJson) as {
      headline: string;
      subheadline: string;
      bodyCopy: string;
      ctaText: string;
      visualPrompt: string;
    };

    let imageUrl: string | undefined;
    if (input.generateImage) {
      const { provider: imgProvider, model: imgModel } = resolveImageModel();
      const images = await imgProvider.generateImage!({
        prompt: `${copy.visualPrompt}. Style: ${input.style}. Colors: ${input.brandColors || "rich studio lighting"}. Clean composition suitable for poster text overlay.`,
        model: imgModel,
        aspectRatio: input.aspectRatio,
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
            metadata: { category: input.category, aspectRatio: input.aspectRatio },
          },
        });
      }
    }

    await settleReservedCredits(
      user.id,
      cost,
      cost,
      `Poster Maker completed (${input.category})`,
      generation.id
    );

    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        enhancedPrompt: copy.visualPrompt,
        status: "COMPLETED",
        creditsCharged: cost,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      generationId: generation.id,
      copy,
      imageUrl,
    });
  } catch (err) {
    await refundReservedCredits(user.id, cost, "Refund: poster generation failed", generation.id);
    await prisma.generation.update({
      where: { id: generation.id },
      data: { status: "FAILED", errorMessage: getSafeErrorMessage(err) },
    });
    const status = err instanceof ProviderNotConfiguredError ? 503 : 502;
    return NextResponse.json({ error: getSafeErrorMessage(err) }, { status });
  }
}
