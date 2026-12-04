import type { Metadata } from "next";
import { messages, type Locale, type Messages } from "@/components/translations";

type SeoPage = Exclude<keyof Messages["seo"], "details">;
type SeoDetail = keyof Messages["seo"]["details"];

const pagePath: Record<SeoPage, string> = {
  site: "/",
  home: "/",
  about: "/about",
  projects: "/projects",
  services: "/services",
  contact: "/contact",
};

function metadataFor(title: string, description: string, locale: Locale, path: string): Metadata {
  const openGraphLocale = locale === "fr" ? "fr_FR" : "en_GB";

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: `https://saer-digital.vercel.app${path === "/" ? "/" : path}`,
      locale: openGraphLocale,
      type: "website",
    },
    twitter: {
      card: "summary",
      title,
      description,
    },
  };
}

export function getSeoMetadata(locale: Locale, page: SeoPage): Metadata {
  const { title, description } = messages[locale].seo[page];
  return metadataFor(title, description, locale, pagePath[page]);
}

export function getProjectSeoMetadata(locale: Locale, project: SeoDetail): Metadata {
  const { title, description } = messages[locale].seo.details[project];
  const slugByProject: Record<SeoDetail, string> = {
    dakar: "dakar-2026",
    toktok: "toktok",
    digijef: "digijef-agency",
    maxIt: "max-it",
    inaStore: "ina-store",
    ndaje: "ndaje",
    pubLab: "pub-lab",
    karitediema: "karitediema",
  };
  return metadataFor(title, description, locale, `/projects/${slugByProject[project]}`);
}
