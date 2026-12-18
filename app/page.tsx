import type { Metadata } from "next";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { CleanHome } from "@/components/home/clean-home";
import { LandingPage } from "@/components/landing/landing-page";
import { isUserOnboardingCompleted } from "@/lib/auth/bot-deep-link";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Lummeo — Nemis tilini o‘zbek tilida bepul o‘rganing (A0-B2)",
  description:
    "O‘zbekistonliklar uchun nemis tilini noldan (A0) B2 gacha bepul o‘rgatuvchi platforma: aqlli nemischa-o‘zbekcha lug‘at, AI Repetitor, video darslar va Ausbildung/Goethe/telc uslubidagi daraja testlari. Hoziroq darajangizni bilib oling.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Lummeo — Nemis tilini o‘zbek tilida bepul o‘rganing",
    description:
      "Aqlli lug‘at, A0→B2 yo‘l xaritasi, AI Repetitor va Ausbildung/Goethe/telc daraja testlari — barchasi bepul.",
    type: "website",
    locale: "uz_UZ",
    url: "/",
  },
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; error_code?: string }>;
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
  let isAuthenticated = false;
  let onboardingCompleted = true;

  if (cookieStore.getAll().some((c) => c.name.startsWith("sb-"))) {
    try {
      const client = await createClient();
      const { data } = await client.auth.getUser();
      if (data.user) {
        isAuthenticated = true;
        onboardingCompleted = await isUserOnboardingCompleted(data.user.id);
      }
    } catch {
      isAuthenticated = false;
    }
  }

  if (isAuthenticated && !onboardingCompleted) {
    redirect("/onboarding");
  }

  return isAuthenticated ? <CleanHome /> : <LandingPage />;
}
