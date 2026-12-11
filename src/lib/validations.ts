import { z } from "zod";
import { DEFAULT_IMAGE_MODEL } from "@/lib/ai/image-models";
import { DEFAULT_VIDEO_MODEL } from "@/lib/ai/video-models";

export const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(80),
  email: z.string().email("Please enter a valid email address").toLowerCase(),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email("Please enter a valid email address").toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(10, "Invalid reset token"),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters")
    .max(128),
});

export const imageGenerationSchema = z.object({
  prompt: z.string().min(3, "Prompt must be at least 3 characters").max(4000),
  negativePrompt: z.string().max(1500).optional(),
  model: z.string().min(1).default(DEFAULT_IMAGE_MODEL),
  style: z.string().default("Photorealistic"),
  aspectRatio: z.enum(["1:1", "4:5", "3:2", "16:9", "9:16"]).default("1:1"),
  resolution: z.enum(["1K", "2K", "HD", "4K"]).default("1K"),
  numberOfImages: z.coerce.number().int().min(1).max(4).default(1),
  creativity: z.coerce.number().min(0).max(100).default(70),
  seed: z.coerce.number().int().optional(),
  referenceImageUrl: z.string().optional(),
});

export const videoGenerationSchema = z.object({
  prompt: z.string().min(3, "Prompt must be at least 3 characters").max(4000),
  model: z.string().min(1).default(DEFAULT_VIDEO_MODEL),
  duration: z.coerce.number().int().min(4).max(15).default(5),
  aspectRatio: z.enum(["16:9", "9:16", "1:1"]).default("16:9"),
  motionIntensity: z.enum(["low", "medium", "high"]).default("medium"),
  cameraMovement: z
    .enum([
      "Static",
      "Zoom in",
      "Zoom out",
      "Pan left",
      "Pan right",
      "Dolly shot",
      "Cinematic tracking",
    ])
    .default("Static"),
  style: z.string().default("Cinematic"),
  quality: z.enum(["standard", "high"]).default("standard"),
  referenceImageUrl: z.string().optional(),
});

export const promptEnhanceSchema = z.object({
  prompt: z.string().min(2, "Enter a prompt to enhance").max(2000),
  mode: z.enum(["image", "video"]).default("image"),
  style: z.string().default("Cinematic"),
  tone: z.string().default("Professional"),
  length: z.enum(["concise", "balanced", "detailed"]).default("balanced"),
  savePrompt: z.boolean().optional().default(false),
  title: z.string().max(120).optional(),
});

export const posterMakerSchema = z.object({
  category: z.string().min(1),
  purpose: z.string().min(2).max(500),
  businessName: z.string().min(1).max(120),
  headline: z.string().max(200).optional(),
  description: z.string().max(1000).optional(),
  ctaText: z.string().max(80).optional(),
  contactInfo: z.string().max(200).optional(),
  brandColors: z.string().max(120).optional(),
  language: z.string().default("English"),
  style: z.string().default("Luxury Advertisement"),
  aspectRatio: z.enum(["1:1", "4:5", "3:2", "16:9", "9:16"]).default("4:5"),
  referenceImageUrl: z.string().optional(),
  logoUrl: z.string().optional(),
  generateImage: z.boolean().default(true),
});

export const adCreatorSchema = z.object({
  productName: z.string().min(1).max(120),
  productDescription: z.string().min(5).max(1500),
  targetAudience: z.string().min(2).max(300),
  platform: z.enum([
    "Facebook",
    "Instagram",
    "TikTok",
    "LinkedIn",
    "YouTube",
    "WhatsApp",
    "Website banner",
  ]),
  campaignGoal: z.string().min(2).max(200),
  brandTone: z.string().default("Bold & Persuasive"),
  offerOrDiscount: z.string().max(120).optional(),
  cta: z.string().max(80).default("Shop Now"),
  language: z.string().default("English"),
  generateVisual: z.boolean().default(true),
});

export const socialMediaSchema = z.object({
  topic: z.string().min(3).max(1000),
  platform: z.enum([
    "Facebook",
    "Instagram",
    "TikTok",
    "LinkedIn",
    "YouTube",
    "X",
    "WhatsApp",
  ]),
  tone: z.string().default("Engaging"),
  language: z.string().default("English"),
  includeCalendarDraft: z.boolean().default(true),
  generateImage: z.boolean().default(true),
});

export const productMarketingSchema = z.object({
  productName: z.string().min(1).max(120),
  brandName: z.string().max(120).optional(),
  description: z.string().min(5).max(1500),
  price: z.string().max(40).optional(),
  discount: z.string().max(40).optional(),
  targetMarket: z.string().min(2).max(300),
  platform: z.string().default("Instagram"),
  productImageUrl: z.string().optional(),
  generateVisual: z.boolean().default(true),
});
