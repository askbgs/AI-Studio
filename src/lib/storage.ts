import { v2 as cloudinary } from "cloudinary";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_IMAGE_MIME = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
  "image/gif",
]);

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

export function validateUploadedFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_IMAGE_MIME.has(file.type)) {
    return {
      valid: false,
      error: "Unsupported file type. Allowed formats: PNG, JPEG, WEBP, GIF.",
    };
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return {
      valid: false,
      error: "File exceeds maximum size limit of 10 MB.",
    };
  }
  return { valid: true };
}

export interface StoredAssetResult {
  url: string;
  thumbnailUrl?: string;
  publicId?: string;
  provider: "cloudinary" | "inline";
}

/**
 * Stores a base64 or Buffer asset to Cloudinary if configured,
 * otherwise returns a safe data URI for immediate rendering & DB persistence.
 */
export async function storeGeneratedAsset(options: {
  data: Buffer | string;
  mimeType: string;
  folder: string;
  resourceType?: "image" | "video";
}): Promise<StoredAssetResult> {
  const { data, mimeType, folder, resourceType = "image" } = options;

  const base64 =
    typeof data === "string"
      ? data.startsWith("data:")
        ? data
        : `data:${mimeType};base64,${data}`
      : `data:${mimeType};base64,${data.toString("base64")}`;

  if (isCloudinaryConfigured()) {
    configureCloudinary();
    const res = await cloudinary.uploader.upload(base64, {
      folder: `ai-creative-studio/${folder}`,
      resource_type: resourceType,
    });
    return {
      url: res.secure_url,
      thumbnailUrl:
        resourceType === "video"
          ? res.secure_url.replace(/\.[^/.]+$/, ".jpg")
          : res.secure_url,
      publicId: res.public_id,
      provider: "cloudinary",
    };
  }

  return {
    url: base64,
    thumbnailUrl: resourceType === "image" ? base64 : undefined,
    provider: "inline",
  };
}
