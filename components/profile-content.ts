import type { Locale } from "@/components/translations";
import type { PublicPortfolioProfile } from "@/lib/portfolio-types";
import type { Json } from "@/lib/supabase/database.types";

export type ProfileExperience = {
  period: string;
  role: string;
  company: string;
  description: string;
};

export type ProfileEducation = {
  period: string;
  title: string;
  institution: string;
};

export type ProfileSkill = {
  name: string;
  tools: string;
};

export type ProfileSocialLink = {
  label: string;
  url: string;
};

export type AboutContent = {
  lead: string;
  paragraphs: string[];
  experience: ProfileExperience[];
  education: ProfileEducation[];
  skills: ProfileSkill[];
};

function isRecord(value: Json | undefined): value is { [key: string]: Json | undefined } {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function getString(value: Json | undefined) {
  return typeof value === "string" ? value : "";
}

function getObjectRows<T extends Record<string, string>>(value: Json | undefined, fields: (keyof T)[]) {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const row = item as { [key: string]: Json | undefined };
    const parsed = Object.fromEntries(fields.map((field) => [field, getString(row[String(field)])])) as T;
    return fields.every((field) => parsed[field]) ? [parsed] : [];
  });
}

export function getAboutContent(profile: PublicPortfolioProfile | null, locale: Locale): AboutContent | null {
  if (!profile) return null;
  const raw = locale === "fr" ? profile.about_fr : profile.about_en;
  if (!isRecord(raw)) return null;

  const paragraphs = Array.isArray(raw.paragraphs)
    ? raw.paragraphs.filter((item): item is string => typeof item === "string")
    : [];
  return {
    lead: getString(raw.lead),
    paragraphs,
    experience: getObjectRows<ProfileExperience>(raw.experience, ["period", "role", "company", "description"]),
    education: getObjectRows<ProfileEducation>(raw.education, ["period", "title", "institution"]),
    skills: getObjectRows<ProfileSkill>(raw.skills, ["name", "tools"]),
  };
}

export function getProfileSocialLinks(profile: PublicPortfolioProfile | null): ProfileSocialLink[] {
  const value = profile?.social_links;
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) return [];
    const label = getString(item.label);
    const url = getString(item.url);
    return label && /^https?:\/\//i.test(url) ? [{ label, url }] : [];
  });
}
