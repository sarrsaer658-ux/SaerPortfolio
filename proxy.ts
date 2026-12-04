import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import type { Database } from "@/lib/supabase/database.types";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function proxy(request: NextRequest) {
  if (!isSupabaseConfigured()) return NextResponse.next({ request });

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return NextResponse.next({ request });

  let response = NextResponse.next({ request });
  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => {
          request.cookies.set(name, value);
        });
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => {
          response.cookies.set(name, value, options);
        });
        for (const header of ["cache-control", "expires", "pragma"]) {
          const value = headers[header];
          if (value) response.headers.set(header, value);
        }
      },
    },
  });

  const pathname = request.nextUrl.pathname;
  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/api/admin");
  if (isAdminRoute) {
    const hasAuthCookie = request.cookies.getAll().some(({ name }) => name.includes("-auth-token"));
    if (hasAuthCookie) {
      const { error } = await supabase.auth.getClaims();
      if (error) throw new Error(`Could not refresh the Supabase session: ${error.message}`);
    }
    return response;
  }

  if (!pathname.startsWith("/api/") && pathname !== "/maintenance") {
    const { data } = await supabase.from("portfolio_profile").select("maintenance_enabled").eq("id", 1).maybeSingle();
    if (data?.maintenance_enabled) return NextResponse.rewrite(new URL("/maintenance", request.url));
  }
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml).*)"],
};
