import { domainToUnicode } from "node:url";
import { BasicSettings } from "@/components/admin/BasicSettings";
import { requireAdmin } from "@/lib/auth/guard";
import { readSettingsFresh } from "@/lib/settings/cache";
import { SITE_URL } from "@/lib/site-config";
import { checkUploadDir } from "@/lib/uploads";

export default async function AdminHome() {
  await requireAdmin();
  const s = await readSettingsFresh();
  return (
    <BasicSettings
      initial={{ siteName: s.seo.siteName, defaultTitle: s.seo.defaultTitle, description: s.seo.description, favicon: s.branding.favicon, ogImage: s.branding.ogImage }}
      domain={domainToUnicode(new URL(SITE_URL).hostname)}
      storage={await checkUploadDir()}
    />
  );
}
