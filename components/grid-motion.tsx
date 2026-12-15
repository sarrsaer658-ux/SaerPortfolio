"use client";

import Image from "next/image";
import { gsap } from "gsap";
import { useEffect, useRef } from "react";
import "./grid-motion.css";

type Tool = {
  name: string;
  icon?: string;
  logoStyle?: "wide";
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
      { name: "Google Workspace", icon: "/tool-icons/google-workspace.svg", logoStyle: "wide" },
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

  useEffect(() => {
    const root = gridRef.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;

    const animations = new Set<gsap.core.Tween>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        observer.unobserve(entry.target);
        const cards = entry.target.querySelectorAll<HTMLElement>(".tools-gridmotion-card");
        const animation = gsap.fromTo(
          cards,
          { autoAlpha: 0, y: 22, rotateX: -8 },
          { autoAlpha: 1, y: 0, rotateX: 0, duration: 0.6, stagger: 0.035, ease: "power3.out" },
        );
        animations.add(animation);
        animation.eventCallback("onComplete", () => animations.delete(animation));
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });

    root.querySelectorAll(".tools-gridmotion-domain").forEach((domain) => observer.observe(domain));

    return () => {
      observer.disconnect();
      animations.forEach((animation) => animation.kill());
    };
  }, []);

  return (
    <div className="tools-gridmotion" ref={gridRef}>
      {toolDomains.map((domain) => (
        <section className="tools-gridmotion-domain" key={domain.number} aria-labelledby={`tools-domain-${domain.number}`}>
          <div className="tools-gridmotion-heading">
            <span>{domain.number}</span>
            <h3 id={`tools-domain-${domain.number}`}>{domain.title[locale]}</h3>
          </div>
          <ul className="tools-gridmotion-items">
            {domain.tools.map((tool) => (
              <li className="tools-gridmotion-card" key={`${domain.number}-${tool.name}`}>
                {tool.icon && (
                  <span className={`tools-gridmotion-icon${tool.logoStyle ? ` tools-gridmotion-icon--${tool.logoStyle}` : ""}`}>
                    <Image src={tool.icon} alt="" width={42} height={42} sizes="42px" />
                  </span>
                )}
                <span className="tools-gridmotion-name">{tool.name}</span>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
