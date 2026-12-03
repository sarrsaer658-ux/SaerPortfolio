import HomePageContent from "@/components/home-page-content";
import { getPublicRecentProjects, getPublicServices } from "@/lib/portfolio-data";

export const instant = false;

export default async function HomePage() {
  const [cmsRecentProjects, cmsServices] = await Promise.all([getPublicRecentProjects(), getPublicServices()]);
  return <HomePageContent cmsRecentProjects={cmsRecentProjects} cmsServices={cmsServices} />;
}
