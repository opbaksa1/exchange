import { createHash } from "node:crypto";
import { promises as fs } from "node:fs";
import path from "node:path";
import { MIME, UPLOAD_DIR } from "@/lib/uploads";

export const dynamic = "force-dynamic";

async function serve(req: Request, segments: string[], head: boolean) {
  const target = path.resolve(UPLOAD_DIR, ...segments);
  if (!target.startsWith(UPLOAD_DIR + path.sep)) return new Response("Not found", { status: 404 }); // ../ 차단
  const type = MIME[path.extname(target).toLowerCase()];
  if (!type) return new Response("Not found", { status: 404 });

  try {
    const file = await fs.readFile(target);
    const etag = `"${createHash("sha1").update(file).digest("hex")}"`;
    const headers = {
      "Content-Type": type,
      ETag: etag,
      // 파일명이 콘텐츠 해시 기반이라 내용이 바뀌면 URL이 바뀜 → 영구 캐시 안전
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
    };
    if (req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers });
    return new Response(head ? null : new Uint8Array(file), { headers });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}

export async function GET(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  return serve(req, (await params).path, false);
}
export async function HEAD(req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  return serve(req, (await params).path, true);
}
