import { BLOG_SLUGS, type BlogSlug } from "@/lib/routes";
import type { Post } from "../types";
import { CONCEPT_POSTS } from "./concepts";
import { EXCHANGE_POSTS_1 } from "./exchanges-1";
import { EXCHANGE_POSTS_2 } from "./exchanges-2";
import { TECHNICAL_POSTS } from "./technical";

const all: readonly Post[] = [...EXCHANGE_POSTS_1, ...EXCHANGE_POSTS_2, ...CONCEPT_POSTS, ...TECHNICAL_POSTS];

/** 빌드 시점 무결성 검사: 24개 슬러그 전부 존재/중복 없음/연관글 유효 */
const map = new Map<string, Post>();
for (const p of all) {
  if (map.has(p.slug)) throw new Error(`중복 블로그 슬러그: ${p.slug}`);
  map.set(p.slug, p);
}
for (const slug of BLOG_SLUGS) {
  if (!map.has(slug)) throw new Error(`블로그 콘텐츠 누락: ${slug}`);
}
for (const p of all) for (const r of p.related) if (!map.has(r)) throw new Error(`${p.slug}: 잘못된 related ${r}`);

export const POSTS: readonly Post[] = BLOG_SLUGS.map((s) => map.get(s)!);
export const getPost = (slug: BlogSlug): Post => map.get(slug)!;

/** 본문 글자 수 기반 예상 읽기 시간 (분당 약 500자) */
export function readingMinutes(p: Post): number {
  const chars = p.sections.reduce((n, s) => n + s.paragraphs.join("").length + (s.bullets?.join("").length ?? 0), 0);
  return Math.max(2, Math.round(chars / 500) + 1);
}
