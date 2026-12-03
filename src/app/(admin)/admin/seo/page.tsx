import { SeoForm } from "@/components/admin/SeoForm";
import { requireAdmin } from "@/lib/auth/guard";
import { readSettingsFresh } from "@/lib/settings/cache";
import { SITE_URL } from "@/lib/site-config";

export default async function SeoPage() {
  await requireAdmin();
  const s = await readSettingsFresh();
  return (
    <SeoForm
      initial={{
        keywords: s.seo.keywords, google: s.verification.google ?? "", naver: s.verification.naver ?? "", bing: s.verification.bing ?? "",
        twitterHandle: s.seo.twitterHandle ?? "", extraPaths: s.sitemap.extraPaths, excludedPaths: s.sitemap.excludedPaths,
      }}
      sitemap={{ status: s.sitemap.status, lastGeneratedAt: s.sitemap.lastGeneratedAt, urlCount: s.sitemap.urlCount }}
      urls={{ sitemap: `${SITE_URL}/sitemap.xml`, robots: `${SITE_URL}/robots.txt` }}
    />
  );
}
