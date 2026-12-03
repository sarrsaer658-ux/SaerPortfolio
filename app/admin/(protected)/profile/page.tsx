import { AdminConfigNotice, AdminMigrationNotice, AdminPageHeading } from "@/components/admin/admin-shell";
import { ProfileControls } from "@/components/admin/profile-controls";
import { getAdminProfile } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerLocale } from "@/components/locale-server";

export const instant = false;

export default async function AdminProfilePage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const locale = await getServerLocale();
  let settings;
  try { settings = await getAdminProfile(); } catch { return <><AdminPageHeading title={locale === "fr" ? "Statut & disponibilité" : "Status & availability"} description={locale === "fr" ? "Gérez votre statut et le mode maintenance." : "Manage your status and maintenance mode."} /><AdminMigrationNotice locale={locale} /></>; }
  return <><AdminPageHeading title={locale === "fr" ? "Statut & disponibilité" : "Status & availability"} description={locale === "fr" ? "Mettez à jour votre disponibilité et le mode de maintenance du site." : "Update your availability and the site's maintenance mode."} /><ProfileControls status={settings?.employment_status ?? "available"} maintenance={settings?.maintenance_enabled ?? false} /></>;
}
