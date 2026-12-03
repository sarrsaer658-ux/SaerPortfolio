import { AdminConfigNotice, AdminMigrationNotice, AdminPageHeading } from "@/components/admin/admin-shell";
import { CertificationsEditor } from "@/components/admin/certifications-editor";
import { getAdminCertifications } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerLocale } from "@/components/locale-server";

export const instant = false;

export default async function AdminCertificationsPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const locale = await getServerLocale();
  let items;
  try { items = await getAdminCertifications(); } catch { return <><AdminPageHeading title={locale === "fr" ? "Certifications & attestations" : "Certificates & credentials"} description={locale === "fr" ? "Gérez vos justificatifs et leur affichage public." : "Manage your credentials and public visibility."} /><AdminMigrationNotice locale={locale} /></>; }
  return <><AdminPageHeading title={locale === "fr" ? "Certifications & attestations" : "Certificates & credentials"} description={locale === "fr" ? "Gérez vos justificatifs, dates, liens de vérification et leur affichage public." : "Manage your credentials, dates, verification links and public visibility."} /><CertificationsEditor items={items} /></>;
}
