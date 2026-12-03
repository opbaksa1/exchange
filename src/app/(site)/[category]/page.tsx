import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CategoryView } from "@/components/CategoryView";
import { categoryMetadata } from "@/lib/seo/category-metadata";
import { CATEGORY_SLUGS, type CategorySlug } from "@/lib/routes";

// dynamicParams 기본값(true) 유지: false 이면 어드민 저장 후 재검증된 동적 경로가 404 로 재생성됨.
// 허용되지 않는 값은 컴포넌트에서 notFound() 로 처리한다.

/** stock-leverage 는 전용 라우트(app/(site)/stock-leverage)가 처리 */
const GENERIC = CATEGORY_SLUGS.filter((s) => s !== "stock-leverage");

export function generateStaticParams() {
  return GENERIC.map((category) => ({ category }));
}

type Props = { params: Promise<{ category: string }> };
const isCategory = (s: string): s is CategorySlug => (GENERIC as string[]).includes(s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { category } = await params;
  return isCategory(category) ? categoryMetadata(category) : {};
}

export default async function CategoryPage({ params }: Props) {
  const { category } = await params;
  if (!isCategory(category)) notFound();
  return <CategoryView slug={category} />;
}
