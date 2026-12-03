import ServicesPageContent from "@/components/services-page-content";
import { getPublicServices } from "@/lib/portfolio-data";

export const instant = false;

export default async function ServicesPage() {
  const cmsServices = await getPublicServices();
  return <ServicesPageContent cmsServices={cmsServices} />;
}
