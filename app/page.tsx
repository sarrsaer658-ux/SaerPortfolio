import HomePageContent from "@/components/home-page-content";
import { getPublicProjectsWithLinks, getPublicServices } from "@/lib/portfolio-data";

export const instant = false;

export default async function HomePage() {
  const [cmsProjects, cmsServices] = await Promise.all([getPublicProjectsWithLinks(), getPublicServices()]);
  const cmsRecentProjects = cmsProjects?.filter((project) => project.is_recent) ?? null;
  return <HomePageContent cmsProjects={cmsProjects} cmsRecentProjects={cmsRecentProjects} cmsServices={cmsServices} />;
}
