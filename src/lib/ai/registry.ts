import { GeminiProvider } from "./gemini-provider";
import { NanoBananaProvider } from "./nanobanana-provider";
import {
  DEFAULT_IMAGE_MODEL,
  DEFAULT_OPENAI_IMAGE_MODEL,
  isOpenAIImageModel,
} from "./image-models";
import { OpenAIProvider } from "./openai-provider";
import { VeoProvider } from "./veo-provider";
import { ProviderNotConfiguredError } from "./types";

const gemini = new GeminiProvider();
const nanobanana = new NanoBananaProvider();
const openai = new OpenAIProvider();
const veo = new VeoProvider();

export function getProviderStatusSummary() {
  return [
    {
      name: "gemini",
      displayName: "Google Gemini",
      configured: gemini.isConfigured(),
      capabilities: ["Prompt Enhancement", "Copywriting", "Ad & Social Text"],
    },
    {
      name: "nanobanana",
      displayName: "Google Nano Banana",
      configured: nanobanana.isConfigured(),
      capabilities: ["Image Generation", "Poster Visuals", "Product Photography"],
    },
    {
      name: "veo",
      displayName: "Google Veo",
      configured: veo.isConfigured(),
      capabilities: ["Text-to-Video", "Image-to-Video"],
    },
    {
      name: "openai",
      displayName: "OpenAI",
      configured: openai.isConfigured(),
      capabilities: ["Fallback Text", "GPT Image 2.5", "GPT Image 2.6"],
    },
  ];
}

export function getTextProvider() {
  if (gemini.isConfigured()) return gemini;
  if (openai.isConfigured()) return openai;
  throw new ProviderNotConfiguredError(
    "AI Text & Prompt Provider",
    "GEMINI_API_KEY or OPENAI_API_KEY"
  );
}

/**
 * Picks the provider for an image model. With no model given, uses the
 * default Nano Banana model, or GPT Image if only OpenAI is configured.
 */
export function resolveImageModel(modelKey?: string) {
  if (modelKey && isOpenAIImageModel(modelKey)) {
    if (!openai.isConfigured()) {
      throw new ProviderNotConfiguredError("OpenAI GPT Image", "OPENAI_API_KEY");
    }
    return { provider: openai, model: modelKey };
  }
  if (modelKey) {
    if (!nanobanana.isConfigured()) {
      throw new ProviderNotConfiguredError(
        "Google Nano Banana",
        "IMAGE_PROVIDER_API_KEY or GEMINI_API_KEY"
      );
    }
    return { provider: nanobanana, model: modelKey };
  }
  if (nanobanana.isConfigured()) return { provider: nanobanana, model: DEFAULT_IMAGE_MODEL };
  if (openai.isConfigured()) return { provider: openai, model: DEFAULT_OPENAI_IMAGE_MODEL };
  throw new ProviderNotConfiguredError(
    "AI Image Provider",
    "GEMINI_API_KEY (Nano Banana) or OPENAI_API_KEY (GPT Image)"
  );
}

export function getImageProvider(modelKey?: string) {
  return resolveImageModel(modelKey).provider;
}

export function getVideoProvider() {
  if (!veo.isConfigured()) {
    throw new ProviderNotConfiguredError(
      "AI Video Provider",
      "VIDEO_PROVIDER_API_KEY"
    );
  }
  return veo;
}
