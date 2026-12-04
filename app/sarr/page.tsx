import { redirect } from "next/navigation";
import { getAuthenticatedAdmin } from "@/lib/admin/auth";

export const instant = false;

export default async function AdminEntryPage() {
  const admin = await getAuthenticatedAdmin();
  redirect(admin ? "/sarr/dashboard" : "/sarr/login");
}
