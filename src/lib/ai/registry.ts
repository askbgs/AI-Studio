import { OpenRouterProvider } from "./openrouter-provider";
import { DEFAULT_IMAGE_MODEL } from "./image-models";
import { ProviderNotConfiguredError } from "./types";

// Every model (text, image, video) runs through one OpenRouter API key.
const openrouter = new OpenRouterProvider();

function requireOpenRouter() {
  if (!openrouter.isConfigured()) {
    throw new ProviderNotConfiguredError("OpenRouter", "OPENROUTER_API_KEY");
  }
  return openrouter;
}

export function getProviderStatusSummary() {
  return [
    {
      name: "openrouter",
      displayName: "OpenRouter",
      configured: openrouter.isConfigured(),
      capabilities: [
        "Prompt Enhancement & Copywriting",
        "Images: Nano Banana, GPT Image, Seedream, FLUX, Grok, Qwen",
        "Video: Veo 3.1, Seedance, Wan, Grok, Hailuo",
      ],
    },
  ];
}

export function getTextProvider() {
  return requireOpenRouter();
}

export function resolveImageModel(modelKey?: string) {
  return { provider: requireOpenRouter(), model: modelKey || DEFAULT_IMAGE_MODEL };
}

export function getImageProvider(modelKey?: string) {
  return resolveImageModel(modelKey).provider;
}

export function getVideoProvider() {
  return requireOpenRouter();
}
