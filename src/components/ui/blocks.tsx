import Link from "next/link";
import type { ReactNode } from "react";
import type { Faq, Section } from "@/content/types";
import type { TableData } from "@/content/categories";
import { getSettings } from "@/lib/settings/cache";

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto max-w-6xl px-5 ${className}`}>{children}</div>;
}

export function Breadcrumbs({ items }: { items: { name: string; href?: string }[] }) {
  return (
    <nav aria-label="breadcrumb" className="text-sm text-mist">
      <ol className="flex flex-wrap items-center gap-2">
        {items.map((it, i) => (
          <li key={it.name} className="flex items-center gap-2">
            {it.href ? <Link href={it.href} className="hover:text-white">{it.name}</Link> : <span className="text-white/80">{it.name}</span>}
            {i < items.length - 1 && <span aria-hidden>/</span>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHero({ eyebrow, title, lead, children }: { eyebrow: string; title: string; lead: string; children?: ReactNode }) {
  return (
    <section className="border-b border-line bg-gradient-to-b from-panel/80 to-ink">
      <Container className="py-14 md:py-20">
        <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">{eyebrow}</p>
        <h1 className="mt-4 max-w-3xl text-3xl font-bold leading-tight tracking-tight md:text-4xl">{title}</h1>
        <p className="mt-5 max-w-3xl leading-relaxed text-mist">{lead}</p>
        {children}
      </Container>
    </section>
  );
}

export function ArticleSections({ sections, startIndex = 0 }: { sections: Section[]; startIndex?: number }) {
  return (
    <div className="space-y-12">
      {sections.map((s, i) => (
        <section key={s.heading} id={`s${startIndex + i + 1}`} className="scroll-mt-24">
          <h2 className="text-xl font-semibold text-white md:text-2xl">{s.heading}</h2>
          <div className="prose-fx mt-4">
            {s.paragraphs.map((p, j) => <p key={j}>{p}</p>)}
            {s.bullets && <ul>{s.bullets.map((b) => <li key={b}>{b}</li>)}</ul>}
          </div>
        </section>
      ))}
    </div>
  );
}

export function DataTable({ table }: { table: TableData }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-line">
      <table className="w-full min-w-[520px] text-left text-sm">
        <caption className="caption-top border-b border-line bg-panel px-4 py-3 text-left text-sm font-medium text-gold">{table.caption}</caption>
        <thead className="bg-panel/60 text-mist">
          <tr>{table.head.map((h) => <th key={h} scope="col" className="px-4 py-3 font-medium">{h}</th>)}</tr>
        </thead>
        <tbody>
          {table.rows.map((r) => (
            <tr key={r[0]} className="border-t border-line/70">
              {r.map((c, i) => <td key={i} className={`px-4 py-3 ${i === 0 ? "font-medium text-white" : "text-mist"}`}>{c}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function RiskNotice({ title = "리스크 체크", items }: { title?: string; items: string[] }) {
  return (
    <aside className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-5" aria-label={title}>
      <p className="text-sm font-semibold text-amber-300">{title}</p>
      <ul className="mt-3 space-y-2 text-sm leading-relaxed text-mist">
        {items.map((r) => <li key={r} className="flex gap-2"><span aria-hidden className="text-amber-300">•</span><span>{r}</span></li>)}
      </ul>
    </aside>
  );
}

export function FaqList({ items }: { items: Faq[] }) {
  return (
    <div className="divide-y divide-line rounded-xl border border-line">
      {items.map((f) => (
        <details key={f.q} className="group p-5">
          <summary className="cursor-pointer list-none font-medium text-white marker:content-none">
            <span className="mr-2 text-gold">Q.</span>{f.q}
          </summary>
          <p className="mt-3 leading-relaxed text-mist">{f.a}</p>
        </details>
      ))}
    </div>
  );
}

export function SectionTitle({ eyebrow, title, desc }: { eyebrow?: string; title: string; desc?: string }) {
  return (
    <div className="max-w-2xl">
      {eyebrow && <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">{eyebrow}</p>}
      <h2 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h2>
      {desc && <p className="mt-3 text-mist">{desc}</p>}
    </div>
  );
}

export function InfoCard({ href, title, desc, tag }: { href: string; title: string; desc: string; tag?: string }) {
  return (
    <Link href={href} className="group flex h-full flex-col rounded-xl border border-line bg-panel/60 p-5 transition-colors hover:border-gold/50">
      {tag && <span className="mb-3 w-fit rounded-full border border-emerald-400/30 px-2.5 py-0.5 text-xs text-emerald-300">{tag}</span>}
      <h3 className="font-semibold leading-snug text-white group-hover:text-gold">{title}</h3>
      <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-mist">{desc}</p>
    </Link>
  );
}

/** 페이지당 1회만 쓰는 차분한 상담 안내 (과도한 CTA 반복 금지) */
export async function ConsultPanel() {
  const { remote } = await getSettings();
  return (
    <section className="rounded-2xl border border-line bg-gradient-to-br from-panel to-ink p-7 md:p-9">
      <h2 className="text-xl font-semibold">궁금한 점이 있으신가요?</h2>
      <p className="mt-3 max-w-2xl leading-relaxed text-mist">
        거래소 선택, 계약 사양, 이벤트 지원 대상 여부 등 궁금한 내용은 텔레그램으로 문의하실 수 있습니다. 투자 판단을 대신하지는 않으며 정보 안내 중심으로 답변드립니다.
      </p>
      <a href={`https://t.me/${remote.telegramId}`} target="_blank" rel="noopener noreferrer"
         className="mt-5 inline-flex items-center rounded-lg bg-emerald-500 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-emerald-400">
        텔레그램 @{remote.telegramId} 문의
      </a>
    </section>
  );
}
