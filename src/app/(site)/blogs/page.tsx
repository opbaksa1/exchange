import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { Breadcrumbs, Container, InfoCard, PageHero, SectionTitle } from "@/components/ui/blocks";
import { readingMinutes } from "@/content/blog";
import { getAllPostsResolved } from "@/lib/content-resolver";
import type { PostCategory } from "@/content/types";
import { BLOG_INDEX } from "@/lib/routes";
import { breadcrumbNode, jsonLdGraph, webPageNode } from "@/lib/seo/jsonld";
import { buildPageMetadata } from "@/lib/seo/metadata";

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: "/blogs/" });
}

const GROUPS: PostCategory[] = ["거래소 가이드", "시장·개념", "차트·지표"];

export default async function BlogIndexPage() {
  const POSTS = await getAllPostsResolved();
  return (
    <main>
      <JsonLd
        data={jsonLdGraph(
          webPageNode({ path: "/blogs/", name: BLOG_INDEX.title, description: BLOG_INDEX.description, type: "CollectionPage" }),
          breadcrumbNode([{ name: "홈", path: "/" }, { name: "블로그", path: "/blogs/" }]),
          {
            "@type": "ItemList",
            itemListElement: POSTS.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `https://xn--v69ap5s3zcl6hspa.com/blogs/${p.slug}/`, name: p.title })),
          },
        )}
      />
      <PageHero eyebrow="Research" title="선물거래 리서치 블로그" lead={BLOG_INDEX.description}>
        <div className="mt-6"><Breadcrumbs items={[{ name: "홈", href: "/" }, { name: "블로그" }]} /></div>
      </PageHero>
      <Container className="space-y-14 py-14">
        {GROUPS.map((g) => (
          <section key={g}>
            <SectionTitle title={g} />
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {POSTS.filter((p) => p.category === g).map((p) => (
                <InfoCard key={p.slug} href={`/blogs/${p.slug}/`} title={p.title} desc={p.summary} tag={`${readingMinutes(p)}분 읽기`} />
              ))}
            </div>
          </section>
        ))}
      </Container>
    </main>
  );
}
