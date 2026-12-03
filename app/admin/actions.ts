"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { Locale } from "@/components/translations";
import { requireAdmin } from "@/lib/admin/auth";
import type { AdminActionState } from "@/lib/admin/actions-state";
import { createSupabaseActionClient } from "@/lib/supabase/server";

const projectSchema = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  title: z.string().trim().min(1).max(120),
  category_fr: z.string().trim().max(180),
  category_en: z.string().trim().max(180),
  description_fr: z.string().trim().max(1500),
  description_en: z.string().trim().max(1500),
  status_fr: z.string().trim().max(300),
  status_en: z.string().trim().max(300),
  detail_fr: z.string().trim().max(5000),
  detail_en: z.string().trim().max(5000),
  cover_path: z.string().trim().max(500),
  video_path: z.string().trim().max(500),
  gallery_paths: z.array(z.string().max(500)).max(30),
  display_order: z.number().int().min(0).max(10000),
  is_published: z.boolean(),
  is_recent: z.boolean(),
});

const projectLinksSchema = z.array(z.object({
  id: z.string().uuid().optional(),
  label: z.string().trim().min(1).max(120),
  link_type: z.enum(["website", "figma", "prototype", "github", "drive", "other"]),
  url: z.string().trim().url().max(2048).refine((value) => /^https?:\/\//i.test(value)),
  display_order: z.number().int().min(0).max(11),
})).max(12);

const serviceSchema = z.object({
  id: z.string().uuid().optional(),
  title_fr: z.string().trim().min(1).max(120),
  title_en: z.string().trim().min(1).max(120),
  description_fr: z.string().trim().max(1500),
  description_en: z.string().trim().max(1500),
  icon: z.enum(["fingerprint", "pen-tool", "layout", "megaphone", "users", "clapperboard", "sparkles"]),
  is_visible: z.boolean(),
  display_order: z.number().int().min(0).max(10000),
});

const aboutContentSchema = z.object({
  lead: z.string().trim().min(1).max(2000),
  paragraphs: z.array(z.string().trim().min(1).max(3000)).max(20),
  experience: z.array(z.object({
    period: z.string().trim().min(1).max(160),
    role: z.string().trim().min(1).max(160),
    company: z.string().trim().min(1).max(200),
    description: z.string().trim().min(1).max(3000),
  })).max(30),
  education: z.array(z.object({
    period: z.string().trim().min(1).max(160),
    title: z.string().trim().min(1).max(240),
    institution: z.string().trim().min(1).max(240),
  })).max(30),
  skills: z.array(z.object({
    name: z.string().trim().min(1).max(160),
    tools: z.string().trim().max(500),
  })).max(40),
});

const settingsSchema = z.object({
  professional_name: z.string().trim().min(1).max(120),
  professional_title_fr: z.string().trim().min(1).max(160),
  professional_title_en: z.string().trim().min(1).max(160),
  email: z.string().trim().email().max(254),
  phone: z.string().trim().max(40),
  location_fr: z.string().trim().max(160),
  location_en: z.string().trim().max(160),
  logo_path: z.string().trim().max(500),
  default_locale: z.enum(["fr", "en"]),
  seo_title_fr: z.string().trim().min(1).max(180),
  seo_title_en: z.string().trim().min(1).max(180),
  seo_description_fr: z.string().trim().min(1).max(320),
  seo_description_en: z.string().trim().min(1).max(320),
  social_links: z.array(z.object({
    label: z.string().trim().min(1).max(40),
    url: z.string().trim().url().max(500).refine((value) => value.startsWith("https://") || value.startsWith("http://")),
  })).max(20),
});

const mediaSchema = z.object({
  id: z.string().uuid(),
  project_slug: z.string().max(80),
  alt_fr: z.string().trim().max(300),
  alt_en: z.string().trim().max(300),
});

const learningResourceSchema = z.object({
  id: z.string().uuid().optional(),
  title_fr: z.string().trim().min(1).max(180),
  title_en: z.string().trim().max(180),
  description_fr: z.string().trim().max(1200),
  description_en: z.string().trim().max(1200),
  resource_type: z.enum(["file", "link"]),
  resource_url: z.string().trim().url().max(1000).refine((value) => value.startsWith("https://") || value.startsWith("http://")).nullable(),
  resource_media_id: z.string().uuid().nullable(),
  category_fr: z.string().trim().max(120), category_en: z.string().trim().max(120),
  module_fr: z.string().trim().max(120), module_en: z.string().trim().max(120),
  topic_fr: z.string().trim().max(120), topic_en: z.string().trim().max(120),
  competency_fr: z.string().trim().max(120), competency_en: z.string().trim().max(120),
  display_order: z.number().int().min(0).max(10000),
  is_published: z.boolean(),
}).superRefine((value, ctx) => {
  if (value.resource_type === "link" && (!value.resource_url || value.resource_media_id)) ctx.addIssue({ code: "custom", message: "link fields" });
  if (value.resource_type === "file" && (!value.resource_media_id || value.resource_url)) ctx.addIssue({ code: "custom", message: "file fields" });
});

const certificationSchema = z.object({
  id: z.string().uuid().optional(),
  title_fr: z.string().trim().min(1).max(180), title_en: z.string().trim().max(180),
  issuer_fr: z.string().trim().max(180), issuer_en: z.string().trim().max(180),
  description_fr: z.string().trim().max(1200), description_en: z.string().trim().max(1200),
  obtained_on: z.string().trim().nullable(),
  verification_url: z.string().trim().url().max(1000).refine((value) => value.startsWith("https://")).nullable(),
  certificate_media_id: z.string().uuid().nullable(),
  display_order: z.number().int().min(0).max(10000),
  is_visible: z.boolean(),
});

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

function getOptionalId(formData: FormData) {
  const value = getText(formData, "id");
  return value || undefined;
}

function getOrder(formData: FormData) {
  const value = getText(formData, "display_order");
  return /^\d+$/.test(value) ? Number(value) : Number.NaN;
}

function getGalleryPaths(formData: FormData) {
  return getText(formData, "gallery_paths")
    .split(/\r?\n/)
    .map((path) => path.trim())
    .filter(Boolean);
}

function isChecked(formData: FormData, field: string) {
  return formData.get(field) === "on";
}

async function removeUnusedLearningFile(supabase: Awaited<ReturnType<typeof createSupabaseActionClient>>, mediaId: string | null) {
  if (!mediaId) return;
  const [resources, certifications] = await Promise.all([
    supabase.from("course_resources").select("id").eq("resource_media_id", mediaId).limit(1),
    supabase.from("portfolio_certifications").select("id").eq("certificate_media_id", mediaId).limit(1),
  ]);
  if (resources.error || certifications.error || resources.data?.length || certifications.data?.length) return;
  const { data: media, error: mediaError } = await supabase.from("portfolio_media").select("path,bucket_id").eq("id", mediaId).maybeSingle();
  if (mediaError || !media || media.bucket_id !== "saer-learning-files") return;
  const { error: rowError } = await supabase.from("portfolio_media").delete().eq("id", mediaId);
  if (rowError) { console.error("Could not remove unused learning file metadata.", rowError.message); return; }
  const { error } = await supabase.storage.from("saer-learning-files").remove([media.path]);
  if (error) console.error("Could not remove an unreferenced learning file.", error.message);
}

export async function signInAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  const credentials = z.object({
    email: z.string().trim().email(),
    password: z.string().min(1),
  }).safeParse({
    email: getText(formData, "email"),
    password: getText(formData, "password"),
  });

  if (!credentials.success) return { error: "invalid" };

  const supabase = await createSupabaseActionClient();
  const { error: signInError } = await supabase.auth.signInWithPassword(credentials.data);
  if (signInError) return { error: "credentials" };

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError) throw new Error(`Could not verify the signed-in user: ${userError.message}`);
  if (!userData.user) return { error: "credentials" };

  const { data: admin, error: adminError } = await supabase
    .from("saer_admin_users")
    .select("user_id")
    .eq("user_id", userData.user.id)
    .maybeSingle();

  if (adminError) throw new Error(`Could not verify administrator access: ${adminError.message}`);
  if (!admin) {
    const { error: signOutError } = await supabase.auth.signOut();
    if (signOutError) throw new Error(`Could not end the unauthorised session: ${signOutError.message}`);
    return { error: "not-admin" };
  }

  redirect("/admin");
}

export async function signOutAction() {
  const supabase = await createSupabaseActionClient();
  const { error } = await supabase.auth.signOut();
  if (error) throw new Error(`Could not sign out: ${error.message}`);
  redirect("/admin/login");
}

export async function saveProjectAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const parsed = projectSchema.safeParse({
    id: getOptionalId(formData),
    slug: getText(formData, "slug"),
    title: getText(formData, "title"),
    category_fr: getText(formData, "category_fr"),
    category_en: getText(formData, "category_en"),
    description_fr: getText(formData, "description_fr"),
    description_en: getText(formData, "description_en"),
    status_fr: getText(formData, "status_fr"),
    status_en: getText(formData, "status_en"),
    detail_fr: getText(formData, "detail_fr"),
    detail_en: getText(formData, "detail_en"),
    cover_path: getText(formData, "cover_path"),
    video_path: getText(formData, "video_path"),
    gallery_paths: getGalleryPaths(formData),
    display_order: getOrder(formData),
    is_published: isChecked(formData, "is_published"),
    is_recent: isChecked(formData, "is_recent"),
  });

  if (!parsed.success) return { error: "invalid" };

  const linksField = formData.get("project_links_json");
  let links: z.infer<typeof projectLinksSchema> | undefined;
  if (typeof linksField === "string") {
    let linksValue: unknown;
    try { linksValue = JSON.parse(linksField); } catch { return { error: "invalid" }; }
    const linksParsed = projectLinksSchema.safeParse(linksValue);
    if (!linksParsed.success) return { error: "invalid" };
    links = linksParsed.data;
  }

  const { id, ...values } = parsed.data;
  const supabase = await createSupabaseActionClient();
  const query = id
    ? supabase.from("portfolio_projects").update({ ...values, updated_at: new Date().toISOString() }).eq("id", id)
    : supabase.from("portfolio_projects").insert(values);
  const { data: savedProject, error } = await query.select("id").single();

  if (error) return { error: error.message };
  if (links && savedProject) {
    const { data: existingLinks, error: existingError } = await supabase.from("portfolio_project_links").select("id").eq("project_id", savedProject.id);
    if (existingError) return { error: existingError.message };
    const existingIds = new Set((existingLinks ?? []).map((item) => item.id));
    if (links.some((item) => item.id && !existingIds.has(item.id))) return { error: "invalid" };
    const savedLinks = links.map(({ id: linkId, ...link }) => ({
      ...(linkId ? { id: linkId } : {}), project_id: savedProject.id, ...link, updated_at: new Date().toISOString(),
    }));
    if (savedLinks.length) {
      const { error: upsertError } = await supabase.from("portfolio_project_links").upsert(savedLinks, { onConflict: "id" });
      if (upsertError) return { error: upsertError.message };
    }
    const removedIds = [...existingIds].filter((linkId) => !links!.some((item) => item.id === linkId));
    if (removedIds.length) {
      const { error: deleteLinksError } = await supabase.from("portfolio_project_links").delete().eq("project_id", savedProject.id).in("id", removedIds);
      if (deleteLinksError) return { error: deleteLinksError.message };
    }
  }
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/");
  revalidatePath("/projects");
  revalidatePath(`/projects/${parsed.data.slug}`);
  revalidatePath("/admin/projects");
  return { success: "saved" };
}

export async function deleteProjectAction(formData: FormData) {
  await requireAdmin();
  const id = z.string().uuid().parse(getText(formData, "id"));
  const supabase = await createSupabaseActionClient();
  const { error } = await supabase.from("portfolio_projects").delete().eq("id", id).select("id").single();
  if (error) throw new Error(`Could not delete the project: ${error.message}`);
  revalidatePath("/admin");
  revalidatePath("/admin/projects");
  revalidatePath("/");
  revalidatePath("/projects");
}

export async function saveServiceAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const parsed = serviceSchema.safeParse({
    id: getOptionalId(formData),
    title_fr: getText(formData, "title_fr"),
    title_en: getText(formData, "title_en"),
    description_fr: getText(formData, "description_fr"),
    description_en: getText(formData, "description_en"),
    icon: getText(formData, "icon") || "sparkles",
    is_visible: isChecked(formData, "is_visible"),
    display_order: getOrder(formData),
  });

  if (!parsed.success) return { error: "invalid" };
  const { id, ...values } = parsed.data;
  const supabase = await createSupabaseActionClient();
  const query = id
    ? supabase.from("portfolio_services").update({ ...values, updated_at: new Date().toISOString() }).eq("id", id)
    : supabase.from("portfolio_services").insert(values);
  const { error } = await query.select("id").single();

  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/services");
  revalidatePath("/services");
  return { success: "saved" };
}

export async function deleteServiceAction(formData: FormData) {
  await requireAdmin();
  const id = z.string().uuid().parse(getText(formData, "id"));
  const supabase = await createSupabaseActionClient();
  const { error } = await supabase.from("portfolio_services").delete().eq("id", id).select("id").single();
  if (error) throw new Error(`Could not delete the service: ${error.message}`);
  revalidatePath("/admin");
  revalidatePath("/admin/services");
  revalidatePath("/services");
}

function parseLineItems(value: string, field: string, columns: number) {
  const lines = value.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const items = lines.map((line) => line.split("|").map((part) => part.trim()));
  if (items.some((item) => item.length !== columns || item.some((part) => !part))) {
    throw new Error(`Invalid ${field} format.`);
  }
  return items;
}

function parseAbout(formData: FormData, locale: Locale) {
  const suffix = locale === "fr" ? "fr" : "en";
  const lead = getText(formData, `about_lead_${suffix}`).trim();
  const paragraphs = getText(formData, `paragraphs_${suffix}`)
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const experienceLines = parseLineItems(getText(formData, `experience_${suffix}`), "experience", 4);
  const educationLines = parseLineItems(getText(formData, `education_${suffix}`), "education", 3);
  const skillsLines = parseLineItems(getText(formData, `skills_${suffix}`), "skills", 2);

  return {
    lead,
    paragraphs,
    experience: experienceLines.map(([period, role, company, description]) => ({ period, role, company, description })),
    education: educationLines.map(([period, title, institution]) => ({ period, title, institution })),
    skills: skillsLines.map(([name, tools]) => ({ name, tools })),
  };
}

export async function saveAboutAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  let aboutFr: ReturnType<typeof parseAbout>;
  let aboutEn: ReturnType<typeof parseAbout>;
  try {
    aboutFr = parseAbout(formData, "fr");
    aboutEn = parseAbout(formData, "en");
  } catch (error) {
    return { error: error instanceof Error ? error.message : "invalid" };
  }

  const parsed = z.object({
    profile_photo_path: z.string().trim().max(500),
    cv_path: z.string().trim().max(500),
    about_fr: aboutContentSchema,
    about_en: aboutContentSchema,
  }).safeParse({
    profile_photo_path: getText(formData, "profile_photo_path"),
    cv_path: getText(formData, "cv_path"),
    about_fr: aboutFr,
    about_en: aboutEn,
  });

  if (!parsed.success) return { error: "invalid" };
  const supabase = await createSupabaseActionClient();
  const { error } = await supabase
    .from("portfolio_profile")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/about");
  revalidatePath("/");
  revalidatePath("/about");
  return { success: "saved" };
}

export async function saveSettingsAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  let socialLinks: unknown;
  try {
    socialLinks = JSON.parse(getText(formData, "social_links") || "[]");
  } catch {
    return { error: "invalid" };
  }

  const parsed = settingsSchema.safeParse({
    professional_name: getText(formData, "professional_name"),
    professional_title_fr: getText(formData, "professional_title_fr"),
    professional_title_en: getText(formData, "professional_title_en"),
    email: getText(formData, "email"),
    phone: getText(formData, "phone"),
    location_fr: getText(formData, "location_fr"),
    location_en: getText(formData, "location_en"),
    logo_path: getText(formData, "logo_path"),
    default_locale: getText(formData, "default_locale"),
    seo_title_fr: getText(formData, "seo_title_fr"),
    seo_title_en: getText(formData, "seo_title_en"),
    seo_description_fr: getText(formData, "seo_description_fr"),
    seo_description_en: getText(formData, "seo_description_en"),
    social_links: socialLinks,
  });
  if (!parsed.success) return { error: "invalid" };

  const supabase = await createSupabaseActionClient();
  const { error } = await supabase
    .from("portfolio_profile")
    .update({ ...parsed.data, updated_at: new Date().toISOString() })
    .eq("id", 1)
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath("/admin/settings");
  revalidatePath("/");
  revalidatePath("/contact");
  revalidatePath("/about");
  return { success: "saved" };
}

export async function updateMediaAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  await requireAdmin();
  const parsed = mediaSchema.safeParse({
    id: getText(formData, "id"),
    project_slug: getText(formData, "project_slug"),
    alt_fr: getText(formData, "alt_fr"),
    alt_en: getText(formData, "alt_en"),
  });
  if (!parsed.success) return { error: "invalid" };

  const supabase = await createSupabaseActionClient();
  const { error } = await supabase
    .from("portfolio_media")
    .update({
      project_slug: parsed.data.project_slug || null,
      alt_fr: parsed.data.alt_fr,
      alt_en: parsed.data.alt_en,
    })
    .eq("id", parsed.data.id)
    .select("id")
    .single();

  if (error) return { error: error.message };
  revalidatePath("/admin/media");
  return { success: "saved" };
}

export async function deleteMediaAction(formData: FormData) {
  await requireAdmin();
  const id = z.string().uuid().parse(getText(formData, "id"));
  const supabase = await createSupabaseActionClient();
  const { data: media, error: mediaError } = await supabase
    .from("portfolio_media")
    .select("id, path, bucket_id")
    .eq("id", id)
    .single();
  if (mediaError) throw new Error(`Could not load media before deletion: ${mediaError.message}`);
  if (media.bucket_id !== "saer-portfolio-media") throw new Error("This file is managed by another portfolio section.");

  const { data: projects, error: projectsError } = await supabase
    .from("portfolio_projects")
    .select("cover_path, video_path, gallery_paths");
  if (projectsError) throw new Error(`Could not verify project media references: ${projectsError.message}`);

  const { data: profile, error: profileError } = await supabase
    .from("portfolio_profile")
    .select("profile_photo_path, logo_path, cv_path")
    .eq("id", 1)
    .maybeSingle();
  if (profileError) throw new Error(`Could not verify profile media references: ${profileError.message}`);

  const [resources, certifications] = await Promise.all([
    supabase.from("course_resources").select("cover_media_id, resource_media_id"),
    supabase.from("portfolio_certifications").select("cover_media_id, certificate_media_id"),
  ]);
  if (resources.error) throw new Error(`Could not verify learning resource media references: ${resources.error.message}`);
  if (certifications.error) throw new Error(`Could not verify certification media references: ${certifications.error.message}`);

  const isReferenced = (projects ?? []).some((project) =>
    project.cover_path === media.path ||
    project.video_path === media.path ||
    project.gallery_paths.includes(media.path),
  ) || (resources.data ?? []).some((item) => item.cover_media_id === id || item.resource_media_id === id) ||
    (certifications.data ?? []).some((item) => item.cover_media_id === id || item.certificate_media_id === id) ||
    profile?.profile_photo_path === media.path ||
    profile?.logo_path === media.path ||
    profile?.cv_path === media.path;

  if (isReferenced) {
    throw new Error("This media file is in use. Remove its references before deleting it.");
  }

  const { error: storageError } = await supabase.storage
    .from("saer-portfolio-media")
    .remove([media.path]);
  if (storageError) throw new Error(`Could not delete the storage object: ${storageError.message}`);

  const { error: rowError } = await supabase.from("portfolio_media").delete().eq("id", id).select("id").single();
  if (rowError) throw new Error(`The file was removed but its media record could not be deleted: ${rowError.message}`);
  revalidatePath("/admin/media");
}

export async function saveLearningResourceAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const parsed = learningResourceSchema.safeParse({
    id: getOptionalId(formData), title_fr: getText(formData, "title_fr"), title_en: getText(formData, "title_en"),
    description_fr: getText(formData, "description_fr"), description_en: getText(formData, "description_en"),
    resource_type: getText(formData, "resource_type"), resource_url: getText(formData, "resource_url") || null,
    resource_media_id: getText(formData, "resource_media_id") || null,
    category_fr: getText(formData, "category_fr"), category_en: getText(formData, "category_en"),
    module_fr: getText(formData, "module_fr"), module_en: getText(formData, "module_en"),
    topic_fr: getText(formData, "topic_fr"), topic_en: getText(formData, "topic_en"),
    competency_fr: getText(formData, "competency_fr"), competency_en: getText(formData, "competency_en"),
    display_order: getOrder(formData), is_published: isChecked(formData, "is_published"),
  });
  if (!parsed.success) return { error: "invalid" };
  const { id, ...values } = parsed.data;
  const supabase = await createSupabaseActionClient();
  let previousMediaId: string | null = null;
  if (id) {
    const { data } = await supabase.from("course_resources").select("resource_media_id").eq("id", id).maybeSingle();
    previousMediaId = data?.resource_media_id ?? null;
  }
  const query = id
    ? supabase.from("course_resources").update({ ...values, updated_at: new Date().toISOString() }).eq("id", id)
    : supabase.from("course_resources").insert(values);
  const { error } = await query.select("id").single();
  if (error) return { error: error.message };
  if (previousMediaId && previousMediaId !== values.resource_media_id) await removeUnusedLearningFile(supabase, previousMediaId);
  revalidatePath("/admin/resources"); revalidatePath("/resources"); revalidatePath("/");
  return { success: "saved" };
}

export async function deleteLearningResourceAction(formData: FormData) {
  await requireAdmin();
  const id = z.string().uuid().parse(getText(formData, "id"));
  const supabase = await createSupabaseActionClient();
  const { data: resource, error: loadError } = await supabase.from("course_resources").select("resource_media_id").eq("id", id).single();
  if (loadError) throw new Error(`Could not load the learning resource: ${loadError.message}`);
  const { error } = await supabase.from("course_resources").delete().eq("id", id).select("id").single();
  if (error) throw new Error(`Could not delete the learning resource: ${error.message}`);
  await removeUnusedLearningFile(supabase, resource.resource_media_id);
  revalidatePath("/admin/resources"); revalidatePath("/resources");
}

export async function saveCertificationAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const parsed = certificationSchema.safeParse({
    id: getOptionalId(formData), title_fr: getText(formData, "title_fr"), title_en: getText(formData, "title_en"),
    issuer_fr: getText(formData, "issuer_fr"), issuer_en: getText(formData, "issuer_en"),
    description_fr: getText(formData, "description_fr"), description_en: getText(formData, "description_en"),
    obtained_on: getText(formData, "obtained_on") || null, verification_url: getText(formData, "verification_url") || null,
    certificate_media_id: getText(formData, "certificate_media_id") || null,
    display_order: getOrder(formData), is_visible: isChecked(formData, "is_public"),
  });
  if (!parsed.success) return { error: "invalid" };
  const { id, ...values } = parsed.data;
  const supabase = await createSupabaseActionClient();
  let previousMediaId: string | null = null;
  if (id) {
    const { data } = await supabase.from("portfolio_certifications").select("certificate_media_id").eq("id", id).maybeSingle();
    previousMediaId = data?.certificate_media_id ?? null;
  }
  const { is_visible, ...certificationFields } = values;
  const certificationValues = { ...certificationFields, title: certificationFields.title_fr, issuer: certificationFields.issuer_fr, description: certificationFields.description_fr, content_type: "certification", publication_status: is_visible ? "published" : "draft", is_visible };
  const query = id
    ? supabase.from("portfolio_certifications").update({ ...certificationValues, updated_at: new Date().toISOString() }).eq("id", id)
    : supabase.from("portfolio_certifications").insert(certificationValues);
  const { error } = await query.select("id").single();
  if (error) return { error: error.message };
  if (previousMediaId && previousMediaId !== values.certificate_media_id) await removeUnusedLearningFile(supabase, previousMediaId);
  revalidatePath("/admin/certifications"); revalidatePath("/about");
  return { success: "saved" };
}

export async function deleteCertificationAction(formData: FormData) {
  await requireAdmin();
  const id = z.string().uuid().parse(getText(formData, "id"));
  const supabase = await createSupabaseActionClient();
  const { data: item, error: loadError } = await supabase.from("portfolio_certifications").select("certificate_media_id").eq("id", id).single();
  if (loadError) throw new Error(`Could not load the certification: ${loadError.message}`);
  const { error } = await supabase.from("portfolio_certifications").delete().eq("id", id).select("id").single();
  if (error) throw new Error(`Could not delete the certification: ${error.message}`);
  await removeUnusedLearningFile(supabase, item.certificate_media_id);
  revalidatePath("/admin/certifications"); revalidatePath("/about");
}

export async function saveProfessionalStatusAction(_state: AdminActionState, formData: FormData): Promise<AdminActionState> {
  await requireAdmin();
  const parsed = z.object({
    professional_status: z.enum(["in_position", "internship", "available", "freelance"]),
    maintenance_enabled: z.enum(["on", "off"]),
  }).safeParse({ professional_status: getText(formData, "professional_status"), maintenance_enabled: isChecked(formData, "maintenance_enabled") ? "on" : "off" });
  if (!parsed.success) return { error: "invalid" };
  const supabase = await createSupabaseActionClient();
  const { error } = await supabase.from("portfolio_profile").update({
    employment_status: parsed.data.professional_status,
    maintenance_enabled: parsed.data.maintenance_enabled === "on", updated_at: new Date().toISOString(),
  }).eq("id", 1).select("id").single();
  if (error) return { error: error.message };
  revalidatePath("/admin/profile"); revalidatePath("/about"); revalidatePath("/");
  return { success: "saved" };
}
