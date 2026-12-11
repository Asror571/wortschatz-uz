import type { Metadata } from "next";
import { QuickMock } from "@/components/tests/quick-mock";
import { buildObjectiveStationSets } from "@/lib/tests/mock-station-store";
import { LandingPage } from "@/components/landing/landing-page";
import { serializeJsonLd } from "@/lib/security/request";

export const metadata: Metadata = {
  title: "Lummeo — O‘zbek tilida eng qulay nemis tili platformasi (100% bepul)",
  description:
    "Nemischa–o‘zbekcha aqlli lug‘at, A0 dan B2 gacha interaktiv darslar, artikl o‘yinlari, AI Repetitor, AI insho tekshiruvi va daraja testlari — barchasi mutlaqo bepul.",
  openGraph: {
    title: "Lummeo — Nemis tilini o‘zbek tilida bepul o‘rganing",
    description:
      "Aqlli lug‘at, A0→B2 yo‘l xaritasi, FSRS kartochkalari, AI Repetitor va Goethe/telc mashq testlari.",
    type: "website",
    locale: "uz_UZ",
    images: [
      {
        url: "/api/tests/certificate?name=Lummeo&level=B2&score=100&code=LUMMEO-UZ",
        width: 1200,
        height: 630,
        alt: "Lummeo — Nemis tili platformasi",
      },
    ],
  },
};

export default async function WelcomeLandingPage({
  searchParams,
}: {
  searchParams: Promise<{ practice?: string }>;
}) {
  if ((await searchParams).practice === "lesen") {
    const sets = buildObjectiveStationSets("lesen").filter(
      (set) => set.id === "a1-lesen-core" || set.id === "b1-lesen-core",
    );
    return <QuickMock sets={sets} />;
  }

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Lummeo",
    applicationCategory: "EducationalApplication",
    inLanguage: ["uz", "de"],
    isAccessibleForFree: true,
    description:
      "O‘zbekistonliklar uchun nemis tilini o‘rgatuvchi bepul lug‘at, A0–B2 darslar, AI Repetitor va daraja testlari platformasi.",
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <LandingPage />
    </>
  );
}
