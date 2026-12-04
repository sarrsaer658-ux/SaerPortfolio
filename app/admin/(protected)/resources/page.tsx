import { AdminConfigNotice, AdminMigrationNotice, AdminPageHeading } from "@/components/admin/admin-shell";
import { LearningEditor } from "@/components/admin/learning-editor";
import { getAdminLearningResources } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminResourcesPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  let resources;
  try { resources = await getAdminLearningResources(); } catch { return <><AdminPageHeading title="Ressources pédagogiques" description="Centralisez vos documents, liens et compétences." /><AdminMigrationNotice /></>; }
  return <><AdminPageHeading title="Ressources pédagogiques" description="Centralisez vos documents, liens, modules, thématiques et compétences." /><LearningEditor resources={resources} /></>;
}
