import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/admin-shell";
import { AdminConfigNotice } from "@/components/admin/admin-shell";
import { adminCopy } from "@/components/admin/admin-copy";
import { getAdminDashboardStats } from "@/lib/portfolio-data";
import { getAdminLocale } from "@/components/locale-server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminDashboardPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const [stats, locale] = await Promise.all([getAdminDashboardStats(), Promise.resolve(getAdminLocale())]);
  const copy = adminCopy[locale];
  const lastUpdated = stats.lastUpdated
    ? new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(stats.lastUpdated))
    : copy.notAvailable;

  return (
    <>
      <AdminPageHeading title={copy.dashboard} description={copy.dashboardIntro} />
      <section className="admin-stat-grid" aria-label={copy.dashboard}>
        <Link className="admin-stat-card" href="/admin/projects"><span>{copy.projectsCount}</span><strong>{stats.projects}</strong></Link>
        <Link className="admin-stat-card" href="/admin/services"><span>{copy.servicesCount}</span><strong>{stats.services}</strong></Link>
        <article className="admin-stat-card"><span>{copy.messagesCount}</span><strong>—</strong><small>{copy.noMessages}</small></article>
        <article className="admin-stat-card"><span>{copy.latestChange}</span><strong className="admin-stat-date">{lastUpdated}</strong></article>
      </section>
      <section className="admin-panel">
        <h2>État du portfolio</h2>
        <p>Les statistiques affichées proviennent des contenus enregistrés. Aucun message n’est comptabilisé ici.</p>
      </section>
    </>
  );
}
