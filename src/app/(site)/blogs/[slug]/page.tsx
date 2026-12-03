import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleSections, Breadcrumbs, ConsultPanel, Container, FaqList, InfoCard, SectionTitle } from "@/components/ui/blocks";
import { readingMinutes } from "@/content/blog";
import { getPostResolved } from "@/lib/content-resolver";
import { BLOG_SLUGS, type BlogSlug } from "@/lib/routes";
import { articleNode, breadcrumbNode, faqNode, jsonLdGraph, webPageNode } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

// dynamicParams 기본값(true) 유지: false 이면 어드민 저장 후 재검증된 동적 경로가 404 로 재생성됨.
// 허용되지 않는 값은 컴포넌트에서 notFound() 로 처리한다.

export function generateStaticParams() {
  return BLOG_SLUGS.map((slug) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };
const isSlug = (s: string): s is BlogSlug => (BLOG_SLUGS as readonly string[]).includes(s);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  if (!isSlug(slug)) return {};
  const p = await getPostResolved(slug);
  return buildPageMetadata({ path: `/blogs/${slug}/`, title: p.title, description: p.description, type: "article" });
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  if (!isSlug(slug)) notFound();
  const p = await getPostResolved(slug);
  const path = `/blogs/${slug}/`;
  const related = await Promise.all(p.related.slice(0, 2).map((r) => getPostResolved(r)));

  return (
    <main>
      <JsonLd
        data={jsonLdGraph(
          webPageNode({ path, name: p.title, description: p.description }),
          articleNode({ path, title: p.title, description: p.description }),
          breadcrumbNode([{ name: "홈", path: "/" }, { name: "블로그", path: "/blogs/" }, { name: p.title, path }]),
          faqNode(p.faq),
        )}
      />
      <Container className="max-w-3xl py-12">
        <Breadcrumbs items={[{ name: "홈", href: "/" }, { name: "블로그", href: "/blogs/" }, { name: p.category }]} />
        <header className="mt-6">
          <p className="text-xs font-medium uppercase tracking-[0.2em] text-gold">{p.category} · {readingMinutes(p)}분 읽기</p>
          <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight">{p.title}</h1>
          <p className="mt-4 leading-relaxed text-mist">{p.summary}</p>
        </header>

        <div className="mt-8 rounded-xl border border-line bg-panel/60 p-5">
          <p className="text-sm font-semibold text-gold">핵심 요약</p>
          <ul className="mt-3 space-y-2 text-sm leading-relaxed text-mist">
            {p.takeaways.map((t) => <li key={t} className="flex gap-2"><span aria-hidden className="text-emerald-300">✓</span><span>{t}</span></li>)}
          </ul>
        </div>

        <nav aria-label="목차" className="mt-8 text-sm">
          <p className="font-semibold text-white">목차</p>
          <ol className="mt-2 list-decimal space-y-1 pl-5 text-mist">
            {p.sections.map((s, i) => <li key={s.heading}><a className="hover:text-gold" href={`#s${i + 1}`}>{s.heading}</a></li>)}
          </ol>
        </nav>

        <article className="mt-12"><ArticleSections sections={p.sections} /></article>

        <section className="mt-14">
          <SectionTitle title="자주 묻는 질문" />
          <div className="mt-5"><FaqList items={p.faq} /></div>
        </section>

        <p className="mt-10 rounded-lg border border-line p-4 text-xs leading-relaxed text-mist/80">
          본 글은 정보 제공 목적이며 투자 권유가 아닙니다. 수수료·정책·규제는 수시로 변경될 수 있으므로 공식 자료를 확인하세요.
        </p>

        <section className="mt-14">
          <SectionTitle title="함께 읽으면 좋은 글" />
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {related.map((rp) => <InfoCard key={rp.slug} href={`/blogs/${rp.slug}/`} title={rp.title} desc={rp.summary} tag={rp.category} />)}
          </div>
        </section>
        <div className="mt-14"><ConsultPanel /></div>
      </Container>
    </main>
  );
}
