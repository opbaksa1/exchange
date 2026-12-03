import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

export const SESSION_TTL_SECONDS = 8 * 60 * 60;

/** 배포 환경이 https 면 Secure + __Host- 접두사. 로컬 http 테스트는 ADMIN_COOKIE_SECURE=false */
export const COOKIE_SECURE = process.env.ADMIN_COOKIE_SECURE
  ? process.env.ADMIN_COOKIE_SECURE === "true"
  : process.env.NODE_ENV === "production";
export const SESSION_COOKIE = COOKIE_SECURE ? "__Host-fx_admin" : "fx_admin";

function config() {
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!password || password.length < 10 || !secret || secret.length < 32) return null;
  return { password, secret };
}

export const adminConfigured = () => config() !== null;

const sha = (v: string) => createHash("sha256").update(v).digest();
const b64 = (b: Buffer | string) => Buffer.from(b).toString("base64url");

/** 서명 키에 비밀번호 해시를 섞어, 비밀번호를 바꾸면 기존 세션이 모두 무효화됨 */
function signingKey(c: { password: string; secret: string }) {
  return createHmac("sha256", c.secret).update(sha(c.password)).digest();
}

export function verifyPassword(input: string): boolean {
  const c = config();
  if (!c) return false;
  return timingSafeEqual(sha(input), sha(c.password));
}

export function createSessionToken(): string {
  const c = config();
  if (!c) throw new Error("ADMIN_PASSWORD / ADMIN_SESSION_SECRET 미설정");
  const payload = b64(JSON.stringify({ exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS, n: randomBytes(8).toString("hex") }));
  const sig = b64(createHmac("sha256", signingKey(c)).update(payload).digest());
  return `${payload}.${sig}`;
}

export function verifySessionToken(token?: string | null): boolean {
  const c = config();
  if (!c || !token) return false;
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;
  const expected = createHmac("sha256", signingKey(c)).update(payload).digest();
  const given = Buffer.from(sig, "base64url");
  if (given.length !== expected.length || !timingSafeEqual(given, expected)) return false;
  try {
    const { exp } = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as { exp: number };
    return typeof exp === "number" && exp > Date.now() / 1000;
  } catch {
    return false;
  }
}

export function cookieFromHeader(header: string | null, name: string): string | undefined {
  return header?.split(";").map((c) => c.trim()).find((c) => c.startsWith(`${name}=`))?.slice(name.length + 1);
}
