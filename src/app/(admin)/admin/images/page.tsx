import { MediaManager } from "@/components/admin/MediaManager";
import { requireAdmin } from "@/lib/auth/guard";
import { SITE_URL } from "@/lib/site-config";
import { checkUploadDir, listUploads } from "@/lib/uploads";

export default async function ImagesPage() {
  await requireAdmin();
  const storage = await checkUploadDir();
  const items = storage.ok ? await listUploads("media") : [];
  return <MediaManager items={items} origin={SITE_URL} storage={storage} />;
}
