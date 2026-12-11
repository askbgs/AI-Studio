import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth-helpers";
import { storeGeneratedAsset, validateUploadedFile } from "@/lib/storage";

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await req.formData();
  const file = formData.get("file");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const check = validateUploadedFile(file);
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  const stored = await storeGeneratedAsset({
    data: buffer,
    mimeType: file.type,
    folder: `uploads/${user.id}`,
    resourceType: "image",
  });

  return NextResponse.json({ url: stored.url, provider: stored.provider });
}
