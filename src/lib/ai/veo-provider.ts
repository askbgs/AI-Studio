import { GoogleGenAI } from "@google/genai";
import {
  AIProviderInterface,
  GenerateVideoInput,
  ProviderNotConfiguredError,
  VideoJobStartResult,
  VideoJobStatusResult,
} from "./types";

export class VeoProvider implements AIProviderInterface {
  readonly name = "Google Veo";

  private getApiKey(): string | undefined {
    return process.env.VIDEO_PROVIDER_API_KEY;
  }

  isConfigured(): boolean {
    return Boolean(this.getApiKey());
  }

  async generateVideo(input: GenerateVideoInput): Promise<VideoJobStartResult> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new ProviderNotConfiguredError(
        "Google Veo Video Generation",
        "VIDEO_PROVIDER_API_KEY"
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const fullPrompt = `${input.prompt}. Style: ${input.style}. Camera movement: ${input.cameraMovement}. Motion intensity: ${input.motionIntensity}.`;

    const operation = await ai.models.generateVideos({
      model: input.model || "veo-3.0-generate-001",
      source: {
        prompt: fullPrompt,
        ...(input.referenceImageBase64
          ? {
              image: {
                imageBytes: input.referenceImageBase64,
                mimeType: input.referenceImageMimeType || "image/png",
              },
            }
          : {}),
      },
      config: {
        numberOfVideos: 1,
        aspectRatio: input.aspectRatio,
      },
    });

    if (!operation.name) {
      throw new Error("Video provider did not return an operation ID.");
    }

    if (operation.done) {
      const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
      return {
        providerJobId: operation.name,
        status: "COMPLETED",
        videoUrl: uri ? `${uri}&key=${apiKey}` : undefined,
      };
    }

    return {
      providerJobId: operation.name,
      status: "PROCESSING",
    };
  }

  async getGenerationStatus(providerJobId: string): Promise<VideoJobStatusResult> {
    const apiKey = this.getApiKey();
    if (!apiKey) {
      throw new ProviderNotConfiguredError(
        "Google Veo Video Generation",
        "VIDEO_PROVIDER_API_KEY"
      );
    }

    const ai = new GoogleGenAI({ apiKey });
    const operation = await ai.operations.getVideosOperation({
      operation: { name: providerJobId } as never,
    });

    if (operation.error) {
      return {
        status: "FAILED",
        errorMessage:
          typeof operation.error.message === "string"
            ? operation.error.message
            : "Video generation failed at provider.",
      };
    }

    if (!operation.done) {
      return { status: "PROCESSING" };
    }

    const uri = operation.response?.generatedVideos?.[0]?.video?.uri;
    if (!uri) {
      return {
        status: "FAILED",
        errorMessage: "Provider completed without returning a video URI.",
      };
    }

    return {
      status: "COMPLETED",
      videoUrl: `${uri}&key=${apiKey}`,
    };
  }
}
