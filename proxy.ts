import { NextResponse, type NextRequest } from "next/server";

type MaintenanceSetting = { maintenance_enabled?: boolean };

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  if (pathname.startsWith("/admin") || pathname === "/maintenance") return NextResponse.next();

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!supabaseUrl || !publishableKey) return NextResponse.next();

  try {
    const endpoint = new URL("/rest/v1/portfolio_profile", supabaseUrl);
    endpoint.searchParams.set("id", "eq.1");
    endpoint.searchParams.set("select", "maintenance_enabled");
    const response = await fetch(endpoint, {
      headers: { apikey: publishableKey, authorization: `Bearer ${publishableKey}` },
      cache: "no-store",
      signal: AbortSignal.timeout(3500),
    });
    if (!response.ok) return NextResponse.next();
    const rows = await response.json() as MaintenanceSetting[];
    if (rows[0]?.maintenance_enabled) {
      return NextResponse.redirect(new URL("/maintenance", request.url));
    }
  } catch (error) {
    console.error("Could not read the portfolio maintenance setting.", error);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/((?!api(?:/|$)|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
