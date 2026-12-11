import { GeminiProvider } from "./gemini-provider";
import { ImagenProvider } from "./imagen-provider";
import { OpenAIProvider } from "./openai-provider";
import { VeoProvider } from "./veo-provider";
import { ProviderNotConfiguredError } from "./types";

const gemini = new GeminiProvider();
const imagen = new ImagenProvider();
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
      name: "imagen",
      displayName: "Google Imagen",
      configured: imagen.isConfigured(),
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
      capabilities: ["Fallback Text", "GPT Image 1"],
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

export function getImageProvider(modelKey?: string) {
  if (modelKey?.startsWith("gpt-image") || modelKey?.startsWith("dall-e")) {
    if (!openai.isConfigured()) {
      throw new ProviderNotConfiguredError("OpenAI Image", "OPENAI_API_KEY");
    }
    return openai;
  }
  if (imagen.isConfigured()) return imagen;
  if (openai.isConfigured()) return openai;
  throw new ProviderNotConfiguredError(
    "AI Image Provider",
    "IMAGE_PROVIDER_API_KEY or GEMINI_API_KEY"
  );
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
