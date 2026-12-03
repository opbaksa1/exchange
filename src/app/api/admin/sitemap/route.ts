import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { refreshSitemap } from "@/lib/settings/service";

export const dynamic = "force-dynamic";

/** POST /api/admin/sitemap/ → 사이트맵 재생성 + 상태 fresh 로 갱신 */
export async function POST(req: Request) {
  if (!isAdminRequest(req)) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = await refreshSitemap();
  return NextResponse.json({ status: s.sitemap.status, urlCount: s.sitemap.urlCount, lastGeneratedAt: s.sitemap.lastGeneratedAt });
}
