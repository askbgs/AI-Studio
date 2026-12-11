import OpenAI from "openai";
import { DEFAULT_OPENAI_IMAGE_MODEL } from "./image-models";
import { storeGeneratedAsset } from "@/lib/storage";
import {
  AIProviderInterface,
  EnhancedPromptResult,
  EnhancePromptInput,
  GeneratedImageOutput,
  GenerateImageInput,
  GenerateTextInput,
  ProviderNotConfiguredError,
} from "./types";

export class OpenAIProvider implements AIProviderInterface {
  readonly name = "OpenAI";

  private getClient(): OpenAI {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new ProviderNotConfiguredError("OpenAI", "OPENAI_API_KEY");
    }
    return new OpenAI({ apiKey });
  }

  isConfigured(): boolean {
    return Boolean(process.env.OPENAI_API_KEY);
  }

  async enhancePrompt(input: EnhancePromptInput): Promise<EnhancedPromptResult> {
    const client = this.getClient();
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `Transform the user's idea into a detailed ${input.mode} prompt. Style: ${input.style}. Tone: ${input.tone}. Length: ${input.length}. Return JSON with "enhancedPrompt" and "structured" { subject, environment, composition, lighting, cameraAngle, style, colorPalette, details, qualityGuidance }.`,
        },
        { role: "user", content: input.prompt },
      ],
    });
    const raw = completion.choices[0]?.message?.content ?? "{}";
    return JSON.parse(raw) as EnhancedPromptResult;
  }

  async generateText(input: GenerateTextInput): Promise<string> {
    const client = this.getClient();
    const completion = await client.chat.completions.create({
      model: "gpt-4o-mini",
      response_format: input.jsonSchemaHint ? { type: "json_object" } : undefined,
      messages: [
        { role: "system", content: input.systemPrompt },
        { role: "user", content: input.userPrompt },
      ],
    });
    return completion.choices[0]?.message?.content?.trim() ?? "";
  }

  async generateImage(input: GenerateImageInput): Promise<GeneratedImageOutput[]> {
    const client = this.getClient();
    const sizeMap: Record<string, "1024x1024" | "1024x1536" | "1536x1024"> = {
      "1:1": "1024x1024",
      "4:5": "1024x1536",
      "9:16": "1024x1536",
      "3:2": "1536x1024",
      "16:9": "1536x1024",
    };

    const res = await client.images.generate({
      model: input.model || DEFAULT_OPENAI_IMAGE_MODEL,
      prompt: input.negativePrompt
        ? `${input.prompt} (Avoid: ${input.negativePrompt})`
        : input.prompt,
      n: Math.min(Math.max(input.numberOfImages, 1), 4),
      size: sizeMap[input.aspectRatio] || "1024x1024",
    });

    const outputs: GeneratedImageOutput[] = [];
    for (const img of res.data ?? []) {
      if (img.b64_json) {
        const stored = await storeGeneratedAsset({
          data: img.b64_json,
          mimeType: "image/png",
          folder: "images",
          resourceType: "image",
        });
        outputs.push({
          url: stored.url,
          thumbnailUrl: stored.thumbnailUrl,
          mimeType: "image/png",
          metadata: { model: input.model, provider: "openai" },
        });
      } else if (img.url) {
        outputs.push({
          url: img.url,
          thumbnailUrl: img.url,
          mimeType: "image/png",
          metadata: { model: input.model, provider: "openai" },
        });
      }
    }
    return outputs;
  }
}
