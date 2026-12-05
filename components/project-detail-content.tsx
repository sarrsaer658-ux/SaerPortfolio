"use client";

import Image from "next/image";
import Link from "next/link";
import { useLocale } from "@/components/locale-provider";
import type { Messages } from "@/components/translations";
import type { ProjectDetail } from "@/components/project-detail-types";
import SiteHeader from "@/components/site-header";
import { BrandLogo } from "@/components/brand-logo";
import { ProjectLinkIcon } from "@/components/project-link-icon";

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
  const detail = messages.detail;
  const isDakar = project.slug === "dakar-2026";
  const isToktok = project.slug === "toktok";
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
  const projectCategory = localizedCopy?.category || (hasEditorialFallback ? projectCopy.type : "");
  const projectIntroduction = localizedCopy?.description || (hasEditorialFallback ? projectCopy.description : "");
  const projectDetail = localizedCopy?.detail;
  const projectStatus = localizedCopy?.status ?? projectCopy.status;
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

  return (
    <div>
      <SiteHeader />
      <main>
        <section className="section project-detail">
          <Link className="project-detail-back" href="/projects">{detail.back}</Link>
          <div className={`project-detail-hero reveal${isDakar ? " project-detail-hero-dakar" : ""}`}>
            <div className="project-detail-copy">
              {projectCategory && <p className="eyebrow"><span />{projectCategory}</p>}
              <h1>{project.title}</h1>
              {subtitle && <p className="project-detail-subtitle">{subtitle}</p>}
              {projectIntroduction && <p className="project-detail-intro">{projectIntroduction}</p>}
              {isDakar && <Link className="button button-primary project-discover-link" href="#presentation">{detail.discover} <span aria-hidden="true">↓</span></Link>}
              {period && (
                <dl className="project-detail-facts">
                  <div><dt>{detail.periodLabel}</dt><dd>{period}</dd></div>
                  <div><dt>{detail.roleLabel}</dt><dd>{role}</dd></div>
                </dl>
              )}
            </div>
            <div data-parallax className={`project-detail-visual${project.image || project.video ? "" : " project-detail-visual-empty"}${project.imageDimensions ? " project-detail-visual-logo" : ""}${isDakar ? " project-detail-visual-dakar" : ""}`}>
              {project.video ? (
                <video
                  className="project-detail-video"
                  src={project.video}
                  controls
                  playsInline
                  preload="metadata"
                  aria-label={`${project.title} — ${locale === "fr" ? "vidéo du projet" : "project video"}`}
                >
                  {locale === "fr" ? "Votre navigateur ne prend pas en charge la lecture vidéo." : "Your browser does not support video playback."}
                </video>
              ) : project.image ? (
                project.imageDimensions ? (
                  <Image src={project.image} alt={projectImageAlt} width={project.imageDimensions.width} height={project.imageDimensions.height} />
                ) : project.image.startsWith("/") ? (
                  <Image src={project.image} alt={projectImageAlt} fill sizes="(max-width: 900px) 100vw, 52vw" unoptimized={isDakar || project.image.endsWith(".svg")} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img className="project-detail-upload-image" src={project.image} alt={projectImageAlt} />
                )
              ) : (
                <span>{detail.projectVisualPending}</span>
              )}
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
                  return (
                    <article className="project-link-card" key={item.id}>
                      <span className="project-link-icon-badge"><ProjectLinkIcon type={item.link_type} /></span>
                      <div className="project-link-copy"><h3>{item.label}</h3><span>{detail.projectLinkTypes[item.link_type]}</span></div>
                      <a className="button button-secondary" href={item.url} target="_blank" rel="noopener noreferrer" aria-label={`${visitLabel} : ${item.label}`}>
                        {item.link_type === "website" ? detail.visitWebsite : detail.visitLink} <span aria-hidden="true">↗</span>
                      </a>
                    </article>
                  );
                })}
              </div>
            </section>
          )}

          {projectDetail && (
            <section className="project-detail-section">
              <p className="eyebrow">{detail.caseStudyLabel}</p>
              <p className="project-case-copy">{projectDetail}</p>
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
            <section className="project-detail-section">
              <p className="eyebrow">{locale === "fr" ? "Galerie" : "Gallery"}</p>
              <div className="project-media-gallery">
                {project.gallery.map((src) => (
                  src.startsWith("/") ? (
                    <Image key={src} src={src} alt={`${project.title} — ${locale === "fr" ? "visuel du projet" : "project visual"}`} width={1000} height={700} />
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img key={src} src={src} alt={`${project.title} — ${locale === "fr" ? "visuel du projet" : "project visual"}`} />
                  )
                ))}
              </div>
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
        <p>{messages.common.footerRights}</p>
        <Link href="/projects">{messages.common.allProjects}</Link>
      </footer>
    </div>
  );
}
