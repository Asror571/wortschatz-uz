import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CleanHome } from "@/components/home/clean-home";
import { LandingPage } from "@/components/landing/landing-page";
import { PANEL_ENTERED_COOKIE } from "@/lib/auth/panel-gate";
import { createClient } from "@/lib/supabase/server";

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; error_code?: string; panel?: string }>;
}) {
  const query = await searchParams;
  if (
    query.error &&
    ["bad_oauth_state", "bad_oauth_callback", "access_denied"].includes(
      query.error_code ?? "",
    )
  ) {
    redirect("/login?error=auth");
  }

  const cookieStore = await cookies();
  let showPanel =
    query.panel === "1" ||
    cookieStore.get(PANEL_ENTERED_COOKIE)?.value === "1";

  if (
    !showPanel &&
    cookieStore.getAll().some((c) => c.name.startsWith("sb-"))
  ) {
    try {
      const client = await createClient();
      const { data } = await client.auth.getUser();
      if (data.user) {
        showPanel = true;
      }
    } catch {
      // Guest fallback stays on LandingPage
    }
  }

  return showPanel ? <CleanHome /> : <LandingPage />;
}
