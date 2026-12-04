import "server-only";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAuthenticatedAdmin() {
  const cookieStore = await cookies();
  const hasAuthCookie = cookieStore.getAll().some(({ name }) => name.includes("-auth-token"));
  if (!hasAuthCookie) return null;

  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw new Error(`Could not verify the current user: ${userError.message}`);
  if (!user) return null;

  const { data: admin, error: adminError } = await supabase
    .from("saer_admin_users")
    .select("user_id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (adminError) throw new Error(`Could not verify admin permissions: ${adminError.message}`);
  return admin ? { id: user.id, email: user.email ?? "" } : null;
}

export async function requireAdmin() {
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}
