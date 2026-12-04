import { AdminConfigNotice, AdminMigrationNotice, AdminPageHeading } from "@/components/admin/admin-shell";
import { ProfileControls } from "@/components/admin/profile-controls";
import { getAdminProfile } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminProfilePage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  let settings;
  try { settings = await getAdminProfile(); } catch { return <><AdminPageHeading title="Statut & disponibilité" description="Gérez votre statut et le mode maintenance." /><AdminMigrationNotice /></>; }
  return <><AdminPageHeading title="Statut & disponibilité" description="Mettez à jour votre disponibilité et le mode de maintenance du site." /><ProfileControls status={settings?.employment_status ?? "available"} maintenance={settings?.maintenance_enabled ?? false} /></>;
}
