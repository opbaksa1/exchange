"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/lib/nav";

export function NavLinks({ variant }: { variant: "desktop" | "mobile" }) {
  const pathname = usePathname() ?? "/";
  return (
    <>
      {NAV_ITEMS.map((n) => {
        const active = pathname.startsWith(n.href);
        const base = variant === "desktop" ? "px-3 py-2 text-sm rounded-md" : "block px-4 py-3 text-base border-b border-line/60";
        return (
          <Link
            key={n.href}
            href={n.href}
            aria-current={active ? "page" : undefined}
            className={`${base} transition-colors ${active ? "text-gold" : "text-mist hover:text-white"}`}
          >
            {n.label}
          </Link>
        );
      })}
    </>
  );
}
