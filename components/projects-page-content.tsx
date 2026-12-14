"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { useLocale } from "@/components/locale-provider";
import { getFooterRights, type Messages } from "@/components/translations";
import { BrandLogo } from "@/components/brand-logo";
import SiteHeader from "@/components/site-header";
import type { PublicPortfolioProjectWithLinks, ProjectLinkType } from "@/lib/portfolio-types";

function useReveal(refreshKey?: string | null) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root) return;
    const targets = root.querySelectorAll<HTMLElement>(".reveal");
    if (!("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => entries.forEach((entry) => {
      if (entry.isIntersecting) { entry.target.classList.add("visible"); observer.unobserve(entry.target); }
    }), { threshold: 0.12 });
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, [refreshKey]);
  return ref;
}

type ProjectKey = keyof Messages["projects"]["items"];
type ProjectCard = {
  key?: ProjectKey;
  title: string;
  slug: string;
  image?: string;
  imageFit?: "contain";
  video?: string;
  category: string;
  description: string;
  status: string;
  externalLinks?: { id: string; label: string; url: string; link_type: ProjectLinkType }[];
};

const fallbackProjects: Array<Omit<ProjectCard, "category" | "description" | "status"> & { key: ProjectKey }> = [
  { key: "dakar", title: "DAKAR 2026", slug: "dakar-2026", image: "/projects/dakar-2026/logo-officiel-transparent.png", imageFit: "contain" },
  { key: "toktok", title: "TOKTOK", slug: "toktok", image: "/projects/toktok/logo.png", imageFit: "contain" },
  { key: "digijef", title: "DIGIJËF AGENCY", slug: "digijef-agency", image: "/projects/digijef-agency/logo.png", imageFit: "contain" },
  { key: "maxIt", title: "MAX IT", slug: "max-it" },
  { key: "inaStore", title: "INA STORE", slug: "ina-store", image: "/ina-store.png" },
  { key: "ndaje", title: "NDAJE", slug: "ndaje", image: "/projects/ndaje/logo.svg", imageFit: "contain" },
  { key: "pubLab", title: "PUB LAB", slug: "pub-lab" },
  { key: "karitediema", title: "KARITÉDIEMA", slug: "karitediema", video: "/karitediema.mp4" },
];

export default function Projects({ cmsProjects }: { cmsProjects: PublicPortfolioProjectWithLinks[] | null }) {
  const { locale, messages } = useLocale();
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const trackRef = useRef<HTMLDivElement>(null);
  const wrap = useReveal(activeCategory);
  const projects: ProjectCard[] = cmsProjects
    ? cmsProjects.map((project) => ({
      title: project.title,
      slug: project.slug,
      image: project.coverUrl ?? undefined,
      imageFit: project.cover_fit === "contain" ? "contain" : undefined,
      video: project.videoUrl ?? undefined,
      category: locale === "fr" ? project.category_fr : project.category_en || project.category_fr,
      description: locale === "fr" ? project.description_fr : project.description_en || project.description_fr,
      status: locale === "fr" ? project.status_fr : project.status_en || project.status_fr,
      externalLinks: project.externalLinks,
    }))
    : fallbackProjects.map((project) => {
      const copy = messages.projects.items[project.key];
      return {
        ...project,
        category: copy.type,
        description: copy.description,
        status: copy.status,
      };
    });
  const categories = Array.from(new Set(projects.map((project) => project.category).filter(Boolean)));
  const visibleProjects = activeCategory
    ? projects.filter((project) => project.category === activeCategory)
    : projects;

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const cards = Array.from(track.querySelectorAll<HTMLElement>("[data-project-slide]"));
    if (!cards.length) { setActiveSlide(0); return; }
    setActiveSlide(0);
    if (!("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver((entries) => {
      const mostVisible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (mostVisible) setActiveSlide(Number((mostVisible.target as HTMLElement).dataset.projectSlide));
    }, { root: track, threshold: [0.35, 0.6, 0.85] });
    cards.forEach((card) => observer.observe(card));
    return () => observer.disconnect();
  }, [activeCategory, visibleProjects.length]);

  function goToSlide(index: number) {
    const track = trackRef.current;
    const card = track?.querySelector<HTMLElement>(`[data-project-slide="${index}"]`);
    card?.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest", inline: "start" });
  }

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
          <div className="project-filters" role="group" aria-label={locale === "fr" ? "Filtrer les projets" : "Filter projects"}>
            <button type="button" className={activeCategory === null ? "active" : undefined} aria-pressed={activeCategory === null} onClick={() => setActiveCategory(null)}>
              {locale === "fr" ? "Tous" : "All"}<span>{String(projects.length).padStart(2, "0")}</span>
            </button>
            {categories.map((category) => {
              const count = projects.filter((project) => project.category === category).length;
              return (
                <button type="button" className={activeCategory === category ? "active" : undefined} aria-pressed={activeCategory === category} onClick={() => setActiveCategory(category)} key={category}>
                  {category}<span>{String(count).padStart(2, "0")}</span>
                </button>
              );
            })}
          </div>
          <p className="project-filter-count" aria-live="polite">
            {locale === "fr" ? `${visibleProjects.length} projet${visibleProjects.length > 1 ? "s" : ""}` : `${visibleProjects.length} project${visibleProjects.length === 1 ? "" : "s"}`}
          </p>
          {visibleProjects.length > 1 && <div className="project-rail-controls" aria-label={locale === "fr" ? "Navigation des projets" : "Project navigation"}>
            <span className="project-rail-position" aria-live="polite">{String(activeSlide + 1).padStart(2, "0")} <i>/</i> {String(visibleProjects.length).padStart(2, "0")}</span>
            <div className="project-rail-progress" role="progressbar" aria-label={locale === "fr" ? "Progression dans les projets" : "Project position"} aria-valuemin={1} aria-valuemax={visibleProjects.length} aria-valuenow={Math.min(activeSlide + 1, visibleProjects.length)}><span style={{ transform: `scaleX(${(activeSlide + 1) / visibleProjects.length})` }} /></div>
            <button type="button" onClick={() => goToSlide(Math.max(0, activeSlide - 1))} disabled={activeSlide === 0} aria-label={locale === "fr" ? "Projet précédent" : "Previous project"}>←</button>
            <button type="button" onClick={() => goToSlide(Math.min(visibleProjects.length - 1, activeSlide + 1))} disabled={activeSlide >= visibleProjects.length - 1} aria-label={locale === "fr" ? "Projet suivant" : "Next project"}>→</button>
          </div>}
          <p className="project-rail-hint">{locale === "fr" ? "Faites défiler horizontalement pour explorer" : "Scroll horizontally to explore"}<span aria-hidden="true">→</span></p>
          <div ref={trackRef} className="project-list-track" tabIndex={0} aria-label={messages.home.projectRailLabel}>
          {visibleProjects.map((project, index) => {
            const copy = (
              <>
                {project.category && <p>{project.category}</p>}<h2>{project.title}</h2>{project.description && <p>{project.description}</p>}{project.status && <span className="project-status">{project.status}</span>}
              </>
            );

            return (
              <article className={`portfolio-row portfolio-row-${index % 3} project-${project.slug} reveal`} data-project-slide={index} key={project.title} style={{ "--creation-order": index } as CSSProperties}>
                <div className="portfolio-index">{String(index + 1).padStart(2, "0")}</div>
                <div className={`portfolio-image${project.video ? " portfolio-image-video" : ""}`} data-parallax>
                  {project.image ? (
                    project.image.startsWith("/") ? (
                      <Image src={project.image} alt={project.title} fill sizes="(max-width: 900px) 100vw, 55vw" className={project.imageFit === "contain" ? "portfolio-image-contain" : undefined} unoptimized={project.image.endsWith(".svg")} />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                        <img className={`portfolio-upload-image${project.imageFit === "contain" ? " portfolio-image-contain" : ""}`} src={project.image} alt={project.title} />
                    )
                  ) : project.video ? (
                    <div className="portfolio-video-art" aria-hidden="true"><span className="portfolio-video-mark">{locale === "fr" ? "FILM · PROJET" : "FILM · PROJECT"}</span><strong>{project.title}</strong><span className="portfolio-video-play">▶</span><span className="portfolio-video-url">{project.category}</span></div>
                  ) : (
                    <div className="image-placeholder"><span>{messages.projects.visualsComing}</span></div>
                  )}
                  {project.video && <Link className="portfolio-video-open" href={`/projects/${project.slug}`} aria-label={`${messages.projects.detailLink} · ${project.title}`}><span aria-hidden="true">↗</span></Link>}
                </div>
                <Link
                  className="portfolio-copy project-detail-link"
                  href={`/projects/${project.slug}`}
                  aria-label={`${messages.projects.detailLink} · ${project.title}`}
                  data-project-preview-src={project.image ?? ""}
                  data-project-preview-title={project.title}
                >{copy}</Link>
                <div className="portfolio-project-actions">
                  <Link className="project-detail-cta" href={`/projects/${project.slug}`}>{messages.projects.detailLink} <span aria-hidden="true">↗</span></Link>
                  {project.externalLinks?.length ? project.externalLinks.map((externalLink) => <a className="project-external-action" href={externalLink.url} key={externalLink.id} target="_blank" rel="noopener noreferrer"><span>{externalLink.label}</span><i aria-hidden="true">↗</i></a>) : <Link className="project-external-action" href={`/projects/${project.slug}`}><span>{messages.home.visitProject}</span><i aria-hidden="true">↗</i></Link>}
                </div>
              </article>
            );
          })}
          </div>
        </section>
      </main>
      <footer className="site-footer reveal"><Link className="brand" href="/" aria-label={messages.common.homeLabel}><BrandLogo className="brand-mark" /></Link><p>{getFooterRights(locale)}</p><Link href="#top">{messages.common.backToTop}</Link></footer>
    </div>
  );
}
