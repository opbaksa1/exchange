import "server-only";
import { unstable_cache } from "next/cache";
import { EMPTY_OVERRIDES, type ContentOverrides } from "@/content/overrides-types";
import { getContentStore } from "./settings/store";

export const CONTENT_TAG = "site-content";

export async function readContentFresh(): Promise<ContentOverrides> {
  const raw = await getContentStore<Partial<ContentOverrides>>().read();
  return { posts: raw?.posts ?? {}, categories: raw?.categories ?? {} };
}

/** 렌더링 경로용 캐시된 읽기. 어드민 저장 시 revalidateTag(CONTENT_TAG) 로 무효화 */
export const getContentOverrides = unstable_cache(readContentFresh, ["site-content-v1"], {
  tags: [CONTENT_TAG],
  revalidate: 3600,
});

export { EMPTY_OVERRIDES };
