import type { Metadata } from "next";
import Link from "next/link";
import { ConsultPanel, Container, InfoCard, SectionTitle } from "@/components/ui/blocks";
import { getAllPostsResolved } from "@/lib/content-resolver";
import { CATEGORY_PAGES, type BlogSlug, type CategorySlug } from "@/lib/routes";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: "/" });
}

const MARKETS: CategorySlug[] = ["overseas-futures", "coin-futures", "nasdaq-futures", "stock-leverage", "private-futures"];
const FEATURED: BlogSlug[] = ["binance-futures-fees", "funding-rate", "rsi-settings", "bollinger-bands", "kimchi-premium", "binance-exchange-guide"];

const PRINCIPLES = [
  { t: "구조부터 이해", d: "상품의 계약 사양, 증거금, 청산 규칙을 먼저 확인합니다." },
  { t: "비용 전체 계산", d: "수수료·펀딩비·이자·슬리피지를 합산해 실제 비용을 봅니다." },
  { t: "손실 한도 우선", d: "수익 목표보다 허용 손실과 포지션 크기를 먼저 정합니다." },
];

export default async function HomePage() {
  const posts = await getAllPostsResolved();
  return (
    <main>
      <section className="border-b border-line bg-gradient-to-b from-panel/80 to-ink">
        <Container className="py-20 md:py-28">
          <p className="text-xs font-medium uppercase tracking-[0.25em] text-gold">Futures Research</p>
          <h1 className="mt-5 max-w-3xl text-4xl font-bold leading-tight tracking-tight md:text-5xl">
            선물거래, 구조를 알고 시작하는<br className="hidden md:block" /> 정보 플랫폼
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-mist">
            해외선물, 코인선물, 나스닥선물, 주식 레버리지까지 거래 구조와 비용, 위험 요소를 객관적으로 정리합니다.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/coin-futures/" className="rounded-lg bg-gold px-5 py-3 text-sm font-semibold text-ink hover:brightness-110">시장 안내 보기</Link>
            <Link href="/blogs/" className="rounded-lg border border-line px-5 py-3 text-sm text-white hover:border-gold/60">리서치 블로그</Link>
          </div>
        </Container>
      </section>

      <Container className="space-y-20 py-16">
        <section>
          <SectionTitle eyebrow="Markets" title="주요 시장 안내" desc="각 시장의 구조와 유의사항을 비교해 보세요." />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MARKETS.map((s) => (
              <InfoCard key={s} href={`/${s}/`} title={CATEGORY_PAGES[s].name} desc={CATEGORY_PAGES[s].description} />
            ))}
          </div>
        </section>

        <section>
          <SectionTitle eyebrow="Principles" title="이 사이트의 정보 원칙" />
          <div className="mt-8 grid gap-5 md:grid-cols-3">
            {PRINCIPLES.map((p, i) => (
              <div key={p.t} className="rounded-xl border border-line bg-panel/60 p-6">
                <p className="text-sm text-emerald-300">0{i + 1}</p>
                <h3 className="mt-2 font-semibold">{p.t}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mist">{p.d}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <SectionTitle eyebrow="Research" title="최신 리서치" desc="거래소 가이드부터 지표 해석까지." />
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURED.map((s) => {
              const p = posts.find((x) => x.slug === s)!;
              return <InfoCard key={s} href={`/blogs/${s}/`} title={p.title} desc={p.summary} tag={p.category} />;
            })}
          </div>
        </section>

        <ConsultPanel />
      </Container>
    </main>
  );
}
