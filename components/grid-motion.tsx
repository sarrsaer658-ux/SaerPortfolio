"use client";

import { useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import DepthCarousel, { type DepthCarouselItem } from "@/components/depth-carousel";
import ReactBitsImageTrail from "@/components/react-bits-image-trail";
import "./grid-motion.css";

type Tool = {
  name: string;
  icon?: string;
};

type ToolDomain = {
  number: string;
  title: { fr: string; en: string };
  tools: Tool[];
};

const toolDomains: ToolDomain[] = [
  {
    number: "01",
    title: { fr: "Gestion de projet digital", en: "Digital project management" },
    tools: [
      { name: "Trello", icon: "/tool-icons/trello.svg" },
      { name: "Slack", icon: "/tool-icons/slack.svg" },
      { name: "Jira", icon: "/tool-icons/jira.svg" },
      { name: "ClickUp", icon: "/tool-icons/clickup.svg" },
      { name: "Notion", icon: "/tool-icons/notion.svg" },
    ],
  },
  {
    number: "02",
    title: { fr: "Design graphique", en: "Graphic design" },
    tools: [
      { name: "Adobe Illustrator", icon: "/tool-icons/adobe-illustrator.svg" },
      { name: "Adobe Photoshop", icon: "/tool-icons/adobe-photoshop.svg" },
      { name: "Figma", icon: "/tool-icons/figma.svg" },
    ],
  },
  {
    number: "03",
    title: { fr: "UI/UX Design et prototypage", en: "UI/UX design and prototyping" },
    tools: [
      { name: "Figma", icon: "/tool-icons/figma.svg" },
      { name: "Balsamiq" },
    ],
  },
  {
    number: "04",
    title: { fr: "Community Management", en: "Community management" },
    tools: [
      { name: "Meta Business Suite", icon: "/tool-icons/meta-icon.svg" },
      { name: "Agorapulse" },
      { name: "Canva" },
      { name: "Brand24" },
    ],
  },
  {
    number: "05",
    title: { fr: "Montage vidéo et audiovisuel", en: "Video and audiovisual editing" },
    tools: [
      { name: "Adobe Premiere Pro", icon: "/tool-icons/adobe-premiere.svg" },
      { name: "Wondershare Filmora" },
      { name: "DaVinci Resolve" },
    ],
  },
  {
    number: "06",
    title: { fr: "Bureautique et collaboration", en: "Office and collaboration" },
    tools: [
      { name: "Suite Microsoft Office" },
      { name: "Google Workspace", icon: "/tool-icons/google-workspace.svg" },
    ],
  },
  {
    number: "07",
    title: { fr: "Marketing et communication digitale", en: "Digital marketing and communication" },
    tools: [
      { name: "Google Analytics", icon: "/tool-icons/google-analytics.svg" },
      { name: "Meta Business Suite", icon: "/tool-icons/meta-icon.svg" },
      { name: "Meta Ads Manager", icon: "/tool-icons/meta-icon.svg" },
    ],
  },
  {
    number: "08",
    title: { fr: "Développement web et programmation", en: "Web development and programming" },
    tools: [
      { name: "Next.js", icon: "/tool-icons/nextjs.svg" },
      { name: "TypeScript", icon: "/tool-icons/typescript.svg" },
      { name: "Tailwind CSS", icon: "/tool-icons/tailwindcss.svg" },
    ],
  },
  {
    number: "09",
    title: { fr: "Développement et gestion de projets web", en: "Web development and project management" },
    tools: [
      { name: "Supabase", icon: "/tool-icons/supabase.svg" },
      { name: "Git", icon: "/tool-icons/git.svg" },
      { name: "GitHub", icon: "/tool-icons/github.svg" },
      { name: "Vercel", icon: "/tool-icons/vercel.svg" },
    ],
  },
  {
    number: "10",
    title: { fr: "Autres outils", en: "Other tools" },
    tools: [
      { name: "Google Forms", icon: "/tool-icons/google-forms.svg" },
      { name: "Outils d'intelligence artificielle (IA)" },
    ],
  },
];

export default function GridMotion({ locale }: { locale: "fr" | "en" }) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [activeDomainNumber, setActiveDomainNumber] = useState(toolDomains[0].number);
  const activeDomain = toolDomains.find((domain) => domain.number === activeDomainNumber) ?? toolDomains[0];
  const carouselText = locale === "fr"
    ? { categories: "Catégories d’outils", carousel: "Carrousel des outils", previous: "Outil précédent", next: "Outil suivant", choose: "Choisir un outil", slide: "outil", indicator: "Afficher l’outil" }
    : { categories: "Tool categories", carousel: "Tools carousel", previous: "Previous tool", next: "Next tool", choose: "Choose a tool", slide: "tool", indicator: "Show tool" };
  const carouselItems = useMemo<DepthCarouselItem[]>(() => activeDomain.tools.map((tool) => ({
    image: tool.icon,
    alt: tool.icon ? `${tool.name} logo` : tool.name,
    label: tool.name,
  })), [activeDomain]);
  const trailImages = useMemo(() => carouselItems.flatMap((item) => item.image ? [item.image] : []), [carouselItems]);

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "mouse" || !gridRef.current) return;
    const bounds = gridRef.current.getBoundingClientRect();
    const sceneX = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    const sceneY = ((event.clientY - bounds.top) / bounds.height) * 2 - 1;
    gridRef.current.style.setProperty("--scene-x", sceneX.toFixed(3));
    gridRef.current.style.setProperty("--scene-y", sceneY.toFixed(3));
  }

  function resetPointer() {
    gridRef.current?.style.setProperty("--scene-x", "0");
    gridRef.current?.style.setProperty("--scene-y", "0");
  }

  return (
    <div className="tools-gridmotion" ref={gridRef} onPointerMove={onPointerMove} onPointerLeave={resetPointer}>
      <div className="tools-gridmotion-categories" role="group" aria-label={carouselText.categories}>
        {toolDomains.map((domain) => (
          <button
            className={`tools-gridmotion-category${activeDomain.number === domain.number ? " is-active" : ""}`}
            type="button"
            key={domain.number}
            aria-pressed={activeDomain.number === domain.number}
            onClick={() => setActiveDomainNumber(domain.number)}
          >
            <span>{domain.number}</span>
            <strong>{domain.title[locale]}</strong>
            <span>{String(domain.tools.length).padStart(2, "0")}</span>
          </button>
        ))}
      </div>
      <section className="tools-gridmotion-domain" aria-labelledby={`tools-domain-${activeDomain.number}`}>
        <div className="tools-gridmotion-heading">
          <span>{activeDomain.number}</span>
          <h3 id={`tools-domain-${activeDomain.number}`}>{activeDomain.title[locale]}</h3>
        </div>
        <div className="tools-gridmotion-carousel-stage" key={activeDomain.number}>
          <DepthCarousel
            items={carouselItems}
            cardWidth={300}
            cardHeight={380}
            depth={190}
            spread={72}
            tilt={20}
            visibleCards={3.5}
            falloff={0.18}
            blur={3}
            duration={700}
            ease="power3.out"
            autoplay
            autoplayDelay={4800}
            loop
            showControls
            showIndicators
            ariaLabel={carouselText.carousel}
            previousLabel={carouselText.previous}
            nextLabel={carouselText.next}
            indicatorsLabel={carouselText.choose}
            getSlideLabel={(index, count) => `${activeDomain.tools[index]?.name ?? carouselText.slide} — ${carouselText.slide} ${index + 1} / ${count}`}
            getIndicatorLabel={(index, count) => `${carouselText.indicator} ${activeDomain.tools[index]?.name ?? ""} (${index + 1} / ${count})`}
            className="tools-gridmotion-depth-carousel"
          />
          {trailImages.length > 0 && <ReactBitsImageTrail items={trailImages} size={142} threshold={92} lifetime={0.5} rotation={10} tilt={7} />}
        </div>
      </section>
    </div>
  );
}
