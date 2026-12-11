import OpenAI from "openai";
import { storeGeneratedAsset } from "@/lib/storage";
import { DEFAULT_IMAGE_MODEL, getImageModel, ImageResolution } from "./image-models";
import { DEFAULT_VIDEO_MODEL, getVideoModel, snapDuration } from "./video-models";
import {
  AIProviderInterface,
  EnhancedPromptResult,
  EnhancePromptInput,
  GeneratedImageOutput,
  GenerateImageInput,
  GenerateTextInput,
  GenerateVideoInput,
  ProviderNotConfiguredError,
  VideoJobStartResult,
  VideoJobStatusResult,
} from "./types";

const API_BASE = "https://openrouter.ai/api/v1";
const DEFAULT_TEXT_MODEL = "google/gemini-3.5-flash-lite";

function textModel(): string {
  return process.env.OPENROUTER_TEXT_MODEL || DEFAULT_TEXT_MODEL;
}

function detectImageMime(b64: string): string {
  if (b64.startsWith("/9j/")) return "image/jpeg";
  if (b64.startsWith("UklGR")) return "image/webp";
  if (b64.startsWith("R0lGOD")) return "image/gif";
  return "image/png";
}

const RES_ORDER: ImageResolution[] = ["1K", "2K", "4K"];

/** Highest resolution the model supports that doesn't exceed what was asked. */
function pickResolution(supported: ImageResolution[], requested?: string): ImageResolution | undefined {
  if (supported.length === 0) return undefined;
  const wanted: ImageResolution = requested === "4K" ? "4K" : requested === "2K" || requested === "HD" ? "2K" : "1K";
  const limit = RES_ORDER.indexOf(wanted);
  const fits = supported.filter((r) => RES_ORDER.indexOf(r) <= limit);
  return fits.length ? fits[fits.length - 1] : supported[0];
}

export class OpenRouterProvider implements AIProviderInterface {
  readonly name = "OpenRouter";

  private apiKey(): string {
    const key = process.env.OPENROUTER_API_KEY;
    if (!key) throw new ProviderNotConfiguredError("OpenRouter", "OPENROUTER_API_KEY");
    return key;
  }

  isConfigured(): boolean {
    return Boolean(process.env.OPENROUTER_API_KEY);
  }

  private headers(): Record<string, string> {
    return {
      Authorization: `Bearer ${this.apiKey()}`,
      "Content-Type": "application/json",
      "HTTP-Referer": process.env.NEXT_PUBLIC_APP_URL || "https://localhost",
      "X-Title": "AI Creative Studio",
    };
  }

  private async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const res = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: { ...this.headers(), ...(init.headers as Record<string, string>) },
    });
    const text = await res.text();
    let json: unknown = undefined;
    try {
      json = text ? JSON.parse(text) : undefined;
    } catch {
      /* non-JSON body */
    }
    if (!res.ok) {
      const err = json as { error?: { message?: string } | string; message?: string } | undefined;
      const message =
        (typeof err?.error === "string" ? err.error : err?.error?.message) ||
        err?.message ||
        text ||
        `OpenRouter request failed (${res.status})`;
      throw new Error(`OpenRouter: ${message}`);
    }
    return json as T;
  }

  private chatClient(): OpenAI {
    const h = this.headers();
    return new OpenAI({
      apiKey: this.apiKey(),
      baseURL: API_BASE,
      defaultHeaders: { "HTTP-Referer": h["HTTP-Referer"], "X-Title": h["X-Title"] },
    });
  }

  // ---------- Text ----------

  async enhancePrompt(input: EnhancePromptInput): Promise<EnhancedPromptResult> {
    const raw = await this.generateText({
      systemPrompt: `You are an expert ${input.mode} prompt engineer. Transform the user's idea into a detailed ${input.mode} generation prompt. Style: ${input.style}. Tone: ${input.tone}. Length: ${input.length}.
Return ONLY JSON: {"enhancedPrompt": string, "structured": {"subject","environment","composition","lighting","cameraAngle","style","colorPalette","details","qualityGuidance"} (all strings)}.`,
      userPrompt: input.prompt,
      jsonSchemaHint: "enhanced-prompt",
    });
    const cleaned = raw.replace(/^```(?:json)?\s*|\s*```$/g, "");
    const parsed = JSON.parse(cleaned) as EnhancedPromptResult;
    if (!parsed.enhancedPrompt || !parsed.structured) {
      throw new Error("The text model returned an incomplete structured prompt.");
    }
    return parsed;
  }

  async generateText(input: GenerateTextInput): Promise<string> {
    const completion = await this.chatClient().chat.completions.create({
      model: textModel(),
      response_format: input.jsonSchemaHint ? { type: "json_object" } : undefined,
      messages: [
        { role: "system", content: input.systemPrompt },
        { role: "user", content: input.userPrompt },
      ],
    });
    const text = completion.choices[0]?.message?.content?.trim();
    if (!text) throw new Error("The text model returned an empty response.");
    return text;
  }

  // ---------- Images ----------

  async generateImage(input: GenerateImageInput): Promise<GeneratedImageOutput[]> {
    const modelKey = input.model || DEFAULT_IMAGE_MODEL;
    const info = getImageModel(modelKey);
    const prompt = input.negativePrompt
      ? `${input.prompt}\n\nAvoid: ${input.negativePrompt}`
      : input.prompt;
    const total = Math.min(Math.max(input.numberOfImages, 1), 4);
    const perRequest = Math.max(1, info?.maxPerRequest ?? 1);
    const aspect = info?.aspectFallback?.[input.aspectRatio] ?? input.aspectRatio;
    const resolution = pickResolution(info?.resolutions ?? [], input.resolution);

    const batches: number[] = [];
    for (let left = total; left > 0; left -= perRequest) batches.push(Math.min(perRequest, left));

    const results = await Promise.all(
      batches.map((n) =>
        this.request<{ data?: { b64_json?: string; url?: string }[] }>("/images", {
          method: "POST",
          body: JSON.stringify({
            model: modelKey,
            prompt,
            n,
            aspect_ratio: aspect,
            ...(resolution ? { resolution } : {}),
            response_format: "b64_json",
          }),
        })
      )
    );

    const outputs: GeneratedImageOutput[] = [];
    for (const result of results) {
      for (const img of result.data ?? []) {
        let data: string | Buffer | undefined = img.b64_json;
        let mimeType = data ? detectImageMime(data) : "image/png";
        if (!data && img.url) {
          const res = await fetch(img.url);
          if (!res.ok) continue;
          mimeType = res.headers.get("content-type") || mimeType;
          data = Buffer.from(await res.arrayBuffer());
        }
        if (!data) continue;
        const stored = await storeGeneratedAsset({ data, mimeType, folder: "images", resourceType: "image" });
        outputs.push({
          url: stored.url,
          thumbnailUrl: stored.thumbnailUrl,
          mimeType,
          metadata: {
            model: modelKey,
            provider: "openrouter",
            aspectRatio: aspect,
            resolution,
            storageProvider: stored.provider,
          },
        });
      }
    }

    if (outputs.length === 0) {
      throw new Error("The image model returned no images. Try adjusting your prompt.");
    }
    return outputs;
  }

  // ---------- Video ----------

  async generateVideo(input: GenerateVideoInput): Promise<VideoJobStartResult> {
    const modelKey = input.model || DEFAULT_VIDEO_MODEL;
    const info = getVideoModel(modelKey);
    const aspect = info && !info.aspects.includes(input.aspectRatio) ? info.aspects[0] : input.aspectRatio;
    const prompt = `${input.prompt}. Style: ${input.style}. Camera movement: ${input.cameraMovement}. Motion intensity: ${input.motionIntensity}.`;

    const job = await this.request<{ id: string; status?: string }>("/videos", {
      method: "POST",
      body: JSON.stringify({
        model: modelKey,
        prompt,
        duration: snapDuration(info, input.duration),
        aspect_ratio: aspect,
        resolution: info?.resolution ?? "720p",
        ...(input.referenceImageBase64
          ? {
              frame_images: [
                {
                  type: "image_url",
                  image_url: {
                    url: `data:${input.referenceImageMimeType || "image/png"};base64,${input.referenceImageBase64}`,
                  },
                  frame_type: "first_frame",
                },
              ],
            }
          : {}),
      }),
    });

    if (!job?.id) throw new Error("OpenRouter did not return a video job id.");
    return { providerJobId: job.id, status: job.status === "in_progress" ? "PROCESSING" : "QUEUED" };
  }

  async getGenerationStatus(providerJobId: string): Promise<VideoJobStatusResult> {
    const job = await this.request<{
      status: string;
      unsigned_urls?: string[];
      error?: string | { message?: string };
    }>(`/videos/${encodeURIComponent(providerJobId)}`);

    switch (job.status) {
      case "pending":
        return { status: "QUEUED" };
      case "in_progress":
        return { status: "PROCESSING" };
      case "completed": {
        // Download with the API key, then store it so no key ends up in a URL.
        const contentUrl = job.unsigned_urls?.[0] ?? `${API_BASE}/videos/${encodeURIComponent(providerJobId)}/content`;
        const res = await fetch(contentUrl, { headers: { Authorization: `Bearer ${this.apiKey()}` } });
        if (!res.ok) {
          return { status: "FAILED", errorMessage: `Could not download the finished video (${res.status}).` };
        }
        const mimeType = res.headers.get("content-type") || "video/mp4";
        const stored = await storeGeneratedAsset({
          data: Buffer.from(await res.arrayBuffer()),
          mimeType,
          folder: "videos",
          resourceType: "video",
        });
        return { status: "COMPLETED", videoUrl: stored.url };
      }
      default: {
        const message = typeof job.error === "string" ? job.error : job.error?.message;
        return { status: "FAILED", errorMessage: message || `Video generation ${job.status}.` };
      }
    }
  }
}
