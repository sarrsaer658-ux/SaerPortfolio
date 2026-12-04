import { AdminPageHeading } from "@/components/admin/admin-shell";
import { AdminConfigNotice } from "@/components/admin/admin-shell";
import { adminCopy } from "@/components/admin/admin-copy";
import { SettingsEditor } from "@/components/admin/settings-editor";
import { getAdminLocale } from "@/components/locale-server";
import { getAdminProfile } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminSettingsPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const [profile, locale] = await Promise.all([getAdminProfile(), Promise.resolve(getAdminLocale())]);
  const copy = adminCopy[locale];

  return (
    <>
      <AdminPageHeading title={copy.settings} description={copy.settingsIntro} />
      <SettingsEditor profile={profile} />
    </>
  );
}
