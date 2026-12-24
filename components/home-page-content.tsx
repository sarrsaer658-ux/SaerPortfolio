"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import { useReveal } from "@/components/use-reveal";
import { getAboutContent, getProfileSocialLinks } from "@/components/profile-content";
import { getFooterRights } from "@/components/translations";
import { ProjectLinkIcon } from "@/components/project-link-icon";
import OrbitImages from "@/components/orbit-images";
import InfiniteSpiral from "@/components/InfiniteSpiral";
import FolderFloat from "@/components/folder-float";
import { getCvDownloadUrl } from "@/lib/cv-url";
import { withMaxItPrototypeLink } from "@/lib/max-it-project";
import { getInaStoreCoverImage, INA_STORE_LOGO_PATH } from "@/lib/ina-store-project";
import type { PortfolioService, ProjectLinkType, PublicPortfolioProjectWithLinks } from "@/lib/portfolio-types";

type RecentProject = {
  title: string;
  category: string;
  image?: string;
  fallbackImage?: string;
  imageFit?: "contain";
  video?: string;
  wide: boolean;
  href?: string;
  description?: string;
  externalLinks?: { id: string; label: string; url: string; link_type: ProjectLinkType }[];
  key?: "dakar" | "toktok" | "karitediema";
};

type FeaturedProjectDefinition = {
  slug: string;
  aliases: string[];
  title: string;
  categoryFr: string;
  categoryEn: string;
  descriptionFr: string;
  descriptionEn: string;
  fallbackImage?: string;
};

type ToolCategory = {
  id: string;
  title: string;
  titleEn: string;
  tools: { name: string; nameEn?: string; logoSrc?: string; logoText?: string }[];
};

const TOOL_CATEGORIES: ToolCategory[] = [
  {
    id: "project-management",
    title: "Gestion de projet digital",
    titleEn: "Digital project management",
    tools: [
      { name: "Trello", logoSrc: "/tool-icons/trello.svg" },
      { name: "Slack", logoSrc: "/tool-icons/slack.svg" },
      { name: "Jira", logoSrc: "/tool-icons/jira.svg" },
      { name: "ClickUp", logoText: "ClickUp" },
      { name: "Notion", logoSrc: "/tool-icons/notion.svg" },
    ],
  },
  {
    id: "graphic-design",
    title: "Design graphique",
    titleEn: "Graphic design",
    tools: [
      { name: "Adobe Illustrator", logoSrc: "/tool-icons/adobe-illustrator.svg" },
      { name: "Adobe Photoshop", logoSrc: "/tool-icons/adobe-photoshop.svg" },
      { name: "Figma", logoSrc: "/tool-icons/figma.svg" },
    ],
  },
  {
    id: "ui-ux-design",
    title: "UI/UX Design et prototypage",
    titleEn: "UI/UX design and prototyping",
    tools: [
      { name: "Figma", logoSrc: "/tool-icons/figma.svg" },
      { name: "Balsamiq", logoText: "Balsamiq" },
    ],
  },
  {
    id: "community-management",
    title: "Community Management",
    titleEn: "Community management",
    tools: [
      { name: "Meta Business Suite", logoSrc: "/tool-icons/meta.svg" },
      { name: "Agorapulse", logoText: "Agorapulse" },
      { name: "Canva", logoText: "Canva" },
      { name: "Brand24", logoText: "Brand24" },
    ],
  },
  {
    id: "video-editing",
    title: "Montage vidéo et audiovisuel",
    titleEn: "Video editing and audiovisual production",
    tools: [
      { name: "Adobe Premiere Pro", logoText: "Premiere Pro" },
      { name: "Wondershare Filmora", logoText: "Filmora" },
      { name: "DaVinci Resolve", logoText: "DaVinci Resolve" },
    ],
  },
  {
    id: "office-collaboration",
    title: "Bureautique et collaboration",
    titleEn: "Office productivity and collaboration",
    tools: [
      { name: "Suite Microsoft Office", nameEn: "Microsoft Office Suite", logoText: "Office" },
      { name: "Google Workspace", logoSrc: "/tool-icons/google-workspace.svg" },
    ],
  },
  {
    id: "digital-marketing",
    title: "Marketing et communication digitale",
    titleEn: "Digital marketing and communication",
    tools: [
      { name: "Google Analytics", logoSrc: "/tool-icons/google-analytics.svg" },
      { name: "Meta Business Suite", logoSrc: "/tool-icons/meta.svg" },
      { name: "Meta Ads Manager", logoSrc: "/tool-icons/meta.svg" },
    ],
  },
  {
    id: "web-development",
    title: "Développement web et programmation",
    titleEn: "Web development and programming",
    tools: [
      { name: "Next.js", logoText: "Next.js" },
      { name: "TypeScript", logoText: "TypeScript" },
      { name: "Tailwind CSS", logoText: "Tailwind CSS" },
    ],
  },
  {
    id: "web-projects",
    title: "Développement et gestion de projets web",
    titleEn: "Web development and project management",
    tools: [
      { name: "Supabase", logoText: "Supabase" },
      { name: "Git", logoText: "Git" },
      { name: "GitHub", logoText: "GitHub" },
      { name: "Vercel", logoText: "Vercel" },
    ],
  },
  {
    id: "other-tools",
    title: "Autres outils",
    titleEn: "Other tools",
    tools: [
      { name: "Google Forms", logoText: "Google Forms" },
      { name: "Outils d'intelligence artificielle (IA)", nameEn: "Artificial intelligence (AI) tools", logoText: "IA" },
    ],
  },
];

const fallbackRecentProjects: RecentProject[] = [
  {
    title: "DAKAR 2026",
    category: "Branding · Identité visuelle",
    image: "/projects/dakar-2026/logo-officiel-transparent.png",
    imageFit: "contain",
    wide: true,
    href: "/projects/dakar-2026",
    description: "Participation à un projet de branding et de communication visuelle autour des Jeux Olympiques de la Jeunesse Dakar 2026.",
    key: "dakar",
  },
  { title: "TOKTOK", category: "Identité de marque", image: "/toktok.png", wide: false, href: "/projects/toktok", key: "toktok" },
  { title: "KARITÉDIEMA", category: "Production audiovisuelle", video: "/karitediema.mp4", wide: false, href: "/projects/karitediema", key: "karitediema" },
];

const FEATURED_PROJECTS: FeaturedProjectDefinition[] = [
  {
    slug: "ina-store",
    aliases: ["ina-store"],
    title: "INA STORE",
    categoryFr: "UI/UX Design & E-commerce",
    categoryEn: "UI/UX Design & E-commerce",
    descriptionFr: "Conception d'une expérience e-commerce premium pour une marque de mode, avec direction artistique, interface desktop et mobile, design system et composants réutilisables.",
    descriptionEn: "Design of a premium e-commerce experience for a fashion brand, including art direction, desktop and mobile interfaces, a design system, and reusable components.",
    fallbackImage: INA_STORE_LOGO_PATH,
  },
  {
    slug: "max-it",
    aliases: ["max-it", "max-it-week"],
    title: "MAX IT",
    categoryFr: "Hackathon · Conception UI/UX · Orange",
    categoryEn: "Hackathon · UI/UX Design · Orange",
    descriptionFr: "Refonte UX/UI de l’application MAX IT d’Orange, réalisée dans le cadre d’un hackathon.",
    descriptionEn: "UX/UI redesign of Orange’s MAX IT app, developed during a hackathon.",
    fallbackImage: "/projects/max-it-logo.png",
  },
  {
    slug: "ndaje",
    aliases: ["ndaje"],
    title: "NDAJE",
    categoryFr: "UX Research & Product Design",
    categoryEn: "UX Research & Product Design",
    descriptionFr: "Application de découverte d'activités à Dakar. Recherche utilisateur, analyse des besoins, personas, parcours utilisateurs et conception d'interfaces.",
    descriptionEn: "An app for discovering activities in Dakar, including user research, needs analysis, personas, user journeys, and interface design.",
    fallbackImage: "/projects/ndaje/logo.svg",
  },
  {
    slug: "jurisia",
    aliases: ["jurisia"],
    title: "JURISIA",
    categoryFr: "Digital Product Design",
    categoryEn: "Digital Product Design",
    descriptionFr: "Conception d'une plateforme de gestion juridique et documentaire avec des espaces utilisateurs sécurisés, une gestion individuelle des données et des parcours adaptés aux différents profils.",
    descriptionEn: "Design of a legal and document management platform with secure user spaces, individually managed data, and user journeys tailored to different profiles.",
  },
  {
    slug: "fc-guediawaye",
    aliases: ["fc-guediawaye", "fc-guédiawaye", "guediawaye"],
    title: "FC GUÉDIAWAYE",
    categoryFr: "Direction artistique & Graphic Design",
    categoryEn: "Art Direction & Graphic Design",
    descriptionFr: "Création de visuels sportifs, affiches de matchs, communication digitale et identité graphique autour du club.",
    descriptionEn: "Creation of sports visuals, match posters, digital communications, and graphic identity for the club.",
  },
  {
    slug: "jullig-gee",
    aliases: ["jullig-gee"],
    title: "JULLIG GEE",
    categoryFr: "Audiovisuel & Content Creation",
    categoryEn: "Audiovisual & Content Creation",
    descriptionFr: "Production de contenus audiovisuels en wolof, conception de podcasts, scénarisation, direction des personnages et création de vidéos pédagogiques.",
    descriptionEn: "Production of audiovisual content in Wolof, podcast design, scripting, character direction, and educational video creation.",
  },
];

const RECENT_PROJECT_FOLDER_DEFINITIONS: Array<{
  id: string;
  title: { fr: string; en: string };
  slugs: string[];
}> = [
  { id: "digital-design", title: { fr: "Design numérique", en: "Digital design" }, slugs: ["ina-store", "max-it", "ndaje", "jurisia"] },
  { id: "visual-identity", title: { fr: "Direction artistique", en: "Art direction" }, slugs: ["fc-guediawaye"] },
  { id: "audiovisual", title: { fr: "Audiovisuel", en: "Audiovisual" }, slugs: ["jullig-gee"] },
];

function normalizeProjectAlias(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function Home({ cmsProjects, cmsRecentProjects, cmsServices }: { cmsProjects: PublicPortfolioProjectWithLinks[] | null; cmsRecentProjects: PublicPortfolioProjectWithLinks[] | null; cmsServices: PortfolioService[] | null }) {
  const wrap = useReveal();
  const router = useRouter();
  const [selectedToolCategory, setSelectedToolCategory] = useState("all");
  const [selectedProjectIndex, setSelectedProjectIndex] = useState(0);
  const [orbitLayout, setOrbitLayout] = useState({ radiusX: 390, radiusY: 155, itemSize: 85, height: 590 });
  const { locale, messages, profile } = useLocale();
  const disciplines = messages.home.disciplines;
  const about = getAboutContent(profile, locale);
  const nameParts = profile?.professional_name.trim().split(/\s+/) ?? ["Saer", "Sarr"];
  const firstName = nameParts[0] ?? "Saer";
  const lastName = nameParts.slice(1).join(" ");
  const email = profile?.email ?? "saersarr.digital@gmail.com";
  const statusLabels: Record<string, { fr: string; en: string }> = {
    in_position: { fr: "En poste", en: "Employed" },
    internship: { fr: "En stage", en: "Internship" },
    available: { fr: "Disponible", en: "Available" },
    freelance: { fr: "Disponible en freelance", en: "Available for freelance" },
  };
  const experience = about?.experience ?? [{
    period: messages.about.experiencePeriod,
    role: messages.about.experienceRole,
    company: "DIGIJËF AGENCY",
    description: messages.about.experienceDescription,
  }];
  const services = cmsServices?.length
    ? cmsServices.map((service) => ({ title: locale === "fr" ? service.title_fr : service.title_en || service.title_fr, description: locale === "fr" ? service.description_fr : service.description_en || service.description_fr }))
    : messages.services.items;
  const recentProjects: RecentProject[] = cmsRecentProjects
    ? cmsRecentProjects.map((project, index) => ({
      title: project.title,
      category: locale === "fr" ? project.category_fr : project.category_en || project.category_fr,
      image: project.slug === "dakar-2026" && project.coverUrl?.endsWith("/dakar-2026/logo-dakar-2026.png")
        ? "/projects/dakar-2026/logo-officiel-transparent.png"
        : project.coverUrl ?? undefined,
      fallbackImage: project.slug === "dakar-2026" ? "/projects/dakar-2026/logo-officiel-transparent.png" : undefined,
      video: project.videoUrl ?? undefined,
      imageFit: project.cover_fit === "contain" ? "contain" : undefined,
      wide: index === 0,
      href: `/projects/${project.slug}`,
      description: locale === "fr" ? project.description_fr : project.description_en || project.description_fr,
      externalLinks: project.externalLinks,
    }))
    : fallbackRecentProjects.map((project) => ({
      ...project,
      category: project.key === "dakar"
        ? messages.home.dakarCategory
        : project.key === "toktok" ? messages.home.toktokCategory : messages.home.karitediemaCategory,
    }));
  const carouselProjects = cmsProjects
    ? cmsProjects.map((project) => ({
        src: project.slug === "dakar-2026" && project.coverUrl?.endsWith("/dakar-2026/logo-dakar-2026.png")
          ? "/projects/dakar-2026/logo-officiel-transparent.png"
          : project.slug === "ina-store" && project.coverUrl
            ? getInaStoreCoverImage(project.coverUrl)
          : project.coverUrl ?? project.galleryUrls[0] ?? (project.slug === "karitediema" ? "/karitediema.png" : undefined),
        alt: (locale === "fr" ? project.description_fr : project.description_en || project.description_fr) || project.title,
        title: project.title,
        subtitle: locale === "fr" ? project.category_fr : project.category_en || project.category_fr,
        href: `/projects/${encodeURIComponent(project.slug)}`,
    }))
    : recentProjects.map((project) => ({
        src: project.image ?? (project.key === "karitediema" ? "/karitediema.png" : undefined),
        alt: project.description ?? project.title,
        title: project.title,
        subtitle: project.category,
        href: project.href ?? "/projects",
    }));
  const orbitProjects = carouselProjects.flatMap((project) =>
    project.src ? [{ ...project, src: project.src }] : []
  );
  const orbitImages = orbitProjects.map(({ src, alt }) => ({ src, alt }));
  const featuredProjects = FEATURED_PROJECTS.map((project) => {
    const aliases = project.aliases.map(normalizeProjectAlias);
    const cmsProject = cmsProjects?.find((candidate) =>
      aliases.includes(normalizeProjectAlias(candidate.slug)) || aliases.includes(normalizeProjectAlias(candidate.title))
    );
    const category = locale === "fr" ? project.categoryFr : project.categoryEn;
    return {
      ...project,
      category,
      description: locale === "fr" ? project.descriptionFr : project.descriptionEn,
      src: project.slug === "max-it"
        ? cmsProject?.coverUrl ?? cmsProject?.galleryUrls[0] ?? project.fallbackImage
        : project.slug === "ina-store"
          ? cmsProject?.coverUrl
            ? getInaStoreCoverImage(cmsProject.coverUrl)
            : project.fallbackImage ?? cmsProject?.galleryUrls[0]
          : project.slug === "ndaje"
            ? cmsProject?.coverUrl ?? cmsProject?.galleryUrls[0] ?? project.fallbackImage
            : project.fallbackImage ?? cmsProject?.coverUrl ?? cmsProject?.galleryUrls[0],
      alt: `${project.title} — ${category}`,
      href: `/projects/${encodeURIComponent(cmsProject?.slug ?? project.slug)}`,
      externalLinks: withMaxItPrototypeLink(project.slug, cmsProject?.externalLinks ?? [], locale),
    };
  });
  const selectedFeaturedProject = featuredProjects[selectedProjectIndex] ?? featuredProjects[0];
  const recentProjectFolders = RECENT_PROJECT_FOLDER_DEFINITIONS.map((folder) => ({
    id: folder.id,
    title: folder.title[locale],
    projects: featuredProjects.filter((project) => folder.slugs.includes(project.slug)),
  }));
  const skillNames = about?.skills.map((skill) => skill.name) ?? messages.home.skillTags;
  const localizedToolCategories = TOOL_CATEGORIES.map((category) => ({
    ...category,
    label: locale === "fr" ? category.title : category.titleEn,
    tools: category.tools.map((tool) => ({
      ...tool,
      displayName: locale === "fr" ? tool.name : (tool.nameEn ?? tool.name),
    })),
  }));
  const allToolItems = localizedToolCategories.flatMap((category) =>
    category.tools.map((tool) => ({
      ...tool,
      id: `${category.id}-${tool.name}`,
      categoryId: category.id,
      name: tool.displayName,
      category: category.label,
      label: `${tool.displayName} — ${category.label}`,
    }))
  );
  const activeToolCategory = localizedToolCategories.find(({ id }) => id === selectedToolCategory);
  const visibleToolItems = selectedToolCategory === "all"
    ? allToolItems
    : allToolItems.filter(({ categoryId }) => categoryId === selectedToolCategory);
  const socialLinks = getProfileSocialLinks(profile);
  const methodology = locale === "fr"
    ? [
      { title: "Comprendre", description: "Clarifier le besoin, les objectifs et les personnes concernées." },
      { title: "Imaginer", description: "Explorer des pistes et choisir une direction cohérente." },
      { title: "Concevoir", description: "Donner forme à la solution et à ses supports." },
      { title: "Développer", description: "Construire, assembler et préparer la mise en ligne." },
      { title: "Optimiser", description: "Ajuster le résultat à partir des retours et des usages." },
    ]
    : [
      { title: "Understand", description: "Clarify the need, goals and people involved." },
      { title: "Imagine", description: "Explore directions and choose a coherent concept." },
      { title: "Design", description: "Shape the solution and its supporting materials." },
      { title: "Develop", description: "Build, assemble and prepare the release." },
      { title: "Refine", description: "Adjust the result using feedback and real use." },
    ];

  useEffect(() => {
    const updateOrbitLayout = () => {
      const width = window.innerWidth;
      const next = width <= 420
        ? { radiusX: 145, radiusY: 105, itemSize: 52, height: 425 }
        : width <= 760
          ? { radiusX: 168, radiusY: 118, itemSize: 60, height: 475 }
          : width <= 900
            ? { radiusX: 225, radiusY: 135, itemSize: 70, height: 530 }
            : { radiusX: 390, radiusY: 155, itemSize: 85, height: 590 };
      setOrbitLayout((current) => current.radiusX === next.radiusX ? current : next);
    };
    updateOrbitLayout();
    window.addEventListener("resize", updateOrbitLayout, { passive: true });
    return () => window.removeEventListener("resize", updateOrbitLayout);
  }, []);

  return (
    <div ref={wrap} className="portfolio-experience">
      <SiteHeader />

      <main>
        <section className="home-hero" id="top">          <div className="home-hero-topline"><span>SAËR SARR</span><span>{locale === "fr" ? "CRÉATIF DIGITAL · DAKAR" : "DIGITAL CREATIVE · DAKAR"}</span><span>01 / 06</span></div>
          <div className="home-hero-grid">
            <div className="home-hero-copy reveal">
              <p className="home-kicker"><span /> {messages.home.heroKicker}</p>
              <h1 aria-label={`${firstName} ${lastName}`}><span className="hero-name-line hero-name-first">{firstName}</span><span className="hero-name-line hero-name-last"><em>{lastName}</em><i aria-hidden="true">.</i></span></h1>
              <p className="home-role">{profile ? (locale === "fr" ? profile.professional_title_fr : profile.professional_title_en) : messages.home.heroRole}</p>
              <p className="home-intro">{about?.lead ?? messages.about.lead}</p>
              {profile?.professionalStatus && statusLabels[profile.professionalStatus] && <p className="home-status"><span aria-hidden="true" />{statusLabels[profile.professionalStatus][locale]}</p>}
              <div className="home-actions">
                <Link className="button button-primary" href="/projects">{messages.home.projectsCta} <span>↗</span></Link>
                <a className="button button-secondary" href="/cv" target="_blank" rel="noopener noreferrer">{locale === "fr" ? "Voir mon CV" : "View my CV"} <span>↗</span></a>
                <a className="button button-secondary" href={getCvDownloadUrl(profile?.cvUrl)} download="CV_Saer_Sarr.pdf">{messages.home.cvCta} <span>↓</span></a>
                <Link className="button button-text" href="/contact">{messages.home.contactCta} <span>↗</span></Link>
              </div>
            </div>

            <div className="home-visual-stage">
              {orbitProjects.length > 0 && (
                <OrbitImages
                  className="home-profile-orbit"
                  images={orbitImages}
                  shape="ellipse"
                  radiusX={orbitLayout.radiusX}
                  radiusY={orbitLayout.radiusY}
                  rotation={-8}
                  duration={35}
                  itemSize={orbitLayout.itemSize}
                  depth={0.65}
                  fill
                  draggable
                  clickToFront
                  showPath
                  pathColor="rgba(184,100,70,.2)"
                  pathWidth={1}
                  shadow={0.28}
                  hoverSpeed={0.3}
                  intro
                  onItemClick={(index) => {
                    const href = orbitProjects[index]?.href;
                    if (typeof href === "string" && href.startsWith("/projects/")) router.push(href);
                  }}
                  centerContent={
                    <div className="home-orbit-profile">
                      <Image
                        src="/saer-professionnel.png"
                        alt={`${firstName} ${lastName}`}
                        width={190}
                        height={190}
                        sizes="(max-width: 420px) 80px, (max-width: 760px) 104px, 144px"
                        priority
                      />
                    </div>
                  }
                  width="100%"
                  height={orbitLayout.height}
                />
              )}
              <span className="hero-stage-index" aria-hidden="true">D · 14° 41′ N</span>
            </div>
          </div>
          <a className="home-scroll-indicator" href="#expertise"><span>{locale === "fr" ? "DÉFILER POUR EXPLORER" : "SCROLL TO EXPLORE"}</span><i aria-hidden="true">↓</i></a>
        </section>

        <section className="discipline-section" id="expertise" aria-label={messages.home.expertiseAria}>
          <div className="discipline-heading reveal">
            <p>{messages.home.expertiseEyebrow}</p>
            <span>{messages.home.expertiseTagline}</span>
          </div>
          <div className="discipline-grid">
            {disciplines.map((discipline, index) => (
              <article className="discipline-item reveal" key={discipline}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <h2>{discipline}</h2>
                <i aria-hidden="true" />
              </article>
            ))}
          </div>
        </section>

        <section className="projects section" id="projects">
          <div className="projects-heading">
            <div className="section-heading reveal">
              <p>{messages.home.projectsEyebrow}</p>
              <h2>{messages.home.projectsTitle}</h2>
            </div>
            <Link className="text-link" href="/projects">{messages.home.allProjectsCta} <span>↗</span></Link>
          </div>
          <p className="project-rail-hint">{locale === "fr" ? "Ouvrez un dossier, puis choisissez un projet" : "Open a folder, then choose a project"}<span aria-hidden="true">→</span></p>
          <div className="home-projects-showcase">
            <div className="home-project-folders" role="group" aria-label={locale === "fr" ? "Dossiers des projets récents" : "Recent project folders"}>
              {recentProjectFolders.map((folder) => (
                <FolderFloat
                  key={folder.id}
                  className="home-project-folder"
                  items={folder.projects.map((project) => ({ label: project.title, value: project.slug }))}
                  label={folder.title}
                  sublabel={`${folder.projects.length} ${locale === "fr" ? (folder.projects.length === 1 ? "projet" : "projets") : (folder.projects.length === 1 ? "project" : "projects")}`}
                  trigger="hover"
                  closeOnSelect={false}
                  physics
                  drift={0.3}
                  folderColor="#8E462F"
                  frontColor="#B86446"
                  paperColor="#FBF8F2"
                  itemColor="#FFFFFF"
                  itemTextColor="#161613"
                  labelColor="#FBF8F2"
                  width={220}
                  height={148}
                  radius={4}
                  spread={140}
                  lift={24}
                  tilt={5}
                  onSelect={(slug) => {
                    const index = featuredProjects.findIndex((project) => project.slug === slug);
                    if (index >= 0) setSelectedProjectIndex(index);
                  }}
                />
              ))}
            </div>
            <nav className="home-project-navigation" aria-label={locale === "fr" ? "Choisir un projet" : "Choose a project"}>
              {featuredProjects.map((project, index) => (
                <button
                  type="button"
                  key={project.slug}
                  aria-pressed={selectedProjectIndex === index}
                  onClick={() => setSelectedProjectIndex(index)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{project.title}</span>
                </button>
              ))}
            </nav>
            <article className="home-project-feature" aria-live="polite" aria-atomic="true">
              <figure className="home-project-feature-media">
                {selectedFeaturedProject.src ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={selectedFeaturedProject.src} alt={selectedFeaturedProject.alt} loading="lazy" decoding="async" />
                ) : (
                  <span>{locale === "fr" ? "VISUEL DU PROJET À AJOUTER" : "PROJECT VISUAL TO ADD"}</span>
                )}
              </figure>
              <div className="home-project-feature-copy">
                <p className="eyebrow">{selectedFeaturedProject.category}</p>
                <h3>{selectedFeaturedProject.title}</h3>
                <p>{selectedFeaturedProject.description}</p>
              </div>
              <div className="home-project-feature-actions">
                <Link className="home-project-discover" href={selectedFeaturedProject.href}>
                  {locale === "fr" ? "Découvrir le projet" : "Discover the project"} <span aria-hidden="true">↗</span>
                </Link>
                {selectedFeaturedProject.externalLinks.length > 0 && (
                  <div className="project-external-links">
                    {selectedFeaturedProject.externalLinks.map((externalLink) => (
                      <a
                        href={externalLink.url}
                        key={externalLink.id}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${externalLink.label} · ${selectedFeaturedProject.title}`}
                      >
                        <ProjectLinkIcon type={externalLink.link_type} />
                        <span>{externalLink.label}</span>
                        <i aria-hidden="true">↗</i>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </article>
          </div>
        </section>

        <section className="home-about section" id="about">
          <div className="home-about-index"><span>02</span><span>{messages.home.aboutEyebrow}</span></div>
          <div className="section-heading reveal">
            <p>{messages.home.aboutEyebrow}</p>
            <h2>{messages.home.aboutTitleFirst}<br /><em>{messages.home.aboutTitleSecond}</em></h2>
          </div>
          <div className="about-grid">
            <p className="about-lead reveal">{about?.lead ?? messages.home.aboutLead}</p>
            <div className="about-body reveal">
              <p>{about?.paragraphs[0] ?? messages.home.aboutText}</p>
              <div className="skills skills-marquee" role="region" aria-label={messages.about.skillsTitle}>
                <div className="skills-marquee-track" role="list">
                  <div className="skills-marquee-group" role="presentation">{skillNames.map((skill) => <span role="listitem" key={skill}>{skill}</span>)}</div>
                  <div className="skills-marquee-group" role="presentation" aria-hidden="true">{skillNames.map((skill) => <span key={skill}>{skill}</span>)}</div>
                </div>
              </div>
              <Link className="text-link" href="/about">{messages.home.aboutCta} <span>↗</span></Link>
            </div>
          </div>
        </section>

        <section className="home-experience section" id="experience">
          <div className="home-experience-heading reveal"><p>{messages.about.experienceEyebrow}</p><h2>{messages.about.experienceTitle}</h2><Link className="text-link" href="/about">{messages.home.aboutCta} <span>↗</span></Link></div>
          <div className="home-experience-track" tabIndex={0} aria-label={messages.about.experienceTitle}>
            {experience.map((item, index) => <article className="home-experience-item reveal" key={`${item.period}-${item.role}`}><span className="home-experience-number">0{index + 1}</span><span className="timeline-period">{item.period}</span><h3>{item.role}</h3><p className="timeline-company">{item.company}</p><p className="timeline-desc">{item.description}</p></article>)}
          </div>
        </section>

        <section className="home-services section" id="services">
          <div className="home-services-heading reveal"><p>{messages.services.eyebrow}</p><h2>{messages.services.titleFirst}<br /><em>{messages.services.titleSecond}</em></h2><Link className="text-link" href="/services">{messages.services.ctaButton} <span>↗</span></Link></div>
          <div className="home-service-list">{services.map(({ title, description }, index) => <article className="home-service-item reveal" key={title}><span>{String(index + 1).padStart(2, "0")}</span><h3>{title}</h3><p>{description}</p><i aria-hidden="true">↗</i></article>)}</div>
        </section>

        <section className="home-method section" id="method" aria-labelledby="home-method-title">
          <div className="home-method-heading reveal">
            <p>{locale === "fr" ? "DU BESOIN À LA RÉALISATION" : "FROM BRIEF TO DELIVERY"}</p>
            <h2 id="home-method-title">{locale === "fr" ? <>Une démarche claire,<br /><em>à chaque étape.</em></> : <>A clear process,<br /><em>at every step.</em></>}</h2>
          </div>
          <ol className="home-method-steps">
            {methodology.map((step, index) => (
              <li className="home-method-step reveal" key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <div><h3>{step.title}</h3><p>{step.description}</p></div>
                <i aria-hidden="true">↗</i>
              </li>
            ))}
          </ol>
        </section>

        <section className="home-tools section" id="tools" aria-labelledby="home-tools-title">
          <div className="home-tools-copy">
            <div className="home-tools-heading reveal">
              <p>{locale === "fr" ? "OUTILS NUMÉRIQUES" : "DIGITAL TOOLS"}</p>
              <h2 id="home-tools-title">{locale === "fr" ? "MES OUTILS" : "MY TOOLS"}</h2>
              <p className="home-tools-intro">{locale === "fr" ? "Une sélection d'outils pour organiser, concevoir et développer des projets numériques." : "A selection of tools to organize, design, and develop digital projects."}</p>
            </div>
          </div>
          <div className="infinite-spiral-controls reveal">
            <div className="infinite-spiral-categories" role="group" aria-label={locale === "fr" ? "Filtrer les outils par domaine" : "Filter tools by category"}>
              <button
                type="button"
                className={`infinite-spiral-category${selectedToolCategory === "all" ? " is-active" : ""}`}
                aria-pressed={selectedToolCategory === "all"}
                onClick={() => setSelectedToolCategory("all")}
              >
                <span>00</span>
                <span>{locale === "fr" ? "Tous les domaines" : "All categories"}</span>
              </button>
              {localizedToolCategories.map((category, index) => (
                <button
                  type="button"
                  className={`infinite-spiral-category${selectedToolCategory === category.id ? " is-active" : ""}`}
                  aria-pressed={selectedToolCategory === category.id}
                  key={category.id}
                  onClick={() => setSelectedToolCategory(category.id)}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <span>{category.label}</span>
                </button>
              ))}
            </div>
            <p className="infinite-spiral-summary" aria-live="polite">
              <span>{activeToolCategory?.label ?? (locale === "fr" ? "Tous les outils" : "All tools")}</span>
              <span aria-hidden="true"> — </span>
              <span>{activeToolCategory
                ? activeToolCategory.tools.map((tool) => tool.displayName).join(" · ")
                : locale === "fr"
                  ? `${allToolItems.length} outils · ${localizedToolCategories.length} domaines`
                  : `${allToolItems.length} tools · ${localizedToolCategories.length} categories`}</span>
            </p>
          </div>
          <InfiniteSpiral
            items={visibleToolItems}
            speed={0.35}
            direction="up"
            animationMode="all"
            radius={260}
            cardWidth={126}
            cardHeight={130}
            verticalSpacing={90}
            perspective={1100}
            cardsPerTurn={8}
            cardRadius={14}
            centerScale={1.25}
            edgeFade={0.3}
            edgeBlur={5}
            pauseOnHover
            ariaLabel={locale === "fr" ? "Spirale interactive des outils numériques" : "Interactive spiral of digital tools"}
          />
        </section>

        <section className="home-faq section" id="faq" aria-labelledby="home-faq-title">
          <div className="home-faq-heading reveal">
            <p>{locale === "fr" ? "QUESTIONS FRÉQUENTES" : "COMMON QUESTIONS"}</p>
            <h2 id="home-faq-title">{locale === "fr" ? <>Avant de<br /><em>commencer.</em></> : <>Before we<br /><em>get started.</em></>}</h2>
          </div>
          <div className="home-faq-list">
            <details className="home-faq-item reveal">
              <summary>{locale === "fr" ? "Quels types de projets puis-je vous confier ?" : "What kinds of projects can I bring to you?"}<span aria-hidden="true">+</span></summary>
              <p>{services.map((service) => service.title).join(" · ")}</p>
            </details>
            <details className="home-faq-item reveal">
              <summary>{locale === "fr" ? "Comment vous présenter mon besoin ?" : "How should I share my brief?"}<span aria-hidden="true">+</span></summary>
              <p>{locale === "fr" ? "Quelques lignes sur votre objectif, votre public et vos délais suffisent pour engager la conversation. Le formulaire et l’adresse e-mail sont sur la page contact." : "A few lines about your goal, audience and timing are enough to start a conversation. You can use the form or email address on the contact page."}</p>
            </details>
            <details className="home-faq-item reveal">
              <summary>{locale === "fr" ? "Où consulter votre parcours et vos formations ?" : "Where can I see your experience and education?"}<span aria-hidden="true">+</span></summary>
              <p>{locale === "fr" ? "La page À propos présente le parcours, les compétences et les formations ; le CV est également consultable en ligne." : "The About page presents experience, skills and education; the CV is also available to view online."} <Link href="/about">{locale === "fr" ? "Découvrir mon parcours ↗" : "Explore my background ↗"}</Link></p>
            </details>
          </div>
        </section>

        <section className="contact section" id="contact">
          <div className="reveal">
            <p>{messages.home.contactEyebrow}</p>
            <h2>{messages.home.contactTitleFirst}<br /><em>{messages.home.contactTitleSecond}</em></h2>
            <a className="contact-link" href={`mailto:${email}`}>{email} <span>↗</span></a>
            <Link className="contact-open-link" href="/contact">{locale === "fr" ? "Ouvrir la page contact" : "Open contact page"} <span aria-hidden="true">↓</span></Link>
          </div>
        </section>
      </main>

      <footer className="site-footer reveal">
        <Link className="brand" href="/" aria-label={messages.common.homeLabel}><BrandLogo className="brand-mark" /></Link>
        <p className="footer-signoff">{locale === "fr" ? "Design · stratégie · mouvement" : "Design · strategy · motion"}</p>
        <nav className="footer-socials" aria-label={locale === "fr" ? "Réseaux sociaux" : "Social links"}>
          {socialLinks.map((social) => <a href={social.url} key={social.url} target="_blank" rel="noopener noreferrer">{social.label}<span aria-hidden="true">↗</span></a>)}
        </nav>
        <p>{getFooterRights(locale)}</p>
        <Link href="#top">{messages.common.backToTop}</Link>
      </footer>
    </div>
  );
}
