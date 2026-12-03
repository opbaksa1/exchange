import { JsonLd } from "@/components/seo/JsonLd";
import { ArticleSections, Breadcrumbs, ConsultPanel, Container, DataTable, FaqList, PageHero, RiskNotice, SectionTitle } from "@/components/ui/blocks";
import { getAllPostsResolved, getCategoryResolved } from "@/lib/content-resolver";
import { CATEGORY_PAGES, type CategorySlug } from "@/lib/routes";
import { breadcrumbNode, faqNode, financialProductNode, jsonLdGraph, webPageNode } from "@/lib/seo/jsonld";

export async function CategoryView({ slug }: { slug: CategorySlug }) {
  const meta = CATEGORY_PAGES[slug];
  const c = await getCategoryResolved(slug);
  const posts = await getAllPostsResolved();
  const path = `/${slug}/`;
  const h = c.highlights;
  const head = h ? c.sections.slice(0, h.afterSection) : c.sections;
  const tail = h ? c.sections.slice(h.afterSection) : [];

  return (
    <main>
      <JsonLd
        data={jsonLdGraph(
          webPageNode({ path, name: c.metaTitle, description: c.metaDescription }),
          financialProductNode({ path, name: meta.name, description: c.metaDescription, category: "Derivatives / Futures" }),
          breadcrumbNode([{ name: "홈", path: "/" }, { name: meta.name, path }]),
          faqNode(c.faq),
        )}
      />
      <PageHero eyebrow={c.eyebrow} title={c.h1} lead={c.lead}>
        <div className="mt-6"><Breadcrumbs items={[{ name: "홈", href: "/" }, { name: meta.name }]} /></div>
      </PageHero>

      <Container className="py-14">
        <div className="grid gap-12 lg:grid-cols-[1fr_320px]">
          <div className="space-y-14">
            <ArticleSections sections={head} />
            {h && (
              <section>
                <h2 className="text-xl font-semibold md:text-2xl">{h.heading}</h2>
                {h.intro && <p className="mt-4 leading-relaxed text-mist">{h.intro}</p>}
                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {h.cards.map((card) => (
                    <div key={card.title} className="rounded-xl border border-line bg-panel/60 p-6">
                      <h3 className="text-lg font-semibold text-gold">{card.title}</h3>
                      <ul className="mt-4 space-y-3 text-sm leading-relaxed text-mist">
                        {card.points.map((p) => <li key={p} className="flex gap-2"><span aria-hidden className="text-emerald-300">•</span><span>{p}</span></li>)}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>
            )}
            {tail.length > 0 && <ArticleSections sections={tail} startIndex={head.length} />}
            <DataTable table={c.table} />
            <section>
              <SectionTitle title="자주 묻는 질문" />
              <div className="mt-5"><FaqList items={c.faq} /></div>
            </section>
          </div>
          <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
            <RiskNotice items={c.risks} />
            <div className="rounded-xl border border-line bg-panel/60 p-5">
              <p className="text-sm font-semibold text-gold">관련 글</p>
              <ul className="mt-3 space-y-3 text-sm">
                {c.relatedPosts.map((s) => (
                  <li key={s}><a className="text-mist hover:text-white" href={`/blogs/${s}/`}>{posts.find((p) => p.slug === s)?.title ?? s}</a></li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
        <div className="mt-16"><ConsultPanel /></div>
      </Container>
    </main>
  );
}
