"use client";

import React, { useMemo, useState } from "react";
import { useLearning } from "@/components/learning/provider";
import { LESSON_1_WORDS } from "@/lib/roadmap/curriculum";
import { ARTICLE_SUFFIX_RULES } from "@/packages/gamification";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  ArticleChip,
  Chip,
  LummeoCard,
  LummeoIcon,
  SearchField,
} from "@/components/lummeo";

type ArticleWordItem = {
  id: string;
  lemma: string;
  article: "der" | "die" | "das";
  translationUz: string;
};

export function ArticlesTab() {
  const { catalog } = useLearning();
  const [articleFilter, setArticleFilter] = useState<"der" | "die" | "das">(
    "der",
  );
  const [query, setQuery] = useState("");

  const sourceWords: ArticleWordItem[] = useMemo(() => {
    if (catalog?.words?.length) {
      return catalog.words
        .filter((w): w is typeof w & { article: "der" | "die" | "das" } =>
          Boolean(w.article),
        )
        .map((w) => ({
          id: w.id,
          lemma: w.lemma,
          article: w.article,
          translationUz: w.translation_uz,
        }));
    }
    return LESSON_1_WORDS.filter(
      (w): w is typeof w & { article: "der" | "die" | "das" } =>
        Boolean(w.article),
    ).map((w) => ({
      id: w.id,
      lemma: w.lemma,
      article: w.article,
      translationUz: w.translationUz,
    }));
  }, [catalog]);

  const filteredWords = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sourceWords.filter(
      (w) =>
        w.article === articleFilter &&
        (!q ||
          w.lemma.toLowerCase().includes(q) ||
          w.translationUz.toLowerCase().includes(q)),
    );
  }, [sourceWords, articleFilter, query]);

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
          der / die / das
        </h2>
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Artikl bo‘yicha qoidalar va so‘zlar ro‘yxati
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {(["der", "die", "das"] as const).map((art) => (
          <Chip
            key={art}
            selected={articleFilter === art}
            onClick={() => setArticleFilter(art)}
          >
            <ArticleChip article={art} size="sm" />
          </Chip>
        ))}
      </div>

      {ARTICLE_SUFFIX_RULES.filter((r) => r.article === articleFilter).map(
        (rule) => (
          <LummeoCard key={rule.article} variant="tinted" padding="md">
            <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-primary)]">
              Qo‘shimcha qoidasi ({rule.article})
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--lm-ink)]">
              {rule.hintUz}
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {rule.suffixes.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-[var(--lm-surface-muted)] px-2.5 py-1 text-xs font-bold text-[var(--lm-ink-secondary)]"
                >
                  -{s}
                </span>
              ))}
            </div>
          </LummeoCard>
        ),
      )}

      <SearchField
        value={query}
        onChange={setQuery}
        placeholder={`${articleFilter} otlari ichidan qidiring...`}
      />

      <div className="grid gap-2.5 sm:grid-cols-2">
        {filteredWords.map((w) => (
          <LummeoCard
            key={w.id}
            padding="sm"
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center gap-2">
              <ArticleChip article={articleFilter} size="sm" />
              <div>
                <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                  {w.lemma}
                </p>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  {w.translationUz}
                </p>
              </div>
            </div>
            <button
              type="button"
              aria-label={`${w.lemma} talaffuzi`}
              onClick={() =>
                playGermanAudio(`${articleFilter} ${w.lemma}`, "normal")
              }
              className="grid size-10 min-h-[44px] min-w-[44px] place-items-center rounded-xl bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] cursor-pointer"
            >
              <LummeoIcon name="volume" className="size-4" />
            </button>
          </LummeoCard>
        ))}
      </div>
    </div>
  );
}
