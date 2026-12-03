export interface NavItem { href: string; label: string; sub?: string }

export const NAV_ITEMS: NavItem[] = [
  { href: "/overseas-futures/", label: "해외선물", sub: "CME 등 해외 파생상품" },
  { href: "/coin-futures/", label: "코인선물", sub: "무기한 선물·마진·청산" },
  { href: "/nasdaq-futures/", label: "나스닥선물", sub: "NQ·MNQ 계약 사양" },
  { href: "/stock-leverage/", label: "주식 레버리지", sub: "삼성전자·하이닉스" },
  { href: "/private-futures/", label: "사설선물", sub: "구조·유의사항" },
  { href: "/blogs/", label: "블로그", sub: "거래소 가이드·지표" },
];
