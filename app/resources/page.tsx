import Link from "next/link";
import SiteHeader from "@/components/site-header";
import { getServerLocale } from "@/components/locale-server";
import { getPublicLearningResources } from "@/lib/portfolio-data";

export const metadata = {
  title: "Ressources pédagogiques — SAËR",
  description: "Supports, tutoriels et ressources sélectionnés par Saer Sarr, Référent digital à Dakar.",
  alternates: { canonical: "/resources" },
};

export const instant = false;

export default async function ResourcesPage() {
  const [items, locale] = await Promise.all([getPublicLearningResources(), getServerLocale()]);
  const fr = locale === "fr";
  return <><SiteHeader /><main className="section public-resource-page">
    <div className="section-heading"><p>{fr ? "APPRENDRE & PARTAGER" : "LEARN & SHARE"}</p><h1>{fr ? "Ressources pédagogiques" : "Learning resources"}</h1></div>
    <p className="public-resource-intro">{fr ? "Une sélection de supports, tutoriels et liens utiles." : "A selection of useful learning materials, tutorials and links."}</p>
    {!items.length ? <p className="admin-empty">{fr ? "Les ressources seront bientôt disponibles." : "Resources will be available soon."}</p> : <div className="public-resource-grid">{items.map((item) => {
      const href = item.resource_type === "file" && item.resource_media_id ? `/api/learning-files/${encodeURIComponent(item.resource_media_id)}` : item.resource_url ?? "#";
      const title = fr ? item.title_fr : item.title_en || item.title_fr;
      const description = fr ? item.description_fr : item.description_en || item.description_fr;
      const moduleName = fr ? item.module_fr : item.module_en || item.module_fr;
      const topic = fr ? item.topic_fr : item.topic_en || item.topic_fr;
      const competency = fr ? item.competency_fr : item.competency_en || item.competency_fr;
      return <article className="public-resource-card" key={item.id}>
        <p className="eyebrow">{[moduleName, topic].filter(Boolean).join(" · ") || (fr ? "RESSOURCE" : "RESOURCE")}</p>
        <h2>{title}</h2><p>{description}</p>
        {competency && <span className="resource-skill">{competency}</span>}
        <Link href={href} target={item.resource_type === "link" ? "_blank" : undefined} rel={item.resource_type === "link" ? "noopener noreferrer" : undefined}>{item.resource_type === "file" ? (fr ? "Consulter le document ↗" : "View document ↗") : (fr ? "Ouvrir la ressource ↗" : "Open resource ↗")}</Link>
      </article>;
    })}</div>}
  </main></>;
}
