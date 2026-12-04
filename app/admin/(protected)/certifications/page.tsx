import { AdminConfigNotice, AdminMigrationNotice, AdminPageHeading } from "@/components/admin/admin-shell";
import { CertificationsEditor } from "@/components/admin/certifications-editor";
import { getAdminCertifications } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminCertificationsPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  let items;
  try { items = await getAdminCertifications(); } catch { return <><AdminPageHeading title="Certifications & attestations" description="Gérez vos justificatifs et leur affichage public." /><AdminMigrationNotice /></>; }
  return <><AdminPageHeading title="Certifications & attestations" description="Gérez vos justificatifs, dates, liens de vérification et leur affichage public." /><CertificationsEditor items={items} /></>;
}
