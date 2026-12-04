import { AdminPageHeading } from "@/components/admin/admin-shell";
import { AdminConfigNotice } from "@/components/admin/admin-shell";
import { adminCopy } from "@/components/admin/admin-copy";
import { ProjectForm } from "@/components/admin/project-form";
import { getAdminLocale } from "@/components/locale-server";
import { getAdminProjectLinks, getAdminProjects } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminProjectsPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const [projects, linkResult, locale] = await Promise.all([getAdminProjects(), getAdminProjectLinks(), Promise.resolve(getAdminLocale())]);
  const copy = adminCopy[locale];

  return (
    <>
      <AdminPageHeading title={copy.projects} description={copy.projectIntro} />
      {projects.length === 0 && <p className="admin-empty">{copy.noProjects}</p>}
      <div className="admin-editor-list">
        <ProjectForm linksEnabled={linkResult.available} />
        {projects.map((project) => <ProjectForm key={project.id} project={project} links={linkResult.links.filter((link) => link.project_id === project.id)} linksEnabled={linkResult.available} />)}
      </div>
    </>
  );
}
