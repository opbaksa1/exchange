import "server-only";
import { getPost } from "@/content/blog";
import { CATEGORY_CONTENT } from "@/content/categories";
import type { Post } from "@/content/types";
import { readContentFresh } from "./content-cache";
import { CATEGORY_PAGES, type BlogSlug, type CategorySlug } from "./routes";
import type { ResolvedCategory } from "./content-resolver";

/** 어드민 편집 화면용: 캐시를 우회해 최신 오버라이드를 병합 */
export async function getBasePostFresh(slug: BlogSlug): Promise<Post> {
  const ov = (await readContentFresh()).posts[slug];
  return ov ? { ...getPost(slug), ...ov, slug } : getPost(slug);
}

export async function getCategoryFresh(slug: CategorySlug): Promise<ResolvedCategory> {
  const { metaTitle, metaDescription, ...rest } = (await readContentFresh()).categories[slug] ?? {};
  return { ...CATEGORY_CONTENT[slug], ...rest, metaTitle: metaTitle || CATEGORY_PAGES[slug].title, metaDescription: metaDescription || CATEGORY_PAGES[slug].description };
}
