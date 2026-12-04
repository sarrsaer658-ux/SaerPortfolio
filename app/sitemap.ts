import type { MetadataRoute } from "next";
import { getPublicProjects } from "@/lib/portfolio-data";

const siteUrl = "https://saer-digital.vercel.app";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pages: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "monthly", priority: 1 },
    { url: `${siteUrl}/about`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/projects`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${siteUrl}/services`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${siteUrl}/contact`, changeFrequency: "yearly", priority: 0.7 },
    { url: `${siteUrl}/resources`, changeFrequency: "weekly", priority: 0.6 },
    { url: `${siteUrl}/cv`, changeFrequency: "yearly", priority: 0.5 },
  ];

  try {
    const projects = await getPublicProjects();
    return [...pages, ...(projects ?? []).map((project) => ({
      url: `${siteUrl}/projects/${project.slug}`,
      changeFrequency: "monthly" as const,
      priority: 0.7,
    }))];
  } catch (error) {
    console.error("Could not load portfolio projects for sitemap.", error);
    return pages;
  }
}
