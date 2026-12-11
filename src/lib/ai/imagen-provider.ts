import { GoogleGenAI } from "@google/genai";
import { storeGeneratedAsset } from "@/lib/storage";
import {
  AIProviderInterface,
  GeneratedImageOutput,
  GenerateImageInput,
  ProviderNotConfiguredError,
} from "./types";

export class ImagenProvider implements AIProviderInterface {
  readonly name = "Google Imagen";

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
        "Google Imagen",
        "IMAGE_PROVIDER_API_KEY or GEMINI_API_KEY"
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const fullPrompt = input.negativePrompt
      ? `${input.prompt}\n\nAvoid: ${input.negativePrompt}`
      : input.prompt;

    const response = await ai.models.generateImages({
      model: input.model || "imagen-4.0-generate-001",
      prompt: fullPrompt,
      config: {
        numberOfImages: Math.min(Math.max(input.numberOfImages, 1), 4),
        aspectRatio: input.aspectRatio,
        includeRaiReason: true,
      },
    });

    const images = response.generatedImages ?? [];
    if (images.length === 0) {
      throw new Error(
        "Image provider returned no images. Try adjusting your prompt."
      );
    }

    const outputs: GeneratedImageOutput[] = [];
    for (const item of images) {
      const bytes = item.image?.imageBytes;
      if (!bytes) continue;
      const mimeType = item.image?.mimeType || "image/png";
      const stored = await storeGeneratedAsset({
        data: bytes,
        mimeType,
        folder: "images",
        resourceType: "image",
      });
      outputs.push({
        url: stored.url,
        thumbnailUrl: stored.thumbnailUrl,
        mimeType,
        metadata: {
          model: input.model,
          aspectRatio: input.aspectRatio,
          storageProvider: stored.provider,
        },
      });
    }

    if (outputs.length === 0) {
      throw new Error("No valid image bytes returned by Imagen.");
    }

    return outputs;
  }
}
