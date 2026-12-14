"use client";

import Image from "next/image";
import Link from "next/link";
import dynamic from "next/dynamic";
import { type CSSProperties, type ReactNode } from "react";
import { useLocale } from "@/components/locale-provider";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import { useReveal } from "@/components/use-reveal";
import { getAboutContent, getProfileSocialLinks } from "@/components/profile-content";
import { getFooterRights } from "@/components/translations";
import { ProjectLinkIcon } from "@/components/project-link-icon";
import LogoLoop from "@/components/LogoLoop";
import { getCvDownloadUrl } from "@/lib/cv-url";
import type { PortfolioService, ProjectLinkType, PublicPortfolioProjectWithLinks } from "@/lib/portfolio-types";

const Lanyard = dynamic(() => import("@/components/lanyard"), { ssr: false });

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

function ToolIcon({ name }: { name: string }) {
  const paths: Record<string, ReactNode> = {
    explorer: <><path d="M3.5 6.5h6l2 2h9v10h-17z" /><path d="M3.5 8.5v-2a1 1 0 0 1 1-1h4l2 2" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.4 15.4 5 5" /><path d="M8.2 10.8h5.2M10.8 8.2v5.2" /></>,
    git: <><circle cx="6" cy="5" r="2" /><circle cx="18" cy="7" r="2" /><circle cx="11" cy="19" r="2" /><path d="M6 7v7a5 5 0 0 0 5 5M6 10c0-3 4-4 8-4h2" /></>,
    terminal: <><path d="m5 7 5 5-5 5" /><path d="M12 17h7" /><path d="M3.5 4.5h17v15h-17z" /></>,
    debug: <><path d="M9 4.5 12 7l3-2.5M7 8h10v7a5 5 0 0 1-10 0z" /><path d="M4 10h3M17 10h3M4 15h3M17 15h3M8 20l-2 2M16 20l2 2" /><path d="m11 10 3 2-3 2z" /></>,
    extensions: <><path d="M4 4h6v5h4V4h6v6h-5v4h5v6h-6v-5h-4v5H4v-6h5v-4H4z" /></>,
    intellisense: <><path d="M12 3.5 14 9l5.5 2-5.5 2-2 5.5-2-5.5-5.5-2L10 9z" /><path d="m18.5 16 .9 2.6L22 19.5l-2.6.9-.9 2.6-.9-2.6-2.6-.9 2.6-.9z" /></>,
    projects: <><path d="M4 6.5h7l2 2h7v10H4z" /><path d="M8 12h8M8 15h5" /></>,
    tasks: <><path d="m4.5 7 1.5 1.5L9 5.5M12 7h7.5M4.5 14l1.5 1.5 3-3M12 14h7.5" /><path d="M3.5 3.5h17v17h-17z" /></>,
    tests: <><path d="m8 4 8 0M9 4v6l-4 7a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-4-7V4" /><path d="m8 15 2.2 2.2L15.5 12" /></>,
    copilot: <><path d="M12 4.5c-1.6-2-5-1.5-5 1.5-3 0-4 2-4 5v4c0 3 2 5 5 5h8c3 0 5-2 5-5v-4c0-3-1-5-4-5 0-3-3.4-3.5-5-1.5z" /><path d="M8.5 12h.01M15.5 12h.01M9 16c1.8 1.2 4.2 1.2 6 0M12 5v4" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19.4 15 .1.1 1.2.9-1.2 2.1-1.4-.5a7.8 7.8 0 0 1-1.5.9l-.2 1.5h-2.4l-.3-1.5a7.8 7.8 0 0 1-1.6-.9l-1.4.5-1.2-2.1 1.2-.9a7 7 0 0 1 0-1.8l-1.2-.9 1.2-2.1 1.4.5a7.8 7.8 0 0 1 1.5-.9l.3-1.5h2.4l.2 1.5a7.8 7.8 0 0 1 1.6.9l1.4-.5 1.2 2.1-1.2.9a7 7 0 0 1-.1 1.7z" transform="translate(-1 -1) scale(1.08)" /></>,
  };

  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] ?? paths.explorer}</svg>;
}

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

export default function Home({ cmsRecentProjects, cmsServices }: { cmsRecentProjects: PublicPortfolioProjectWithLinks[] | null; cmsServices: PortfolioService[] | null }) {
  const wrap = useReveal();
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
  const skillNames = about?.skills.map((skill) => skill.name) ?? messages.home.skillTags;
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
  const vscodeTools = locale === "fr"
    ? [
      { title: "Explorateur de fichiers", description: "Gestion des fichiers, dossiers et de la structure du projet.", icon: "explorer" },
      { title: "Recherche globale", description: "Recherche et remplacement de textes dans l'ensemble du projet.", icon: "search" },
      { title: "Contrôle de code source (Git)", description: "Suivi des modifications, gestion des versions et historique du projet.", icon: "git" },
      { title: "Terminal intégré", description: "Exécution des commandes directement depuis Visual Studio Code.", icon: "terminal" },
      { title: "Débogage et exécution", description: "Identification des erreurs et exécution du code.", icon: "debug" },
      { title: "Extensions et personnalisation", description: "Installation d'extensions, thèmes et fonctionnalités supplémentaires.", icon: "extensions" },
      { title: "IntelliSense", description: "Suggestions intelligentes, autocomplétion et aide à la rédaction du code.", icon: "intellisense" },
      { title: "Gestion des projets et des dossiers", description: "Organisation et navigation entre les différents projets.", icon: "projects" },
      { title: "Gestion des tâches", description: "Configuration et exécution de tâches automatisées.", icon: "tasks" },
      { title: "Tests et vérification", description: "Exécution et vérification des tests du projet.", icon: "tests" },
      { title: "GitHub Copilot", description: "Assistance au développement grâce à l'intelligence artificielle.", icon: "copilot" },
      { title: "Paramètres et raccourcis", description: "Personnalisation de l'environnement de travail et des commandes.", icon: "settings" },
    ]
    : [
      { title: "File Explorer", description: "Manage files, folders and the project structure.", icon: "explorer" },
      { title: "Global Search", description: "Search and replace text across the entire project.", icon: "search" },
      { title: "Source Control (Git)", description: "Track changes, manage versions and review project history.", icon: "git" },
      { title: "Integrated Terminal", description: "Run commands directly from Visual Studio Code.", icon: "terminal" },
      { title: "Run and Debug", description: "Identify errors and run code.", icon: "debug" },
      { title: "Extensions and Customization", description: "Install extensions, themes and additional features.", icon: "extensions" },
      { title: "IntelliSense", description: "Smart suggestions, autocomplete and help while writing code.", icon: "intellisense" },
      { title: "Project and Folder Management", description: "Organize and navigate between different projects.", icon: "projects" },
      { title: "Task Management", description: "Configure and run automated tasks.", icon: "tasks" },
      { title: "Testing and Verification", description: "Run and verify project tests.", icon: "tests" },
      { title: "GitHub Copilot", description: "AI-powered assistance for software development.", icon: "copilot" },
      { title: "Settings and Shortcuts", description: "Customize your workspace and commands.", icon: "settings" },
    ];

  const logoItems = ["explorer", "search", "git", "terminal", "debug", "copilot"].map((icon) => ({
    label: vscodeTools.find((tool) => tool.icon === icon)?.title ?? "",
    icon: <ToolIcon name={icon} />,
  }));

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
              <div className="home-lanyard" aria-hidden="true">
                <Lanyard
                  frontImage="/saer-professionnel.png"
                  backImage="/logo-original.svg"
                  imageFit="cover"
                  cardColor="#f5f1e9"
                  finish="matte"
                  size={0.48}
                  strapLength={0.46}
                  strapColor="#292824"
                  metal="graphite"
                  gravity={0.65}
                  damping={0.72}
                  elasticity={0.3}
                  breeze={0.16}
                  interactive
                  intro
                />
              </div>
              <div className="home-portrait reveal" data-parallax>
                {profile?.profilePhotoUrl?.startsWith("http") ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="home-portrait-image" src={profile.profilePhotoUrl} alt={profile.professional_name} />
                ) : (
                  <Image src={profile?.profilePhotoUrl ?? "/saer-professionnel.png"} alt={profile?.professional_name ?? "Saer Sarr"} fill priority sizes="(max-width: 900px) 100vw, 42vw" />
                )}
              </div>
              {recentProjects.slice(0, 2).map((project, index) => (
                <Link className={`hero-project-orbit hero-project-orbit-${index + 1}`} href={project.href ?? "/projects"} key={`orbit-${project.title}`}>
                  <span className="hero-project-orbit-image">
                    {project.image && (
                      // Project covers can come from arbitrary CMS storage URLs.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={project.image} alt="" loading="lazy" decoding="async" />
                    )}
                    {!project.image && <span aria-hidden="true">✳</span>}
                  </span>
                  <span className="hero-project-orbit-copy"><small>{locale === "fr" ? "PROJET SÉLECTIONNÉ" : "SELECTED PROJECT"}</small><strong>{project.title}</strong></span>
                  <span className="hero-project-orbit-arrow" aria-hidden="true">↗</span>
                </Link>
              ))}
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
          <p className="project-rail-hint">{locale === "fr" ? "Faites glisser pour parcourir" : "Drag to explore"}<span aria-hidden="true">→</span></p>
          <div className="project-track" tabIndex={0} aria-label={messages.home.projectRailLabel}>
            {recentProjects.map((project, index) => (
              <article className={`project-card ${project.wide ? "project-card-wide" : ""}${project.imageFit === "contain" ? " project-card-contain" : ""} reveal`} key={project.title} style={{ "--project-order": index } as CSSProperties}>
                <Link href={project.href ?? "/projects"} className="project-card-main">
                <div className="project-preview">
                  {project.video ? (
                    <video className="project-video" src={project.video} muted loop playsInline preload="none" aria-hidden="true" onPointerEnter={(event) => { void event.currentTarget.play().catch(() => undefined); }} onPointerLeave={(event) => event.currentTarget.pause()} />
                  ) : project.image ? (
                    project.image.startsWith("/") ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={`project-card-upload-image${project.imageFit === "contain" ? " project-logo-image" : ""}`}
                        onError={(event) => {
                          if (project.fallbackImage && event.currentTarget.getAttribute("src") !== project.fallbackImage) {
                            event.currentTarget.src = project.fallbackImage;
                          }
                        }}
                      />
                    ) : (
                      // Uploaded media is served from the configured Supabase project.
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={project.image}
                        alt=""
                        loading="lazy"
                        decoding="async"
                        className={`project-card-upload-image${project.imageFit === "contain" ? " project-logo-image" : ""}`}
                        onError={(event) => {
                          if (project.fallbackImage && event.currentTarget.getAttribute("src") !== project.fallbackImage) {
                            event.currentTarget.src = project.fallbackImage;
                          }
                        }}
                      />
                    )
                  ) : null}
                </div>
                <div className="project-meta">
                  <div>
                    <p>{project.category}</p>
                    <h3>{project.title}</h3>
                    {project.description && <p className="project-card-description">{project.key === "dakar" && !cmsRecentProjects ? messages.home.dakarDescription : project.description}</p>}
                    <span className="project-card-cta">{messages.home.discoverProject} <span aria-hidden="true">↗</span></span>
                  </div>
                  <span className="project-arrow">↗</span>
                </div>
                </Link>
                {project.externalLinks?.length ? <div className="project-external-links">{project.externalLinks.map((externalLink) => <a href={externalLink.url} key={externalLink.id} target="_blank" rel="noopener noreferrer" aria-label={`${externalLink.label} · ${project.title}`}><ProjectLinkIcon type={externalLink.link_type} /><span>{externalLink.label}</span><i aria-hidden="true">↗</i></a>)}</div> : <Link className="project-direct-visit" href={project.href ?? "/projects"}>{messages.home.discoverProject} <span aria-hidden="true">↗</span></Link>}
                <span className="project-card-number">{String(index + 1).padStart(2, "0")} / {String(recentProjects.length).padStart(2, "0")}</span>
              </article>
            ))}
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
              <p>{locale === "fr" ? "ENVIRONNEMENT DE DÉVELOPPEMENT" : "DEVELOPMENT ENVIRONMENT"}</p>
              <h2 id="home-tools-title">{locale === "fr" ? "LES OUTILS DE VISUAL STUDIO CODE" : "VISUAL STUDIO CODE TOOLS"}</h2>
              <p className="home-tools-intro">{locale === "fr" ? "Des outils intelligents pour organiser, concevoir, développer et donner vie aux projets numériques." : "Smart tools to organize, design, develop, and bring digital projects to life."}</p>
            </div>
          </div>
          <LogoLoop
            items={logoItems}
            duration={52}
            ariaLabel={locale === "fr" ? "Fonctionnalités Visual Studio Code en mouvement" : "Visual Studio Code features"}
          />
          <div className="vscode-tools-grid" role="list" aria-label={locale === "fr" ? "Les douze outils de Visual Studio Code" : "The twelve Visual Studio Code tools"}>
            {vscodeTools.map((tool, index) => <article className="vscode-tool-card reveal" role="listitem" key={tool.icon}>
              <span className="vscode-tool-number">{String(index + 1).padStart(2, "0")}</span>
              <span className="vscode-tool-icon"><ToolIcon name={tool.icon} /></span>
              <div className="vscode-tool-copy">
                <h3>{tool.title}</h3>
                <p>{tool.description}</p>
              </div>
              <span className="vscode-tool-arrow" aria-hidden="true">↗</span>
            </article>)}
          </div>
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
