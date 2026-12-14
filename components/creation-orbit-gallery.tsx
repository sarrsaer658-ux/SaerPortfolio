"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent } from "react";
import ReactBitsImageTrail from "@/components/react-bits-image-trail";

export type CreationProject = {
  title: string;
  slug: string;
  category: string;
  description: string;
  detail: string;
  status: string;
  image?: string;
  video?: string;
  gallery: string[];
  externalLinks?: { id: string; label: string; url: string }[];
};

type Creation = {
  id: string;
  title: string;
  category: string;
  src?: string;
  video?: string;
  project: CreationProject;
  mediaIndex: number;
};

const POSITIONS = [
  { x: 3, y: 7, w: 25, r: -7, z: 0.68 },
  { x: 37, y: 2, w: 24, r: 5, z: 1 },
  { x: 70, y: 9, w: 25, r: -4, z: 0.78 },
  { x: 13, y: 39, w: 27, r: 4, z: 0.92 },
  { x: 42, y: 42, w: 24, r: -5, z: 0.72 },
  { x: 72, y: 40, w: 24, r: 6, z: 1 },
  { x: 29, y: 73, w: 26, r: -3, z: 0.84 },
  { x: 62, y: 72, w: 27, r: 4, z: 0.74 },
];

const frText = {
  all: "Toutes les créations", previous: "Page précédente", next: "Page suivante",
  open: "Ouvrir la création", detail: "Étude de cas complète", close: "Fermer",
  prevItem: "Création précédente", nextItem: "Création suivante", noMedia: "Visuel à venir",
  hint: "Survolez, faites glisser ou sélectionnez une création", project: "Projet",
};
const enText = {
  all: "All creations", previous: "Previous page", next: "Next page",
  open: "Open creation", detail: "Full case study", close: "Close",
  prevItem: "Previous creation", nextItem: "Next creation", noMedia: "Visual coming soon",
  hint: "Hover, drag or select a creation", project: "Project",
};

export default function CreationOrbitGallery({ projects, locale }: { projects: CreationProject[]; locale: "fr" | "en" }) {
  const copy = locale === "fr" ? frText : enText;
  const [category, setCategory] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const [activeId, setActiveId] = useState<string | null>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const creations = useMemo<Creation[]>(() => projects.flatMap((project) => {
    const media: Array<{ src?: string; video?: string }> = [];
    if (project.image) media.push({ src: project.image });
    project.gallery.forEach((src) => { if (src && src !== project.image) media.push({ src }); });
    if (project.video) media.push({ video: project.video });
    if (!media.length) media.push({});
    return media.map((item, mediaIndex) => ({
      id: `${project.slug}-${mediaIndex}`,
      title: project.title,
      category: project.category,
      src: item.src,
      video: item.video,
      project,
      mediaIndex,
    }));
  }), [projects]);

  const categories = useMemo(() => Array.from(new Set(creations.map((item) => item.category).filter(Boolean))), [creations]);
  const filtered = useMemo(() => category ? creations.filter((item) => item.category === category) : creations, [category, creations]);
  const pageSize = 8;
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const visible = useMemo(() => filtered.slice(page * pageSize, (page + 1) * pageSize), [filtered, page]);
  const trailImages = useMemo(() => visible.flatMap((item) => item.src ? [item.src] : []), [visible]);
  const activeIndex = activeId ? filtered.findIndex((item) => item.id === activeId) : -1;
  const active = activeIndex >= 0 ? filtered[activeIndex] : null;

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
    setPage(0);
    setActiveId(null);
  }

  function movePage(direction: -1 | 1) {
    setPage((current) => (current + direction + pageCount) % pageCount);
  }

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const stage = stageRef.current;
    if (!stage || event.pointerType !== "mouse") return;
    const bounds = stage.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width;
    const y = (event.clientY - bounds.top) / bounds.height;
    const sceneX = x * 2 - 1;
    const sceneY = y * 2 - 1;
    stage.style.setProperty("--scene-x", `${sceneX.toFixed(3)}`);
    stage.style.setProperty("--scene-y", `${sceneY.toFixed(3)}`);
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
        {pageCount > 1 && <div className="creation-gallery-pagination"><span>{String(page + 1).padStart(2, "0")} <i>/</i> {String(pageCount).padStart(2, "0")}</span><button type="button" onClick={() => movePage(-1)} aria-label={copy.previous}>←</button><button type="button" onClick={() => movePage(1)} aria-label={copy.next}>→</button></div>}
      </div>

      <div className="creation-orbit-stage" ref={stageRef} onPointerMove={onPointerMove} onPointerLeave={() => { stageRef.current?.style.setProperty("--scene-x", "0"); stageRef.current?.style.setProperty("--scene-y", "0"); }}>
        <span className="creation-stage-orbit creation-stage-orbit-one" aria-hidden="true" /><span className="creation-stage-orbit creation-stage-orbit-two" aria-hidden="true" />
        <span className="creation-stage-center" aria-hidden="true"><span>SS</span></span>
        <div className="creation-stage-items" key={`${category ?? "all"}-${page}`}>
          {visible.map((item, index) => {
            const spot = POSITIONS[index % POSITIONS.length];
            const style = {
              "--item-x": `${spot.x}%`, "--item-y": `${spot.y}%`, "--item-w": `${spot.w}%`, "--item-rotation": `${spot.r}deg`,
              "--item-depth": spot.z, "--item-layer": index + 1, "--float-delay": `${-index * 0.71}s`, "--float-speed": `${6.8 + (index % 4) * 0.8}s`,
            } as CSSProperties;
            return <button className={`creation-orbit-object${!item.src && !item.video ? " is-text-only" : ""}`} style={style} type="button" key={item.id} onClick={() => setActiveId(item.id)} aria-label={`${copy.open}: ${item.title}${item.mediaIndex ? `, ${item.mediaIndex + 1}` : ""}`}>
              <span className="creation-orbit-art">
                {item.video ? <video src={item.video} muted loop playsInline preload="none" aria-hidden="true" onPointerEnter={(event) => { void event.currentTarget.play().catch(() => undefined); }} onPointerLeave={(event) => event.currentTarget.pause()} /> : item.src ? item.src.startsWith("/") ? <Image src={item.src} alt="" fill sizes="(max-width: 640px) 48vw, 28vw" unoptimized={item.src.endsWith(".svg")} /> : <RemoteCreationImage src={item.src} alt="" /> : <span className="creation-no-media">{copy.noMedia}</span>}
                <span className="creation-orbit-caption"><small>{item.category}</small><strong>{item.title}</strong><i aria-hidden="true">↗</i></span>
              </span>
              <span className="creation-orbit-index">{String(page * pageSize + index + 1).padStart(2, "0")}</span>
            </button>;
          })}
        </div>
        {trailImages.length > 0 && <ReactBitsImageTrail items={trailImages} size={142} threshold={92} lifetime={0.5} rotation={10} tilt={7} />}
      </div>

      <dialog className="creation-detail-dialog" ref={dialogRef} aria-label={locale === "fr" ? "Détail de la création" : "Creation details"} onClose={() => setActiveId(null)} onClick={(event) => { if (event.target === event.currentTarget) setActiveId(null); }}>
        {active && <div className="creation-detail-view">
          <button className="creation-detail-close" type="button" aria-label={copy.close} onClick={() => setActiveId(null)}>×</button>
          <div className="creation-detail-media">{active.video ? <video src={active.video} controls playsInline preload="metadata" /> : active.src ? active.src.startsWith("/") ? <Image src={active.src} alt={active.title} fill sizes="(max-width: 800px) 92vw, 58vw" unoptimized={active.src.endsWith(".svg")} /> : <RemoteCreationImage src={active.src} alt={active.title} /> : <span>{copy.noMedia}</span>}</div>
          <div className="creation-detail-copy"><p className="eyebrow">{active.category}</p><span className="creation-detail-count">{String(activeIndex + 1).padStart(2, "0")} / {String(filtered.length).padStart(2, "0")}</span><h2>{active.title}</h2>{active.project.description && <p>{active.project.description}</p>}{active.project.detail && active.project.detail !== active.project.description && <p>{active.project.detail}</p>}{active.project.status && <span className="creation-detail-status">{active.project.status}</span>}
            <div className="creation-detail-actions"><Link className="button button-primary" href={`/projects/${active.project.slug}`}>{copy.detail}<span aria-hidden="true">↗</span></Link>{active.project.externalLinks?.map((link) => <a className="text-link" key={link.id} href={link.url} target="_blank" rel="noopener noreferrer">{link.label}<span aria-hidden="true">↗</span></a>)}</div>
          </div>
          {filtered.length > 1 && <div className="creation-detail-nav"><button type="button" aria-label={copy.prevItem} onClick={() => setActiveId(filtered[(activeIndex - 1 + filtered.length) % filtered.length].id)}>←</button><button type="button" aria-label={copy.nextItem} onClick={() => setActiveId(filtered[(activeIndex + 1) % filtered.length].id)}>→</button></div>}
        </div>}
      </dialog>
    </section>
  );
}

function RemoteCreationImage({ src, alt }: { src: string; alt: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} loading="lazy" decoding="async" />;
}
