import { redirect } from "next/navigation";
import { AdminConfigNotice } from "@/components/admin/admin-shell";
import { AdminLoginForm } from "@/components/admin/admin-login-form";
import { getAuthenticatedAdmin } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminLoginPage() {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const admin = await getAuthenticatedAdmin();
  if (admin) redirect("/sarr/dashboard");
  return <AdminLoginForm />;
}
