import type { Metadata } from "next";
import { messages, type Locale, type Messages } from "@/components/translations";

type SeoPage = Exclude<keyof Messages["seo"], "details">;
type SeoDetail = keyof Messages["seo"]["details"];

function metadataFor(title: string, description: string, locale: Locale): Metadata {
  const openGraphLocale = locale === "fr" ? "fr_FR" : "en_GB";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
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
  return metadataFor(title, description, locale);
}

export function getProjectSeoMetadata(locale: Locale, project: SeoDetail): Metadata {
  const { title, description } = messages[locale].seo.details[project];
  return metadataFor(title, description, locale);
}
