"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import { getAboutContent, getProfileSocialLinks } from "@/components/profile-content";
import { getFooterRights } from "@/components/translations";
import { ProjectLinkIcon } from "@/components/project-link-icon";
import { getCvDownloadUrl } from "@/lib/cv-url";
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

function useReveal() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, []);
  return ref;
}

export default function Home({ cmsRecentProjects, cmsServices }: { cmsRecentProjects: PublicPortfolioProjectWithLinks[] | null; cmsServices: PortfolioService[] | null }) {
  const wrap = useReveal();
  const { locale, messages, profile } = useLocale();
  const [activeToolCategory, setActiveToolCategory] = useState(0);
  const [hasFocusedToolCategory, setHasFocusedToolCategory] = useState(false);
  const toolOrbitRef = useRef<HTMLDivElement>(null);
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
  const toolCategories = locale === "fr"
    ? [
      { title: "Conception & Design", description: "Imaginer les identités visuelles et leurs supports.", tools: ["Figma", "Adobe Photoshop", "Adobe Illustrator", "Canva"] },
      { title: "Développement & Web", description: "Concevoir et mettre en ligne des expériences web.", tools: ["HTML, CSS, JavaScript", "React", "WordPress", "Elementor"] },
      { title: "Gestion de projets", description: "Planifier le travail, coordonner les étapes et suivre l’avancement.", tools: ["Notion", "Trello", "Jira", "ClickUp"] },
      { title: "Communication & Collaboration", description: "Partager les informations et faciliter le travail en équipe.", tools: ["Meta Business Suite", "Google Workspace", "Microsoft Office", "Slack"] },
      { title: "Automatisation & Intelligence artificielle", description: "Automatiser certaines tâches et explorer de nouvelles pistes.", tools: ["ChatGPT", "Zapier", "Make", "Outils d’IA générative"] },
      { title: "Analyse & Organisation", description: "Structurer les données, mesurer les résultats et préparer les bilans.", tools: ["Google Analytics", "Google Sheets", "Tableaux de bord", "Outils de reporting"] },
    ]
    : [
      { title: "Design", description: "Shape visual identities and the materials that support them.", tools: ["Figma", "Adobe Photoshop", "Adobe Illustrator", "Canva"] },
      { title: "Web Development", description: "Design and publish useful web experiences.", tools: ["HTML, CSS, JavaScript", "React", "WordPress", "Elementor"] },
      { title: "Project Management", description: "Plan the work, coordinate each phase and track progress.", tools: ["Notion", "Trello", "Jira", "ClickUp"] },
      { title: "Communication & Collaboration", description: "Share information and make teamwork easier.", tools: ["Meta Business Suite", "Google Workspace", "Microsoft Office", "Slack"] },
      { title: "Automation & Artificial Intelligence", description: "Automate selected tasks and explore new approaches.", tools: ["ChatGPT", "Zapier", "Make", "Generative AI tools"] },
      { title: "Analytics & Organization", description: "Structure data, measure results and prepare reports.", tools: ["Google Analytics", "Google Sheets", "Dashboards", "Reporting tools"] },
    ];
  const toolLogoFiles: Record<string, string[]> = {
    "Figma": ["figma.svg"],
    "Adobe Photoshop": ["adobe-photoshop.svg"],
    "Adobe Illustrator": ["adobe-illustrator.svg"],
    "HTML, CSS, JavaScript": ["html5.svg", "css3.svg", "javascript.svg"],
    "React": ["react.svg"],
    "WordPress": ["wordpress.svg"],
    "Notion": ["notion.svg"],
    "Trello": ["trello.svg"],
    "Jira": ["jira.svg"],
    "Meta Business Suite": ["meta.svg"],
    "Google Workspace": ["google-workspace.svg"],
    "Slack": ["slack.svg"],
    "ChatGPT": ["openai.svg"],
    "Zapier": ["zapier.svg"],
    "Google Analytics": ["google-analytics.svg"],
    "Google Sheets": ["google-sheets.svg"],
  };
  const toolWordmarks: Record<string, string> = {
    "Adobe Photoshop": "Photoshop",
    "Adobe Illustrator": "Illustrator",
    "Canva": "Canva",
    "Elementor": "Elementor",
    "ClickUp": "ClickUp",
    "Microsoft Office": "Office",
    "Make": "Make",
    "Outils d’IA générative": "IA générative",
    "Generative AI tools": "Generative AI",
    "Tableaux de bord": "Données",
    "Dashboards": "Data",
    "Outils de reporting": "Rapports",
    "Reporting tools": "Reports",
  };
  const toolOrbitItems = toolCategories.flatMap((category, categoryIndex) => category.tools.map((label, categoryToolIndex) => ({
    categoryIndex,
    label,
    logoFiles: toolLogoFiles[label] ?? [],
    wordmark: toolWordmarks[label] ?? label,
    categoryToolIndex,
  })));
  const toolCountPerCategory = Math.ceil(toolOrbitItems.length / 2);

  useEffect(() => {
    const scene = toolOrbitRef.current;
    if (!scene || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const nodes = Array.from(scene.querySelectorAll<HTMLElement>(".tool-orbit-node"));
    let frame = 0;
    let lastX = 0;
    let lastY = 0;
    const update = () => {
      frame = 0;
      const rect = scene.getBoundingClientRect();
      const x = (lastX - rect.left) / rect.width * 2 - 1;
      const y = (lastY - rect.top) / rect.height * 2 - 1;
      scene.style.setProperty("--scene-tilt-x", `${-y * 2.2}deg`);
      scene.style.setProperty("--scene-tilt-y", `${x * 2.8}deg`);
      nodes.forEach((node) => {
        const depth = Number(node.dataset.depth ?? 1);
        node.style.setProperty("--mouse-x", `${x * 16 * depth}px`);
        node.style.setProperty("--mouse-y", `${y * 13 * depth}px`);
        node.style.setProperty("--mouse-tilt-x", `${-y * 5 * depth}deg`);
        node.style.setProperty("--mouse-tilt-y", `${x * 7 * depth}deg`);
      });
    };
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;
      lastX = event.clientX;
      lastY = event.clientY;
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    const reset = () => {
      if (frame) window.cancelAnimationFrame(frame);
      frame = 0;
      scene.style.setProperty("--scene-tilt-x", "0deg");
      scene.style.setProperty("--scene-tilt-y", "0deg");
      nodes.forEach((node) => {
        node.style.setProperty("--mouse-x", "0px");
        node.style.setProperty("--mouse-y", "0px");
        node.style.setProperty("--mouse-tilt-x", "0deg");
        node.style.setProperty("--mouse-tilt-y", "0deg");
      });
    };
    scene.addEventListener("pointermove", onPointerMove, { passive: true });
    scene.addEventListener("pointerleave", reset, { passive: true });
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      scene.removeEventListener("pointermove", onPointerMove);
      scene.removeEventListener("pointerleave", reset);
    };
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
              <p>{locale === "fr" ? "LES OUTILS AU SERVICE DES IDÉES" : "TOOLS THAT BRING IDEAS TO LIFE"}</p>
              <h2 id="home-tools-title">{locale === "fr" ? <>Une idée prend vie<br /><em>grâce aux bons outils.</em></> : <>Ideas come to life<br /><em>with the right tools.</em></>}</h2>
              <p className="home-tools-intro">{locale === "fr" ? "Chaque projet commence par une idée. Je mobilise les outils numériques, créatifs et collaboratifs adaptés pour concevoir, organiser et donner vie à des solutions concrètes." : "Every project starts with an idea. I choose the right digital, creative and collaborative tools to design, organize and bring practical solutions to life."}</p>
            </div>
            <div className="home-tool-categories" role="group" aria-label={locale === "fr" ? "Catégories d’outils" : "Tool categories"}>
              {toolCategories.map((category, index) => <button className={`home-tool-category-choice${activeToolCategory === index ? " is-active" : ""}`} type="button" aria-pressed={activeToolCategory === index} key={category.title} onClick={() => { setActiveToolCategory(index); setHasFocusedToolCategory(true); }}>
                <span>{String(index + 1).padStart(2, "0")}</span><strong>{category.title}</strong><i aria-hidden="true">↗</i>
              </button>)}
            </div>
            <div className="home-tool-category-detail" aria-live="polite">
              <p>{toolCategories[activeToolCategory]?.description}</p>
              <ul>{toolCategories[activeToolCategory]?.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
            </div>
            <p className="home-tools-mantra reveal">{locale === "fr" ? "Imaginer. Concevoir. Organiser. Développer. Améliorer." : "Imagine. Design. Organize. Develop. Improve."}</p>
          </div>
          <div className="home-tool-orbit-space reveal" ref={toolOrbitRef} data-active-category={activeToolCategory} data-focus-tools={hasFocusedToolCategory ? "true" : "false"} aria-label={locale === "fr" ? "Nuage 3D interactif des outils numériques" : "Interactive 3D field of digital tools"}>
            <div className="tool-orbit-scene">
              <span className="tool-orbit-ring tool-orbit-ring-one" aria-hidden="true" />
              <span className="tool-orbit-ring tool-orbit-ring-two" aria-hidden="true" />
              <span className="tool-orbit-ring tool-orbit-ring-three" aria-hidden="true" />
              <div className="tool-orbit-core" aria-hidden="true"><span>✳</span><strong>{locale === "fr" ? "IDÉE" : "IDEA"}</strong><small>01 — 06</small></div>
              {toolOrbitItems.map((item, index) => {
                const ring = index % 2;
                const slot = Math.floor(index / 2);
                const angle = slot * (Math.PI * 2 / toolCountPerCategory) + ring * 0.12;
                const radiusX = ring ? 43 : 31;
                const radiusY = ring ? 41 : 30;
                const depth = ((index % 3) - 1) * 46;
                const orbitStyle = {
                  "--orbit-x": `${50 + Math.cos(angle) * radiusX}%`,
                  "--orbit-y": `${50 + Math.sin(angle) * radiusY}%`,
                  "--orbit-depth": `${depth}px`,
                  "--float-duration": `${4.4 + (index % 5) * 0.47}s`,
                  "--float-delay": `${-(index % 8) * 0.37}s`,
                  "--float-phase": `${(index % 4) * 3}deg`,
                  "--float-phase-reverse": `${-(index % 4) * 1.7}deg`,
                  "--node-size": `${48 + (index % 4) * 7}px`,
                } as CSSProperties;
                return <button className="tool-orbit-node" type="button" key={`${item.categoryIndex}-${item.label}`} style={orbitStyle} data-depth={ring ? 1 : 0.68} data-tool-category={item.categoryIndex} data-mobile-visible={item.categoryToolIndex < 2 ? "true" : "false"} data-tablet-visible={item.categoryToolIndex < 3 ? "true" : "false"} aria-label={`${item.label} · ${toolCategories[item.categoryIndex]?.title}`} title={item.label} onClick={() => { setActiveToolCategory(item.categoryIndex); setHasFocusedToolCategory(true); }}>
                  <span className="tool-orbit-float">
                    <span className="tool-orbit-disc">
                      {item.logoFiles.length ? <span className={`tool-orbit-logos${item.logoFiles.length > 1 ? " is-stack" : ""}`}>{item.logoFiles.map((logo) => <Image src={`/tool-icons/${logo}`} key={logo} alt="" width={48} height={48} loading="lazy" decoding="async" unoptimized />)}</span> : <span className="tool-orbit-wordmark">{item.wordmark}</span>}
                    </span>
                    <span className="tool-orbit-label">{item.label}</span>
                  </span>
                </button>;
              })}
            </div>
            <p className="tool-orbit-instruction">{locale === "fr" ? "Survolez les logos · Sélectionnez une famille" : "Hover over a mark · Choose a tool family"}</p>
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
