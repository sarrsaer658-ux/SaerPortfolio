import { AdminPageHeading } from "@/components/admin/admin-shell";
import { AdminConfigNotice } from "@/components/admin/admin-shell";
import { adminCopy } from "@/components/admin/admin-copy";
import { ServiceForm } from "@/components/admin/service-form";
import { getAdminLocale } from "@/components/locale-server";
import { getAdminServices } from "@/lib/portfolio-data";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminServicesPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const [services, locale] = await Promise.all([getAdminServices(), Promise.resolve(getAdminLocale())]);
  const copy = adminCopy[locale];

  return (
    <>
      <AdminPageHeading title={copy.services} description={copy.serviceIntro} />
      {services.length === 0 && <p className="admin-empty">{copy.noServices}</p>}
      <div className="admin-editor-list">
        <ServiceForm />
        {services.map((service) => <ServiceForm key={service.id} service={service} />)}
      </div>
    </>
  );
}
