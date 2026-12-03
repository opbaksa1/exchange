"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { clearFailures, isLocked, recordFailure } from "@/lib/auth/rate-limit";
import { clientIp, isAdminSession } from "@/lib/auth/guard";
import { COOKIE_SECURE, SESSION_COOKIE, SESSION_TTL_SECONDS, adminConfigured, createSessionToken, verifyPassword } from "@/lib/auth/session";
import { resetCategoryOverride, resetPostOverride, saveCategoryOverride, savePostOverride } from "@/lib/content-service";
import { lintHtml } from "@/lib/html-lint";
import { readSettingsFresh } from "@/lib/settings/cache";
import { refreshSitemap, updateSettings } from "@/lib/settings/service";
import { DEFAULT_SETTINGS } from "@/lib/settings/defaults";
import { deleteUpload, saveUpload, UploadError } from "@/lib/uploads";

/** 서버 런타임에 따라 File 클래스가 다를 수 있어 duck typing 으로 판별 */
function asFile(v: FormDataEntryValue | null): File | null {
  return v && typeof v === "object" && typeof (v as File).arrayBuffer === "function" && typeof (v as File).name === "string" ? (v as File) : null;
}

export type ActionResult<T = undefined> = { ok: true; message: string; data?: T } | { ok: false; message: string };
export type LoginState = { error?: string };

/** 모든 보호 액션의 공통 진입점: 세션 검증 + 예외를 사용자 메시지로 변환 */
async function run<T = undefined>(fn: () => Promise<{ message: string; data?: T }>): Promise<ActionResult<T>> {
  if (!(await isAdminSession())) return { ok: false, message: "로그인이 만료되었습니다. 페이지를 새로고침해 다시 로그인하세요." };
  try {
    return { ok: true, ...(await fn()) };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : "알 수 없는 오류가 발생했습니다." };
  }
}

/* ───────────── 인증 ───────────── */

export async function loginAction(_prev: LoginState, fd: FormData): Promise<LoginState> {
  if (!adminConfigured()) return { error: "서버에 ADMIN_PASSWORD(10자 이상) / ADMIN_SESSION_SECRET(32자 이상) 환경변수가 설정되지 않았습니다." };
  const ip = await clientIp();
  if (isLocked(ip)) return { error: "로그인 시도가 너무 많습니다. 15분 후 다시 시도하세요." };

  await new Promise((r) => setTimeout(r, 400)); // 무차별 대입 속도 저하
  if (!verifyPassword(String(fd.get("password") ?? ""))) {
    recordFailure(ip);
    return { error: "비밀번호가 올바르지 않습니다." };
  }
  clearFailures(ip);
  (await cookies()).set(SESSION_COOKIE, createSessionToken(), {
    httpOnly: true, secure: COOKIE_SECURE, sameSite: "lax", path: "/", maxAge: SESSION_TTL_SECONDS,
  });
  redirect("/admin/");
}

export async function logoutAction(): Promise<void> {
  (await cookies()).set(SESSION_COOKIE, "", { httpOnly: true, secure: COOKIE_SECURE, sameSite: "lax", path: "/", maxAge: 0 });
  redirect("/admin/login/");
}

/* ───────────── 기본 정보 / 브랜드 ───────────── */

export async function saveBasicAction(v: { siteName: string; defaultTitle: string; description: string }) {
  return run(async () => {
    const siteName = v.siteName.trim();
    await updateSettings({
      seo: { siteName, titleTemplate: `%s | ${siteName}`, defaultTitle: v.defaultTitle.trim(), description: v.description.trim() },
      organization: { name: siteName },
    });
    return { message: "기본 정보를 저장했습니다. 사이트 메타데이터에 즉시 반영됩니다." };
  });
}

type BrandKind = "favicon" | "og";
const FIELD: Record<BrandKind, "favicon" | "ogImage"> = { favicon: "favicon", og: "ogImage" };

const ownedBrandFile = (url: string, kind: BrandKind) => new RegExp(`^/uploads/${kind === "og" ? "o" : "f"}-[0-9a-f]{16}\\.[a-z]+$`).test(url);

export async function uploadBrandAction(fd: FormData) {
  return run<{ url: string; warnings: string[] }>(async () => {
    const kind = fd.get("kind") as BrandKind;
    if (kind !== "favicon" && kind !== "og")  throw new Error("잘못된 요청입니다.");
    const file = asFile(fd.get("file"));
    if (!file || file.size === 0) throw new Error("파일을 선택하세요.");

    const saved = await saveUpload(kind, Buffer.from(await file.arrayBuffer()), file.name);
    const old = (await readSettingsFresh()).branding[FIELD[kind]];
    await updateSettings({ branding: { [FIELD[kind]]: saved.url } });
    if (old && old !== saved.url && ownedBrandFile(old, kind)) await deleteUpload(old, kind).catch(() => undefined); // 교체 시 이전 파일 정리

    const warnings: string[] = [];
    if (kind === "og" && (saved.width !== 1200 || saved.height !== 630)) warnings.push(`권장 크기 1200×630과 다릅니다. (현재 ${saved.width ?? "?"}×${saved.height ?? "?"})`);
    if (kind === "favicon" && saved.width && saved.height && saved.width !== saved.height) warnings.push("정사각형 이미지를 권장합니다.");
    if (kind === "favicon" && saved.width && saved.width < 32) warnings.push("32×32 이상 해상도를 권장합니다.");
    return { message: `${kind === "og" ? "대표 이미지를" : "파비콘을"} 저장했습니다.`, data: { url: saved.url, warnings } };
  });
}

export async function deleteBrandAction(kind: BrandKind) {
  return run(async () => {
    if (kind !== "favicon" && kind !== "og")  throw new Error("잘못된 요청입니다.");
    const old = (await readSettingsFresh()).branding[FIELD[kind]];
    await updateSettings({ branding: { [FIELD[kind]]: "" } });
    if (old && ownedBrandFile(old, kind)) await deleteUpload(old, kind).catch(() => undefined);
    return { message: "삭제했습니다. 이미지가 없으면 메타 태그에서 제외됩니다." };
  });
}

/* ───────────── SEO / 사이트맵 ───────────── */

export async function saveSeoAction(v: {
  keywords: string[]; google: string; naver: string; bing: string; twitterHandle: string; extraPaths: string[]; excludedPaths: string[];
}) {
  return run(async () => {
    const keywords = [...new Set(v.keywords.map((k) => k.trim()).filter(Boolean))];
    await updateSettings({
      seo: { keywords, twitterHandle: v.twitterHandle.trim() || undefined },
      verification: { google: v.google.trim(), naver: v.naver.trim(), bing: v.bing.trim() },
      sitemap: { extraPaths: v.extraPaths.filter(Boolean), excludedPaths: v.excludedPaths.filter(Boolean) },
    });
    return { message: `검색 노출 설정을 저장했습니다. (키워드 ${keywords.length}개) 사이트맵 반영은 '사이트맵 갱신'을 눌러 주세요.` };
  });
}

export async function refreshSitemapAction() {
  return run<{ lastGeneratedAt: string; urlCount: number; status: string }>(async () => {
    const s = await refreshSitemap();
    return {
      message: `사이트맵을 갱신했습니다. (URL ${s.sitemap.urlCount}개)`,
      data: { lastGeneratedAt: s.sitemap.lastGeneratedAt, urlCount: s.sitemap.urlCount, status: s.sitemap.status },
    };
  });
}

/* ───────────── HTML 태그 삽입 ───────────── */

type Tab = "head" | "bodyStart" | "footer";
const TABS: Tab[] = ["head", "bodyStart", "footer"];

export async function saveInjectionAction(v: { tab: Tab; html: string; enabled: boolean }) {
  return run(async () => {
    if (!TABS.includes(v.tab)) throw new Error("잘못된 탭입니다.");
    const { errors } = lintHtml(v.html);
    if (errors.length) throw new Error(`저장할 수 없습니다: ${errors.join(" / ")}`);
    await updateSettings({ injection: { [v.tab]: v.html, enabled: { [v.tab]: v.enabled } } });
    return { message: `${v.tab} 코드를 저장했습니다. (${v.enabled ? "활성" : "비활성"})` };
  });
}

export async function resetInjectionAction(tab: Tab) {
  return run(async () => {
    if (!TABS.includes(tab)) throw new Error("잘못된 탭입니다.");
    await updateSettings({ injection: { [tab]: "", enabled: { [tab]: true } } });
    return { message: "코드를 초기화했습니다." };
  });
}

/* ───────────── 리모컨 ───────────── */

export async function saveRemoteAction(v: {
  enabled: boolean; amount: string; title: string; code: string; summary: string; disclaimer: string; telegramId: string;
}) {
  return run(async () => {
    await updateSettings({
      remote: {
        enabled: v.enabled, amount: v.amount.trim(), title: v.title.trim(), code: v.code.trim(),
        summary: v.summary.trim(), disclaimer: v.disclaimer.trim(), telegramId: v.telegramId.trim().replace(/^@/, ""),
      },
    });
    return { message: "리모컨 설정을 저장했습니다. 모든 페이지에 즉시 반영됩니다." };
  });
}

export async function resetRemoteAction() {
  return run(async () => {
    await updateSettings({ remote: DEFAULT_SETTINGS.remote });
    return { message: "기본값(100 USDT / GET100 / sbs999)으로 되돌렸습니다." };
  });
}

/* ───────────── 일반 이미지 ───────────── */

export async function uploadMediaAction(fd: FormData) {
  return run<{ urls: string[] }>(async () => {
    const files = fd.getAll("file").map(asFile).filter((f): f is File => f !== null && f.size > 0);
    if (!files.length) throw new Error("파일을 선택하세요.");
    if (files.length > 10) throw new Error("한 번에 최대 10개까지 업로드할 수 있습니다.");
    const urls: string[] = [];
    for (const f of files) {
      try {
        urls.push((await saveUpload("media", Buffer.from(await f.arrayBuffer()), f.name)).url);
      } catch (e) {
        throw new Error(`${f.name}: ${e instanceof UploadError ? e.message : "업로드 실패"}${urls.length ? ` (앞선 ${urls.length}개는 저장됨)` : ""}`);
      }
    }
    return { message: `${urls.length}개 이미지를 업로드했습니다.`, data: { urls } };
  });
}

export async function deleteMediaAction(name: string) {
  return run(async () => {
    await deleteUpload(name, "media");
    return { message: "삭제했습니다. 본문에서 이 URL을 쓰던 곳은 이미지가 깨집니다." };
  });
}

/* ───────────── 콘텐츠 ───────────── */

export async function savePostAction(slug: string, payload: Record<string, unknown>) {
  return run(async () => { await savePostOverride(slug, payload); return { message: "글을 저장했습니다. 사이트에 즉시 반영됩니다." }; });
}
export async function resetPostAction(slug: string) {
  return run(async () => { await resetPostOverride(slug); return { message: "코드 기본 콘텐츠로 되돌렸습니다." }; });
}
export async function saveCategoryAction(slug: string, payload: Record<string, unknown>) {
  return run(async () => { await saveCategoryOverride(slug, payload); return { message: "페이지를 저장했습니다. 사이트에 즉시 반영됩니다." }; });
}
export async function resetCategoryAction(slug: string) {
  return run(async () => { await resetCategoryOverride(slug); return { message: "코드 기본 콘텐츠로 되돌렸습니다." }; });
}
