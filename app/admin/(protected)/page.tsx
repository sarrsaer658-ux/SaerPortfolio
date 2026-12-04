import Link from "next/link";
import { AdminPageHeading } from "@/components/admin/admin-shell";
import { AdminConfigNotice } from "@/components/admin/admin-shell";
import { adminCopy } from "@/components/admin/admin-copy";
import { getAdminDashboardStats, getAdminPageViewStats } from "@/lib/portfolio-data";
import { getAdminLocale } from "@/components/locale-server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminDashboardPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const [stats, pageViews, locale] = await Promise.all([
    getAdminDashboardStats(),
    getAdminPageViewStats(),
    Promise.resolve(getAdminLocale()),
  ]);
  const copy = adminCopy[locale];
  const lastUpdated = stats.lastUpdated
    ? new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", { dateStyle: "medium", timeStyle: "short" }).format(new Date(stats.lastUpdated))
    : copy.notAvailable;
  const maxPageViews = Math.max(1, ...(pageViews?.days.map((day) => day.views) ?? [0]));

  return (
    <>
      <AdminPageHeading title={copy.dashboard} description={copy.dashboardIntro} />
      <section className="admin-stat-grid" aria-label={copy.dashboard}>
        <Link className="admin-stat-card" href="/sarr/projects"><span>{copy.projectsCount}</span><strong>{stats.projects}</strong></Link>
        <Link className="admin-stat-card" href="/sarr/services"><span>{copy.servicesCount}</span><strong>{stats.services}</strong></Link>
        <Link className="admin-stat-card" href="/sarr/messages"><span>{copy.messagesCount}</span><strong>{stats.messages}</strong><small>{stats.newMessages} nouveau{stats.newMessages > 1 ? "x" : ""}</small></Link>
        <article className="admin-stat-card"><span>{copy.latestChange}</span><strong className="admin-stat-date">{lastUpdated}</strong></article>
      </section>
      <section className="admin-panel admin-analytics-panel" aria-labelledby="admin-analytics-title">
        <div className="admin-analytics-heading">
          <div>
            <p className="admin-analytics-eyebrow">ANALYTIQUE</p>
            <h2 id="admin-analytics-title">Visites du portfolio</h2>
          </div>
          <span className="admin-status">14 derniers jours · {pageViews?.total ?? "—"} {pageViews?.total === 1 ? "visite" : "visites"}</span>
        </div>
        {!pageViews ? (
          <p>La mesure des visites n’est pas encore disponible.</p>
        ) : (
          <>
            <div className="admin-visit-chart" role="img" aria-label={`Visites quotidiennes sur 14 jours, ${pageViews.total} au total`}>
              {pageViews.days.map(({ date, views }) => {
                const height = views === 0 ? 4 : Math.max(12, (views / maxPageViews) * 100);
                const visitLabel = views === 1 ? "visite" : "visites";
                return (
                  <div className="admin-visit-day" key={date} title={`${date} · ${views} ${visitLabel}`}>
                    <span className="admin-visit-bar" style={{ height: `${height}%` }} />
                    <small>{new Intl.DateTimeFormat("fr-FR", { day: "2-digit", month: "short", timeZone: "UTC" }).format(new Date(`${date}T00:00:00Z`))}</small>
                  </div>
                );
              })}
            </div>
            {pageViews.total === 0 && <p className="admin-analytics-empty">Les premières visites apparaîtront après la mise en ligne du suivi.</p>}
          </>
        )}
      </section>
      <section className="admin-panel">
        <h2>État du portfolio</h2>
        <p>Les statistiques affichées proviennent des contenus enregistrés. Aucun message n’est comptabilisé ici.</p>
      </section>
    </>
  );
}
