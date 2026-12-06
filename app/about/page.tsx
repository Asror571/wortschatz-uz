import type { Metadata } from "next";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Badge, LummeoCard, LummeoIcon } from "@/components/lummeo";

export const metadata: Metadata = {
  title: "Ilova haqida va litsenziyalar — Lummeo",
  description:
    "Lummeo nemis tili platformasi haqida ma’lumot hamda ochiq litsenziyali til manbalari (Wiktionary, Tatoeba, Leipzig Corpora, Common Voice).",
};

const SOURCES = [
  {
    name: "Wiktionary & kaikki.org (Wiktextract)",
    purpose: "Nemischa so‘zlar, artikllar, ko‘plik, tuslanish va IPA transkripsiya",
    license: "CC BY-SA 4.0",
    url: "https://kaikki.org/dictionary/German/",
  },
  {
    name: "Tatoeba",
    purpose: "Qisqa kundalik nemischa misol gaplar",
    license: "CC BY 2.0 FR / CC0",
    url: "https://tatoeba.org",
  },
  {
    name: "Leipzig Corpora Collection",
    purpose: "Eng ko‘p ishlatiladigan so‘zlar chastota tartibi",
    license: "CC BY 4.0",
    url: "https://wortschatz.uni-leipzig.de",
  },
  {
    name: "Wikimedia Commons & Mozilla Common Voice",
    purpose: "Nemischa talaffuz va tinglab tushunish audiolari",
    license: "CC BY-SA 4.0 / CC0",
    url: "https://commonvoice.mozilla.org",
  },
  {
    name: "Piper TTS (Thorsten-Voice)",
    purpose: "Ochiq kodli nemischa ovoz sintezi",
    license: "MIT / CC0",
    url: "https://github.com/rhasspy/piper",
  },
];

export default function AboutPage() {
  return (
    <Shell>
      <div className="mx-auto max-w-3xl space-y-6 pb-28">
        <div className="space-y-1">
          <Link
            href="/settings"
            className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[var(--lm-ink-secondary)] hover:text-[var(--lm-primary)]"
          >
            <LummeoIcon name="arrowLeft" className="size-4" />
            Sozlamalarga qaytish
          </Link>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            Ilova haqida va ochiq manbalar
          </h1>
          <p className="text-sm text-[var(--lm-ink-secondary)]">
            Lummeo — o‘zbek tilida nemis tilini noldan (A0) B1–B2 darajasigacha
            o‘rganish uchun yaratilgan bepul ta’lim platformasi.
          </p>
        </div>

        <LummeoCard padding="md" className="space-y-3">
          <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
            Ochiq litsenziyali til manbalari (Attribution)
          </h2>
          <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
            Lummeo mualliflik huquqiga qat’iy rioya qiladi. Lug‘at va misol
            gaplar ochiq litsenziyali manbalarga tayanadi hamda o‘zbekcha
            tarjimalar til mutaxassislari tomonidan tekshiriladi.
          </p>

          <div className="divide-y divide-[var(--lm-border)] pt-1">
            {SOURCES.map((src) => (
              <div
                key={src.name}
                className="flex flex-wrap items-start justify-between gap-2 py-3"
              >
                <div className="min-w-0 space-y-0.5">
                  <a
                    href={src.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-bold text-[var(--lm-primary)] hover:underline"
                  >
                    <span>{src.name}</span>
                    <LummeoIcon name="link" className="size-3.5" />
                  </a>
                  <p className="text-xs text-[var(--lm-ink-secondary)]">
                    {src.purpose}
                  </p>
                </div>
                <Badge tone="neutral">{src.license}</Badge>
              </div>
            ))}
          </div>
        </LummeoCard>
      </div>
    </Shell>
  );
}
