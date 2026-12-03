import Link from "next/link";
import { requireAdmin } from "@/lib/auth/guard";
import { readContentFresh } from "@/lib/content-cache";
import { getAllPostsResolved } from "@/lib/content-resolver";
import { CATEGORY_PAGES, CATEGORY_SLUGS } from "@/lib/routes";

const Badge = () => <span className="ml-2 rounded-full border border-gold/40 px-2 py-0.5 text-[11px] text-gold">수정됨</span>;

export default async function ContentIndex() {
  await requireAdmin();
  const [ov, posts] = [await readContentFresh(), await getAllPostsResolved()];
  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-bold">콘텐츠 관리</h1>
      <section>
        <h2 className="mb-3 font-semibold text-gold">카테고리 · 주식 레버리지 페이지</h2>
        <ul className="divide-y divide-line rounded-xl border border-line">
          {CATEGORY_SLUGS.map((s) => (
            <li key={s}>
              <Link href={`/admin/content/categories/${s}/`} className="flex items-center justify-between px-5 py-3 hover:bg-panel/60">
                <span>{CATEGORY_PAGES[s].name}{ov.categories[s] && <Badge />}</span>
                <span className="font-mono text-xs text-mist">/{s}/</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2 className="mb-3 font-semibold text-gold">블로그 글 ({posts.length})</h2>
        <ul className="divide-y divide-line rounded-xl border border-line">
          {posts.map((p) => (
            <li key={p.slug}>
              <Link href={`/admin/content/posts/${p.slug}/`} className="flex items-center justify-between gap-4 px-5 py-3 hover:bg-panel/60">
                <span className="min-w-0 truncate">{p.title}{ov.posts[p.slug] && <Badge />}</span>
                <span className="shrink-0 font-mono text-xs text-mist">{p.slug}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
