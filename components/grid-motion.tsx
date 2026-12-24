"use client";

import { useMemo, useState } from "react";
import CardSwap, { type CardSwapItem } from "@/components/card-swap";
import "./grid-motion.css";

type ToolVisual =
  | "explorer"
  | "search"
  | "git"
  | "terminal"
  | "debug"
  | "extensions"
  | "intellisense"
  | "projects"
  | "tasks"
  | "tests"
  | "copilot"
  | "settings";

type Tool = {
  name: string;
  icon?: string;
  description?: { fr: string; en: string };
  visual?: ToolVisual;
  visualRows?: { fr: string[]; en: string[] };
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
  {
    number: "11",
    title: { fr: "Visual Studio Code", en: "Visual Studio Code" },
    tools: [
      {
        name: "Explorateur de fichiers",
        visual: "explorer",
        description: { fr: "Parcourez et organisez les fichiers et dossiers du projet.", en: "Browse and organize project files and folders." },
        visualRows: { fr: ["app", "components", "lib", "page.tsx"], en: ["app", "components", "lib", "page.tsx"] },
      },
      {
        name: "Recherche globale",
        visual: "search",
        description: { fr: "Retrouvez rapidement du texte et du code dans tout le projet.", en: "Find text and code quickly across the entire project." },
        visualRows: { fr: ["CardSwap", "GridMotion", "Portfolio"], en: ["CardSwap", "GridMotion", "Portfolio"] },
      },
      {
        name: "Git et gestion des versions",
        visual: "git",
        description: { fr: "Suivez les changements, comparez les versions et préparez vos commits.", en: "Track changes, compare versions, and prepare commits." },
        visualRows: { fr: ["Modifications", "Branche main", "Historique"], en: ["Changes", "Main branch", "History"] },
      },
      {
        name: "Terminal intégré",
        visual: "terminal",
        description: { fr: "Lancez commandes, scripts et outils sans quitter l’éditeur.", en: "Run commands, scripts, and tools without leaving the editor." },
        visualRows: { fr: ["npm run dev", "npm run lint", "Prêt"], en: ["npm run dev", "npm run lint", "Ready"] },
      },
      {
        name: "Débogage et exécution",
        visual: "debug",
        description: { fr: "Exécutez le code et inspectez les erreurs avec des points d’arrêt.", en: "Run code and inspect issues with breakpoints." },
        visualRows: { fr: ["Point d’arrêt", "Pile d’appels", "Variables"], en: ["Breakpoint", "Call stack", "Variables"] },
      },
      {
        name: "Extensions et personnalisation",
        visual: "extensions",
        description: { fr: "Ajoutez des extensions et adaptez l’éditeur à votre flux de travail.", en: "Add extensions and tailor the editor to your workflow." },
        visualRows: { fr: ["Extensions installées", "Thèmes", "Outils"], en: ["Installed extensions", "Themes", "Tools"] },
      },
      {
        name: "IntelliSense",
        visual: "intellisense",
        description: { fr: "Profitez de suggestions contextuelles et de complétion de code.", en: "Use contextual suggestions and code completion." },
        visualRows: { fr: ["map()", "filter()", "reduce()"], en: ["map()", "filter()", "reduce()"] },
      },
      {
        name: "Gestion des projets et dossiers",
        visual: "projects",
        description: { fr: "Ouvrez des espaces de travail et naviguez entre les projets.", en: "Open workspaces and navigate between projects." },
        visualRows: { fr: ["Portfolio", "Site web", "Workspace"], en: ["Portfolio", "Website", "Workspace"] },
      },
      {
        name: "Gestion des tâches",
        visual: "tasks",
        description: { fr: "Orchestrez les commandes de build, de développement et de validation.", en: "Orchestrate build, development, and validation commands." },
        visualRows: { fr: ["Développement", "Vérification", "Build"], en: ["Development", "Checks", "Build"] },
      },
      {
        name: "Tests et vérification",
        visual: "tests",
        description: { fr: "Vérifiez le code avec les tests, le lint et les diagnostics.", en: "Validate code with tests, linting, and diagnostics." },
        visualRows: { fr: ["Lint", "Types", "Résultats"], en: ["Lint", "Types", "Results"] },
      },
      {
        name: "GitHub Copilot",
        visual: "copilot",
        description: { fr: "Accélérez l’écriture du code et explorez des solutions dans l’éditeur.", en: "Speed up coding and explore solutions right in the editor." },
        visualRows: { fr: ["Contexte du projet", "Suggestion", "Accepter"], en: ["Project context", "Suggestion", "Accept"] },
      },
      {
        name: "Paramètres et raccourcis clavier",
        visual: "settings",
        description: { fr: "Configurez l’éditeur et accédez rapidement aux commandes.", en: "Configure the editor and access commands quickly." },
        visualRows: { fr: ["Préférences", "Raccourcis", "Commandes"], en: ["Preferences", "Shortcuts", "Commands"] },
      },
    ],
  },
];

export default function GridMotion({ locale }: { locale: "fr" | "en" }) {
  const [activeDomainNumber, setActiveDomainNumber] = useState(toolDomains[toolDomains.length - 1].number);
  const activeDomain = toolDomains.find((domain) => domain.number === activeDomainNumber) ?? toolDomains[0];
  const cardItems = useMemo<CardSwapItem[]>(() => activeDomain.tools.map((tool, index) => ({
    id: `${activeDomain.number}-${index}`,
    title: tool.name,
    category: activeDomain.title[locale],
    description: tool.description?.[locale] ?? "",
    image: tool.icon,
    icon: tool.visual,
    visualRows: tool.visualRows?.[locale],
    visual: tool.visual,
  })), [activeDomain, locale]);
  const categoriesLabel = locale === "fr" ? "Catégories d’outils" : "Tool categories";

  return (
    <div className="tools-gridmotion">
      <div className="tools-gridmotion-categories" role="group" aria-label={categoriesLabel}>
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
          <CardSwap
            key={activeDomain.number}
            items={cardItems}
            locale={locale}
          />
        </div>
      </section>
    </div>
  );
}
