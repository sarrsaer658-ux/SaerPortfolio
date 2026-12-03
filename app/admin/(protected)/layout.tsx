import { redirect } from "next/navigation";
import { AdminConfigNotice, AdminShell } from "@/components/admin/admin-shell";
import { getAuthenticatedAdmin } from "@/lib/admin/auth";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const instant = false;

export default async function AdminProtectedLayout({ children }: { children: React.ReactNode }) {
  if (!isSupabaseConfigured()) return <AdminConfigNotice />;
  const admin = await getAuthenticatedAdmin();
  if (!admin) redirect("/admin/login");
  return <AdminShell email={admin.email}>{children}</AdminShell>;
}
