"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { playGermanAudio } from "@/components/a0/exercises";
import { GERMAN_ENRICHMENT, toSeoWordSlug } from "@/lib/search/german-search";
import { useLearning } from "@/components/learning/provider";
import { trackEvent } from "@/lib/analytics/events";

const LEVELS = ["Barchasi", "A1", "A2", "B1", "B2", "C1"] as const;

export function TopWordsClient() {
  const { catalog } = useLearning();
  const [level, setLevel] = useState<(typeof LEVELS)[number]>("Barchasi");

  useEffect(() => {
    trackEvent("top_words_opened", {});
  }, []);

  const enrichedRanked = GERMAN_ENRICHMENT.map((e, i) => ({
    rank: e.frequencyRank ?? (i + 1) * 10,
    lemma: e.lemma,
    article: e.article,
    cefr: e.cefr,
    uzbek: e.uzbek,
    pos: e.pos,
    slug: toSeoWordSlug(e.lemma),
    verified: (e.status ?? "reviewed") === "reviewed",
  }));

  const catalogRanked = (catalog?.words ?? []).slice(0, 120).map((w, i) => ({
    rank: 200 + i * 15,
    lemma: w.lemma,
    article:
      w.article === "der" || w.article === "die" || w.article === "das"
        ? (w.article as "der" | "die" | "das")
        : undefined,
    cefr: (w.lektion && w.lektion <= 8 ? "A1" : "A2") as "A1" | "A2",
    uzbek: w.translation_uz,
    pos: w.article ? "Ot (Nomen)" : "So‘z",
    slug: "",
    verified: true,
  }));

  const combined = [...enrichedRanked, ...catalogRanked].filter(
    (item) => level === "Barchasi" || item.cefr === level,
  );

  return (
    <Shell>
      <div className="mx-auto max-w-[960px] space-y-6 pb-16">
        <header className="space-y-2">
          <span className="inline-flex rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
            🏆 CHASTOTA REYTINGI
          </span>
          <h1 className="text-2xl font-black text-[var(--text)] sm:text-3xl">
            Top 3000 eng ko‘p ishlatiladigan nemis so‘zlari
          </h1>
          <p className="text-sm text-[var(--muted)]">
            Daraja bo‘yicha saralangan eng muhim nemis so‘zlari — barchasi
            bepul, audio va rangli artikl bilan.
          </p>
        </header>

        <div className="flex flex-wrap gap-2">
          {LEVELS.map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevel(lvl)}
              className={`min-h-11 rounded-2xl border px-4 text-xs font-extrabold transition ${
                level === lvl
                  ? "border-[#4338CA] bg-[#4338CA] text-white"
                  : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <div className="divide-y divide-[var(--border)] overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
          {combined.slice(0, 60).map((item, idx) => {
            const full = item.article
              ? `${item.article} ${item.lemma}`
              : item.lemma;
            return (
              <div
                key={`${item.lemma}-${idx}`}
                className="flex items-center justify-between gap-3 px-4 py-3.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="w-10 shrink-0 text-xs font-black text-[var(--muted)] tabular-nums">
                    #{item.rank}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {item.article && (
                        <span
                          className={`rounded px-1.5 py-0.5 text-xs font-black ${
                            item.article === "der"
                              ? "bg-[#EFF6FF] text-[#1D4ED8]"
                              : item.article === "die"
                                ? "bg-[#FFF1F2] text-[#BE123C]"
                                : "bg-[#F0FDF4] text-[#15803D]"
                          }`}
                        >
                          {item.article}
                        </span>
                      )}
                      {item.slug ? (
                        <Link
                          href={`/de/${item.slug}`}
                          className="text-base font-black text-[var(--text)] hover:text-[#4338CA]"
                        >
                          {item.lemma}
                        </Link>
                      ) : (
                        <Link
                          href={`/words?q=${encodeURIComponent(item.lemma)}`}
                          className="text-base font-black text-[var(--text)] hover:text-[#4338CA]"
                        >
                          {item.lemma}
                        </Link>
                      )}
                      <span className="rounded bg-[#F3F2FF] px-1.5 py-0.5 text-[11px] font-extrabold text-[#4338CA]">
                        {item.cefr}
                      </span>
                    </div>
                    <p className="truncate text-sm text-[var(--muted)]">
                      {item.uzbek}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => playGermanAudio(full)}
                  aria-label={`${full} talaffuzini tinglash`}
                  className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--soft)] text-[#4338CA] hover:bg-[#4338CA] hover:text-white"
                >
                  <Icon name="sound" className="size-4" />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </Shell>
  );
}
