import type { Metadata } from "next";
import { getCategoryResolved } from "@/lib/content-resolver";
import { CATEGORY_PAGES, type CategorySlug } from "@/lib/routes";
import { buildPageMetadata } from "./metadata";

/** 어드민에서 수정한 메타 타이틀/설명을 반영 (페이지별 pageOverrides 가 있으면 그쪽이 최우선) */
export async function categoryMetadata(slug: CategorySlug): Promise<Metadata> {
  const c = await getCategoryResolved(slug);
  return buildPageMetadata({ path: `/${slug}/`, title: c.metaTitle, description: c.metaDescription, keywords: CATEGORY_PAGES[slug].keywords });
}
