import { GoogleGenAI } from "@google/genai";
import {
  AIProviderInterface,
  EnhancedPromptResult,
  EnhancePromptInput,
  GenerateTextInput,
  ProviderNotConfiguredError,
} from "./types";

// Override with GEMINI_TEXT_MODEL in env if Google retires this model.
const GEMINI_TEXT_MODEL = process.env.GEMINI_TEXT_MODEL || "gemini-3.5-flash-lite";

export class GeminiProvider implements AIProviderInterface {
  readonly name = "Google Gemini";

  private getClient(): GoogleGenAI {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new ProviderNotConfiguredError("Google Gemini", "GEMINI_API_KEY");
    }
    return new GoogleGenAI({ apiKey });
  }

  isConfigured(): boolean {
    return Boolean(process.env.GEMINI_API_KEY);
  }

  async enhancePrompt(input: EnhancePromptInput): Promise<EnhancedPromptResult> {
    const ai = this.getClient();
    const systemInstruction = `You are a senior creative director and AI prompt engineer.
Transform the user's raw idea into a production-ready ${input.mode} generation prompt.
Style: ${input.style}. Tone: ${input.tone}. Target length: ${input.length}.
Return ONLY valid JSON with keys:
{
  "enhancedPrompt": "complete ready-to-use prompt string",
  "structured": {
    "subject": "...",
    "environment": "...",
    "composition": "...",
    "lighting": "...",
    "cameraAngle": "...",
    "style": "...",
    "colorPalette": "...",
    "details": "...",
    "qualityGuidance": "..."
  }
}`;

    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: input.prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
      },
    });

    const text = response.text?.trim() || "{}";
    const parsed = JSON.parse(text) as EnhancedPromptResult;
    if (!parsed.enhancedPrompt || !parsed.structured) {
      throw new Error("Gemini returned an incomplete structured prompt.");
    }
    return parsed;
  }

  async generateText(input: GenerateTextInput): Promise<string> {
    const ai = this.getClient();
    const response = await ai.models.generateContent({
      model: GEMINI_TEXT_MODEL,
      contents: input.userPrompt,
      config: {
        systemInstruction: input.systemPrompt,
        responseMimeType: input.jsonSchemaHint ? "application/json" : "text/plain",
      },
    });
    const text = response.text?.trim();
    if (!text) {
      throw new Error("Gemini returned an empty response.");
    }
    return text;
  }
}
