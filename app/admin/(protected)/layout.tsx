import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { localPilotEnabled } from "@/lib/pilot/config";
import {
  getAdminCookieIdentity,
  isAdminEmailAllowlisted,
} from "@/lib/admin/access";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (localPilotEnabled()) {
    return <>{children}</>;
  }

  const cookieAdmin = await getAdminCookieIdentity();
  if (cookieAdmin) {
    return <>{children}</>;
  }

  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) {
    redirect("/admin/login?next=/admin");
  }

  const { data: profile } = await client
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role;
  const allowlisted = isAdminEmailAllowlisted(user.email);
  if (role !== "admin" && role !== "super_admin" && !allowlisted) {
    redirect("/admin/login?error=forbidden");
  }

  return <>{children}</>;
}
