import { readingMinutes } from "@/content/blog";
import { getPostResolved } from "./content-resolver";
import type { BlogSlug } from "./routes";

export interface PostMeta {
  slug: BlogSlug;
  title: string;
  description: string;
  datePublished?: string; // 기존 글의 실제 발행일을 알면 content 데이터에 추가
  dateModified?: string;
  image?: string;
  readingMinutes: number;
}

export async function getPostMeta(slug: BlogSlug): Promise<PostMeta> {
  const p = await getPostResolved(slug);
  return { slug, title: p.title, description: p.description, readingMinutes: readingMinutes(p) };
}
