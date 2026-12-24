import type { Locale } from "@/components/translations";
import type { ProjectLinkType } from "@/lib/portfolio-types";

export type ProjectDetail = {
  slug: string;
  title: string;
  category: string;
  subtitle?: string;
  introduction: string;
  image?: string;
  video?: string;
  videos?: { src: string; title: string }[];
  imageAlt?: string;
  imageDimensions?: { width: number; height: number };
  period?: string;
  role?: string;
  responsibilities?: string[];
  tools?: string[];
  palette?: { name: string; value: string }[];
  typography?: string[];
  charter?: { path: string; title: string };
  dakarCaseStudy?: {
    context: string;
    concept: string;
    values: string;
    graphicSystem: string[];
    applications: string[];
    contribution: { label: string; value: string }[];
    galleryNote: string;
  };
  sourceNote?: string;
  gallery?: string[];
  links?: { id: string; label: string; link_type: ProjectLinkType; url: string }[];
  localizedCopy?: Partial<Record<Locale, {
    category: string;
    description: string;
    detail?: string;
    status?: string;
  }>>;
};
