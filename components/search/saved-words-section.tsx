"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArticleChip, Badge, LummeoCard, LummeoIcon } from "@/components/lummeo";
import {
  loadSavedSearchWords,
  toggleSavedSearchWord,
  type SavedSearchWord,
} from "@/lib/search/saved-words-store";
import { playGermanAudio } from "./word-detail-sheet";

export function SavedWordsSection() {
  const [items, setItems] = useState<SavedSearchWord[]>([]);

  useEffect(() => {
    const sync = () => setItems(loadSavedSearchWords());
    queueMicrotask(sync);
    window.addEventListener("lummeo:saved-words-updated", sync);
    return () => window.removeEventListener("lummeo:saved-words-updated", sync);
  }, []);

  if (items.length === 0) return null;

  return (
    <section
      aria-label="Saqlangan so‘zlarim"
      data-testid="my-saved-words-section"
      className="mt-6 space-y-3"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--lm-ink)]">
          <LummeoIcon name="starFilled" className="size-4 text-[var(--lm-amber)]" />
          Saqlangan so‘zlarim ({items.length})
        </h2>
        <Link
          href="/search"
          className="text-xs font-bold text-[var(--lm-primary)] hover:underline"
        >
          Yana qidirish →
        </Link>
      </div>
      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((w) => (
          <LummeoCard
            key={w.id}
            padding="sm"
            data-testid={`saved-word-${w.lemma.toLowerCase()}`}
            className="flex items-start justify-between gap-2"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                {w.article ? <ArticleChip article={w.article} size="sm" /> : null}
                <span className="font-display text-base font-bold text-[var(--lm-ink)]">
                  {w.lemma}
                </span>
                <Badge tone={w.mastered ? "success" : "indigo"}>
                  {w.mastered ? "Yodlangan" : "O‘rganilmoqda"}
                </Badge>
              </div>
              <p className="mt-1 truncate text-xs font-medium text-[var(--lm-ink-secondary)]">
                {w.translationUz}
              </p>
              {w.groups.length > 0 && (
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {w.groups.map((g) => (
                    <Badge key={g} tone="neutral">
                      <span className="inline-flex items-center gap-1">
                        <LummeoIcon name="folder" className="size-3" />
                        {g}
                      </span>
                    </Badge>
                  ))}
                </div>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                aria-label={`${w.lemma} talaffuzini eshitish`}
                onClick={() =>
                  playGermanAudio(
                    w.article ? `${w.article} ${w.lemma}` : w.lemma,
                    "normal",
                  )
                }
                className="grid size-9 min-h-[44px] min-w-[44px] place-items-center rounded-xl bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer"
              >
                <LummeoIcon name="volume" className="size-4" />
              </button>
              <button
                type="button"
                aria-label={`${w.lemma} ni olib tashlash`}
                onClick={() => {
                  const res = toggleSavedSearchWord(w);
                  setItems(res.items);
                }}
                className="grid size-9 min-h-[44px] min-w-[44px] place-items-center rounded-xl text-[var(--lm-amber)] hover:bg-[var(--lm-amber-soft)] cursor-pointer"
              >
                <LummeoIcon name="starFilled" className="size-4" />
              </button>
            </div>
          </LummeoCard>
        ))}
      </div>
    </section>
  );
}
