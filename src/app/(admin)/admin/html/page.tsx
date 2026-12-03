import { HtmlEditor } from "@/components/admin/HtmlEditor";
import { requireAdmin } from "@/lib/auth/guard";
import { readSettingsFresh } from "@/lib/settings/cache";

export default async function HtmlPage() {
  await requireAdmin();
  const { injection: i } = await readSettingsFresh();
  return (
    <HtmlEditor initial={{
      head: { html: i.head, enabled: i.enabled.head },
      bodyStart: { html: i.bodyStart, enabled: i.enabled.bodyStart },
      footer: { html: i.footer, enabled: i.enabled.footer },
    }} />
  );
}
