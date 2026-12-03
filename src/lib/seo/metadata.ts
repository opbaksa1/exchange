import type { Metadata } from "next";
import { PAGE_DEFAULTS } from "@/lib/routes";
import { getSettings } from "@/lib/settings/cache";
import type { SiteSettings } from "@/lib/settings/types";
import { SITE_URL, assetUrl, normalizePath, pageUrl } from "@/lib/site-config";

const OG_SIZE = { width: 1200, height: 630 } as const;

/** 상대경로 에셋에 ?v=버전을 붙여 어드민에서 교체 시 캐시 무효화 */
function versioned(src: string, version: number): string {
  if (/^https?:\/\//i.test(src)) return src;
  return `${src}${src.includes("?") ? "&" : "?"}v=${version}`;
}

/** 빈 값이면 undefined, 아니면 버전 쿼리를 붙인 절대 URL */
function imageUrl(src: string | undefined, version: number): string | undefined {
  return src ? assetUrl(versioned(src, version)) : undefined;
}

function iconType(src: string): string | undefined {
  const ext = src.split("?")[0]?.split(".").pop()?.toLowerCase();
  return ext === "ico" ? "image/x-icon" : ext === "png" ? "image/png" : undefined;
}

function buildIcons(s: SiteSettings): Metadata["icons"] {
  const { favicon, appleTouchIcon } = s.branding;
  return {
    icon: favicon ? [{ url: versioned(favicon, s.version), type: iconType(favicon) }] : undefined,
    shortcut: favicon ? [versioned(favicon, s.version)] : undefined,
    apple: appleTouchIcon ? [{ url: versioned(appleTouchIcon, s.version) }] : undefined,
  };
}

function buildVerification(s: SiteSettings): Metadata["verification"] {
  const other: Record<string, string> = {};
  if (s.verification.naver) other["naver-site-verification"] = s.verification.naver;
  if (s.verification.bing) other["msvalidate.01"] = s.verification.bing;
  return {
    google: s.verification.google || undefined,
    other: Object.keys(other).length ? other : undefined,
  };
}

/** app/layout.tsx 의 generateMetadata 에서 사용 (사이트 전역 기본값) */
export async function generateRootMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const og = imageUrl(s.branding.ogImage, s.version);

  return {
    metadataBase: new URL(SITE_URL),
    applicationName: s.seo.siteName,
    title: { default: s.seo.defaultTitle, template: s.seo.titleTemplate },
    description: s.seo.description,
    keywords: s.seo.keywords,
    authors: [{ name: s.organization.name }],
    creator: s.organization.name,
    publisher: s.organization.name,
    // 주의: 루트에 alternates.canonical 을 두면 하위 페이지에 상속되므로 설정하지 않음
    openGraph: {
      type: "website",
      locale: s.seo.locale,
      siteName: s.seo.siteName,
      title: s.seo.defaultTitle,
      description: s.seo.description,
      images: og ? [{ url: og, ...OG_SIZE, alt: s.seo.siteName }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: s.seo.defaultTitle,
      description: s.seo.description,
      site: s.seo.twitterHandle,
      images: og ? [og] : undefined,
    },
    icons: buildIcons(s),
    verification: buildVerification(s),
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 },
    },
    formatDetection: { telephone: false, email: false, address: false },
  };
}

export interface PageSeoInput {
  path: string;
  title?: string;
  description?: string;
  keywords?: readonly string[];
  ogImage?: string;
  type?: "website" | "article";
  publishedTime?: string;
  modifiedTime?: string;
  noindex?: boolean;
}

/**
 * 각 page.tsx 의 generateMetadata 에서 사용.
 * 우선순위: 어드민 pageOverrides > 호출부 입력 > routes.ts PAGE_DEFAULTS > 사이트 기본값
 */
export async function buildPageMetadata(input: PageSeoInput): Promise<Metadata> {
  const s = await getSettings();
  const path = normalizePath(input.path);
  const def = PAGE_DEFAULTS[path];
  const ov = s.pageOverrides[path] ?? {};
  const isHome = path === "/";

  const rawTitle = ov.title ?? input.title ?? def?.title;
  const description = ov.description ?? input.description ?? def?.description ?? s.seo.description;
  const keywords = [...(ov.keywords ?? input.keywords ?? def?.keywords ?? s.seo.keywords)];
  const noindex = ov.noindex ?? input.noindex ?? false;
  const image = imageUrl(ov.ogImage || input.ogImage || s.branding.ogImage, s.version);
  const url = pageUrl(path);

  const socialTitle = !rawTitle
    ? s.seo.defaultTitle
    : isHome
      ? rawTitle
      : s.seo.titleTemplate.replace("%s", rawTitle);

  return {
    title: !rawTitle ? { absolute: s.seo.defaultTitle } : isHome ? { absolute: rawTitle } : rawTitle,
    description,
    keywords,
    alternates: { canonical: url },
    robots: noindex ? { index: false, follow: true } : undefined,
    openGraph: {
      type: input.type ?? "website",
      locale: s.seo.locale,
      siteName: s.seo.siteName,
      url,
      title: socialTitle,
      description,
      images: image ? [{ url: image, ...OG_SIZE, alt: socialTitle }] : undefined,
      ...(input.type === "article"
        ? { publishedTime: input.publishedTime, modifiedTime: input.modifiedTime ?? input.publishedTime }
        : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: socialTitle,
      description,
      site: s.seo.twitterHandle,
      images: image ? [image] : undefined,
    },
  };
}
