import { EVENT, TELEGRAM_ID } from "@/lib/contact";
import type { SiteSettings } from "./types";

export const DEFAULT_SETTINGS: SiteSettings = {
  version: 1,
  updatedAt: "2026-12-03T00:00:00.000Z",
  seo: {
    siteName: "선물거래소",
    titleTemplate: "%s | 선물거래소",
    defaultTitle: "선물거래소 - 해외선물·코인선물·나스닥선물 거래소 정보 가이드",
    description:
      "해외선물, 코인선물, 나스닥선물, 주식 레버리지까지 거래소별 수수료·증거금·리스크 정보를 한곳에서 비교하는 선물거래 정보 플랫폼입니다.",
    keywords: ["선물거래소", "해외선물", "코인선물", "나스닥선물", "주식 레버리지 거래소"],
    locale: "ko_KR",
  },
  branding: {
    favicon: "",
    appleTouchIcon: "",
    logo: "",
    ogImage: "",
  },
  verification: {},
  organization: {
    name: "선물거래소",
    sameAs: [],
  },
  injection: { head: "", bodyStart: "", footer: "", enabled: { head: true, bodyStart: true, footer: true } },
  remote: {
    enabled: true,
    amount: EVENT.amount,
    title: EVENT.title,
    code: EVENT.code,
    summary: EVENT.summary,
    disclaimer: EVENT.disclaimer,
    telegramId: TELEGRAM_ID,
  },
  pageOverrides: {},
  sitemap: {
    status: "fresh",
    lastGeneratedAt: "2026-12-03T00:00:00.000Z",
    lastChangedAt: null,
    urlCount: 0,
    extraPaths: [],
    excludedPaths: [],
  },
};
