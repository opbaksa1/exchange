"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { logoutAction } from "@/app/(admin)/admin/actions";

const ITEMS = [
  { href: "/admin/", label: "기본 설정·브랜드" },
  { href: "/admin/seo/", label: "검색 노출·사이트맵" },
  { href: "/admin/html/", label: "HTML 태그 삽입" },
  { href: "/admin/remote/", label: "이벤트 리모컨" },
  { href: "/admin/images/", label: "이미지 관리" },
  { href: "/admin/content/", label: "콘텐츠 관리" },
];

export function AdminNav() {
  const path = usePathname() ?? "";
  return (
    <aside className="border-b border-line bg-panel/60 md:min-h-screen md:w-60 md:border-b-0 md:border-r">
      <div className="flex items-center justify-between px-5 py-4 md:block">
        <p className="font-semibold text-gold">선물거래소 어드민</p>
        <a href="/" target="_blank" rel="noopener" className="text-xs text-mist hover:text-white md:mt-1 md:block">사이트 열기 ↗</a>
      </div>
      <nav className="flex gap-1 overflow-x-auto px-3 pb-3 md:block md:space-y-1 md:pb-0">
        {ITEMS.map((i) => {
          const active = i.href === "/admin/" ? path === "/admin/" || path === "/admin" : path.startsWith(i.href);
          return (
            <Link key={i.href} href={i.href} aria-current={active ? "page" : undefined}
              className={`block whitespace-nowrap rounded-md px-3 py-2 text-sm ${active ? "bg-ink text-gold" : "text-mist hover:text-white"}`}>
              {i.label}
            </Link>
          );
        })}
      </nav>
      <form action={logoutAction} className="px-5 py-4">
        <button className="text-sm text-mist underline-offset-2 hover:text-white hover:underline">로그아웃</button>
      </form>
    </aside>
  );
}
