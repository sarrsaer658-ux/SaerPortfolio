import { AdminPageHeading } from "@/components/admin/admin-shell";
import { AdminConfigNotice } from "@/components/admin/admin-shell";
import { adminCopy } from "@/components/admin/admin-copy";
import { MediaLibrary } from "@/components/admin/media-library";
import { getAdminLocale } from "@/components/locale-server";
import { getAdminMedia, getAdminProjects, getMediaPublicUrl } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminMediaPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const [media, projects, locale] = await Promise.all([
    getAdminMedia(),
    getAdminProjects(),
    Promise.resolve(getAdminLocale()),
  ]);
  const copy = adminCopy[locale];

  return (
    <>
      <AdminPageHeading title={copy.media} description={copy.mediaIntro} />
      <MediaLibrary media={media.map((item) => ({ ...item, publicUrl: getMediaPublicUrl(item.path) }))} projects={projects} />
    </>
  );
}
