import { notFound } from "next/navigation";
import { PostEditor } from "@/components/admin/PostEditor";
import { requireAdmin } from "@/lib/auth/guard";
import { readContentFresh } from "@/lib/content-cache";
import { BLOG_SLUGS, type BlogSlug } from "@/lib/routes";
import { getBasePostFresh } from "@/lib/content-admin";

export default async function EditPost({ params }: { params: Promise<{ slug: string }> }) {
  await requireAdmin();
  const { slug } = await params;
  if (!(BLOG_SLUGS as readonly string[]).includes(slug)) notFound();
  const ov = (await readContentFresh()).posts[slug];
  const post = await getBasePostFresh(slug as BlogSlug);
  return <PostEditor key={JSON.stringify(ov ?? 0)} post={post} customized={!!ov} />;
}
