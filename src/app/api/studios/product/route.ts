import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { productMarketingSchema } from "@/lib/validations";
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
  const parsed = productMarketingSchema.safeParse(body);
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
    await reserveCredits(user.id, cost, `Product Marketing Studio (${input.productName})`);
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: err.message }, { status: 402 });
    }
    throw err;
  }

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      generationType: "PRODUCT",
      prompt: `Product Campaign: ${input.productName} (${input.platform})`,
      model: textProvider.name,
      parameters: input,
      status: "PROCESSING",
      creditsReserved: cost,
    },
  });

  try {
    const rawJson = await textProvider.generateText!({
      jsonSchemaHint: "json",
      systemPrompt: `You are an e-commerce growth marketer and product photographer.
Return ONLY valid JSON:
{
  "marketingHeadline": "...",
  "productDescription": "...",
  "salesCaption": "...",
  "adCopy": "...",
  "lifestylePrompt": "luxury product lifestyle photography prompt"
}`,
      userPrompt: JSON.stringify(input),
    });

    const campaign = JSON.parse(rawJson);
    let imageUrl: string | undefined;

    if (input.generateVisual && campaign.lifestylePrompt) {
      const { provider: imgProvider, model: imgModel } = resolveImageModel();
      const images = await imgProvider.generateImage!({
        prompt: campaign.lifestylePrompt,
        model: imgModel,
        aspectRatio: "4:5",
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
            metadata: { productName: input.productName },
          },
        });
      }
    }

    await settleReservedCredits(
      user.id,
      cost,
      cost,
      `Product Marketing completed (${input.productName})`,
      generation.id
    );

    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        enhancedPrompt: campaign.lifestylePrompt,
        status: "COMPLETED",
        creditsCharged: cost,
        completedAt: new Date(),
      },
    });

    return NextResponse.json({
      generationId: generation.id,
      campaign,
      imageUrl,
    });
  } catch (err) {
    await refundReservedCredits(user.id, cost, "Refund: product marketing failed", generation.id);
    await prisma.generation.update({
      where: { id: generation.id },
      data: { status: "FAILED", errorMessage: getSafeErrorMessage(err) },
    });
    const status = err instanceof ProviderNotConfiguredError ? 503 : 502;
    return NextResponse.json({ error: getSafeErrorMessage(err) }, { status });
  }
}
