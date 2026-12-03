export type SitemapStatus = "fresh" | "stale";

export interface PageSeoOverride {
  title?: string;
  description?: string;
  keywords?: string[];
  ogImage?: string;
  noindex?: boolean;
}

export interface SiteSettings {
  /** 저장 시마다 +1. 파비콘/OG 캐시 버스팅에 사용 */
  version: number;
  updatedAt: string;

  seo: {
    siteName: string;
    /** 예: "%s | 선물거래소" */
    titleTemplate: string;
    /** 홈 및 title 미지정 페이지의 기본 타이틀 */
    defaultTitle: string;
    description: string;
    keywords: string[];
    locale: string; // ko_KR
    twitterHandle?: string;
  };

  /** 업로드 이미지는 /uploads/... 상대경로 또는 외부 절대 URL */
  branding: {
    favicon: string;
    appleTouchIcon: string;
    logo: string;
    ogImage: string;
  };

  verification: {
    google?: string;
    naver?: string;
    bing?: string;
  };

  organization: {
    name: string;
    contactEmail?: string;
    sameAs: string[];
  };

  /** 어드민이 입력하는 커스텀 HTML (신뢰된 관리자 전용) */
  injection: {
    /** <head> 안: meta/link/script/style/noscript */
    head: string;
    /** <body> 시작 직후: GTM noscript 등 */
    bodyStart: string;
    /** </body> 직전: 푸터 스크립트/마크업 */
    footer: string;
    /** 탭별 활성/비활성 (비활성이면 코드는 보존하되 렌더하지 않음) */
    enabled: { head: boolean; bodyStart: boolean; footer: boolean };
  };

  /** 플로팅 이벤트 리모컨 */
  remote: {
    enabled: boolean;
    amount: string;
    title: string;
    code: string;
    summary: string;
    disclaimer: string;
    telegramId: string;
  };

  /** key = 정규화된 경로 (예: "/stock-leverage/") */
  pageOverrides: Record<string, PageSeoOverride>;

  sitemap: {
    status: SitemapStatus;
    lastGeneratedAt: string;
    lastChangedAt: string | null;
    urlCount: number;
    /** 코드 레지스트리 외에 어드민이 추가한 경로 */
    extraPaths: string[];
    /** 사이트맵에서 제외할 경로 */
    excludedPaths: string[];
  };
}

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends Array<infer U>
    ? U[]
    : T[K] extends object
      ? DeepPartial<T[K]>
      : T[K];
};
