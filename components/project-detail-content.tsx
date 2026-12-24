"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useLocale } from "@/components/locale-provider";
import { getFooterRights, type Messages } from "@/components/translations";
import type { ProjectDetail } from "@/components/project-detail-types";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import { ProjectLinkIcon } from "@/components/project-link-icon";
import { useReveal } from "@/components/use-reveal";
import { INA_STORE_LOGO_PATH } from "@/lib/ina-store-project";
import { MAX_IT_PROTOTYPE_LINK_ID } from "@/lib/max-it-project";
import Folder from "@/components/folder";

function getProjectMessageKey(slug: string): keyof Messages["projects"]["items"] {
  switch (slug) {
    case "toktok": return "toktok";
    case "digijef-agency": return "digijef";
    case "max-it": return "maxIt";
    case "ina-store": return "inaStore";
    case "ndaje": return "ndaje";
    case "pub-lab": return "pubLab";
    case "karitediema": return "karitediema";
    default: return "dakar";
  }
}

const projectNavigationOrder = [
  "toktok",
  "dakar-2026",
  "digijef-agency",
  "max-it",
  "ina-store",
  "ndaje",
  "pub-lab",
  "karitediema",
];

export default function ProjectDetailContent({ project }: { project: ProjectDetail }) {
  const { locale, messages } = useLocale();
  const wrap = useReveal();
  const [activeGalleryIndex, setActiveGalleryIndex] = useState<number | null>(null);
  const [shareMessage, setShareMessage] = useState("");
  const galleryDialogRef = useRef<HTMLDialogElement>(null);
  const galleryTouchStartRef = useRef<number | null>(null);
  const detail = messages.detail;
  const isDakar = project.slug === "dakar-2026";
  const isToktok = project.slug === "toktok";
  const isMaxIt = project.slug === "max-it";
  const isBrandLogo = project.image === INA_STORE_LOGO_PATH || project.image === "/projects/ndaje/logo.svg";
  const projectCopy = messages.projects.items[getProjectMessageKey(project.slug)];
  const paletteNames = isDakar ? detail.dakar.paletteNames : isToktok ? detail.toktok.paletteNames : [];
  const typography = isDakar
    ? ["Montserrat", "Clofie"].map((font, index) => `${font} — ${detail.dakar.typographyRoles[index]}`)
    : isToktok ? detail.toktok.typography : project.typography ?? [];
  const responsibilities = project.slug === "digijef-agency" ? detail.digijef.responsibilities : [];
  const projectImageAlt = isDakar
    ? detail.dakar.logoAlt
    : isToktok ? detail.toktok.logoAlt : project.slug === "digijef-agency" ? detail.digijef.logoAlt : project.imageAlt ?? project.title;
  const period = project.slug === "digijef-agency" ? detail.digijef.period : project.period;
  const role = project.slug === "digijef-agency" ? detail.digijef.role : project.role;
  const subtitle = isDakar ? detail.dakar.subtitle : project.subtitle;
  const charterTitle = isDakar
    ? detail.dakar.charterTitle
    : isToktok ? detail.toktok.charterTitle : project.charter?.title ?? "";
  const localizedCopy = project.localizedCopy?.[locale];
  const hasEditorialFallback = project.slug !== "saer";
  const projectTitle = isMaxIt
    ? detail.maxIt.title
    : project.slug === "jullig-gee"
      ? locale === "fr" ? "Créations audiovisuelles" : "Audiovisual creations"
      : project.title;
  const projectSubtitle = isMaxIt ? detail.maxIt.subtitle : subtitle;
  const projectShareTitle = isMaxIt ? `${detail.maxIt.title} — ${detail.maxIt.subtitle}` : project.title;
  const featuredVideo = project.video ?? project.videos?.[0]?.src;
  const featuredVideoTitle = project.videos?.find((video) => video.src === featuredVideo)?.title;
  const additionalVideos = project.videos?.filter((video) => video.src !== featuredVideo) ?? [];
  const projectCategory = isMaxIt
    ? detail.maxIt.category
    : localizedCopy?.category || (hasEditorialFallback ? projectCopy.type : "");
  const projectIntroduction = isMaxIt
    ? detail.maxIt.introduction
    : localizedCopy?.description || (hasEditorialFallback ? projectCopy.description : "");
  const projectDetail = isMaxIt ? detail.maxIt.description : localizedCopy?.detail;
  const projectHighlights = isMaxIt ? detail.maxIt.highlights : [];
  const projectStatus = isMaxIt ? projectCopy.status : localizedCopy?.status ?? projectCopy.status;
  const navigationIndex = projectNavigationOrder.findIndex((slug) => slug === project.slug);
  const previousProject = navigationIndex > 0 ? projectNavigationOrder[navigationIndex - 1] : null;
  const nextProject = navigationIndex >= 0 && navigationIndex < projectNavigationOrder.length - 1
    ? projectNavigationOrder[navigationIndex + 1]
    : null;
  const projectTitles: Record<string, string> = {
    "dakar-2026": "DAKAR 2026",
    toktok: "TOKTOK",
    "digijef-agency": "DIGIJËF AGENCY",
    "max-it": "MAX IT",
    "ina-store": "INA STORE",
    ndaje: "NDAJE",
    "pub-lab": "PUB LAB",
    karitediema: "KARITÉDIEMA",
  };
  const folderItems = project.tools?.length
    ? project.tools
    : [projectCategory || project.category, ...(project.responsibilities ?? [])].filter(Boolean).slice(0, 6);

  async function shareProject() {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: projectShareTitle, text: projectIntroduction || projectShareTitle, url });
        return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setShareMessage(locale === "fr" ? "Lien copié" : "Link copied");
    } catch {
      setShareMessage(locale === "fr" ? "Copie indisponible sur cet appareil" : "Copy is unavailable on this device");
    }
  }

  useEffect(() => {
    const dialog = galleryDialogRef.current;
    if (!dialog) return;
    if (activeGalleryIndex !== null && !dialog.open) dialog.showModal();
    if (activeGalleryIndex === null && dialog.open) dialog.close();
  }, [activeGalleryIndex]);

  useEffect(() => {
    if (activeGalleryIndex === null || !project.gallery?.length) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setActiveGalleryIndex((index) => index === null ? null : (index + 1) % project.gallery!.length);
      if (event.key === "ArrowLeft") setActiveGalleryIndex((index) => index === null ? null : (index - 1 + project.gallery!.length) % project.gallery!.length);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeGalleryIndex, project.gallery]);

  const changeGalleryIndex = (direction: -1 | 1) => {
    if (!project.gallery?.length) return;
    setActiveGalleryIndex((index) => index === null ? null : (index + direction + project.gallery!.length) % project.gallery!.length);
  };

  return (
    <div ref={wrap}>
      <SiteHeader />
      <main>
        <section className={`section project-detail project-detail-${project.slug}`}>
          <Link className="project-detail-back" href="/projects">{detail.back}</Link>
          <div className={`project-detail-hero reveal${isDakar ? " project-detail-hero-dakar" : ""}`}>
            <div className="project-detail-copy">
              {projectCategory && <p className="eyebrow"><span />{projectCategory}</p>}
              <h1>{projectTitle}</h1>
              {projectSubtitle && <p className="project-detail-subtitle">{projectSubtitle}</p>}
              {projectIntroduction && <p className="project-detail-intro">{projectIntroduction}</p>}
              {isDakar && <Link className="button button-primary project-discover-link" href="#presentation">{detail.discover} <span aria-hidden="true">↓</span></Link>}
              {period && (
                <dl className="project-detail-facts">
                  <div><dt>{detail.periodLabel}</dt><dd>{period}</dd></div>
                  <div><dt>{detail.roleLabel}</dt><dd>{role}</dd></div>
                </dl>
              )}
              <div className="project-detail-actions">
                {project.gallery?.length ? <a className="text-link" href="#project-gallery">{locale === "fr" ? "Explorer la galerie" : "Explore the gallery"} <span aria-hidden="true">↓</span></a> : null}
                <button className="project-share-button" type="button" onClick={() => void shareProject()}>
                  <span aria-hidden="true">↗</span>{locale === "fr" ? "Partager ce projet" : "Share this project"}
                </button>
                <span className="project-share-status" aria-live="polite">{shareMessage}</span>
              </div>
            </div>
            <div data-parallax className={`project-detail-visual${project.image || featuredVideo ? "" : " project-detail-visual-empty"}${project.imageDimensions ? " project-detail-visual-logo" : ""}${isBrandLogo ? " project-detail-visual-brand-logo" : ""}${isDakar ? " project-detail-visual-dakar" : ""}`}>
              {featuredVideo ? (
                <video
                  className="project-detail-video"
                  src={featuredVideo}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={`${project.title} — ${featuredVideoTitle ?? (locale === "fr" ? "vidéo du projet" : "project video")}`}
                >
                  {locale === "fr" ? "Votre navigateur ne prend pas en charge la lecture vidéo." : "Your browser does not support video playback."}
                </video>
              ) : project.image ? (
                project.imageDimensions ? (
                  <Image src={project.image} alt={projectImageAlt} width={project.imageDimensions.width} height={project.imageDimensions.height} className={isBrandLogo ? "project-detail-logo-image" : undefined} />
                ) : project.image.startsWith("/") ? (
                  <Image src={project.image} alt={projectImageAlt} fill sizes="(max-width: 900px) 100vw, 52vw" unoptimized={isDakar || project.image.endsWith(".svg")} className={isBrandLogo ? "project-detail-logo-image" : undefined} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className={`project-detail-upload-image${isBrandLogo ? " project-detail-logo-image" : ""}`} src={project.image} alt={projectImageAlt} />
                )
              ) : (
                <span>{detail.projectVisualPending}</span>
              )}
              <Folder
                className="project-detail-folder"
                items={folderItems.slice(0, 6)}
                label={locale === "fr" ? "Dossier du projet" : "Project folder"}
                color="#d86624"
                paperColor="#f7f1e8"
                size={0.85}
                theme="light"
              />
            </div>
          </div>

          {project.links && project.links.length > 0 && (
            <section className="project-detail-section project-links-section" aria-labelledby="project-links-heading">
              <p className="eyebrow">{detail.projectLinksTitle}</p>
              <h2 className="project-links-heading" id="project-links-heading">{detail.projectLinksTitle}</h2>
              <div className="project-links-grid">
                {project.links.map((item) => {
                  const visitLabel = {
                    website: detail.visitWebsite,
                    figma: detail.visitFigma,
                    prototype: detail.visitPrototype,
                    github: detail.visitGithub,
                    drive: detail.visitDrive,
                    other: detail.visitOther,
                  }[item.link_type];
                  const linkTitle = isMaxIt && item.id === MAX_IT_PROTOTYPE_LINK_ID
                    ? detail.maxIt.prototypeCta
                    : item.label;
                  const actionLabel = isMaxIt && item.link_type === "prototype"
                    ? detail.maxIt.prototypeCta
                    : item.link_type === "website" ? detail.visitWebsite : detail.visitLink;
                  const accessibleLabel = isMaxIt && item.link_type === "prototype"
                    ? detail.maxIt.prototypeCta
                    : `${visitLabel} : ${linkTitle}`;
                  return (
                    <article className="project-link-card" key={item.id}>
                      <span className="project-link-icon-badge"><ProjectLinkIcon type={item.link_type} /></span>
                      <div className="project-link-copy"><h3>{linkTitle}</h3><span>{detail.projectLinkTypes[item.link_type]}</span></div>
                      <a className="button button-secondary" href={item.url} target="_blank" rel="noopener noreferrer" aria-label={accessibleLabel}>
                        {actionLabel} <span aria-hidden="true">↗</span>
                      </a>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {additionalVideos.length > 0 && (
            <section className="project-detail-section project-detail-videos">
              <p className="eyebrow">{locale === "fr" ? "Vidéo complémentaire" : "Additional video"}</p>
              <h2>{locale === "fr" ? "Autre vidéo" : "More video"}</h2>
              <div className="project-detail-video-grid">
                {additionalVideos.map((video) => (
                  <figure className="project-detail-video-card" key={video.src}>
                    <video
                      src={video.src}
                      controls
                      playsInline
                      preload="metadata"
                      aria-label={`${project.title} — ${video.title}`}
                    >
                      {locale === "fr" ? "Votre navigateur ne prend pas en charge la lecture vidéo." : "Your browser does not support video playback."}
                    </video>
                    <figcaption>{video.title}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {(projectDetail || projectHighlights.length > 0) && (
            <section className="project-detail-section">
              <p className="eyebrow">{detail.caseStudyLabel}</p>
              {projectDetail && <p className="project-case-copy">{projectDetail}</p>}
              {projectHighlights.length > 0 && (
                <ul className="project-case-tags">
                  {projectHighlights.map((highlight) => <li key={highlight}>{highlight}</li>)}
                </ul>
              )}
            </section>
          )}

          {!isDakar && (projectCategory || projectStatus || (project.tools && project.tools.length > 0)) && (
            <section className="project-detail-section project-overview">
              <p className="eyebrow">{detail.caseStudyLabel}</p>
              <h2>{projectCategory}</h2>
              {project.tools && project.tools.length > 0 && (
                <div className="project-tools">
                  <h3>{detail.toolsLabel}</h3>
                  <ul className="project-case-tags">{project.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
                </div>
              )}
              {projectStatus && !project.tools && project.slug !== "digijef-agency" && <p className="project-status project-detail-status">{projectStatus}</p>}
            </section>
          )}

          {project.gallery && project.gallery.length > 0 && (
            <section className="project-detail-section" id="project-gallery">
              <p className="eyebrow">{locale === "fr" ? "Galerie" : "Gallery"}</p>
              <div className="project-media-gallery">
                {project.gallery.map((src, index) => <button className="project-gallery-trigger" type="button" key={src} onClick={() => setActiveGalleryIndex(index)} aria-label={`${locale === "fr" ? "Agrandir le visuel" : "Enlarge visual"} ${index + 1} / ${project.gallery!.length}`}>
                  {src.startsWith("/") ? (
                    <Image src={src} alt={`${project.title} — ${locale === "fr" ? "visuel du projet" : "project visual"}`} width={1000} height={700} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={src} alt={`${project.title} — ${locale === "fr" ? "visuel du projet" : "project visual"}`} loading="lazy" />
                  )}
                  <span aria-hidden="true">↗</span>
                </button>)}
              </div>
              <dialog className="project-gallery-dialog" ref={galleryDialogRef} aria-label={locale === "fr" ? "Galerie du projet" : "Project gallery"} onClose={() => setActiveGalleryIndex(null)} onClick={(event) => { if (event.target === event.currentTarget) setActiveGalleryIndex(null); }}>
                {activeGalleryIndex !== null && project.gallery[activeGalleryIndex] && <div className="project-gallery-lightbox" onTouchStart={(event) => { galleryTouchStartRef.current = event.touches[0]?.clientX ?? null; }} onTouchEnd={(event) => {
                  const startX = galleryTouchStartRef.current;
                  const endX = event.changedTouches[0]?.clientX;
                  if (startX !== null && endX !== undefined && Math.abs(endX - startX) > 48) changeGalleryIndex(endX < startX ? 1 : -1);
                  galleryTouchStartRef.current = null;
                }}>
                  <button className="project-gallery-close" type="button" onClick={() => setActiveGalleryIndex(null)} aria-label={locale === "fr" ? "Fermer la galerie" : "Close gallery"}>×</button>
                  <button className="project-gallery-previous" type="button" onClick={() => changeGalleryIndex(-1)} aria-label={locale === "fr" ? "Visuel précédent" : "Previous image"}>←</button>
                  {project.gallery[activeGalleryIndex].startsWith("/") ? <Image src={project.gallery[activeGalleryIndex]} alt={`${project.title} — ${locale === "fr" ? "visuel du projet" : "project visual"}`} fill sizes="90vw" /> : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={project.gallery[activeGalleryIndex]} alt={`${project.title} — ${locale === "fr" ? "visuel du projet" : "project visual"}`} />
                  )}
                  <button className="project-gallery-next" type="button" onClick={() => changeGalleryIndex(1)} aria-label={locale === "fr" ? "Visuel suivant" : "Next image"}>→</button>
                  <p aria-live="polite">{project.title} · {activeGalleryIndex + 1} / {project.gallery.length}</p>
                </div>}
              </dialog>
            </section>
          )}

          {isDakar && (
            <div className="dakar-case-study">
              <section className="project-detail-section" id="presentation">
                <p className="eyebrow">{detail.dakar.presentation}</p>
                <h2>{detail.dakar.title}</h2>
                <p className="project-case-copy">{detail.dakar.context}</p>
              </section>

              <section className="project-detail-section">
                <p className="eyebrow">{detail.dakar.conceptSection}</p>
                <h2>{detail.dakar.conceptTitle}</h2>
                <p className="project-case-copy">{detail.dakar.concept}</p>
                <div className="project-case-callout">
                  <h3>{detail.dakar.valuesTitle}</h3>
                  <p>{detail.dakar.values}</p>
                </div>
              </section>

              <section className="project-detail-section project-guidelines">
                <p className="eyebrow">{detail.dakar.identitySection}</p>
                <h2>{detail.dakar.paletteTitle}</h2>
                {project.palette && (
                  <div className="brand-palette">
                    {project.palette.map((color, index) => (
                      <div className="brand-color" key={color.value}>
                        <span className="brand-color-swatch" style={{ backgroundColor: color.value }} />
                        <span>{paletteNames[index] ?? color.name}</span>
                        <code>{color.value}</code>
                      </div>
                    ))}
                  </div>
                )}
                <div className="brand-typography">
                  <h3>{detail.typography}</h3>
                  <ul>{typography.map((font) => <li key={font}>{font}</li>)}</ul>
                </div>
                <div className="brand-typography">
                  <h3>{detail.dakar.graphicSystemTitle}</h3>
                  <ul className="project-case-tags">
                    {detail.dakar.graphicSystem.map((item) => <li key={item}>{item}</li>)}
                  </ul>
                </div>
              </section>

              <section className="project-detail-section">
                <p className="eyebrow">{detail.dakar.applicationsSection}</p>
                <h2>{detail.dakar.applicationsTitle}</h2>
                <ul className="project-case-tags">
                  {detail.dakar.applications.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </section>

              <section className="project-detail-section">
                <p className="eyebrow">{detail.dakar.contributionSection}</p>
                <h2>{detail.dakar.contributionTitle}</h2>
                <p className="project-case-copy">{detail.dakar.contributionNote}</p>
                <dl className="project-contribution">
                  {detail.dakar.contributionLabels.map((label) => (
                    <div key={label}><dt>{label}</dt><dd>{detail.dakar.unknown}</dd></div>
                  ))}
                </dl>
              </section>
            </div>
          )}

          {responsibilities.length > 0 && (
            <section className="project-detail-section">
              <p className="eyebrow">{detail.responsibilities}</p>
              <ul className="project-responsibilities">
                {responsibilities.map((responsibility) => <li key={responsibility}>{responsibility}</li>)}
              </ul>
            </section>
          )}

          {!isDakar && (project.palette || typography.length > 0) && (
            <section className="project-detail-section project-guidelines">
              <p className="eyebrow">{detail.charterElements}</p>
              <h2>{detail.identity}</h2>
              {project.palette && (
                <div className="brand-palette">
                  {project.palette.map((color, index) => (
                    <div className="brand-color" key={color.value}>
                      <span className="brand-color-swatch" style={{ backgroundColor: color.value }} />
                      <span>{paletteNames[index] ?? color.name}</span>
                      <code>{color.value}</code>
                    </div>
                  ))}
                </div>
              )}
              {typography.length > 0 && (
                <div className="brand-typography">
                  <h3>{detail.typography}</h3>
                  <ul>{typography.map((font) => <li key={font}>{font}</li>)}</ul>
                </div>
              )}
            </section>
          )}

          {project.charter && (
            <section className="project-detail-section project-charter">
              <div className="project-charter-heading">
                <div>
                  <p className="eyebrow">{isDakar ? detail.dakar.gallerySection : detail.documentSource}</p>
                  <h2>{isDakar ? detail.dakar.galleryTitle : charterTitle}</h2>
                  {isDakar && <p className="project-case-gallery-note">{detail.dakar.galleryNote}</p>}
                </div>
                <div className="project-charter-actions">
                  <a className="button button-secondary" href={project.charter.path} target="_blank" rel="noopener noreferrer">{detail.viewPdf} <span>↗</span></a>
                  <a className="text-link" href={project.charter.path} download>{detail.download} <span>↓</span></a>
                </div>
              </div>
              <iframe className="project-charter-viewer" src={`${project.charter.path}#toolbar=1&navpanes=0`} title={charterTitle} loading="lazy" />
            </section>
          )}

          <nav className="project-case-navigation" aria-label={detail.projectNavigation}>
            <Link className="text-link" href="/projects">{messages.common.allProjects}</Link>
            {previousProject && <Link className="text-link" href={`/projects/${previousProject}`}>← {detail.previousProjectLabel} · {projectTitles[previousProject]}</Link>}
            {nextProject && <Link className="text-link" href={`/projects/${nextProject}`}>{detail.nextProjectLabel} · {projectTitles[nextProject]} →</Link>}
            <Link className="button button-primary" href="/contact">{detail.contactCta} <span aria-hidden="true">↗</span></Link>
          </nav>

          {project.slug === "digijef-agency" && <p className="project-source-note">{detail.digijef.sourceNote}</p>}
        </section>
      </main>
      <footer className="site-footer reveal">
        <Link className="brand" href="/" aria-label={messages.common.homeLabel}><BrandLogo className="brand-mark" /></Link>
        <p>{getFooterRights(locale)}</p>
        <Link href="/projects">{messages.common.allProjects}</Link>
      </footer>
    </div>
  );
}
