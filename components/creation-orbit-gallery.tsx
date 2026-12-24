"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import PaperCrumple from "@/components/paper-crumple";
import InfiniteMenu from "@/components/infinite-menu";

export type CreationProject = {
  title: string;
  slug: string;
  caseUrl?: string;
  category: string;
  description: string;
  detail: string;
  status: string;
  image?: string;
  previewImage?: string;
  visualType?: "logo";
  video?: string;
  gallery: string[];
  externalLinks?: { id: string; label: string; url: string }[];
};

type Creation = {
  id: string;
  title: string;
  category: string;
  src?: string;
  previewSrc?: string;
  video?: string;
  project: CreationProject;
  mediaIndex: number;
};

type InfiniteMenuItem = {
  image: string;
  link?: string;
  title?: string;
  description?: string;
};

const frText = {
  all: "Toutes les créations", previous: "Page précédente", next: "Page suivante",
  open: "Ouvrir la création", detail: "Étude de cas complète", close: "Fermer",
  prevItem: "Création précédente", nextItem: "Création suivante", noMedia: "Visuel à venir",
  hint: "Sélectionnez une création",
};
const enText = {
  all: "All creations", previous: "Previous page", next: "Next page",
  open: "Open creation", detail: "Full case study", close: "Close",
  prevItem: "Previous creation", nextItem: "Next creation", noMedia: "Visual coming soon",
  hint: "Select a creation",
};

export default function CreationOrbitGallery({ projects, locale }: { projects: CreationProject[]; locale: "fr" | "en" }) {
  const copy = locale === "fr" ? frText : enText;
  const [category, setCategory] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const creations = useMemo<Creation[]>(() => projects.flatMap((project) => {
    const media: Array<{ src?: string; previewSrc?: string; video?: string }> = [];
    if (project.image) media.push({ src: project.image, previewSrc: project.previewImage });
    project.gallery.forEach((src) => { if (src && src !== project.image) media.push({ src }); });
    if (project.video) media.push({ video: project.video });
    if (!media.length) media.push({});
    return media.map((item, mediaIndex) => ({
      id: `${project.slug}-${mediaIndex}`,
      title: project.title,
      category: project.category,
      src: item.src,
      previewSrc: item.previewSrc,
      video: item.video,
      project,
      mediaIndex,
    }));
  }), [projects]);

  const categories = useMemo(() => Array.from(new Set(creations.map((item) => item.category).filter(Boolean))), [creations]);
  const filtered = useMemo(() => category ? creations.filter((item) => item.category === category) : creations, [category, creations]);
  const activeIndex = activeId ? filtered.findIndex((item) => item.id === activeId) : -1;
  const active = activeIndex >= 0 ? filtered[activeIndex] : null;
  const menuItems = useMemo<InfiniteMenuItem[]>(() => filtered.map((item) => ({
    image: item.previewSrc
      ?? item.src
      ?? (item.project.slug === "karitediema" ? "/karitediema.png" : ""),
    link: item.project.caseUrl,
    title: item.title,
    description: item.project.description || item.project.detail || item.category,
  })), [filtered]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (active && !dialog.open) dialog.showModal();
    if (!active && dialog.open) dialog.close();
  }, [active]);

  useEffect(() => {
    if (activeIndex < 0) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "ArrowRight") setActiveId(filtered[(activeIndex + 1) % filtered.length]?.id ?? null);
      if (event.key === "ArrowLeft") setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length]?.id ?? null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, filtered]);

  function chooseCategory(next: string | null) {
    setCategory(next);
    setActiveId(null);
  }

  return (
    <section className="section creation-gallery-section" aria-label={locale === "fr" ? "Galerie des créations" : "Creation gallery"}>
      <div className="creation-gallery-heading">
        <div><p className="eyebrow">{locale === "fr" ? "PORTFOLIO · SÉLECTION" : "PORTFOLIO · SELECTED WORK"}</p><h2>{locale === "fr" ? <>Mes <em>créations</em></> : <>Selected <em>work</em></>}</h2></div>
        <p>{locale === "fr" ? "Des identités aux expériences numériques, chaque projet prend sa place dans l’espace." : "From visual identities to digital experiences, each project finds its place in space."}</p>
      </div>

      <div className="creation-gallery-filters" role="group" aria-label={locale === "fr" ? "Filtrer par catégorie" : "Filter by category"}>
        <button type="button" className={!category ? "active" : ""} aria-pressed={!category} onClick={() => chooseCategory(null)}>{copy.all}<span>{String(creations.length).padStart(2, "0")}</span></button>
        {categories.map((item) => <button type="button" className={category === item ? "active" : ""} aria-pressed={category === item} onClick={() => chooseCategory(item)} key={item}>{item}<span>{String(creations.filter((creation) => creation.category === item).length).padStart(2, "0")}</span></button>)}
      </div>

      <div className="creation-gallery-toolbar">
        <span>{String(filtered.length).padStart(2, "0")} {locale === "fr" ? "visuels" : "visuals"}<i>·</i>{copy.hint}</span>
      </div>

      <div className="creation-infinite-menu-stage">
        <InfiniteMenu
            key={category ?? "all"}
            items={menuItems}
            count={160}
            tileSize={0.58}
            zoom={1.65}
            inertia={0.6}
            autoplay={3}
            grayscale={false}
            dim={0.34}
            intro
            showInfo
            theme="light"
            accentColor="#B86446"
            className="creation-infinite-menu"
            onItemClick={(_: InfiniteMenuItem, index: number) => {
              const item = filtered[index];
              if (item) setActiveId(item.id);
            }}
            renderInfo={(item: InfiniteMenuItem, index: number, moving: boolean) => {
              const creation = filtered[index];
              if (!creation) return null;
              return (
                <div className="creation-infinite-menu-info" data-moving={moving} aria-hidden={moving}>
                  <div className="creation-infinite-menu-info-copy">
                    <p className="eyebrow">{creation.category}</p>
                    <h3>{item.title}</h3>
                  </div>
                  <div className="creation-infinite-menu-info-detail">
                    <p>{item.description}</p>
                    {creation.project.caseUrl ? (
                      <Link className="creation-infinite-menu-action" href={creation.project.caseUrl} tabIndex={moving ? -1 : 0}>
                        {locale === "fr" ? "Découvrir le projet" : "Discover the project"} <span aria-hidden="true">↗</span>
                      </Link>
                    ) : (
                      <button className="creation-infinite-menu-action" type="button" disabled={moving} onClick={() => setActiveId(creation.id)}>
                        {locale === "fr" ? "Voir la création" : "View creation"} <span aria-hidden="true">↗</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            }}
          />
      </div>

      <dialog className="creation-detail-dialog" ref={dialogRef} aria-label={locale === "fr" ? "Détail de la création" : "Creation details"} onClose={() => setActiveId(null)} onClick={(event) => { if (event.target === event.currentTarget) setActiveId(null); }}>
        {active && <div className="creation-detail-view">
          <button className="creation-detail-close" type="button" aria-label={copy.close} onClick={() => setActiveId(null)}>×</button>
          <div className="creation-detail-media">{active.video ? <video src={active.video} controls playsInline preload="metadata" /> : active.src ? <PaperCrumple src={active.src} alt={active.title} width={420} height={360} sceneHeight={660} imageFit="contain" className="creation-paper-crumple" /> : <span>{copy.noMedia}</span>}</div>
          <div className="creation-detail-copy"><p className="eyebrow">{active.category}</p><span className="creation-detail-count">{String(activeIndex + 1).padStart(2, "0")} / {String(filtered.length).padStart(2, "0")}</span><h2>{active.title}</h2>{active.project.description && <p>{active.project.description}</p>}{active.project.detail && active.project.detail !== active.project.description && <p>{active.project.detail}</p>}{active.project.status && <span className="creation-detail-status">{active.project.status}</span>}
            <div className="creation-detail-actions">{active.project.caseUrl && <Link className="button button-primary" href={active.project.caseUrl}>{copy.detail}<span aria-hidden="true">↗</span></Link>}{active.project.externalLinks?.map((link) => <a className="text-link" key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<span aria-hidden="true">↗</span></a>)}</div>
          </div>
          {filtered.length > 1 && <div className="creation-detail-nav"><button type="button" aria-label={copy.prevItem} onClick={() => setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length].id)}>←</button><button type="button" aria-label={copy.nextItem} onClick={() => setActiveId(filtered[(activeIndex + 1) % filtered.length].id)}>→</button></div>}
        </div>}
      </dialog>
    </section>
  );
}
