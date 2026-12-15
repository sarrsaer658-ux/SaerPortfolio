"use client";

import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import { getFooterRights, type Messages } from "@/components/translations";
import { BrandLogo } from "@/components/brand-logo";
import SiteHeader from "@/components/site-header";
import { useReveal } from "@/components/use-reveal";
import { withMaxItPrototypeLink } from "@/lib/max-it-project";
import { getInaStoreCoverImage, INA_STORE_LOGO_PATH } from "@/lib/ina-store-project";
import type { PublicPortfolioCreation, PublicPortfolioProjectWithLinks } from "@/lib/portfolio-types";
import CreationOrbitGallery, { type CreationProject } from "@/components/creation-orbit-gallery";

type ProjectKey = keyof Messages["projects"]["items"];
const fallbackProjects: Array<{ key: ProjectKey; title: string; slug: string; image?: string; video?: string }> = [
  { key: "dakar", title: "DAKAR 2026", slug: "dakar-2026", image: "/projects/dakar-2026/logo-officiel-transparent.png" },
  { key: "toktok", title: "TOKTOK", slug: "toktok", image: "/projects/toktok/logo.png" },
  { key: "digijef", title: "DIGIJËF AGENCY", slug: "digijef-agency", image: "/projects/digijef-agency/logo.png" },
  { key: "maxIt", title: "MAX IT", slug: "max-it", image: "/projects/max-it-logo.png" },
  { key: "inaStore", title: "INA STORE", slug: "ina-store", image: INA_STORE_LOGO_PATH },
  { key: "ndaje", title: "NDAJE", slug: "ndaje", image: "/projects/ndaje/logo-white.svg" },
  { key: "pubLab", title: "PUB LAB", slug: "pub-lab" },
  { key: "karitediema", title: "KARITÉDIEMA", slug: "karitediema", video: "/karitediema.mp4" },
];

function getCreationCategory(category: string, locale: "fr" | "en") {
  const labels: Record<string, { fr: string; en: string }> = {
    logo: { fr: "Identité visuelle", en: "Visual identity" },
    visual_identity: { fr: "Identité visuelle", en: "Visual identity" },
    poster: { fr: "Affiches et flyers", en: "Posters and flyers" },
    flyer: { fr: "Affiches et flyers", en: "Posters and flyers" },
    communication: { fr: "Supports de communication", en: "Communication materials" },
    other: { fr: "Créations graphiques", en: "Graphic design" },
  };
  return labels[category]?.[locale] ?? category;
}

export default function Projects({ cmsProjects, cmsCreations }: { cmsProjects: PublicPortfolioProjectWithLinks[] | null; cmsCreations: PublicPortfolioCreation[] | null }) {
  const { locale, messages } = useLocale();
  const wrap = useReveal();
  const projectItems: CreationProject[] = cmsProjects
    ? cmsProjects.map((project) => ({
      title: project.title,
      slug: project.slug,
      caseUrl: `/projects/${project.slug}`,
      image: project.slug === "ina-store"
        ? getInaStoreCoverImage(project.coverUrl)
        : project.coverUrl ?? (project.slug === "max-it" ? "/projects/max-it-logo.png" : undefined),
      video: project.videoUrl ?? undefined,
      category: project.slug === "max-it"
        ? messages.detail.maxIt.category
        : locale === "fr" ? project.category_fr : project.category_en || project.category_fr,
      description: project.slug === "max-it"
        ? messages.detail.maxIt.introduction
        : locale === "fr" ? project.description_fr : project.description_en || project.description_fr,
      detail: project.slug === "max-it"
        ? messages.detail.maxIt.description
        : locale === "fr" ? project.detail_fr : project.detail_en || project.detail_fr,
      status: project.slug === "max-it"
        ? messages.projects.items.maxIt.status
        : locale === "fr" ? project.status_fr : project.status_en || project.status_fr,
      gallery: project.galleryUrls,
      externalLinks: withMaxItPrototypeLink(project.slug, project.externalLinks, locale),
    }))
    : fallbackProjects.map((project) => {
      const copy = messages.projects.items[project.key];
      return {
        ...project,
        caseUrl: `/projects/${project.slug}`,
        category: project.key === "maxIt" ? messages.detail.maxIt.category : copy.type,
        description: project.key === "maxIt" ? messages.detail.maxIt.introduction : copy.description,
        detail: project.key === "maxIt" ? messages.detail.maxIt.description : "",
        status: copy.status,
        gallery: [],
        externalLinks: withMaxItPrototypeLink(project.slug, [], locale),
      };
    });
  const adminCreations: CreationProject[] = (cmsCreations ?? []).map((creation) => {
    const title = locale === "fr" ? creation.title_fr : creation.title_en || creation.title_fr;
    const description = locale === "fr" ? creation.description_fr : creation.description_en || creation.description_fr;
    const media = creation.media.map((item) => item.publicUrl);
    return {
      title,
      slug: creation.id,
      category: getCreationCategory(creation.category, locale),
      description,
      detail: description,
      status: "",
      image: media[0],
      gallery: media.slice(1),
    };
  });
  const projects = [...adminCreations, ...projectItems];

  return (
    <div ref={wrap}>
      <SiteHeader />
      <main>
        <section className="inner-hero section reveal"><p className="eyebrow">{messages.projects.eyebrow}</p><h1>{messages.projects.titleFirst}<br /><em>{messages.projects.titleSecond}</em></h1></section>
        <section className="section project-list" aria-label={messages.projects.eyebrow}>
          <ol className="project-creative-process" aria-label={locale === "fr" ? "Lecture des projets" : "How to explore the work"}>
            {(locale === "fr" ? [
              ["CAPTURE", "Photos, vidéos et supports réels"],
              ["COMPOSE", "Des identités mises en scène"],
              ["DIRECT", "Le mouvement au service du récit"],
              ["SHARE", "Explorer, ouvrir et partager"],
            ] : [
              ["CAPTURE", "Photography, video and real assets"],
              ["COMPOSE", "Identity systems in context"],
              ["DIRECT", "Motion in service of the story"],
              ["SHARE", "Explore, open and share"],
            ]).map(([title, caption], index) => <li className="reveal" key={title}><span>{String(index + 1).padStart(2, "0")} / {title}</span><p>{caption}</p></li>)}
          </ol>
          <CreationOrbitGallery projects={projects} locale={locale} />
        </section>
      </main>
      <footer className="site-footer reveal"><Link className="brand" href="/" aria-label={messages.common.homeLabel}><BrandLogo className="brand-mark" /></Link><p>{getFooterRights(locale)}</p><Link href="#top">{messages.common.backToTop}</Link></footer>
    </div>
  );
}
