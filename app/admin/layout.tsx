import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { localPilotEnabled } from "@/lib/pilot/config";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (localPilotEnabled()) {
    return <>{children}</>;
  }

  const client = await createClient();
  const {
    data: { user },
  } = await client.auth.getUser();

  if (!user) {
    redirect("/login?next=/admin");
  }

  const { data: profile } = await client
    .from("users")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  const role = profile?.role;
  if (role !== "admin" && role !== "super_admin") {
    redirect("/");
  }

  return <>{children}</>;
}
