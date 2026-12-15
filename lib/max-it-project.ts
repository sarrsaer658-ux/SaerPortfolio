import type { ProjectLinkType } from "@/lib/portfolio-types";

export const MAX_IT_PROTOTYPE_LINK_ID = "max-it-prototype";
export const MAX_IT_PROTOTYPE_URL = "https://clad-etch-69577847.figma.site/";

export type ProjectLinkReference = {
  id: string;
  label: string;
  link_type: ProjectLinkType;
  url: string;
};

export type MaxItPrototypeLink = Omit<ProjectLinkReference, "link_type"> & {
  link_type: "prototype";
};

export function getMaxItPrototypeLink(locale: "fr" | "en"): MaxItPrototypeLink {
  return {
    id: MAX_IT_PROTOTYPE_LINK_ID,
    label: locale === "fr" ? "Voir le prototype" : "View the prototype",
    link_type: "prototype",
    url: MAX_IT_PROTOTYPE_URL,
  };
}

export function withMaxItPrototypeLink(
  slug: string,
  links: ProjectLinkReference[],
  locale: "fr" | "en",
): ProjectLinkReference[] {
  if (slug !== "max-it" || links.some((link) => link.link_type === "prototype")) return links;
  return [...links, getMaxItPrototypeLink(locale)];
}
