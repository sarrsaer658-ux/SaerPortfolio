import { cookies } from "next/headers";
import type { Locale } from "@/components/translations";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getServerLocale(): Promise<Locale> {
  const value = (await cookies()).get("saer-locale")?.value;
  if (value === "en" || value === "fr") return value;
  if (!isSupabaseConfigured()) return "fr";

  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("portfolio_profile")
    .select("default_locale")
    .eq("id", 1)
    .maybeSingle();

  if (error) throw new Error(`Could not load the default language: ${error.message}`);
  return data?.default_locale === "en" ? "en" : "fr";
}

export function getAdminLocale(): "fr" {
  return "fr";
}
