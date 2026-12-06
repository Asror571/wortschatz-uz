import type { Metadata } from "next";
import Link from "next/link";
import { ArticleChip, Badge, LumiMascot, LummeoButton, LummeoCard, LummeoIcon } from "@/components/lummeo";

export const metadata: Metadata = {
  title: "Lummeo — O‘zbek tilida eng qulay nemis tili platformasi (100% bepul)",
  description:
    "Nemischa–o‘zbekcha aqlli lug‘at, A0 dan B2 gacha interaktiv darslar, artikl o‘yinlari, AI insho tekshiruvi va daraja testlari — barchasi mutlaqo bepul.",
  openGraph: {
    title: "Lummeo — Nemis tilini o‘zbek tilida bepul o‘rganing",
    description:
      "Aqlli lug‘at, A0→B2 yo‘l xaritasi, Leitner kartochkalari, AI insho va Goethe/telc mashq testlari.",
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

export default function WelcomeLandingPage() {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Lummeo",
    applicationCategory: "EducationalApplication",
    inLanguage: ["uz", "de"],
    isAccessibleForFree: true,
    description:
      "O‘zbekistonliklar uchun nemis tilini o‘rgatuvchi bepul lug‘at, A0–B2 darslar, o‘yinlar va daraja testlari platformasi.",
  };

  return (
    <div className="min-h-dvh bg-[var(--lm-bg)] text-[var(--lm-ink)]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* Top Nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5">
          <span className="grid size-10 place-items-center rounded-[14px] bg-[#4F46E5] font-display text-lg font-extrabold text-white">
            L
          </span>
          <span className="font-display text-xl font-extrabold tracking-tight">
            Lummeo
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/login"
            className="inline-flex min-h-[44px] items-center rounded-[14px] px-4 text-sm font-bold text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)]"
          >
            Kirish
          </Link>
          <Link href="/onboarding">
            <LummeoButton size="sm">Bepul boshlash</LummeoButton>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <main className="mx-auto max-w-6xl space-y-16 px-4 py-10 sm:px-6 lg:py-16">
        <section className="grid items-center gap-10 lg:grid-cols-2">
          <div className="space-y-5">
            <Badge tone="amber">100% BEPUL · REKLAMASIZ · A0 → B2</Badge>
            <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
              Nemis tilini <span className="text-[#4F46E5]">o‘zbek tilida</span>{" "}
              oson va tizimli o‘rganing
            </h1>
            <p className="max-w-xl text-base leading-7 text-[var(--lm-ink-secondary)]">
              Oddiy tarjima lug‘ati emas: rang va shakl bilan artikllar (
              <ArticleChip article="der" size="sm" />{" "}
              <ArticleChip article="die" size="sm" />{" "}
              <ArticleChip article="das" size="sm" />), noldan A0 darslari,
              Leitner takrorlash, AI insho va Goethe/telc mashq testlari.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/onboarding">
                <LummeoButton size="lg">Bepul boshlash →</LummeoButton>
              </Link>
              <Link href="/search">
                <LummeoButton size="lg" variant="secondary">
                  <LummeoIcon name="search" className="size-4" />
                  Lug‘atni sinab ko‘rish
                </LummeoButton>
              </Link>
            </div>
          </div>

          <LummeoCard padding="lg" className="flex flex-col items-center text-center space-y-4">
            <LumiMascot pose="cheer" size={148} />
            <p className="font-display text-xl font-bold">
              Salom! Men Lumi — nemis tili hamrohingiz
            </p>
            <p className="max-w-sm text-sm text-[var(--lm-ink-secondary)]">
              Kuniga atigi 10 daqiqa mashq qilib, 3 oyda A1 darajasiga ishonch
              bilan chiqing.
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <Badge tone="indigo">Kunlik seriya</Badge>
              <Badge tone="success">Oddiy va sekin audio</Badge>
              <Badge tone="amber">AI Insho</Badge>
            </div>
          </LummeoCard>
        </section>

        {/* 4 Core Pillars */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            {
              icon: "sprout" as const,
              title: "0 dan boshlash (A0)",
              desc: "Alifbo, ä ö ü ß talaffuzi va 5 so‘zli yumshoq darslar.",
            },
            {
              icon: "search" as const,
              title: "Aqlli lug‘at va AI",
              desc: "DE↔UZ tezkor qidiruv, grammatika jadvali va rasmdan tarjima.",
            },
            {
              icon: "cards" as const,
              title: "Kartochkalar bilan takrorlash",
              desc: "Qulay flip kartochkalar bilan so‘zlarni umrbod eslab qoling.",
            },
            {
              icon: "clipboard" as const,
              title: "4 ko‘nikma testlari",
              desc: "Hören, Lesen, Schreiben va Sprechen bo‘yicha taxminiy daraja.",
            },
          ].map((f) => (
            <LummeoCard key={f.title} padding="md" className="space-y-3">
              <span
                className="grid size-11 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                aria-hidden="true"
              >
                <LummeoIcon name={f.icon} className="size-5" />
              </span>
              <h2 className="font-display text-base font-bold">{f.title}</h2>
              <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                {f.desc}
              </p>
            </LummeoCard>
          ))}
        </section>
      </main>
    </div>
  );
}
