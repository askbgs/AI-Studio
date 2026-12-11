import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { prisma } from "@/lib/prisma";
import { promptEnhanceSchema } from "@/lib/validations";
import { getTextProvider } from "@/lib/ai/registry";
import { ProviderNotConfiguredError } from "@/lib/ai/types";
import {
  InsufficientCreditsError,
  refundReservedCredits,
  reserveCredits,
  settleReservedCredits,
} from "@/lib/credits";
import { checkRateLimit } from "@/lib/rate-limit";
import { getSafeErrorMessage } from "@/lib/utils";

const ENHANCE_COST = 1;

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const prompts = await prisma.prompt.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 30,
  });

  return NextResponse.json({ prompts });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const rl = checkRateLimit(`enhance:${user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Rate limit exceeded." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = promptEnhanceSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "Invalid input" },
      { status: 400 }
    );
  }

  const input = parsed.data;
  let provider;
  try {
    provider = getTextProvider();
  } catch (err) {
    if (err instanceof ProviderNotConfiguredError) {
      return NextResponse.json({ error: err.message }, { status: 503 });
    }
    throw err;
  }

  if (!provider.enhancePrompt) {
    return NextResponse.json(
      { error: "Prompt enhancement is not supported by the active provider." },
      { status: 503 }
    );
  }

  try {
    await reserveCredits(user.id, ENHANCE_COST, "Prompt enhancement reservation");
  } catch (err) {
    if (err instanceof InsufficientCreditsError) {
      return NextResponse.json({ error: err.message }, { status: 402 });
    }
    throw err;
  }

  const generation = await prisma.generation.create({
    data: {
      userId: user.id,
      generationType: "PROMPT_ENHANCE",
      prompt: input.prompt,
      model: provider.name,
      parameters: {
        mode: input.mode,
        style: input.style,
        tone: input.tone,
        length: input.length,
      },
      status: "PROCESSING",
      creditsReserved: ENHANCE_COST,
    },
  });

  try {
    const result = await provider.enhancePrompt(input);

    await prisma.generation.update({
      where: { id: generation.id },
      data: {
        enhancedPrompt: result.enhancedPrompt,
        status: "COMPLETED",
        creditsCharged: ENHANCE_COST,
        completedAt: new Date(),
      },
    });

    await settleReservedCredits(
      user.id,
      ENHANCE_COST,
      ENHANCE_COST,
      "Prompt enhancement completed",
      generation.id
    );

    if (input.savePrompt) {
      await prisma.prompt.create({
        data: {
          userId: user.id,
          title: input.title || input.prompt.slice(0, 60),
          originalPrompt: input.prompt,
          enhancedPrompt: result.enhancedPrompt,
          mode: input.mode,
          style: input.style,
          tone: input.tone,
          structuredData: result.structured,
        },
      });
    }

    return NextResponse.json({
      generationId: generation.id,
      ...result,
    });
  } catch (err) {
    await refundReservedCredits(
      user.id,
      ENHANCE_COST,
      "Refund: prompt enhancement failed",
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
