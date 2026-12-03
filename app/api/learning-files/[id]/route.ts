import { NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id)) return NextResponse.json({ error: "not-found" }, { status: 404 });
  const supabase = await createSupabaseServerClient();
  const { data: media, error: mediaError } = await supabase.from("portfolio_media").select("path,bucket_id,mime_type").eq("id", id).maybeSingle();
  if (mediaError || !media || !["saer-learning-files", "saer-portfolio-private", "saer-portfolio-media"].includes(media.bucket_id)) return NextResponse.json({ error: "not-found" }, { status: 404 });
  const { data, error } = await supabase.storage.from(media.bucket_id).download(media.path);
  if (error || !data) return NextResponse.json({ error: "not-found" }, { status: 404 });
  return new NextResponse(data.stream(), { headers: {
    "Content-Type": media.mime_type,
    "Content-Disposition": "inline",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store",
  } });
}
