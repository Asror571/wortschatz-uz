"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import type { RichSearchResult } from "@/app/api/search/route";
import {
  ArticleChip,
  Badge,
  Chip,
  EmptyState,
  ErrorState,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  SearchField,
  SegmentedControl,
  Skeleton,
  Toast,
} from "@/components/lummeo";
import { GermanKeyboardBar } from "./german-keyboard-bar";
import { VoiceInputButton } from "./voice-input";
import {
  WordDetailContent,
  WordDetailMobileSheet,
} from "./word-detail-sheet";
import { TranslatorsModal, type TranslatorTool } from "./translators-modal";
import {
  clearRecentSearches,
  loadRecentSearches,
  loadSavedSearchWords,
  pushRecentSearch,
  toggleSavedSearchWord,
  updateSavedWordMeta,
  type SavedSearchWord,
} from "@/lib/search/saved-words-store";

type SearchDirection = "auto" | "de" | "uz";
type SearchStatus = "empty" | "loading" | "results" | "no_result" | "error";

const POPULAR_WORDS = ["Hallo", "Apfel", "Haus", "Buch", "Straße", "Familie", "lernen"];

export function SearchHub() {
  const searchParams = useSearchParams();
  const initialQ = searchParams.get("q") ?? "";

  const [query, setQuery] = useState(initialQ);
  const [direction, setDirection] = useState<SearchDirection>("auto");
  const [status, setStatus] = useState<SearchStatus>(initialQ ? "loading" : "empty");
  const [results, setResults] = useState<RichSearchResult[]>([]);
  const [popular, setPopular] = useState<RichSearchResult[]>([]);
  const [recent, setRecent] = useState<string[]>([]);
  const [savedWords, setSavedWords] = useState<SavedSearchWord[]>([]);
  const [selectedWord, setSelectedWord] = useState<RichSearchResult | null>(null);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [activeTool, setActiveTool] = useState<TranslatorTool>(null);
  const [voiceWarning, setVoiceWarning] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);

  const inputRef = useRef<HTMLInputElement>(null);

  // Hydrate local recent searches + saved words + synced recent searches
  useEffect(() => {
    queueMicrotask(() => {
      setRecent(loadRecentSearches());
      setSavedWords(loadSavedSearchWords());
    });

    fetch("/api/search?q=&limit=8")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { results?: RichSearchResult[] } | null) => {
        if (data?.results) setPopular(data.results);
      })
      .catch(() => {});

    fetch("/api/search/recent")
      .then((r) => (r.ok ? r.json() : null))
      .then((data: { items?: Array<{ query: string }> } | null) => {
        if (data?.items && data.items.length > 0) {
          setRecent((prev) => {
            const merged = Array.from(
              new Set([...data.items!.map((i) => i.query), ...prev]),
            ).slice(0, 10);
            return merged;
          });
        }
      })
      .catch(() => {});
  }, []);

  const runSearch = useCallback(
    async (q: string, dir: SearchDirection, signal?: AbortSignal) => {
      const trimmed = q.trim();
      if (!trimmed) {
        setResults([]);
        setStatus("empty");
        return;
      }

      setStatus("loading");
      try {
        const res = await fetch(
          `/api/search?q=${encodeURIComponent(trimmed)}&dir=${dir}&limit=20`,
          { signal },
        );
        if (!res.ok) {
          setStatus("error");
          return;
        }
        const data = (await res.json()) as {
          results: RichSearchResult[];
        };
        setResults(data.results ?? []);
        setStatus(data.results.length > 0 ? "results" : "no_result");
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return;
        setStatus("error");
      }
    },
    [],
  );

  // 150ms debounced live search
  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => {
      void runSearch(query, direction, controller.signal);
    }, 150);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, direction, runSearch]);

  function openWord(word: RichSearchResult) {
    setSelectedWord(word);
    setMobileSheetOpen(true);
    const updated = pushRecentSearch(word.lemma);
    setRecent(updated);
    fetch("/api/search/recent", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query: word.lemma, direction }),
    }).catch(() => {});
  }

  function insertGermanChar(char: string) {
    const el = inputRef.current;
    if (!el) {
      setQuery((prev) => prev + char);
      return;
    }
    const start = el.selectionStart ?? query.length;
    const end = el.selectionEnd ?? query.length;
    const next = query.slice(0, start) + char + query.slice(end);
    setQuery(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  }

  async function askAiForMissingWord() {
    if (!query.trim() || aiBusy) return;
    setAiBusy(true);
    try {
      const res = await fetch("/api/words/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          q: query.trim(),
          direction: direction === "auto" ? "both" : direction,
        }),
      });
      if (!res.ok) {
        setStatus("error");
        return;
      }
      const data = (await res.json()) as {
        entry?: {
          lemma: string;
          article?: "der" | "die" | "das";
          pos?: string;
          cefr?: string;
          uzbek: string;
          ipa?: string;
          plural?: string;
          examples?: Array<{ de: string; uz: string }>;
          collocations?: Array<{ de: string; uz: string }>;
          synonyms?: string[];
          antonyms?: string[];
        };
      };
      if (data.entry) {
        const synthesized: RichSearchResult = {
          id: `ai-${data.entry.lemma.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, "-")}`,
          lemma: data.entry.lemma,
          article: data.entry.article ?? null,
          pos: data.entry.pos ?? "Ibora (Ausdruck)",
          cefr: data.entry.cefr ?? "A2",
          translationUz: data.entry.uzbek,
          ipa: data.entry.ipa ?? null,
          plural: data.entry.plural ?? null,
          score: 500,
          matchType: "fuzzy",
          examples: data.entry.examples ?? [],
          collocations: data.entry.collocations ?? [],
          synonyms: data.entry.synonyms ?? [],
          antonyms: data.entry.antonyms ?? [],
          memoryTipUz: "AI yordamida topilgan izoh — kontekstda takrorlab yodlang.",
        };
        setResults([synthesized]);
        setStatus("results");
        openWord(synthesized);
      }
    } catch {
      setStatus("error");
    } finally {
      setAiBusy(false);
    }
  }

  function isWordSaved(word: RichSearchResult | null): boolean {
    if (!word) return false;
    return savedWords.some(
      (s) =>
        s.id === word.id ||
        s.lemma.toLowerCase() === word.lemma.toLowerCase(),
    );
  }

  function isWordMastered(word: RichSearchResult | null): boolean {
    if (!word) return false;
    const found = savedWords.find(
      (s) =>
        s.id === word.id ||
        s.lemma.toLowerCase() === word.lemma.toLowerCase(),
    );
    return Boolean(found?.mastered);
  }

  function handleToggleSave(word: RichSearchResult) {
    const { items } = toggleSavedSearchWord({
      id: word.id,
      lemma: word.lemma,
      article: word.article ?? null,
      pos: word.pos,
      cefr: word.cefr,
      translationUz: word.translationUz,
      ipa: word.ipa ?? null,
    });
    setSavedWords(items);
    fetch("/api/words/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "save",
        wordId: word.id,
        lemma: word.lemma,
      }),
    }).catch(() => {});
  }

  function handleToggleMastered(word: RichSearchResult) {
    const currentlySaved = isWordSaved(word);
    if (!currentlySaved) {
      handleToggleSave(word);
    }
    const nextMastered = !isWordMastered(word);
    const updated = updateSavedWordMeta(word.id, {
      mastered: nextMastered,
      box: nextMastered ? 5 : 1,
    });
    setSavedWords(updated);
    fetch("/api/words/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "master",
        wordId: word.id,
        mastered: nextMastered,
      }),
    }).catch(() => {});
  }

  function handleAddToGroup(word: RichSearchResult, groupTitle: string) {
    if (!isWordSaved(word)) {
      handleToggleSave(word);
    }
    const found = savedWords.find((s) => s.id === word.id);
    const nextGroups = Array.from(new Set([...(found?.groups ?? []), groupTitle]));
    setSavedWords(updateSavedWordMeta(word.id, { groups: nextGroups }));
    fetch("/api/words/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "add_to_group",
        wordId: word.id,
        groupTitle,
      }),
    }).catch(() => {});
  }

  function handleReportError(
    word: RichSearchResult,
    reason: "translation" | "article" | "pronunciation" | "other",
    comment: string,
  ) {
    fetch("/api/words/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "report",
        wordId: word.id,
        reason,
        comment,
      }),
    }).catch(() => {});
  }

  return (
    <Shell>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_420px] items-start">
        {/* LEFT COLUMN: SEARCH BAR + STATES */}
        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
                Qidirish
              </h1>
              <p className="text-sm text-[var(--lm-ink-secondary)]">
                Nemischa ↔ O‘zbekcha aqlli lug‘at, grammatika va tarjimonlar
              </p>
            </div>
            <SegmentedControl<SearchDirection>
              ariaLabel="Qidiruv yo‘nalishi"
              value={direction}
              onChange={setDirection}
              options={[
                { value: "auto", label: "Avto" },
                { value: "de", label: "DE" },
                { value: "uz", label: "UZ" },
              ]}
            />
          </div>

          {/* Search Input + Voice Button */}
          <div className="flex items-center gap-2">
            <div className="flex-1">
              <SearchField
                ref={inputRef}
                value={query}
                onChange={setQuery}
                placeholder="So‘z yozing: hallo, strasse, olma..."
                aria-label="Nemischa yoki o‘zbekcha qidiruv"
              />
            </div>
            <VoiceInputButton
              locale={direction === "uz" ? "uz-UZ" : "de-DE"}
              onTranscript={(spoken) => {
                setVoiceWarning(null);
                setQuery(spoken);
              }}
              onUnsupported={(msg) => setVoiceWarning(msg)}
            />
          </div>

          {/* Keyboard Helper Row (ä ö ü ß) */}
          <GermanKeyboardBar onInsert={insertGermanChar} />

          {voiceWarning ? (
            <Toast
              tone="warning"
              title={voiceWarning}
              onDismiss={() => setVoiceWarning(null)}
            />
          ) : null}

          {/* STATE 1: EMPTY (Tools + Recent + Popular) */}
          {status === "empty" && (
            <div className="space-y-6 pt-1">
              {/* 3 AI Translator Tools */}
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "sentence" as const,
                    icon: "sparkles" as const,
                    title: "Gap tarjimasi",
                    sub: "Tarjima va grammatik tahlil",
                  },
                  {
                    id: "image" as const,
                    icon: "camera" as const,
                    title: "Rasmdan",
                    sub: "Matnni skanerlab tarjima",
                  },
                  {
                    id: "voice" as const,
                    icon: "mic" as const,
                    title: "Ovozli",
                    sub: "Gapiring → tarjima va audio",
                  },
                ].map((tool) => (
                  <LummeoCard
                    key={tool.id}
                    variant="interactive"
                    padding="sm"
                    role="button"
                    tabIndex={0}
                    onClick={() => setActiveTool(tool.id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setActiveTool(tool.id);
                      }
                    }}
                    className="flex flex-col gap-2"
                  >
                    <span
                      className="grid size-10 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                      aria-hidden="true"
                    >
                      <LummeoIcon name={tool.icon} className="size-5" />
                    </span>
                    <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                      {tool.title}
                    </p>
                    <p className="text-xs text-[var(--lm-ink-muted)]">
                      {tool.sub}
                    </p>
                  </LummeoCard>
                ))}
              </div>

              {/* Recent Searches */}
              {recent.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                      So‘nggi qidiruvlar
                    </h2>
                    <button
                      type="button"
                      onClick={() => {
                        clearRecentSearches();
                        setRecent([]);
                      }}
                      className="text-xs font-bold text-[var(--lm-primary)] hover:underline cursor-pointer"
                    >
                      Tozalash
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recent.map((qItem) => (
                      <Chip key={qItem} onClick={() => setQuery(qItem)}>
                        <span className="inline-flex items-center gap-1.5">
                          <LummeoIcon name="clock" className="size-3.5 text-[var(--lm-ink-muted)]" />
                          {qItem}
                        </span>
                      </Chip>
                    ))}
                  </div>
                </div>
              )}

              {/* Popular Words */}
              <div className="space-y-2.5">
                <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                  Mashhur so‘zlar
                </h2>
                <div className="flex flex-wrap gap-2">
                  {POPULAR_WORDS.map((word) => (
                    <Chip key={word} onClick={() => setQuery(word)}>
                      {word}
                    </Chip>
                  ))}
                </div>
                {popular.length > 0 && (
                  <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
                    {popular.slice(0, 6).map((w) => (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => openWord(w)}
                        className="flex min-h-[64px] items-center justify-between gap-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5 text-left shadow-[var(--lm-shadow-card)] hover:border-[var(--lm-primary)]/50 cursor-pointer"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            {w.article ? (
                              <ArticleChip article={w.article} size="sm" />
                            ) : null}
                            <span className="truncate font-display text-base font-bold text-[var(--lm-ink)]">
                              {w.lemma}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[var(--lm-ink-secondary)]">
                            {w.translationUz}
                          </p>
                        </div>
                        <Badge tone="neutral">{w.cefr}</Badge>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STATE 2: LOADING */}
          {status === "loading" && (
            <div className="space-y-3" aria-busy="true" role="status">
              <Skeleton className="h-[72px] w-full rounded-[18px]" />
              <Skeleton className="h-[72px] w-full rounded-[18px]" />
              <Skeleton className="h-[72px] w-full rounded-[18px]" />
            </div>
          )}

          {/* STATE 3: RESULTS (Typing / Live matches) */}
          {status === "results" && (
            <div className="space-y-2.5">
              <div className="flex items-center justify-between text-xs text-[var(--lm-ink-muted)]">
                <span>{results.length} ta natija topildi</span>
              </div>
              {results.map((item) => {
                const active = selectedWord?.id === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`search-result-${item.lemma.toLowerCase()}`}
                    onClick={() => openWord(item)}
                    className={`flex min-h-[72px] w-full items-center justify-between gap-3 rounded-[18px] border p-4 text-left transition-all cursor-pointer ${
                      active
                        ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]"
                        : "border-[var(--lm-border)] bg-[var(--lm-surface)] hover:border-[var(--lm-primary)]/40"
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        {item.article ? (
                          <ArticleChip article={item.article} size="sm" />
                        ) : null}
                        <span className="font-display text-lg font-bold text-[var(--lm-ink)]">
                          {item.lemma}
                        </span>
                        <Badge tone="indigo">{item.pos}</Badge>
                        <Badge tone="neutral">{item.cefr}</Badge>
                      </div>
                      <p className="mt-1 truncate text-sm font-medium text-[var(--lm-ink-secondary)]">
                        {item.translationUz}
                      </p>
                    </div>
                    <span
                      aria-hidden="true"
                      className="text-[var(--lm-ink-muted)]"
                    >
                      {isWordSaved(item) ? (
                        <LummeoIcon name="starFilled" className="size-4 text-[var(--lm-amber)]" />
                      ) : (
                        <LummeoIcon name="chevronRight" className="size-4" />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {/* STATE 4: NO RESULT -> "So'z topilmadi, AI so'rang" */}
          {status === "no_result" && (
            <EmptyState
              pose="think"
              title="So‘z topilmadi, AI so‘rang"
              description={`“${query.trim()}” bazadan topilmadi. AI lug‘at orqali uning ma’nosi, artikli va misollarini darhol topamiz.`}
              actionLabel={aiBusy ? "AI qidirmoqda..." : "AI dan so‘rash"}
              onAction={() => void askAiForMissingWord()}
            />
          )}

          {/* STATE 5: ERROR */}
          {status === "error" && (
            <ErrorState
              title="Qidiruvda xatolik yuz berdi"
              description="Internet ulanishini tekshirib, qayta urinib ko‘ring."
              onRetry={() => void runSearch(query, direction)}
            />
          )}
        </div>

        {/* RIGHT PANEL (DESKTOP >= 1024px) */}
        <aside className="hidden lg:block sticky top-20">
          {selectedWord ? (
            <LummeoCard padding="lg">
              <WordDetailContent
                word={selectedWord}
                saved={isWordSaved(selectedWord)}
                mastered={isWordMastered(selectedWord)}
                onToggleSave={() => handleToggleSave(selectedWord)}
                onToggleMastered={() => handleToggleMastered(selectedWord)}
                onAddToGroup={(g) => handleAddToGroup(selectedWord, g)}
                onReportError={(reason, comment) =>
                  handleReportError(selectedWord, reason, comment)
                }
                onSelectRelatedWord={(lemma) => setQuery(lemma)}
              />
            </LummeoCard>
          ) : (
            <LummeoCard padding="lg" className="text-center">
              <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                So‘z tafsilotlari
              </p>
              <p className="mt-1 text-sm text-[var(--lm-ink-muted)]">
                Chap tomondan istalgan so‘zni tanlang — grammatika jadvali,
                audio (oddiy va sekin) va misollar shu yerda ochiladi.
              </p>
              <div className="mt-4 flex justify-center gap-2">
                <LummeoButton
                  size="sm"
                  variant="secondary"
                  onClick={() => setActiveTool("sentence")}
                >
                  <LummeoIcon name="sparkles" className="size-4" />
                  Gap tarjimasi
                </LummeoButton>
                <LummeoButton
                  size="sm"
                  variant="secondary"
                  onClick={() => setActiveTool("image")}
                >
                  <LummeoIcon name="camera" className="size-4" />
                  Rasmdan
                </LummeoButton>
              </div>
            </LummeoCard>
          )}
        </aside>
      </div>

      {/* MOBILE BOTTOM SHEET WORD DETAIL (< 1024px) */}
      {selectedWord && (
        <div className="lg:hidden">
          <WordDetailMobileSheet
            open={mobileSheetOpen}
            onClose={() => setMobileSheetOpen(false)}
            word={selectedWord}
            saved={isWordSaved(selectedWord)}
            mastered={isWordMastered(selectedWord)}
            onToggleSave={() => handleToggleSave(selectedWord)}
            onToggleMastered={() => handleToggleMastered(selectedWord)}
            onAddToGroup={(g) => handleAddToGroup(selectedWord, g)}
            onReportError={(reason, comment) =>
              handleReportError(selectedWord, reason, comment)
            }
            onSelectRelatedWord={(lemma) => {
              setMobileSheetOpen(false);
              setQuery(lemma);
            }}
          />
        </div>
      )}

      {/* TRANSLATOR TOOLS MODAL */}
      <TranslatorsModal
        tool={activeTool}
        onClose={() => setActiveTool(null)}
        onOpenWordLemma={(lemma) => setQuery(lemma)}
        onSaveManyWords={(words) => {
          for (const w of words) {
            toggleSavedSearchWord({
              id: `ocr-${w.lemma.toLowerCase()}`,
              lemma: w.lemma,
              article: w.article ?? null,
              pos: w.pos,
              cefr: "A1",
              translationUz: w.translationUz,
            });
          }
          setSavedWords(loadSavedSearchWords());
        }}
      />
    </Shell>
  );
}
