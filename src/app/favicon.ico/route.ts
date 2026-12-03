import { promises as fs } from "node:fs";
import path from "node:path";
import { getSettings } from "@/lib/settings/cache";
import { MIME, UPLOAD_DIR, isUploadName } from "@/lib/uploads";

/** 브라우저가 기본으로 요청하는 /favicon.ico 를 어드민에서 올린 파비콘으로 응답 */
export async function GET() {
  const { branding } = await getSettings();
  const name = branding.favicon.replace(/^\/uploads\//, "");
  if (!branding.favicon.startsWith("/uploads/") || !isUploadName(name)) return new Response("Not found", { status: 404 });
  try {
    const file = await fs.readFile(path.join(UPLOAD_DIR, name));
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": MIME[path.extname(name)] ?? "image/png", "Cache-Control": "public, max-age=3600" },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
