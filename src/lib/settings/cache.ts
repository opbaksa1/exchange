import "server-only";
import { unstable_cache } from "next/cache";
import { DEFAULT_SETTINGS } from "./defaults";
import { deepMerge } from "./merge";
import { getStore } from "./store";
import type { SiteSettings } from "./types";

export const SETTINGS_TAG = "site-settings";

/** 캐시 우회: 어드민 저장 직전 최신 상태 읽기용 */
export async function readSettingsFresh(): Promise<SiteSettings> {
  const raw = await getStore().read();
  return deepMerge(DEFAULT_SETTINGS, raw ?? {});
}

/**
 * 렌더링 경로(layout/metadata/sitemap)에서 사용하는 캐시된 읽기.
 * 어드민 저장 시 revalidateTag(SETTINGS_TAG)로 즉시 무효화됩니다.
 * (revalidate 3600초는 외부에서 파일을 직접 수정한 경우의 안전장치)
 */
export const getSettings = unstable_cache(readSettingsFresh, ["site-settings-v1"], {
  tags: [SETTINGS_TAG],
  revalidate: 3600,
});
