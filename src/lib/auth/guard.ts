import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, verifySessionToken } from "./session";

export async function isAdminSession(): Promise<boolean> {
  return verifySessionToken((await cookies()).get(SESSION_COOKIE)?.value);
}

/** 관리자 페이지 상단에서 호출. 레이아웃 검사만으로는 페이지 렌더를 막지 못하므로 모든 페이지가 직접 호출한다 */
export async function requireAdmin(): Promise<void> {
  if (!(await isAdminSession())) redirect("/admin/login/");
}

export async function clientIp(): Promise<string> {
  const h = await headers();
  // 리버스 프록시 뒤에서만 신뢰 가능 (프록시가 X-Forwarded-For 를 덮어쓰도록 구성)
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "unknown";
}
