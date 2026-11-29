import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME_BY_EXT = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".avif": "image/avif",
};

export async function GET(_request, context) {
  const params = await context.params;
  const rawName = String(params?.filename || "");
  if (!/^[a-z0-9][a-z0-9._-]{0,180}\.(?:png|jpg|jpeg|webp|avif)$/i.test(rawName)) {
    return new NextResponse("Invalid filename", { status: 400 });
  }
  const ext = path.extname(rawName).toLowerCase();
  const contentType = MIME_BY_EXT[ext];
  if (!contentType) {
    return new NextResponse("Unsupported file type", { status: 400 });
  }

  const filePath = path.join(process.cwd(), "public", "uploads", rawName);
  try {
    const data = await readFile(filePath);
    return new NextResponse(data, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=31536000, immutable",
      },
    });
  } catch {
    return new NextResponse("Not found", { status: 404 });
  }
}
