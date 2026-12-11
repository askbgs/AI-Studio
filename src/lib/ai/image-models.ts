// Single source of truth for image models (safe to import on client and server).

export type ImageModelProvider = "nanobanana" | "openai";

export interface ImageModelOption {
  key: string;
  label: string;
  provider: ImageModelProvider;
  credits: number;
  maxResolution: "1K" | "2K" | "4K" | "8K";
  /** Typical seconds per request, used to pace the progress bar. */
  etaSeconds: number;
}

export const IMAGE_MODELS: ImageModelOption[] = [
  // Google Nano Banana (Gemini image models)
  { key: "gemini-nano-banana-2.1", label: "Nano Banana 2.1", provider: "nanobanana", credits: 4, maxResolution: "4K", etaSeconds: 15 },
  { key: "gemini-3.1-flash-lite-image", label: "Nano Banana 2 Lite", provider: "nanobanana", credits: 2, maxResolution: "1K", etaSeconds: 8 },
  { key: "gemini-3-pro-image", label: "Nano Banana Pro", provider: "nanobanana", credits: 8, maxResolution: "4K", etaSeconds: 30 },
  { key: "gemini-nano-banana-3", label: "Nano Banana 3", provider: "nanobanana", credits: 10, maxResolution: "8K", etaSeconds: 40 },
  // OpenAI GPT Image
  { key: "gpt-image-2.6-sunburst", label: "GPT Image 2.6 Sunburst", provider: "openai", credits: 8, maxResolution: "2K", etaSeconds: 45 },
  { key: "gpt-image-2.6-flare", label: "GPT Image 2.6 Flare", provider: "openai", credits: 6, maxResolution: "2K", etaSeconds: 25 },
  { key: "gpt-image-2.5-sunburst", label: "GPT Image 2.5 Sunburst", provider: "openai", credits: 7, maxResolution: "2K", etaSeconds: 40 },
  { key: "gpt-image-2.5-flare", label: "GPT Image 2.5 Flare", provider: "openai", credits: 5, maxResolution: "2K", etaSeconds: 20 },
];

export const DEFAULT_IMAGE_MODEL = "gemini-nano-banana-2.1";
export const DEFAULT_OPENAI_IMAGE_MODEL = "gpt-image-2.5-flare";

export function getImageModel(key?: string): ImageModelOption | undefined {
  return IMAGE_MODELS.find((m) => m.key === key);
}

export function getImageModelEta(key?: string): number {
  return getImageModel(key)?.etaSeconds ?? 20;
}

export function getImageModelCredits(key?: string): number {
  return getImageModel(key)?.credits ?? 5;
}

export function isOpenAIImageModel(key?: string): boolean {
  return Boolean(key && (key.startsWith("gpt-image") || key.startsWith("chatgpt-image") || key.startsWith("dall-e")));
}
