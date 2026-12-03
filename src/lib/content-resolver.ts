import "server-only";
import { getPost as getBasePost, POSTS as BASE_POSTS } from "@/content/blog";
import { CATEGORY_CONTENT, type CategoryContent } from "@/content/categories";
import type { CategoryHighlights } from "@/content/overrides-types";
import type { Post } from "@/content/types";
import { getContentOverrides } from "./content-cache";
import { CATEGORY_PAGES, type BlogSlug, type CategorySlug } from "./routes";

/** 코드 기본 콘텐츠 + 어드민 수정본(오버라이드)을 병합한 최종 글 */
export async function getPostResolved(slug: BlogSlug): Promise<Post> {
  const base = getBasePost(slug);
  const ov = (await getContentOverrides()).posts[slug];
  return ov ? { ...base, ...ov, slug } : base;
}

export async function getAllPostsResolved(): Promise<Post[]> {
  const ovs = (await getContentOverrides()).posts;
  return BASE_POSTS.map((p) => (ovs[p.slug] ? { ...p, ...ovs[p.slug], slug: p.slug } : p));
}

export type ResolvedCategory = CategoryContent & { metaTitle: string; metaDescription: string; highlights?: CategoryHighlights };

export async function getCategoryResolved(slug: CategorySlug): Promise<ResolvedCategory> {
  const base = CATEGORY_CONTENT[slug];
  const ov = (await getContentOverrides()).categories[slug] ?? {};
  const { metaTitle, metaDescription, ...rest } = ov;
  return {
    ...base,
    ...rest,
    metaTitle: metaTitle || CATEGORY_PAGES[slug].title,
    metaDescription: metaDescription || CATEGORY_PAGES[slug].description,
  };
}
