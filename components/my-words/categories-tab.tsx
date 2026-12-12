"use client";

import React, { useEffect, useState } from "react";
import { useLearning } from "@/components/learning/provider";
import { LoadingOrEmpty } from "@/components/learning/shell";
import { categoryWords } from "@/lib/learning/insights";
import { topicInfo, collectionLevel } from "@/lib/learning/topics";
import type { Word } from "@/lib/learning/schema";
import {
  loadSavedSearchWords,
  toggleSavedSearchWord,
} from "@/lib/search/saved-words-store";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  ArticleChip,
  Badge,
  Chip,
  EmptyState,
  LummeoCard,
  LummeoIcon,
  SegmentedControl,
} from "@/components/lummeo";

export function CategoriesTab() {
  const { catalog, status } = useLearning();
  const [view, setView] = useState<"lesson" | "topic" | undefined>(undefined);
  const [activeCategoryId, setActiveCategoryId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    const hydrate = () =>
      setSavedIds(new Set(loadSavedSearchWords().map((w) => w.id)));
    queueMicrotask(hydrate);
    window.addEventListener("lummeo:saved-words-updated", hydrate);
    return () =>
      window.removeEventListener("lummeo:saved-words-updated", hydrate);
  }, []);

  if (!catalog || status !== "ready") return <LoadingOrEmpty />;

  const visible = catalog.categories.map((category) => ({
    category,
    words: categoryWords(category, catalog),
  }));
  const owner = visible.filter(
    ({ category, words }) => topicInfo(category.id) && words.length,
  );
  const type = view ?? (owner.length ? "topic" : "lesson");
  const categories = visible
    .filter(
      ({ category, words }) =>
        category.type === type && (type === "lesson" || words.length > 0),
    )
    .sort((a, b) => a.category.sort_order - b.category.sort_order);

  const activeCategory =
    categories.find(({ category }) => category.id === activeCategoryId) ??
    categories[0] ??
    null;

  function handleSave(word: Word) {
    const result = toggleSavedSearchWord({
      id: word.id,
      lemma: word.lemma,
      article: word.article,
      isPlural: word.plural_notation,
      pos: word.pos,
      cefr: word.level,
      translationUz: word.translation_uz,
    });
    setSavedIds(new Set(result.items.map((w) => w.id)));
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
          Kategoriya bo‘yicha o‘rganish
        </h2>
        <p className="text-sm text-[var(--lm-ink-secondary)]">
          Mavzuni tanlang va so‘zlarni «So‘zlarim»ga saqlab yodlang
        </p>
      </div>

      <SegmentedControl
        ariaLabel="Kategoriya turi"
        className="w-full sm:w-auto"
        value={type}
        onChange={(v) => {
          setView(v);
          setActiveCategoryId(null);
        }}
        options={[
          { value: "topic", label: "Mavzular" },
          { value: "lesson", label: "Darslar" },
        ]}
      />

      {categories.length === 0 ? (
        <EmptyState
          pose="think"
          title="Kategoriya topilmadi"
          description="Hozircha bu turdagi kategoriyalar mavjud emas."
        />
      ) : (
        <>
          <div className="flex flex-wrap gap-2">
            {categories.map(({ category, words }) => (
              <Chip
                key={category.id}
                selected={activeCategory?.category.id === category.id}
                onClick={() => setActiveCategoryId(category.id)}
              >
                {category.title_uz} ({words.length})
              </Chip>
            ))}
          </div>

          {activeCategory ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="indigo">
                  {collectionLevel(
                    activeCategory.category.id,
                    activeCategory.words,
                  ) || "A1.1"}
                </Badge>
                <span className="text-xs text-[var(--lm-ink-muted)]">
                  {activeCategory.words.length} ta so‘z
                </span>
              </div>

              {activeCategory.words.length === 0 ? (
                <EmptyState
                  pose="sleep"
                  title="Bu kategoriyada so‘z yo‘q"
                  description="Boshqa kategoriyani tanlab ko‘ring."
                />
              ) : (
                <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                  {activeCategory.words.map((word) => {
                    const saved = savedIds.has(word.id);
                    return (
                      <LummeoCard
                        key={word.id}
                        padding="sm"
                        className="flex items-start justify-between gap-2"
                      >
                        <div className="flex min-w-0 items-start gap-2.5">
                          {word.article ? (
                            <ArticleChip article={word.article} size="sm" />
                          ) : null}
                          <div className="min-w-0">
                            <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                              {word.lemma}
                            </p>
                            <p className="truncate text-xs font-medium text-[var(--lm-ink-secondary)]">
                              {word.translation_uz}
                            </p>
                          </div>
                        </div>
                        <div className="flex shrink-0 items-center gap-1.5">
                          <button
                            type="button"
                            aria-label={`${word.lemma} talaffuzini eshitish`}
                            onClick={() =>
                              playGermanAudio(
                                word.article
                                  ? `${word.article} ${word.lemma}`
                                  : word.lemma,
                                "normal",
                              )
                            }
                            className="grid size-9 min-h-[44px] min-w-[44px] place-items-center rounded-xl bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] cursor-pointer"
                          >
                            <LummeoIcon name="volume" className="size-4" />
                          </button>
                          <button
                            type="button"
                            aria-pressed={saved}
                            aria-label={
                              saved
                                ? `${word.lemma} saqlangan`
                                : `${word.lemma} ni saqlash`
                            }
                            onClick={() => handleSave(word)}
                            className={`grid size-9 min-h-[44px] min-w-[44px] place-items-center rounded-xl cursor-pointer ${
                              saved
                                ? "bg-[var(--lm-primary)] text-white"
                                : "bg-[var(--lm-surface-muted)] text-[var(--lm-primary)]"
                            }`}
                          >
                            <LummeoIcon
                              name={saved ? "check" : "plus"}
                              className="size-4"
                            />
                          </button>
                        </div>
                      </LummeoCard>
                    );
                  })}
                </div>
              )}
            </>
          ) : null}
        </>
      )}
    </div>
  );
}
