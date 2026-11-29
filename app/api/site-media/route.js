import { NextResponse } from "next/server";
import { readFile } from "node:fs/promises";
import path from "node:path";
import seed from "@/lib/site-media-seed";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const raw = await readFile(path.join(process.cwd(), "public", "site-media.json"), "utf8");
    const data = JSON.parse(raw);
    return NextResponse.json(data, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  } catch {
    return NextResponse.json(seed, {
      headers: { "Cache-Control": "no-store, max-age=0" },
    });
  }
}
