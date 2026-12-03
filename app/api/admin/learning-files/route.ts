import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { getAuthenticatedAdmin } from "@/lib/admin/auth";
import { createSupabaseActionClient } from "@/lib/supabase/server";

const maxFileSize = 50 * 1024 * 1024;
const maxRequestSize = 51 * 1024 * 1024;
const allowed: Record<string, { mime: string; signature: (bytes: Uint8Array) => boolean }> = {
  pdf: { mime: "application/pdf", signature: (b) => String.fromCharCode(...b.slice(0, 5)) === "%PDF-" },
  jpg: { mime: "image/jpeg", signature: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  jpeg: { mime: "image/jpeg", signature: (b) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff },
  png: { mime: "image/png", signature: (b) => b.slice(0, 8).join(",") === "137,80,78,71,13,10,26,10" },
  webp: { mime: "image/webp", signature: (b) => String.fromCharCode(...b.slice(0, 4)) === "RIFF" && String.fromCharCode(...b.slice(8, 12)) === "WEBP" },
  avif: { mime: "image/avif", signature: (b) => String.fromCharCode(...b.slice(4, 8)) === "ftyp" && ["avif", "avis"].includes(String.fromCharCode(...b.slice(8, 12))) },
};

export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  try {
    if (!origin) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    const originUrl = new URL(origin);
    const host = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim() || request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim() || request.nextUrl.protocol.replace(":", "");
    if (!host || originUrl.host.toLowerCase() !== host.toLowerCase() || originUrl.protocol !== `${protocol}:`) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  } catch {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  if (!(await getAuthenticatedAdmin())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const contentLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(contentLength) && contentLength > maxRequestSize) return NextResponse.json({ error: "invalid-file" }, { status: 413 });
  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File) || file.size < 1 || file.size > maxFileSize) return NextResponse.json({ error: "invalid-file" }, { status: 400 });
  const extension = file.name.split(".").pop()?.toLowerCase() ?? "";
  const type = allowed[extension];
  if (!type || !type.signature(new Uint8Array(await file.slice(0, 12).arrayBuffer()))) return NextResponse.json({ error: "invalid-file" }, { status: 400 });
  const name = file.name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9._-]/g, "-").slice(-100);
  const path = `${randomUUID()}-${name || `document.${extension}`}`;
  const supabase = await createSupabaseActionClient();
  const { error } = await supabase.storage.from("saer-learning-files").upload(path, file, { contentType: type.mime, upsert: false });
  if (error) return NextResponse.json({ error: "upload-failed" }, { status: 500 });
  const { data: media, error: mediaError } = await supabase.from("portfolio_media").insert({
    path, project_slug: null, original_name: name || `document.${extension}`, mime_type: type.mime,
    size_bytes: file.size, alt_fr: "", alt_en: "", bucket_id: "saer-learning-files",
  }).select("id").single();
  if (mediaError) {
    await supabase.storage.from("saer-learning-files").remove([path]);
    return NextResponse.json({ error: "upload-failed" }, { status: 500 });
  }
  return NextResponse.json({ media_id: media.id });
}
