"use client";

import { useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/design/icon";
import { playGermanAudio } from "@/components/a0/exercises";
import { GERMAN_ENRICHMENT, toSeoWordSlug } from "@/lib/search/german-search";
import {
  enqueueReviewItems,
  loadA0Progress,
  saveA0Progress,
} from "@/lib/a0/srs-queue";
import { trackEvent } from "@/lib/analytics/events";

const ARTICLE_PILL: Record<"der" | "die" | "das", string> = {
  der: "bg-[#EFF6FF] text-[#1D4ED8]",
  die: "bg-[#FFF1F2] text-[#BE123C]",
  das: "bg-[#F0FDF4] text-[#15803D]",
};

export function WordShortsStrip() {
  const [index, setIndex] = useState(0);
  const [savedKey, setSavedKey] = useState<string | null>(null);

  const items = GERMAN_ENRICHMENT;
  const current = items[index % items.length];
  if (!current) return null;

  const fullWord = current.article
    ? `${current.article} ${current.lemma}`
    : current.lemma;

  function step(delta: number) {
    const next = (index + delta + items.length) % items.length;
    setIndex(next);
    setSavedKey(null);
    trackEvent("word_shorts_viewed", { lemma: items[next].lemma });
  }

  function saveCurrent() {
    const prev = loadA0Progress();
    saveA0Progress(
      enqueueReviewItems(prev, [
        {
          itemKey: `short-${current.lemma.toLowerCase()}`,
          german: fullWord,
          uzbek: current.uzbek,
          article: current.article,
          sourceUnit: "word-shorts",
        },
      ]),
    );
    setSavedKey(current.lemma);
  }

  return (
    <section
      aria-label="Kunlik Shorts so‘z kartalari"
      className="rounded-3xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-black text-[#4338CA]">
            ⚡ SO‘Z SHORTS · {index + 1}/{items.length}
          </span>
          <span className="text-xs font-bold text-[var(--muted)]">
            {current.cefr}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => step(-1)}
            aria-label="Oldingi so‘z"
            className="flex size-10 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--soft)] text-sm font-black text-[var(--text)]"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => step(1)}
            aria-label="Keyingi so‘z"
            className="flex size-10 items-center justify-center rounded-xl bg-[#4338CA] text-sm font-black text-white"
          >
            →
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            {current.article && (
              <span
                className={`rounded-lg px-2 py-0.5 text-xs font-black ${ARTICLE_PILL[current.article]}`}
              >
                {current.article}
              </span>
            )}
            <Link
              href={`/de/${toSeoWordSlug(current.lemma)}`}
              className="text-2xl font-black text-[var(--text)] hover:text-[#4338CA]"
            >
              {current.lemma}
            </Link>
            <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800">
              ✅ Tekshirilgan
            </span>
          </div>
          <p className="text-base font-extrabold text-[#4338CA]">
            {current.uzbek}
          </p>
          {current.examples[0] && (
            <p className="text-xs text-[var(--muted)]">
              •{" "}
              <strong className="text-[var(--text)]">
                {current.examples[0].de}
              </strong>{" "}
              — {current.examples[0].uz}
            </p>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={() => playGermanAudio(fullWord)}
            aria-label={`${fullWord} talaffuzini tinglash`}
            className="flex size-11 items-center justify-center rounded-2xl bg-[#F3F2FF] text-[#4338CA] hover:bg-[#4338CA] hover:text-white"
          >
            <Icon name="sound" className="size-5" />
          </button>
          <button
            type="button"
            onClick={saveCurrent}
            className="min-h-11 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-4 text-xs font-extrabold text-[var(--text)] hover:border-[#4338CA]"
          >
            {savedKey === current.lemma ? "✅ Saqlandi" : "+ Takrorlashga"}
          </button>
        </div>
      </div>
    </section>
  );
}
