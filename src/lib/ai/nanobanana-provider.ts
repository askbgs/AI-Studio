import { GoogleGenAI } from "@google/genai";
import { storeGeneratedAsset } from "@/lib/storage";
import { DEFAULT_IMAGE_MODEL } from "./image-models";
import {
  AIProviderInterface,
  GeneratedImageOutput,
  GenerateImageInput,
  ProviderNotConfiguredError,
} from "./types";

// Nano Banana 2 Lite only supports 1K output.
const ONE_K_ONLY = new Set(["gemini-3.1-flash-lite-image"]);

function toImageSize(model: string, resolution?: string): string {
  if (ONE_K_ONLY.has(model)) return "1K";
  switch (resolution) {
    case "4K":
      return "4K";
    case "2K":
    case "HD":
      return "2K";
    default:
      return "1K";
  }
}

export class NanoBananaProvider implements AIProviderInterface {
  readonly name = "Google Nano Banana";

  private getApiKey(): string | undefined {
    return process.env.IMAGE_PROVIDER_API_KEY || process.env.GEMINI_API_KEY;
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  async generateImage(input: GenerateImageInput): Promise<GeneratedImageOutput[]> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new ProviderNotConfiguredError(
        "Google Nano Banana",
        "IMAGE_PROVIDER_API_KEY or GEMINI_API_KEY"
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const model = input.model || DEFAULT_IMAGE_MODEL;
    const prompt = input.negativePrompt
      ? `${input.prompt}\n\nAvoid: ${input.negativePrompt}`
      : input.prompt;
    const count = Math.min(Math.max(input.numberOfImages, 1), 4);

    // Each call returns one image, so request them in parallel.
    const responses = await Promise.all(
      Array.from({ length: count }, () =>
        ai.models.generateContent({
          model,
          contents: prompt,
          config: {
            responseModalities: ["TEXT", "IMAGE"],
            imageConfig: {
              aspectRatio: input.aspectRatio,
              imageSize: toImageSize(model, input.resolution),
            },
          },
        })
      )
    );

    const outputs: GeneratedImageOutput[] = [];
    for (const response of responses) {
      const parts = response.candidates?.[0]?.content?.parts ?? [];
      for (const part of parts) {
        const data = part.inlineData?.data;
        if (!data) continue;
        const mimeType = part.inlineData?.mimeType || "image/png";
        const stored = await storeGeneratedAsset({
          data,
          mimeType,
          folder: "images",
          resourceType: "image",
        });
        outputs.push({
          url: stored.url,
          thumbnailUrl: stored.thumbnailUrl,
          mimeType,
          metadata: {
            model,
            provider: "nanobanana",
            aspectRatio: input.aspectRatio,
            storageProvider: stored.provider,
          },
        });
      }
    }

    if (outputs.length === 0) {
      throw new Error(
        "Nano Banana returned no images. Try adjusting your prompt."
      );
    }
    return outputs;
  }
}
