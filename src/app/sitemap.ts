import type { MetadataRoute } from "next";
import { getSitemapEntries } from "@/lib/sitemap";
import { getSettings } from "@/lib/settings/cache";

/**
 * https://xn--v69ap5s3zcl6hspa.com/sitemap.xml
 * 홈 1 + 카테고리 5(stock-leverage 포함) + 블로그 인덱스 1 + 블로그 24 = 31 URL (+ 어드민 추가 경로)
 * 어드민 저장/갱신 시 revalidatePath('/sitemap.xml') 로 재생성됩니다.
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  return getSitemapEntries(await getSettings());
}
