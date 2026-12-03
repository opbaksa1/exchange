import type { Metadata } from "next";
import { CategoryView } from "@/components/CategoryView";
import { categoryMetadata } from "@/lib/seo/category-metadata";

export async function generateMetadata(): Promise<Metadata> {
  return categoryMetadata("stock-leverage");
}

/** 삼성전자 레버리지·하이닉스 레버리지·주식 레버리지 거래소 콘텐츠는 어드민(콘텐츠 관리)에서 수정 */
export default function StockLeveragePage() {
  return <CategoryView slug="stock-leverage" />;
}
