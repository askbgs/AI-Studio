// Image models served through OpenRouter (https://openrouter.ai/api/v1/images).
// Safe to import on client and server. Keys are OpenRouter model ids.

export type ImageResolution = "1K" | "2K" | "4K";

export interface ImageModelOption {
  key: string;
  label: string;
  family: "Google" | "OpenAI" | "ByteDance" | "Black Forest Labs" | "xAI" | "Qwen";
  credits: number;
  /** Resolutions the model accepts; empty = model picks its own size (GPT Image). */
  resolutions: ImageResolution[];
  /** Max images per request; above this we send several requests. */
  maxPerRequest: number;
  /** Aspect ratios the model lacks, mapped to the closest one it has. */
  aspectFallback?: Record<string, string>;
  maxResolution: string;
  /** Typical seconds per request, used to pace the progress bar. */
  etaSeconds: number;
}

export const IMAGE_MODELS: ImageModelOption[] = [
  { key: "google/gemini-nano-banana-2.1", label: "Nano Banana 2.1", family: "Google", credits: 4, resolutions: ["1K", "2K", "4K"], maxPerRequest: 1, maxResolution: "4K", etaSeconds: 15 },
  { key: "google/gemini-3.1-flash-lite-image", label: "Nano Banana 2 Lite", family: "Google", credits: 2, resolutions: ["1K"], maxPerRequest: 1, maxResolution: "1K", etaSeconds: 8 },
  { key: "google/gemini-3-pro-image", label: "Nano Banana Pro", family: "Google", credits: 8, resolutions: ["1K", "2K", "4K"], maxPerRequest: 1, maxResolution: "4K", etaSeconds: 30 },
  { key: "google/gemini-nano-banana-3", label: "Nano Banana 3", family: "Google", credits: 10, resolutions: ["1K", "2K", "4K"], maxPerRequest: 1, maxResolution: "4K", etaSeconds: 40 },
  { key: "openai/gpt-image-2.6-sunburst", label: "GPT Image 2.6 Sunburst", family: "OpenAI", credits: 8, resolutions: [], maxPerRequest: 4, maxResolution: "2K", etaSeconds: 45 },
  { key: "openai/gpt-image-2.6-flare", label: "GPT Image 2.6 Flare", family: "OpenAI", credits: 6, resolutions: [], maxPerRequest: 4, maxResolution: "2K", etaSeconds: 25 },
  { key: "openai/gpt-image-2.5-sunburst", label: "GPT Image 2.5 Sunburst", family: "OpenAI", credits: 7, resolutions: [], maxPerRequest: 4, maxResolution: "2K", etaSeconds: 40 },
  { key: "openai/gpt-image-2.5-flare", label: "GPT Image 2.5 Flare", family: "OpenAI", credits: 5, resolutions: [], maxPerRequest: 4, maxResolution: "2K", etaSeconds: 20 },
  { key: "bytedance-seed/seedream-5-5", label: "Seedream 5.5", family: "ByteDance", credits: 4, resolutions: ["1K", "2K"], maxPerRequest: 1, maxResolution: "2K", etaSeconds: 20 },
  { key: "black-forest-labs/flux-3-image", label: "FLUX 3 Image", family: "Black Forest Labs", credits: 5, resolutions: ["1K", "2K", "4K"], maxPerRequest: 1, maxResolution: "4K", etaSeconds: 20 },
  { key: "x-ai/grok-imagine-image-2.0", label: "Grok Imagine Image 2.0", family: "xAI", credits: 5, resolutions: ["1K", "2K"], maxPerRequest: 4, aspectFallback: { "4:5": "3:4" }, maxResolution: "2K", etaSeconds: 15 },
  { key: "qwen/qwen-image-3", label: "Qwen Image 3", family: "Qwen", credits: 3, resolutions: ["1K", "2K"], maxPerRequest: 4, maxResolution: "2K", etaSeconds: 15 },
];

export const DEFAULT_IMAGE_MODEL = "google/gemini-nano-banana-2.1";

export function getImageModel(key?: string): ImageModelOption | undefined {
  return IMAGE_MODELS.find((m) => m.key === key);
}

export function getImageModelEta(key?: string): number {
  return getImageModel(key)?.etaSeconds ?? 20;
}

export function getImageModelCredits(key?: string): number {
  return getImageModel(key)?.credits ?? 5;
}
