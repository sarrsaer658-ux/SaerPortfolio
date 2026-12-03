import { AdminConfigNotice, AdminMigrationNotice, AdminPageHeading } from "@/components/admin/admin-shell";
import { LearningEditor } from "@/components/admin/learning-editor";
import { getAdminLearningResources } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getServerLocale } from "@/components/locale-server";

export const instant = false;

export default async function AdminResourcesPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const locale = await getServerLocale();
  let resources;
  try { resources = await getAdminLearningResources(); } catch { return <><AdminPageHeading title={locale === "fr" ? "Ressources pédagogiques" : "Learning resources"} description={locale === "fr" ? "Centralisez vos documents, liens et compétences." : "Manage documents, links and skills."} /><AdminMigrationNotice locale={locale} /></>; }
  return <><AdminPageHeading title={locale === "fr" ? "Ressources pédagogiques" : "Learning resources"} description={locale === "fr" ? "Centralisez vos documents, liens, modules, thématiques et compétences." : "Manage documents, links, modules, topics and skills in one place."} /><LearningEditor resources={resources} /></>;
}
