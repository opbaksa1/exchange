import Link from "next/link";
import { NavLinks } from "./NavLinks";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
        <Link href="/" className="flex items-center gap-2" aria-label="선물거래소 홈">
          <span className="grid h-8 w-8 place-items-center rounded-md border border-gold/60 text-sm font-semibold text-gold">F</span>
          <span className="text-lg font-semibold tracking-tight">선물거래소</span>
        </Link>

        <nav aria-label="주요 메뉴" className="hidden items-center gap-1 lg:flex">
          <NavLinks variant="desktop" />
        </nav>

        {/* 모바일: JS 없이 동작하는 details 메뉴 */}
        <details className="group relative lg:hidden">
          <summary className="cursor-pointer list-none rounded-md border border-line px-3 py-2 text-sm text-mist">메뉴</summary>
          <nav aria-label="모바일 메뉴" className="absolute right-0 mt-2 w-60 overflow-hidden rounded-lg border border-line bg-panel shadow-xl">
            <NavLinks variant="mobile" />
          </nav>
        </details>
      </div>
    </header>
  );
}
