import "server-only";
import { timingSafeEqual } from "node:crypto";
import { SESSION_COOKIE, cookieFromHeader, verifySessionToken } from "./auth/session";

/** /api/admin/* 용: 로그인 세션 쿠키 또는 ADMIN_API_TOKEN(Bearer) 중 하나면 통과 */
export function isAdminRequest(req: Request): boolean {
  if (verifySessionToken(cookieFromHeader(req.headers.get("cookie"), SESSION_COOKIE))) return true;
  const token = process.env.ADMIN_API_TOKEN;
  if (!token || token.length < 16) return false;
  const given = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ?? "";
  const a = Buffer.from(given), b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
