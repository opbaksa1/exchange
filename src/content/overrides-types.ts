import type { CategoryContent } from "./categories";
import type { Post } from "./types";

export type PostOverride = Partial<Pick<Post, "title" | "description" | "summary" | "takeaways" | "sections" | "faq">>;

export interface CategoryHighlights {
  afterSection: number; // 이 개수의 섹션 뒤에 하이라이트 카드 삽입
  heading: string;
  intro: string;
  cards: { title: string; points: string[] }[];
}

export type CategoryOverride = Partial<
  Pick<CategoryContent, "h1" | "lead" | "sections" | "table" | "risks" | "faq">
> & { metaTitle?: string; metaDescription?: string; highlights?: CategoryHighlights };

export interface ContentOverrides {
  posts: Record<string, PostOverride>;
  categories: Record<string, CategoryOverride>;
}
export const EMPTY_OVERRIDES: ContentOverrides = { posts: {}, categories: {} };
