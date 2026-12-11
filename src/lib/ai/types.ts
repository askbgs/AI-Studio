export class ProviderNotConfiguredError extends Error {
  constructor(providerName: string, envVar: string) {
    super(
      `${providerName} is not configured on this server. Add ${envVar} to your environment variables to enable this feature.`
    );
    this.name = "ProviderNotConfiguredError";
  }
}

export interface EnhancePromptInput {
  prompt: string;
  mode: "image" | "video";
  style: string;
  tone: string;
  length: "concise" | "balanced" | "detailed";
}

export interface EnhancedPromptResult {
  enhancedPrompt: string;
  structured: {
    subject: string;
    environment: string;
    composition: string;
    lighting: string;
    cameraAngle: string;
    style: string;
    colorPalette: string;
    details: string;
    qualityGuidance: string;
  };
}

export interface GenerateTextInput {
  systemPrompt: string;
  userPrompt: string;
  jsonSchemaHint?: string;
}

export interface GenerateImageInput {
  prompt: string;
  negativePrompt?: string;
  model: string;
  aspectRatio: "1:1" | "4:5" | "3:2" | "16:9" | "9:16";
  resolution?: string;
  numberOfImages: number;
  seed?: number;
}

export interface GeneratedImageOutput {
  url: string;
  thumbnailUrl?: string;
  mimeType: string;
  metadata?: Record<string, unknown>;
}

export interface GenerateVideoInput {
  prompt: string;
  model: string;
  aspectRatio: "16:9" | "9:16" | "1:1";
  duration: number;
  motionIntensity: string;
  cameraMovement: string;
  style: string;
  referenceImageBase64?: string;
  referenceImageMimeType?: string;
}

export interface VideoJobStartResult {
  providerJobId: string;
  status: "QUEUED" | "PROCESSING" | "COMPLETED";
  videoUrl?: string;
}

export interface VideoJobStatusResult {
  status: "QUEUED" | "PROCESSING" | "COMPLETED" | "FAILED";
  videoUrl?: string;
  errorMessage?: string;
}

export interface AIProviderInterface {
  readonly name: string;
  isConfigured(): boolean;
  enhancePrompt?(input: EnhancePromptInput): Promise<EnhancedPromptResult>;
  generateText?(input: GenerateTextInput): Promise<string>;
  generateImage?(input: GenerateImageInput): Promise<GeneratedImageOutput[]>;
  generateVideo?(input: GenerateVideoInput): Promise<VideoJobStartResult>;
  getGenerationStatus?(providerJobId: string): Promise<VideoJobStatusResult>;
}
