import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin/auth";
import { createSupabaseActionClient } from "@/lib/supabase/server";

const maxFileSize = 50 * 1024 * 1024;
const maxRequestSize = 51 * 1024 * 1024;

function isSameOrigin(request: NextRequest) {
  const origin = request.headers.get("origin");
  if (!origin) return false;

  try {
    const originUrl = new URL(origin);
    const forwardedHost = request.headers.get("x-forwarded-host");
    const host = forwardedHost?.split(",")[0]?.trim() || request.headers.get("host");
    const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
    const protocol = forwardedProtocol || request.nextUrl.protocol.replace(":", "");
    return Boolean(host && originUrl.host === host.toLowerCase() && originUrl.protocol === `${protocol}:`);
  } catch {
    return false;
  }
}

function getAllowedUploadType(file: File) {
  const extension = file.name.split(".").pop()?.toLowerCase();
  const allowed: Record<string, { mime: string; signature: (bytes: Uint8Array) => boolean }> = {
    jpg: { mime: "image/jpeg", signature: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
    jpeg: { mime: "image/jpeg", signature: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff },
    png: { mime: "image/png", signature: (bytes) => bytes.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10" },
    webp: { mime: "image/webp", signature: (bytes) => String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP" },
    avif: { mime: "image/avif", signature: (bytes) => String.fromCharCode(...bytes.slice(4, 8)) === "ftyp" && ["avif", "avis"].includes(String.fromCharCode(...bytes.slice(8, 12))) },
    pdf: { mime: "application/pdf", signature: (bytes) => String.fromCharCode(...bytes.slice(0, 5)) === "%PDF-" },
    mp4: { mime: "video/mp4", signature: (bytes) => String.fromCharCode(...bytes.slice(4, 8)) === "ftyp" },
  };
  const type = extension ? allowed[extension] : undefined;
  return type ? { ...type, extension } : null;
}

function getText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

export async function POST(request: NextRequest) {
  if (!isSameOrigin(request)) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxRequestSize) {
    return NextResponse.json({ error: "invalid-file" }, { status: 413 });
  }

  const admin = await getAuthenticatedAdmin();
  if (!admin) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json({ error: "invalid-request" }, { status: 400 });
  }

  const file = formData.get("file");
  if (!(file instanceof File) || file.size === 0 || file.size > maxFileSize) {
    return NextResponse.json({ error: "invalid-file" }, { status: 400 });
  }

  const type = getAllowedUploadType(file);
  if (!type) return NextResponse.json({ error: "invalid-file" }, { status: 400 });

  const bytes = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  if (!type.signature(bytes)) return NextResponse.json({ error: "invalid-file" }, { status: 400 });

  const projectSlug = getText(formData, "project_slug").trim();
  const replaceId = getText(formData, "replace_id").trim();
  const altFr = getText(formData, "alt_fr").trim();
  const altEn = getText(formData, "alt_en").trim();
  if (
    (projectSlug && !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(projectSlug)) ||
    (replaceId && !/^[0-9a-f-]{36}$/i.test(replaceId)) ||
    altFr.length > 300 ||
    altEn.length > 300
  ) {
    return NextResponse.json({ error: "invalid-request" }, { status: 400 });
  }

  const sanitizedName = file.name
    .split(/[\\/]/)
    .pop()!
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .slice(-120);
  const newPath = `${randomUUID()}-${sanitizedName || `upload.${type.extension}`}`;
  const supabase = await createSupabaseActionClient();
  const previous = replaceId
    ? await supabase.from("portfolio_media").select("*").eq("id", replaceId).eq("bucket_id", "saer-portfolio-media").maybeSingle()
    : null;
  if (replaceId && (previous?.error || !previous?.data)) {
    return NextResponse.json({ error: "invalid-media" }, { status: previous?.error ? 500 : 404 });
  }
  const path = previous?.data?.path ?? newPath;

  if (projectSlug) {
    const { data: project, error } = await supabase
      .from("portfolio_projects")
      .select("slug")
      .eq("slug", projectSlug)
      .maybeSingle();
    if (error) {
      console.error("Could not verify the project for a portfolio upload.", error.message);
      return NextResponse.json({ error: "upload-failed" }, { status: 500 });
    }
    if (!project) return NextResponse.json({ error: "invalid-project" }, { status: 400 });
  }

  const { error: uploadError } = await supabase.storage
    .from("saer-portfolio-media")
    .upload(path, file, { contentType: type.mime, upsert: Boolean(previous?.data), cacheControl: "0" });
  if (uploadError) {
    console.error("Could not upload portfolio media.", uploadError.message);
    return NextResponse.json({ error: "upload-failed" }, { status: 500 });
  }

  const metadata = {
    path,
    project_slug: formData.has("project_slug") ? projectSlug || null : previous?.data?.project_slug ?? null,
    original_name: sanitizedName || `upload.${type.extension}`,
    mime_type: type.mime,
    size_bytes: file.size,
    alt_fr: formData.has("alt_fr") ? altFr : previous?.data?.alt_fr ?? "",
    alt_en: formData.has("alt_en") ? altEn : previous?.data?.alt_en ?? "",
  };
  const { error: insertError } = replaceId
    ? await supabase.from("portfolio_media").update(metadata).eq("id", replaceId)
    : await supabase.from("portfolio_media").insert(metadata);

  if (insertError) {
    console.error("Could not save portfolio media metadata.", insertError.message);
    if (!previous?.data) {
      const { error: cleanupError } = await supabase.storage.from("saer-portfolio-media").remove([path]);
      if (cleanupError) console.error("Could not clean up an orphaned portfolio upload.", cleanupError.message);
    }
    return NextResponse.json({ error: "upload-failed" }, { status: 500 });
  }

  revalidatePath("/admin/media");
  revalidatePath("/admin/projects");
  const publicUrl = supabase.storage.from("saer-portfolio-media").getPublicUrl(path).data.publicUrl;
  return NextResponse.json({ success: true, path, publicUrl });
}
