import type { SiteSettings } from "@/lib/settings/types";
import { SITE_URL, assetUrl, pageUrl } from "@/lib/site-config";

export type JsonLdNode = Record<string, unknown>;

export const ORG_ID = `${SITE_URL}/#organization`;
export const WEBSITE_ID = `${SITE_URL}/#website`;

export function jsonLdGraph(...nodes: (JsonLdNode | undefined | null)[]): JsonLdNode {
  return { "@context": "https://schema.org", "@graph": nodes.filter(Boolean) };
}

export function organizationNode(s: SiteSettings): JsonLdNode {
  const logo = assetUrl(s.branding.logo);
  return {
    "@type": "Organization",
    "@id": ORG_ID,
    name: s.organization.name,
    url: `${SITE_URL}/`,
    logo: logo ? { "@type": "ImageObject", url: logo } : undefined,
    sameAs: s.organization.sameAs.length ? s.organization.sameAs : undefined,
    contactPoint: s.organization.contactEmail
      ? { "@type": "ContactPoint", contactType: "customer support", email: s.organization.contactEmail, availableLanguage: "ko" }
      : undefined,
  };
}

export function websiteNode(s: SiteSettings): JsonLdNode {
  return {
    "@type": "WebSite",
    "@id": WEBSITE_ID,
    url: `${SITE_URL}/`,
    name: s.seo.siteName,
    description: s.seo.description,
    inLanguage: "ko-KR",
    publisher: { "@id": ORG_ID },
    // 사이트 내 검색 기능이 생기면 potentialAction(SearchAction) 추가
  };
}

/** layout.tsx 전역 삽입용 (Organization + WebSite) */
export function globalGraph(s: SiteSettings): JsonLdNode {
  return jsonLdGraph(organizationNode(s), websiteNode(s));
}

export interface Crumb {
  name: string;
  path: string;
}

export function breadcrumbNode(items: Crumb[]): JsonLdNode {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.name,
      item: pageUrl(it.path),
    })),
  };
}

export function webPageNode(opts: { path: string; name: string; description: string; type?: "WebPage" | "CollectionPage" }): JsonLdNode {
  const url = pageUrl(opts.path);
  return {
    "@type": opts.type ?? "WebPage",
    "@id": `${url}#webpage`,
    url,
    name: opts.name,
    description: opts.description,
    inLanguage: "ko-KR",
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export interface ArticleInput {
  path: string;
  title: string;
  description: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
}

/** 블로그 글: 정보성 Article. 날짜가 없으면 필드를 생략(가짜 날짜 금지) */
export function articleNode(a: ArticleInput): JsonLdNode {
  const url = pageUrl(a.path);
  const image = assetUrl(a.image);
  return {
    "@type": "Article",
    "@id": `${url}#article`,
    headline: a.title.slice(0, 110),
    description: a.description,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    inLanguage: "ko-KR",
    image: image ? [image] : undefined,
    datePublished: a.datePublished,
    dateModified: a.dateModified ?? a.datePublished,
    author: { "@id": ORG_ID },
    publisher: { "@id": ORG_ID },
    isPartOf: { "@id": WEBSITE_ID },
  };
}

export interface FinancialProductInput {
  path: string;
  name: string;
  description: string;
  category: string;
}

/** 카테고리(해외선물/코인선물/주식 레버리지 등) 정보성 페이지. 가격/오퍼는 포함하지 않음 */
export function financialProductNode(p: FinancialProductInput): JsonLdNode {
  const url = pageUrl(p.path);
  return {
    "@type": "FinancialProduct",
    "@id": `${url}#product`,
    name: p.name,
    description: p.description,
    url,
    category: p.category,
    inLanguage: "ko-KR",
    areaServed: { "@type": "Country", name: "KR" },
    provider: { "@id": ORG_ID },
    mainEntityOfPage: { "@id": `${url}#webpage` },
  };
}

export function faqNode(items: { q: string; a: string }[]): JsonLdNode | undefined {
  if (!items.length) return undefined;
  return {
    "@type": "FAQPage",
    mainEntity: items.map((i) => ({
      "@type": "Question",
      name: i.q,
      acceptedAnswer: { "@type": "Answer", text: i.a },
    })),
  };
}
