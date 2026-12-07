import { redirect } from "next/navigation";
import { CleanHome } from "@/components/home/clean-home";
import { createClient } from "@/lib/supabase/server";

/**
 * Authenticated main dashboard entry (/app).
 */
export default async function AppDashboardPage() {
  const client = await createClient();
  const { data } = await client.auth.getUser();
  if (!data.user) {
    redirect("/login");
  }
  return <CleanHome />;
}
