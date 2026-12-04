import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/lib/supabase/database.types";

const productionHosts = new Set([
  "saer-sarr.vercel.app",
  "saer-referent-digital.vercel.app",
  "saer-portfolio.vercel.app",
]);

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  const requestHost = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  if (!origin || !requestHost) return new Response(null, { status: 204 });

  let originUrl: URL;
  try {
    originUrl = new URL(origin);
  } catch {
    return new Response(null, { status: 204 });
  }

  const normalizedRequestHost = requestHost.split(",")[0].trim().toLowerCase();
  if (originUrl.host.toLowerCase() !== normalizedRequestHost) return new Response(null, { status: 204 });
  if (process.env.NODE_ENV === "production" && !productionHosts.has(originUrl.hostname.toLowerCase())) {
    return new Response(null, { status: 204 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return new Response(null, { status: 204 });
  }

  const pagePath = typeof body === "object" && body !== null && "pagePath" in body
    ? body.pagePath
    : null;
  if (
    typeof pagePath !== "string" ||
    pagePath.length > 500 ||
    !pagePath.startsWith("/") ||
    pagePath.startsWith("//") ||
    pagePath.startsWith("/admin") ||
    pagePath.startsWith("/api/") ||
    pagePath === "/maintenance"
  ) {
    return new Response(null, { status: 204 });
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return new Response(null, { status: 204 });

  const supabase = createClient<Database>(url, key, {
    auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false },
  });
  const { error } = await supabase.from("portfolio_page_views").insert({ page_path: pagePath });
  return new Response(null, { status: error ? 503 : 204 });
}
