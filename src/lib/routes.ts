/**
 * 사이트맵/정적 생성의 단일 소스(Single Source of Truth).
 * 기존 사이트 URL 31개(홈 1 + 카테고리 5 + 블로그 인덱스 1 + 블로그 24)를 전부 포함합니다.
 */
import { normalizePath } from "./site-config";

export type ChangeFreq = "always" | "hourly" | "daily" | "weekly" | "monthly" | "yearly" | "never";

export interface RouteDef {
  path: string;
  changeFrequency: ChangeFreq;
  priority: number;
}

/** 기존 블로그 24개 슬러그 */
export const BLOG_SLUGS = [
  "binance-exchange-guide",
  "crypto-exchange-rankings",
  "defi-coins",
  "triangle-consolidation",
  "binance-signup",
  "upbit-to-binance-transfer",
  "kimchi-premium",
  "mexc-fee-discount",
  "tradingview-indicators",
  "dead-cat-bounce",
  "okx-kyc-verification",
  "paper-trading-sites",
  "momentum-indicator",
  "price-deviation-indicator",
  "binance-charting",
  "bollinger-bands",
  "rsi-settings",
  "metamask-wallet-setup",
  "bitget-exchange",
  "bingx-exchange",
  "binance-futures-fees",
  "funding-rate",
  "crypto-trading-bots",
  "inverse-head-and-shoulders",
] as const;

// 컴파일 타임 검증: 슬러그가 24개가 아니면 타입 에러 (누락/중복 추가 방지)
const _blogCountCheck: 24 = BLOG_SLUGS.length;
void _blogCountCheck;

export type BlogSlug = (typeof BLOG_SLUGS)[number];

/** 카테고리(랜딩) 페이지. title/description/keywords는 기본값이며 어드민 pageOverrides가 우선합니다. */
export const CATEGORY_PAGES = {
  "overseas-futures": {
    name: "해외선물",
    title: "해외선물 거래소 비교 가이드",
    description:
      "해외선물 거래소의 구조, 증거금·수수료 체계, 거래 시간과 리스크 관리 기준을 정리한 정보 가이드입니다.",
    keywords: ["해외선물", "해외선물 거래소", "해외선물 수수료", "해외선물 증거금"],
  },
  "coin-futures": {
    name: "코인선물",
    title: "코인선물 거래소 비교·이용 가이드",
    description:
      "코인선물 거래소별 수수료, 펀딩비, 레버리지 구조와 이용 시 유의할 점을 비교 정리했습니다.",
    keywords: ["코인선물", "코인선물 거래소", "암호화폐 선물", "펀딩비", "레버리지"],
  },
  "nasdaq-futures": {
    name: "나스닥선물",
    title: "나스닥선물 거래 가이드",
    description:
      "나스닥 100 선물(NQ/MNQ)의 계약 사양, 거래 시간, 증거금과 변동성 관리 방법을 안내합니다.",
    keywords: ["나스닥선물", "나스닥100 선물", "NQ 선물", "MNQ"],
  },
  "private-futures": {
    name: "사설선물",
    title: "사설선물이란? 구조와 법적 위험, 이용 전 확인할 유의사항",
    description: "사설선물의 구조와 제도권 거래소와의 차이, 법적·자금 위험, 피해 예방 체크리스트와 신고 방법을 정리한 정보 페이지입니다.",
    keywords: ["사설선물", "사설선물 위험", "사설선물 구조", "불법 선물거래 신고"],
  },
  "stock-leverage": {
    name: "주식 레버리지",
    title: "삼성전자·하이닉스 레버리지 거래 가이드 | 주식 레버리지 거래소",
    description:
      "삼성전자 레버리지, 하이닉스 레버리지 등 주식 레버리지 상품의 구조와 주식 레버리지 거래소 이용 시 확인할 비용·리스크를 정리했습니다.",
    keywords: ["삼성전자 레버리지", "하이닉스 레버리지", "주식 레버리지 거래소", "주식 레버리지", "레버리지 거래"],
  },
} as const;

export type CategorySlug = keyof typeof CATEGORY_PAGES;
export const CATEGORY_SLUGS = Object.keys(CATEGORY_PAGES) as CategorySlug[];

export const BLOG_INDEX = {
  title: "선물거래 블로그 - 거래소 가이드·보조지표·트레이딩 전략",
  description: "거래소 이용 가이드, 보조지표 설정, 차트 패턴, 수수료 비교 등 선물거래 정보 콘텐츠 모음입니다.",
  keywords: ["선물거래 블로그", "거래소 가이드", "보조지표", "차트 패턴"],
} as const;

/** 사이트맵 순서: 메인/카테고리 → 블로그 인덱스 → 신규 stock-leverage → 블로그 24개 */
export const ALL_ROUTES: readonly RouteDef[] = [
  { path: "/", changeFrequency: "daily", priority: 1.0 },
  { path: "/overseas-futures/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/coin-futures/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/nasdaq-futures/", changeFrequency: "weekly", priority: 0.9 },
  { path: "/private-futures/", changeFrequency: "weekly", priority: 0.8 },
  { path: "/blogs/", changeFrequency: "daily", priority: 0.8 },
  { path: "/stock-leverage/", changeFrequency: "weekly", priority: 0.9 },
  ...BLOG_SLUGS.map((slug) => ({
    path: `/blogs/${slug}/`,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  })),
];

/** 페이지별 기본 SEO (어드민 pageOverrides < 이 값보다 우선) */
export const PAGE_DEFAULTS: Record<
  string,
  { title?: string; description?: string; keywords?: readonly string[] }
> = {
  "/blogs/": BLOG_INDEX,
  ...Object.fromEntries(
    CATEGORY_SLUGS.map((slug) => [normalizePath(slug), CATEGORY_PAGES[slug]]),
  ),
};
