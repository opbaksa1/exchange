import { notFound } from "next/navigation";
import { CategoryEditor } from "@/components/admin/CategoryEditor";
import { requireAdmin } from "@/lib/auth/guard";
import { getCategoryFresh } from "@/lib/content-admin";
import { readContentFresh } from "@/lib/content-cache";
import { CATEGORY_PAGES, CATEGORY_SLUGS, type CategorySlug } from "@/lib/routes";

export default async function EditCategory({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  if (!(CATEGORY_SLUGS as string[]).includes(slug)) notFound();
  const s = slug as CategorySlug;
  const ov = (await readContentFresh()).categories[s];
  return <CategoryEditor key={JSON.stringify(ov ?? 0)} slug={s} name={CATEGORY_PAGES[s].name} content={await getCategoryFresh(s)} customized={!!ov} />;
}
