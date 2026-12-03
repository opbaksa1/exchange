/** 사이트 공통 상수 & URL 헬퍼 (설정 레이어와 무관한 "코드 고정값") */

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://xn--v69ap5s3zcl6hspa.com"
).replace(/\/+$/, "");

/** 경로를 `/a/b/` 형태(선행·후행 슬래시)로 정규화. 쿼리/해시는 제거. */
export function normalizePath(path: string): string {
  let p = path.trim().split(/[?#]/)[0] ?? "/";
  if (!p.startsWith("/")) p = `/${p}`;
  p = p.replace(/\/{2,}/g, "/");
  if (!p.endsWith("/")) p += "/";
  return p;
}

/** 페이지 절대 URL (항상 trailing slash) */
export function pageUrl(path: string): string {
  return `${SITE_URL}${normalizePath(path)}`;
}

/** 이미지 등 에셋 절대 URL (trailing slash 붙이지 않음) */
export function assetUrl(src?: string | null): string | undefined {
  if (!src) return undefined;
  if (/^https?:\/\//i.test(src)) return src;
  return `${SITE_URL}${src.startsWith("/") ? src : `/${src}`}`;
}
