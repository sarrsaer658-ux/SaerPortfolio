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
  { key: "ndaje", title: "NDAJE", slug: "ndaje", image: "/projects/ndaje/logo.svg" },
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
  const toFallbackProject = (project: (typeof fallbackProjects)[number]): CreationProject => {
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
  };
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
    : fallbackProjects.map(toFallbackProject);
  const missingBrandProjects = cmsProjects
    ? fallbackProjects
      .filter((project) =>
        (project.slug === "ina-store" || project.slug === "ndaje")
        && !cmsProjects.some((cmsProject) => cmsProject.slug === project.slug)
      )
      .map(toFallbackProject)
    : [];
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
  const suppliedCreations: CreationProject[] = [
    {
      title: locale === "fr" ? "Orange Digital Center — Promotion 2027" : "Orange Digital Center — 2027 Promotion",
      slug: "orange-digital-center-promotion-2027",
      category: getCreationCategory("communication", locale),
      description: locale === "fr"
        ? "Visuel d’appel à candidatures pour la promotion 2027 d’Orange Digital Center et Sonatel."
        : "Application campaign visual for the 2027 Orange Digital Center and Sonatel promotion.",
      detail: locale === "fr"
        ? "Affiche de campagne mettant en avant les candidatures et les métiers du numérique."
        : "Campaign poster highlighting applications and digital careers.",
      status: "",
      image: "/creations/orange-digital-center-promotion-2027.png",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Prochain match — Guédiawaye FC vs ASC HLM" : "Next Match — Guédiawaye FC vs ASC HLM",
      slug: "guediawaye-hlm-next-match",
      category: getCreationCategory("communication", locale),
      description: locale === "fr"
        ? "Visuel de communication sportive autour de l’annonce du match Guédiawaye FC contre ASC HLM."
        : "Sports communication visual announcing the Guédiawaye FC versus ASC HLM match.",
      detail: locale === "fr"
        ? "Affiche promotionnelle inspirée de l’univers du football et des téléphones Nokia."
        : "Promotional poster inspired by football and classic Nokia phones.",
      status: "",
      image: "/creations/guediawaye-hlm-next-match.png",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Matchday — FC Annecy vs Dijon FCO" : "Matchday — FC Annecy vs Dijon FCO",
      slug: "annecy-dijon-matchday",
      category: getCreationCategory("communication", locale),
      description: locale === "fr"
        ? "Affiche de match aux couleurs de FC Annecy et Dijon FCO."
        : "Match poster featuring FC Annecy and Dijon FCO.",
      detail: locale === "fr"
        ? "Composition sportive à dominante rouge, centrée sur le joueur et les identités des clubs."
        : "Red-led sports composition focused on the player and the clubs’ identities.",
      status: "",
      image: "/creations/annecy-dijon-matchday.png",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Coca-Cola Zero — Real Taste, Zero Compromise" : "Coca-Cola Zero — Real Taste, Zero Compromise",
      slug: "coca-cola-zero-campaign",
      category: getCreationCategory("communication", locale),
      description: locale === "fr"
        ? "Visuel de campagne publicitaire pour Coca-Cola Zero, autour du citron et de la fraîcheur."
        : "Coca-Cola Zero campaign visual centered on lemon and refreshment.",
      detail: locale === "fr"
        ? "Création publicitaire aux tons jaunes et noirs, construite autour du produit et de son message."
        : "Yellow-and-black advertising composition built around the product and its message.",
      status: "",
      image: "/creations/coca-cola-zero-campaign.png",
      gallery: [],
    },
    {
      title: locale === "fr" ? "The Style Shop — Supports promotionnels" : "The Style Shop — Promotional Materials",
      slug: "the-style-shop-promo",
      category: getCreationCategory("communication", locale),
      description: locale === "fr"
        ? "Mise en scène de supports promotionnels pour The Style Shop."
        : "Promotional materials for The Style Shop, presented in a product mockup.",
      detail: locale === "fr"
        ? "Composition de flyers présentant l’offre de chaussures et les informations de la boutique."
        : "Flyer composition presenting the shoe selection and store information.",
      status: "",
      image: "/creations/the-style-shop-promo.png",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Shawnmerce — Boutique en ligne" : "Shawnmerce — Online Store",
      slug: "shawnmerce-online-store",
      category: getCreationCategory("communication", locale),
      description: locale === "fr"
        ? "Visuel promotionnel présentant une expérience de boutique en ligne pour Shawnmerce."
        : "Promotional visual presenting an online shopping experience for Shawnmerce.",
      detail: locale === "fr"
        ? "Composition autour d’une interface e-commerce mobile et de la mise en avant des produits."
        : "Composition centered on a mobile e-commerce interface and product discovery.",
      status: "",
      image: "/creations/shawnmerce-online-store.png",
      gallery: [],
    },
  ];
  const additionalCreations: CreationProject[] = [
    {
      title: locale === "fr" ? "CAC — Logo 01" : "CAC — Logo 01",
      slug: "cac-logo-01",
      category: getCreationCategory("logo", locale),
      description: locale === "fr" ? "Première variante du logo CAC fournie." : "First supplied CAC logo variant.",
      detail: locale === "fr" ? "Visuel original ajouté à la galerie sans remplacer les créations existantes." : "Original artwork added to the gallery without replacing existing creations.",
      status: "",
      image: "/creations/cac-logo-01.png",
      visualType: "logo",
      gallery: [],
    },
    {
      title: locale === "fr" ? "CAC — Logo 02" : "CAC — Logo 02",
      slug: "cac-logo-02",
      category: getCreationCategory("logo", locale),
      description: locale === "fr" ? "Deuxième variante du logo CAC fournie." : "Second supplied CAC logo variant.",
      detail: locale === "fr" ? "Visuel original ajouté à la galerie sans remplacer les créations existantes." : "Original artwork added to the gallery without replacing existing creations.",
      status: "",
      image: "/creations/cac-logo-02.png",
      visualType: "logo",
      gallery: [],
    },
    {
      title: locale === "fr" ? "CAC — Logo 03" : "CAC — Logo 03",
      slug: "cac-logo-03",
      category: getCreationCategory("logo", locale),
      description: locale === "fr" ? "Troisième variante du logo CAC fournie." : "Third supplied CAC logo variant.",
      detail: locale === "fr" ? "Visuel original ajouté à la galerie sans remplacer les créations existantes." : "Original artwork added to the gallery without replacing existing creations.",
      status: "",
      image: "/creations/cac-logo-03.png",
      visualType: "logo",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Meruem — Affiche « J’me tire »" : "Meruem — “J’me tire” Poster",
      slug: "meruem-jme-tire-poster",
      category: getCreationCategory("communication", locale),
      description: locale === "fr" ? "Affiche de campagne originale « J’me tire »." : "Original “J’me tire” campaign poster.",
      detail: locale === "fr" ? "Affiche haute résolution conservée dans son format original." : "High-resolution poster preserved in its original format.",
      status: "",
      image: "/creations/meruem-jme-tire-poster.png",
      previewImage: "/creations/previews/meruem-jme-tire-poster.jpg",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Meruem — Logotype" : "Meruem — Wordmark",
      slug: "meruem-wordmark",
      category: getCreationCategory("logo", locale),
      description: locale === "fr" ? "Logotype typographique Meruem fourni." : "Supplied Meruem typographic wordmark.",
      detail: locale === "fr" ? "Version originale ajoutée comme création indépendante." : "Original version added as a separate creation.",
      status: "",
      image: "/creations/meruem-wordmark.png",
      visualType: "logo",
      gallery: [],
    },
    {
      title: locale === "fr" ? "DAKAR 2026 — Logotype monochrome" : "DAKAR 2026 — Monochrome Wordmark",
      slug: "dakar-2026-monochrome-wordmark",
      category: getCreationCategory("logo", locale),
      description: locale === "fr" ? "Version monochrome du logotype DAKAR 2026 fournie." : "Supplied monochrome version of the DAKAR 2026 wordmark.",
      detail: locale === "fr" ? "Visuel ajouté sans modifier le projet DAKAR 2026 existant." : "Artwork added without changing the existing DAKAR 2026 project.",
      status: "",
      image: "/creations/dakar-2026-wordmark.png",
      visualType: "logo",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Pendista Shop — Affiche" : "Pendista Shop — Poster",
      slug: "pendista-shop-poster",
      category: getCreationCategory("communication", locale),
      description: locale === "fr" ? "Affiche de présentation originale de Pendista Shop." : "Original Pendista Shop presentation poster.",
      detail: locale === "fr" ? "Fichier source haute résolution conservé ; un aperçu optimisé est utilisé dans la galerie." : "High-resolution source preserved; an optimized preview is used in the gallery.",
      status: "",
      image: "/creations/pendista-shop-poster.png",
      previewImage: "/creations/previews/pendista-shop-poster.jpg",
      gallery: [],
    },
    {
      title: locale === "fr" ? "Affiche de vœux — Tabaski" : "Tabaski Greeting Poster",
      slug: "tabaski-greeting-poster",
      category: getCreationCategory("communication", locale),
      description: locale === "fr" ? "Création graphique originale pour la Tabaski." : "Original graphic design for Tabaski.",
      detail: locale === "fr" ? "Visuel ajouté comme nouvelle création, sans remplacer les affiches existantes." : "Artwork added as a new creation without replacing existing posters.",
      status: "",
      image: "/creations/tabaski-greeting-poster.png",
      gallery: [],
    },
  ];
  const projects = [...adminCreations, ...suppliedCreations, ...additionalCreations, ...projectItems, ...missingBrandProjects];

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
