import ProjectsPageContent from "@/components/projects-page-content";
import { getPublicProjectsWithLinks } from "@/lib/portfolio-data";

export const instant = false;

export default async function ProjectsPage() {
  const cmsProjects = await getPublicProjectsWithLinks();
  return <ProjectsPageContent cmsProjects={cmsProjects} />;
}
