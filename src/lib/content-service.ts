import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import type { CategoryContent } from "@/content/categories";
import type { CategoryOverride, ContentOverrides, PostOverride } from "@/content/overrides-types";
import type { Faq, Section } from "@/content/types";
import { CONTENT_TAG, readContentFresh } from "./content-cache";
import { BLOG_SLUGS, CATEGORY_SLUGS, type BlogSlug, type CategorySlug } from "./routes";
import { getContentStore } from "./settings/store";

let queue: Promise<unknown> = Promise.resolve();
const serial = <T>(fn: () => Promise<T>): Promise<T> => { const r = queue.then(fn, fn); queue = r.catch(() => undefined); return r; };

const fail = (m: string): never => { throw new Error(m); };
const str = (v: unknown, name: string, min: number, max: number): string => {
  const s = typeof v === "string" ? v.trim() : "";
  if (s.length < min || s.length > max) fail(`${name}: ${min}~${max}자로 입력하세요.`);
  return s;
};
const lines = (v: unknown, name: string, maxItems: number, maxLen: number): string[] => {
  if (!Array.isArray(v)) return fail(`${name}: 목록 형식이 아닙니다.`);
  const out = v.map((x) => String(x ?? "").trim()).filter(Boolean);
  if (out.length > maxItems || out.some((x) => x.length > maxLen)) fail(`${name}: 최대 ${maxItems}개, 항목당 ${maxLen}자입니다.`);
  return out;
};

export function parseSections(v: unknown, min = 1): Section[] {
  if (!Array.isArray(v) || v.length < min || v.length > 12) fail(`섹션은 ${min}~12개여야 합니다.`);
  return (v as Section[]).map((s, i) => {
    const heading = str(s?.heading, `섹션 ${i + 1} 제목`, 1, 80);
    const paragraphs = lines(s?.paragraphs, `섹션 ${i + 1} 본문`, 10, 2000);
    if (!paragraphs.length) fail(`섹션 ${i + 1}: 본문이 비어 있습니다.`);
    const bullets = s?.bullets ? lines(s.bullets, `섹션 ${i + 1} 목록`, 15, 200) : [];
    return bullets.length ? { heading, paragraphs, bullets } : { heading, paragraphs };
  });
}

export function parseFaq(v: unknown): Faq[] {
  if (!Array.isArray(v) || v.length > 12) return fail("FAQ는 최대 12개입니다.");
  return (v as Faq[]).filter((f) => f?.q?.trim() || f?.a?.trim()).map((f, i) => ({
    q: str(f.q, `FAQ ${i + 1} 질문`, 1, 200),
    a: str(f.a, `FAQ ${i + 1} 답변`, 1, 1000),
  }));
}

async function mutate(fn: (c: ContentOverrides) => void, paths: string[]) {
  return serial(async () => {
    const c = await readContentFresh();
    fn(c);
    await getContentStore<ContentOverrides>().write(c);
    revalidateTag(CONTENT_TAG);
    // 태그 무효화(콘텐츠 캐시) + 전체 레이아웃 재검증. 동적 경로를 trailing slash 로 개별 지정하면
    // dynamicParams=false 페이지가 404 로 재생성되는 문제가 있어 개별 경로 지정은 사용하지 않는다.
    void paths;
    revalidatePath("/", "layout");
  });
}

export async function savePostOverride(slug: string, payload: Record<string, unknown>) {
  if (!(BLOG_SLUGS as readonly string[]).includes(slug)) fail("존재하지 않는 글입니다.");
  const ov: PostOverride = {
    title: str(payload.title, "제목", 5, 120),
    description: str(payload.description, "메타 설명", 30, 200),
    summary: str(payload.summary, "요약", 10, 300),
    takeaways: lines(payload.takeaways, "핵심 요약", 6, 200),
    sections: parseSections(payload.sections, 2),
    faq: parseFaq(payload.faq),
  };
  await mutate((c) => { c.posts[slug as BlogSlug] = ov; }, [`/blogs/${slug}/`, "/blogs/"]);
}

export async function resetPostOverride(slug: string) {
  await mutate((c) => { delete c.posts[slug]; }, [`/blogs/${slug}/`, "/blogs/"]);
}

export function parseTable(v: unknown): CategoryContent["table"] {
  const t = v as { caption?: string; head?: string[]; rows?: string[][] };
  const caption = str(t?.caption, "표 제목", 1, 120);
  const head = lines(t?.head, "표 머리글", 6, 60);
  if (!head.length) fail("표 머리글이 비어 있습니다.");
  const rows = (t?.rows ?? []).map((r) => r.map((x) => String(x).trim())).filter((r) => r.some(Boolean));
  if (!rows.length || rows.length > 20) fail("표 행은 1~20개여야 합니다.");
  rows.forEach((r, i) => { if (r.length !== head.length) fail(`표 ${i + 1}번째 행의 칸 수(${r.length})가 머리글(${head.length})과 다릅니다.`); });
  return { caption, head, rows };
}

export async function saveCategoryOverride(slug: string, payload: Record<string, unknown>) {
  if (!(CATEGORY_SLUGS as string[]).includes(slug)) fail("존재하지 않는 카테고리입니다.");
  const ov: CategoryOverride = {
    metaTitle: str(payload.metaTitle, "메타 타이틀", 5, 120),
    metaDescription: str(payload.metaDescription, "메타 설명", 30, 200),
    h1: str(payload.h1, "H1 제목", 5, 120),
    lead: str(payload.lead, "리드 문구", 20, 500),
    sections: parseSections(payload.sections, 2),
    table: parseTable(payload.table),
    risks: lines(payload.risks, "리스크 항목", 8, 200),
    faq: parseFaq(payload.faq),
  };
  const h = payload.highlights as CategoryOverride["highlights"] | undefined;
  if (h) {
    ov.highlights = {
      afterSection: Math.min(Math.max(Number(h.afterSection) || 1, 1), ov.sections!.length),
      heading: str(h.heading, "하이라이트 제목", 1, 80),
      intro: str(h.intro ?? "", "하이라이트 설명", 0, 300),
      cards: (h.cards ?? []).map((c, i) => ({ title: str(c.title, `카드 ${i + 1} 제목`, 1, 60), points: lines(c.points, `카드 ${i + 1} 항목`, 8, 300) })),
    };
  }
  await mutate((c) => { c.categories[slug as CategorySlug] = ov; }, [`/${slug}/`]);
}

export async function resetCategoryOverride(slug: string) {
  await mutate((c) => { delete c.categories[slug]; }, [`/${slug}/`]);
}
