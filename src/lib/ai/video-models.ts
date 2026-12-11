// Video models served through OpenRouter (https://openrouter.ai/api/v1/videos).
// Safe to import on client and server. Keys are OpenRouter model ids.

export type VideoAspect = "16:9" | "9:16" | "1:1";

export interface VideoModelOption {
  key: string;
  label: string;
  credits: number;
  /** Clip lengths (seconds) offered in the UI for this model. */
  durations: number[];
  aspects: VideoAspect[];
  /** Resolution sent to OpenRouter. */
  resolution: string;
}

export const VIDEO_MODELS: VideoModelOption[] = [
  { key: "google/veo-3.1", label: "Google Veo 3.1", credits: 30, durations: [4, 6, 8], aspects: ["16:9", "9:16"], resolution: "720p" },
  { key: "google/veo-3.1-fast", label: "Google Veo 3.1 Fast", credits: 18, durations: [4, 6, 8], aspects: ["16:9", "9:16"], resolution: "720p" },
  { key: "google/veo-3.1-lite", label: "Google Veo 3.1 Lite", credits: 10, durations: [4, 6, 8], aspects: ["16:9", "9:16"], resolution: "720p" },
  { key: "google/gemini-omni-1.2-flash", label: "Gemini Omni 1.2 Flash", credits: 20, durations: [4, 5, 6, 8, 10], aspects: ["16:9", "9:16"], resolution: "720p" },
  { key: "bytedance/seedance-2.5", label: "Seedance 2.5", credits: 20, durations: [4, 5, 6, 8, 10], aspects: ["16:9", "9:16", "1:1"], resolution: "720p" },
  { key: "alibaba/wan-3.0", label: "Wan 3.0", credits: 15, durations: [4, 5, 6, 8, 10], aspects: ["16:9", "9:16", "1:1"], resolution: "720p" },
  { key: "x-ai/grok-imagine-video-1.5", label: "Grok Imagine Video 1.5", credits: 15, durations: [4, 5, 6, 8, 10], aspects: ["16:9", "9:16", "1:1"], resolution: "720p" },
  { key: "minimax/hailuo-3-max", label: "Hailuo 3 Max", credits: 20, durations: [5, 6, 8, 10], aspects: ["16:9", "9:16", "1:1"], resolution: "768p" },
];

export const DEFAULT_VIDEO_MODEL = "google/veo-3.1-fast";

export function getVideoModel(key?: string): VideoModelOption | undefined {
  return VIDEO_MODELS.find((m) => m.key === key);
}

export function getVideoModelCredits(key?: string): number {
  return getVideoModel(key)?.credits ?? 25;
}

/** Closest duration the model supports. */
export function snapDuration(model: VideoModelOption | undefined, seconds: number): number {
  const options = model?.durations ?? [seconds];
  return options.reduce((best, d) => (Math.abs(d - seconds) < Math.abs(best - seconds) ? d : best), options[0]);
}
