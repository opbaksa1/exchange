import "server-only";
import { revalidatePath, revalidateTag } from "next/cache";
import { getSitemapEntries } from "@/lib/sitemap";
import { normalizePath } from "@/lib/site-config";
import { readSettingsFresh, SETTINGS_TAG } from "./cache";
import { deepMerge } from "./merge";
import { getStore } from "./store";
import type { DeepPartial, SiteSettings } from "./types";

/** 어드민이 바꿀 수 있는 필드만 허용 (version/updatedAt/sitemap.status 등은 서버 전용) */
export type SettingsPatch = DeepPartial<
  Pick<SiteSettings, "seo" | "branding" | "verification" | "organization" | "injection" | "pageOverrides" | "remote">
> & { sitemap?: Partial<Pick<SiteSettings["sitemap"], "extraPaths" | "excludedPaths">> };

const MAX_INJECTION_BYTES = 100_000;

// 동시 저장 레이스 방지용 직렬화 큐 (단일 프로세스 기준; 다중 인스턴스는 DB 락/낙관적 버전 사용)
let queue: Promise<unknown> = Promise.resolve();
function serial<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

const IMG_PATH = /^(\/uploads\/[fom]-[0-9a-f]{16}\.(png|jpg|webp|gif|ico)|https:\/\/\S+)?$/;
const TG_ID = /^[A-Za-z][A-Za-z0-9_]{4,31}$/;

function validate(patch: SettingsPatch) {
  const fail = (m: string): never => { throw new Error(m); };
  for (const key of ["head", "bodyStart", "footer"] as const) {
    const v = patch.injection?.[key];
    if (typeof v === "string" && Buffer.byteLength(v) > MAX_INJECTION_BYTES) fail(`injection.${key} 가 너무 큽니다 (최대 ${MAX_INJECTION_BYTES} bytes)`);
  }
  const seo = patch.seo;
  if (seo) {
    if (seo.siteName !== undefined && (seo.siteName.trim().length < 1 || seo.siteName.length > 40)) fail("사이트명은 1~40자여야 합니다.");
    if (seo.defaultTitle !== undefined && (seo.defaultTitle.trim().length < 1 || seo.defaultTitle.length > 120)) fail("기본 타이틀은 1~120자여야 합니다.");
    if (seo.description !== undefined && seo.description.length > 300) fail("사이트 설명은 300자 이하여야 합니다.");
    if (seo.keywords && (seo.keywords.length > 30 || seo.keywords.some((k) => !k || k.length > 40))) fail("키워드는 최대 30개, 각 40자 이하입니다.");
    if (seo.twitterHandle && !/^@?[A-Za-z0-9_]{1,15}$/.test(seo.twitterHandle)) fail("트위터 핸들 형식이 올바르지 않습니다.");
  }
  for (const [k, v] of Object.entries(patch.branding ?? {})) {
    if (typeof v === "string" && !IMG_PATH.test(v)) fail(`branding.${k} 경로가 올바르지 않습니다.`);
  }
  for (const [k, v] of Object.entries(patch.verification ?? {})) {
    if (typeof v === "string" && (v.length > 200 || /[<>"']/.test(v))) fail(`verification.${k} 값이 올바르지 않습니다.`);
  }
  const r = patch.remote;
  if (r) {
    if (r.telegramId !== undefined && !TG_ID.test(r.telegramId)) fail("텔레그램 아이디는 영문으로 시작하는 5~32자(영문·숫자·_)여야 합니다.");
    if (r.code !== undefined && !/^[A-Za-z0-9_-]{0,40}$/.test(r.code)) fail("가입코드는 영문·숫자·-·_ 40자 이하입니다.");
    if (r.title !== undefined && (r.title.trim().length < 1 || r.title.length > 60)) fail("이벤트 제목은 1~60자입니다.");
    if (r.amount !== undefined && r.amount.length > 30) fail("금액 표기는 30자 이하입니다.");
    if (r.summary !== undefined && r.summary.length > 200) fail("이벤트 설명은 200자 이하입니다.");
    if (r.disclaimer !== undefined && r.disclaimer.length > 200) fail("유의 문구는 200자 이하입니다.");
  }
  for (const [p, o] of Object.entries(patch.pageOverrides ?? {})) {
    if (!p.startsWith("/")) fail(`pageOverrides 경로가 올바르지 않습니다: ${p}`);
    if (o?.ogImage && !IMG_PATH.test(o.ogImage)) fail("페이지별 OG 이미지 경로가 올바르지 않습니다.");
  }
}

export function updateSettings(rawPatch: SettingsPatch): Promise<SiteSettings> {
  return serial(async () => {
    validate(rawPatch);
    const current = await readSettingsFresh();
    const now = new Date().toISOString();

    // 허용된 키만 병합
    const { seo, branding, verification, organization, injection, pageOverrides, sitemap, remote } = rawPatch;
    let next = deepMerge(current, { seo, branding, verification, organization, injection, remote });
    if (pageOverrides) {
      // 경로별 override는 통째로 교체(필드 삭제 가능하도록)
      next.pageOverrides = Object.fromEntries(
        Object.entries(pageOverrides).map(([p, v]) => [normalizePath(p), v ?? {}]),
      );
    }
    if (sitemap?.extraPaths) next.sitemap.extraPaths = sitemap.extraPaths.map(normalizePath);
    if (sitemap?.excludedPaths) next.sitemap.excludedPaths = sitemap.excludedPaths.map(normalizePath);

    next.version = current.version + 1;
    next.updatedAt = now;

    // 사이트맵에 영향을 주는 변경이면 stale 표시
    if (sitemap || pageOverrides) {
      next = { ...next, sitemap: { ...next.sitemap, status: "stale", lastChangedAt: now } };
    }

    await getStore().write(next);

    revalidateTag(SETTINGS_TAG);
    revalidatePath("/", "layout"); // layout/metadata 재생성
    if (rawPatch.verification || rawPatch.seo) revalidatePath("/robots.txt");
    return next;
  });
}

/** 사이트맵 재생성: 캐시 무효화 + 상태/URL 수 갱신 */
export function refreshSitemap(): Promise<SiteSettings> {
  return serial(async () => {
    const current = await readSettingsFresh();
    const now = new Date().toISOString();
    const next: SiteSettings = {
      ...current,
      version: current.version + 1,
      updatedAt: now,
      sitemap: {
        ...current.sitemap,
        status: "fresh",
        lastGeneratedAt: now,
        urlCount: getSitemapEntries({ ...current, sitemap: { ...current.sitemap, lastGeneratedAt: now } }).length,
      },
    };
    await getStore().write(next);
    revalidateTag(SETTINGS_TAG);
    revalidatePath("/sitemap.xml");
    revalidatePath("/robots.txt");
    return next;
  });
}
