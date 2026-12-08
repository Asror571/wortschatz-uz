import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import { getSeoWordEntry } from "@/lib/search/german-search";
import { serializeJsonLd } from "@/lib/security/request";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ word: string }>;
}): Promise<Metadata> {
  const { word } = await params;
  const entry = getSeoWordEntry(word);
  if (!entry) {
    return { title: "So‘z topilmadi · Lummeo Nemischa-O‘zbekcha Lug‘at" };
  }
  const full = entry.article ? `${entry.article} ${entry.lemma}` : entry.lemma;
  return {
    title: `${full} — o‘zbekcha tarjimasi, artikli, misollar | Lummeo`,
    description: `${full} (${entry.cefr}) nemischa so‘zining o‘zbekcha ma’nosi: ${entry.uzbek}. Grammatika, kollokatsiyalar, sinonimlar va audio talaffuz.`,
  };
}

export default async function PublicGermanWordSeoPage({
  params,
}: {
  params: Promise<{ word: string }>;
}) {
  const { word } = await params;
  const entry = getSeoWordEntry(word);
  if (!entry) notFound();

  const fullTitle = entry.article
    ? `${entry.article} ${entry.lemma}`
    : entry.lemma;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DefinedTerm",
    name: fullTitle,
    description: entry.uzbek,
    inDefinedTermSet: "Lummeo Nemischa-O‘zbekcha Lug‘at",
  };

  return (
    <Shell>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLd) }}
      />
      <article className="mx-auto max-w-[820px] space-y-6 pb-16">
        <nav className="text-xs font-bold text-[var(--muted)]">
          <Link href="/" className="hover:text-[#4338CA]">
            Bosh sahifa
          </Link>{" "}
          /{" "}
          <Link href="/words" className="hover:text-[#4338CA]">
            Lug‘at
          </Link>{" "}
          / <span className="text-[var(--text)]">{fullTitle}</span>
        </nav>

        <header className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 shadow-sm">
          <div className="flex flex-wrap items-center gap-2">
            {entry.article && (
              <span
                className={`rounded-lg px-2.5 py-0.5 text-sm font-black ${
                  entry.article === "der"
                    ? "bg-[#EFF6FF] text-[#1D4ED8]"
                    : entry.article === "die"
                      ? "bg-[#FFF1F2] text-[#BE123C]"
                      : "bg-[#F0FDF4] text-[#15803D]"
                }`}
              >
                {entry.article}
              </span>
            )}
            <h1 className="text-3xl font-black text-[var(--text)]">
              {entry.lemma}
            </h1>
            <span className="rounded-lg bg-[#F3F2FF] px-2.5 py-0.5 text-xs font-black text-[#4338CA]">
              {entry.cefr} · {entry.pos}
            </span>
            {(entry.status ?? "reviewed") === "reviewed" && (
              <span className="rounded-lg bg-emerald-100 px-2.5 py-0.5 text-xs font-extrabold text-emerald-800">
                ✅ Tekshirilgan
              </span>
            )}
          </div>
          {entry.ipa && (
            <p className="mt-1 text-xs font-semibold text-[var(--muted)]">
              IPA: {entry.ipa}
            </p>
          )}
          <p className="mt-3 text-xl font-extrabold text-[#4338CA]">
            {entry.uzbek}
          </p>
          {entry.plural && (
            <p className="mt-2 text-sm font-bold text-[var(--text)]">
              Ko‘plik: {entry.plural}
            </p>
          )}
          {entry.verbForms && (
            <p className="mt-2 text-sm font-bold text-[var(--text)]">
              Fe’l shakllari: {entry.verbForms.praesens3} ·{" "}
              {entry.verbForms.praeteritum} · {entry.verbForms.perfekt}
            </p>
          )}
        </header>

        {entry.differenceUz && (
          <section className="rounded-3xl border border-amber-300 bg-amber-50 p-5">
            <h2 className="text-sm font-black text-amber-900">
              💡 Farqi nimada? ({entry.differenceUz.pair})
            </h2>
            <p className="mt-1 text-sm text-amber-950">
              {entry.differenceUz.explanationUz}
            </p>
          </section>
        )}

        <section className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
          <h2 className="text-lg font-black text-[var(--text)]">
            Misol gaplar
          </h2>
          {entry.examples.map((ex, i) => (
            <div key={i} className="rounded-2xl bg-[var(--soft)] p-3.5 text-sm">
              <p className="font-bold text-[var(--text)]">{ex.de}</p>
              <p className="mt-0.5 text-xs text-[var(--muted)]">{ex.uz}</p>
            </div>
          ))}
        </section>

        {entry.collocations.length > 0 && (
          <section className="space-y-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6">
            <h2 className="text-lg font-black text-[var(--text)]">
              Kollokatsiyalar (So‘z birikmalari)
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {entry.collocations.map((c) => (
                <div
                  key={c.de}
                  className="rounded-xl bg-[var(--soft)] p-3 text-sm"
                >
                  <p className="font-extrabold text-[var(--text)]">{c.de}</p>
                  <p className="text-xs text-[var(--muted)]">{c.uz}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        <div className="flex flex-wrap gap-3">
          <Link
            href={`/words?q=${encodeURIComponent(entry.lemma)}`}
            className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white"
          >
            Audio va interaktiv kartochkani ochish →
          </Link>
          <Link
            href="/a0"
            className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-bold text-[var(--text)]"
          >
            0 dan boshlash (A0)
          </Link>
        </div>
      </article>
    </Shell>
  );
}
