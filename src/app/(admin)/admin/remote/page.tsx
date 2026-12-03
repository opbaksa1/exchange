import { RemoteForm } from "@/components/admin/RemoteForm";
import { requireAdmin } from "@/lib/auth/guard";
import { readSettingsFresh } from "@/lib/settings/cache";
import { DEFAULT_SETTINGS } from "@/lib/settings/defaults";

export default async function RemotePage() {
  await requireAdmin();
  const s = await readSettingsFresh();
  return <RemoteForm initial={s.remote} defaults={DEFAULT_SETTINGS.remote} />;
}
