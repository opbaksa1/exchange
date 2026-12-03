import type { BlogSlug } from "@/lib/routes";

export interface Section {
  heading: string;
  paragraphs: string[];
  bullets?: string[];
}
export interface Faq { q: string; a: string }

export type PostCategory = "거래소 가이드" | "시장·개념" | "차트·지표";

export interface Post {
  slug: BlogSlug;
  title: string;
  description: string; // meta description (80~150자)
  category: PostCategory;
  summary: string;
  takeaways: string[];
  sections: Section[];
  faq: Faq[];
  related: BlogSlug[];
}

export const post = (p: Post): Post => p;

/** 해외 거래소 관련 글 공통 유의 문구 */
export const COMPLIANCE_NOTE =
  "해외 가상자산 거래소의 한국 거주자 이용 가능 여부, 약관, 관련 법령(외환·특정금융정보법 등)은 수시로 바뀔 수 있습니다. 이용 전 해당 거래소 공식 약관과 금융당국 안내를 직접 확인하세요.";
