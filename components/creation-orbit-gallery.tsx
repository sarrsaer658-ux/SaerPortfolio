"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import DepthCarousel, { type DepthCarouselItem } from "@/components/depth-carousel";
import PaperCrumple from "@/components/paper-crumple";
import BounceCards from "@/components/bounce-cards";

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
  const carouselItems = useMemo<DepthCarouselItem[]>(() => filtered.map((item) => ({
    image: item.previewSrc ?? item.src ?? item.project.previewImage ?? item.project.image,
    alt: `${item.title}${item.category ? ` - ${item.category}` : ""}`,
  })), [filtered]);
  const bounceCardsItems = useMemo<Array<{ src: string; alt: string }>>(() => filtered
    .map((item) => {
      const src = item.previewSrc ?? item.src ?? item.project.previewImage ?? item.project.image;
      return src ? { src, alt: `${item.title}${item.category ? ` - ${item.category}` : ""}` } : null;
    })
    .filter((item): item is { src: string; alt: string } => item !== null)
    .slice(0, 8), [filtered]);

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

      {bounceCardsItems.length > 1 && (
        <div className="creation-bounce-stage">
          <BounceCards
            key={category ?? "all"}
            images={bounceCardsItems}
            containerWidth={760}
            containerHeight={330}
            cardSize={190}
            spread={82}
            rotation={11}
            arc={16}
            pushDistance={118}
            hoverScale={1.08}
            bounciness={0.68}
            animationDelay={0.18}
            animationStagger={0.07}
            borderWidth={4}
            borderColor="#f7f1e8"
            radius={18}
            shadow
            enableHover
            onCardClick={(index) => {
              const item = bounceCardsItems[index];
              if (!item || typeof item === "string") return;
              const matched = filtered.find((creation) => (
                (creation.previewSrc ?? creation.src ?? creation.project.previewImage ?? creation.project.image) === item.src
              ));
              if (matched) setActiveId(matched.id);
            }}
            className="creation-bounce-cards"
          />
        </div>
      )}

      <div className="creation-depth-carousel-stage">
        <DepthCarousel
          key={category ?? "all"}
          items={carouselItems}
          cardWidth={420}
          cardHeight={360}
          radius={6}
          depth={190}
          spread={82}
          tilt={18}
          perspective={1500}
          visibleCards={3.5}
          falloff={0.16}
          blur={3}
          duration={700}
          ease="power3.out"
          autoplay
          autoplayDelay={4200}
          loop
          showControls
          showIndicators
          ariaLabel={locale === "fr" ? "Carrousel des créations" : "Creations carousel"}
          previousLabel={copy.prevItem}
          nextLabel={copy.nextItem}
          indicatorsLabel={locale === "fr" ? "Choisir une création" : "Choose a creation"}
          emptyLabel={copy.noMedia}
          getSlideLabel={(index, count) => `${filtered[index]?.title ?? ""} - ${index + 1} / ${count}`}
          getIndicatorLabel={(index, count) => `${copy.open}: ${filtered[index]?.title ?? ""} (${index + 1} / ${count})`}
          onItemClick={(index) => {
            const item = filtered[index];
            if (item) setActiveId(item.id);
          }}
          className="creation-depth-carousel"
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
