import "server-only";

import { createClient } from "@supabase/supabase-js";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import type { Database } from "@/lib/supabase/database.types";
import type {
  PortfolioProject,
  PublicPortfolioProfile,
  PublicPortfolioProject,
  PortfolioProjectLink,
  PublicPortfolioProjectWithLinks,
  PortfolioCreationMedia,
  PublicPortfolioCreation,
} from "@/lib/portfolio-types";

export async function getPublicProjects() {
  if (!isSupabaseConfigured()) return null;

  const supabase = createServerClientForPublicUrl();
  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .eq("is_published", true)
    .order("display_order", { ascending: true });

  if (error) throw new Error(`Could not load published projects: ${error.message}`);
  return data.map(resolveProjectMedia) satisfies PublicPortfolioProject[];
}

export async function getPublicPortfolioCreations(): Promise<PublicPortfolioCreation[] | null> {
  if (!isSupabaseConfigured()) return null;

  const supabase = createServerClientForPublicUrl();
  const { data: creations, error: creationsError } = await supabase
    .from("portfolio_creations")
    .select("*")
    .eq("publication_status", "published")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });

  if (creationsError) throw new Error(`Could not load published creations: ${creationsError.message}`);
  if (!creations?.length) return [];

  const { data: media, error: mediaError } = await supabase
    .from("portfolio_creation_media")
    .select("*")
    .in("creation_id", creations.map((creation) => creation.id))
    .order("display_order", { ascending: true });

  if (mediaError) throw new Error(`Could not load creation media: ${mediaError.message}`);
  const mediaByCreation = new Map<string, PortfolioCreationMedia[]>();
  for (const item of media ?? []) mediaByCreation.set(item.creation_id, [...(mediaByCreation.get(item.creation_id) ?? []), item]);

  return creations.map((creation) => ({
    ...creation,
    media: (mediaByCreation.get(creation.id) ?? []).flatMap((item) => {
      const publicUrl = getPersistentMediaPublicUrl(item.storage_path);
      return publicUrl ? [{ ...item, publicUrl }] : [];
    }),
  } satisfies PublicPortfolioCreation)) satisfies PublicPortfolioCreation[];
}

export async function getPublicRecentProjects() {
  const projects = await getPublicProjectsWithLinks();
  const recent = projects?.filter((project) => project.is_recent) ?? null;
  return recent;
}

export async function getPublicProjectsWithLinks(): Promise<PublicPortfolioProjectWithLinks[] | null> {
  const projects = await getPublicProjects();
  if (!projects) return null;
  if (!projects.length) return [];
  const supabase = createServerClientForPublicUrl();
  const { data, error } = await supabase
    .from("portfolio_project_links")
    .select("id,project_id,label,link_type,url,display_order,created_at,updated_at")
    .in("project_id", projects.map((project) => project.id))
    .order("display_order", { ascending: true });
  if (error && isMissingProjectLinksTable(error)) return projects.map((project) => ({ ...project, externalLinks: [] }));
  if (error) throw new Error(`Could not load project links for the home page: ${error.message}`);
  const linksByProject = new Map<string, PortfolioProjectLink[]>();
  for (const link of data ?? []) linksByProject.set(link.project_id, [...(linksByProject.get(link.project_id) ?? []), link]);
  return projects.map((project) => ({ ...project, externalLinks: linksByProject.get(project.id) ?? [] }));
}

export async function getPublicServices() {
  if (!isSupabaseConfigured()) return null;

  const supabase = createServerClientForPublicUrl();
  const { data, error } = await supabase
    .from("portfolio_services")
    .select("*")
    .eq("is_visible", true)
    .order("display_order", { ascending: true });

  if (error) throw new Error(`Could not load visible services: ${error.message}`);
  return data;
}

export async function getPublicProfile() {
  if (!isSupabaseConfigured()) return null;

  const supabase = createServerClientForPublicUrl();
  const { data, error } = await supabase
    .from("portfolio_profile")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw new Error(`Could not load the portfolio profile: ${error.message}`);
  if (!data) return null;
  const { data: certifications, error: certificationsError } = await supabase.from("portfolio_certifications").select("*").eq("publication_status", "published").eq("is_visible", true).is("archived_at", null).order("display_order", { ascending: true });
  return {
    ...data,
    profilePhotoUrl: data.profile_photo_path ? getMediaPublicUrl(data.profile_photo_path) : null,
    logoUrl: data.logo_path ? getMediaPublicUrl(data.logo_path) : null,
    cvUrl: data.cv_path ? getMediaPublicUrl(data.cv_path) : null,
    professionalStatus: data.employment_status,
    maintenanceEnabled: data.maintenance_enabled,
    certifications: certificationsError ? [] : certifications ?? [],
  } satisfies PublicPortfolioProfile;
}

export async function getAdminLearningResources() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("course_resources").select("*").order("display_order", { ascending: true }).order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load learning resources: ${error.message}`);
  const ids = data.flatMap((item) => item.resource_media_id ? [item.resource_media_id] : []);
  const { data: media } = ids.length ? await supabase.from("portfolio_media").select("*").in("id", ids) : { data: [] };
  const mediaById = new Map((media ?? []).map((item) => [item.id, item]));
  return data.map((item) => ({ ...item, resourceMedia: item.resource_media_id ? mediaById.get(item.resource_media_id) ?? null : null }));
}

export async function getAdminCertifications() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("portfolio_certifications").select("*").in("content_type", ["certification", "diploma", "training", "pdf_document"]).is("archived_at", null).order("display_order", { ascending: true }).order("obtained_on", { ascending: false });
  if (error) throw new Error(`Could not load certifications: ${error.message}`);
  const ids = data.flatMap((item) => item.certificate_media_id ? [item.certificate_media_id] : []);
  const { data: media } = ids.length ? await supabase.from("portfolio_media").select("*").in("id", ids) : { data: [] };
  const mediaById = new Map((media ?? []).map((item) => [item.id, item]));
  return data.map((item) => ({ ...item, certificateMedia: item.certificate_media_id ? mediaById.get(item.certificate_media_id) ?? null : null }));
}

export async function getPublicLearningResources() {
  if (!isSupabaseConfigured()) return [];
  const supabase = createServerClientForPublicUrl();
  const { data, error } = await supabase.from("course_resources").select("*").eq("is_published", true).order("display_order", { ascending: true });
  if (error) return [];
  const ids = data.flatMap((item) => item.resource_media_id ? [item.resource_media_id] : []);
  const { data: media } = ids.length ? await supabase.from("portfolio_media").select("*").in("id", ids) : { data: [] };
  const mediaById = new Map((media ?? []).map((item) => [item.id, item]));
  return data.map((item) => ({ ...item, resourceMedia: item.resource_media_id ? mediaById.get(item.resource_media_id) ?? null : null }));
}

export async function getAdminProjects() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("portfolio_projects")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw new Error(`Could not load projects for the admin: ${error.message}`);
  return data;
}

function isMissingProjectLinksTable(error: { code?: string; message?: string }) {
  return error.code === "42P01" || error.code === "PGRST205" || error.message?.includes("portfolio_project_links");
}

export async function getAdminProjectLinks(): Promise<{ links: PortfolioProjectLink[]; available: boolean }> {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from("portfolio_project_links").select("*").order("display_order", { ascending: true }).order("created_at", { ascending: true });
  if (error && isMissingProjectLinksTable(error)) return { links: [], available: false };
  if (error) throw new Error(`Could not load project links: ${error.message}`);
  return { links: data ?? [], available: true };
}

export async function getPublicProjectLinks(projectId: string): Promise<PortfolioProjectLink[]> {
  if (!isSupabaseConfigured()) return [];
  const supabase = createServerClientForPublicUrl();
  const { data, error } = await supabase.from("portfolio_project_links").select("*").eq("project_id", projectId).order("display_order", { ascending: true }).order("created_at", { ascending: true });
  if (error && isMissingProjectLinksTable(error)) return [];
  if (error) throw new Error(`Could not load public project links: ${error.message}`);
  return data ?? [];
}

export async function getAdminServices() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("portfolio_services")
    .select("*")
    .order("display_order", { ascending: true });

  if (error) throw new Error(`Could not load services for the admin: ${error.message}`);
  return data;
}

export async function getAdminProfile() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("portfolio_profile")
    .select("*")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw new Error(`Could not load the admin profile: ${error.message}`);
  return data;
}

export async function getAdminMedia() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("portfolio_media")
    .select("*")
    .eq("bucket_id", "saer-portfolio-media")
    .order("created_at", { ascending: false });

  if (error) throw new Error(`Could not load the media library: ${error.message}`);
  return data;
}

export async function getAdminDashboardStats() {
  const supabase = await createSupabaseServerClient();
  const [projects, services, profile, messages, newMessages] = await Promise.all([
    supabase.from("portfolio_projects").select("id, updated_at", { count: "exact" }),
    supabase.from("portfolio_services").select("id, updated_at", { count: "exact" }),
    supabase.from("portfolio_profile").select("updated_at").eq("id", 1).maybeSingle(),
    supabase.from("portfolio_messages").select("id", { count: "exact", head: true }),
    supabase.from("portfolio_messages").select("id", { count: "exact", head: true }).eq("status", "new"),
  ]);

  if (projects.error) throw new Error(`Could not count projects: ${projects.error.message}`);
  if (services.error) throw new Error(`Could not count services: ${services.error.message}`);
  if (profile.error) throw new Error(`Could not load portfolio status: ${profile.error.message}`);
  if (messages.error) throw new Error(`Could not count contact messages: ${messages.error.message}`);
  if (newMessages.error) throw new Error(`Could not count unread messages: ${newMessages.error.message}`);

  const timestamps = [
    ...(projects.data ?? []).map((item) => item.updated_at),
    ...(services.data ?? []).map((item) => item.updated_at),
    profile.data?.updated_at,
  ].filter((value): value is string => Boolean(value));

  return {
    projects: projects.count ?? 0,
    services: services.count ?? 0,
    messages: messages.count ?? 0,
    newMessages: newMessages.count ?? 0,
    lastUpdated: timestamps.sort().at(-1) ?? null,
  };
}

export async function getAdminMessages() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("portfolio_messages")
    .select("id,name,email,subject,message,status,created_at")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Could not load contact messages: ${error.message}`);
  return data;
}

export async function getAdminPageViewStats() {
  const supabase = await createSupabaseServerClient();
  const start = new Date();
  start.setUTCHours(0, 0, 0, 0);
  start.setUTCDate(start.getUTCDate() - 13);

  const { data, error } = await supabase
    .from("portfolio_page_views")
    .select("created_at")
    .gte("created_at", start.toISOString())
    .order("created_at", { ascending: true })
    .limit(10000);

  if (error) {
    if (error.code === "42P01" || error.code === "PGRST205") return null;
    throw new Error(`Could not load portfolio page views: ${error.message}`);
  }

  const counts = new Map<string, number>();
  for (const view of data ?? []) {
    const day = view.created_at.slice(0, 10);
    counts.set(day, (counts.get(day) ?? 0) + 1);
  }

  const days = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const key = date.toISOString().slice(0, 10);
    return { date: key, views: counts.get(key) ?? 0 };
  });

  return { total: days.reduce((sum, day) => sum + day.views, 0), days };
}

export function getMediaPublicUrl(path: string) {
  if (path.startsWith("/")) return path;
  if (/^https:\/\//i.test(path)) return path;
  const supabase = createServerClientForPublicUrl();
  return supabase.storage.from("saer-portfolio-media").getPublicUrl(path).data.publicUrl;
}

function getPersistentMediaPublicUrl(path: string) {
  if (/^(?:blob:|data:)/i.test(path)) return null;
  return getMediaPublicUrl(path);
}

function resolveProjectMedia(project: PortfolioProject): PublicPortfolioProject {
  const coverPath = project.slug === "dakar-2026" && project.cover_path === "dakar-2026/logo-dakar-2026.png"
    ? "/projects/dakar-2026/logo-officiel-transparent.png"
    : project.cover_path;
  return {
    ...project,
    coverUrl: coverPath && !/^(?:blob:|data:)/i.test(coverPath)
      ? getMediaPublicUrl(coverPath)
      : project.slug === "dakar-2026"
        ? "/projects/dakar-2026/logo-officiel-transparent.png"
        : project.slug === "ndaje"
          ? "/projects/ndaje/logo-white.svg"
          : null,
    videoUrl: project.video_path ? getPersistentMediaPublicUrl(project.video_path) : null,
    galleryUrls: project.gallery_paths.flatMap((path) => {
      const url = getPersistentMediaPublicUrl(path);
      return url ? [url] : [];
    }),
  };
}

function createServerClientForPublicUrl() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) throw new Error("Supabase must be configured to resolve uploaded media URLs.");
  return createClient<Database>(url, key);
}
