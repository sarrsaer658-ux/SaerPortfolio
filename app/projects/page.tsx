import ProjectsPageContent from "@/components/projects-page-content";
import { getPublicPortfolioCreations, getPublicProjectsWithLinks } from "@/lib/portfolio-data";

export const instant = false;

export default async function ProjectsPage() {
  const [cmsProjects, cmsCreations] = await Promise.all([getPublicProjectsWithLinks(), getPublicPortfolioCreations()]);
  return <ProjectsPageContent cmsProjects={cmsProjects} cmsCreations={cmsCreations} />;
}
