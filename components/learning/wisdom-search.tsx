"use client";

import { useEffect, useMemo, useState } from "react";
import { Icon } from "@/components/design/icon";
import {
  searchCollocations,
  searchGrammarTopics,
  searchUnifiedGermanWords,
  type SearchableCatalogWord,
  type SearchDirection,
  type SearchTab,
  type UnifiedSearchHit,
  type WordEnrichment,
} from "@/lib/search/german-search";
import {
  enqueueReviewItems,
  loadA0Progress,
  saveA0Progress,
} from "@/lib/a0/srs-queue";

const RECENT_KEY = "lummeo_wisdom_recent_searches_v1";

const ARTICLE_STYLES: Record<"der" | "die" | "das", string> = {
  der: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  die: "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]",
  das: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
};

function playTts(text: string, slow = false): void {
  if (typeof window === "undefined" || !text.trim()) return;
  const audio = new Audio(`/api/tts?text=${encodeURIComponent(text.trim())}`);
  audio.playbackRate = slow ? 0.75 : 1.0;
  audio.play().catch(() => {
    try {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "de-DE";
        u.rate = slow ? 0.7 : 0.92;
        window.speechSynthesis.speak(u);
      }
    } catch {
      // ignore
    }
  });
}

function loadRecent(): string[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(RECENT_KEY);
    return raw ? (JSON.parse(raw) as string[]) : [];
  } catch {
    return [];
  }
}

function saveRecent(term: string): string[] {
  const clean = term.trim();
  if (!clean || typeof window === "undefined") return [];
  const next = [clean, ...loadRecent().filter((t) => t !== clean)].slice(0, 8);
  try {
    window.localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
  return next;
}

export function WisdomGermanSearch({
  catalogWords,
  query,
  onQueryChange,
  direction,
  onDirectionChange,
}: {
  catalogWords: SearchableCatalogWord[];
  query: string;
  onQueryChange: (q: string) => void;
  direction: SearchDirection;
  onDirectionChange: (d: SearchDirection) => void;
}) {
  const [tab, setTab] = useState<SearchTab>("soz");
  const [selectedHit, setSelectedHit] = useState<UnifiedSearchHit | null>(null);
  const [aiEntry, setAiEntry] = useState<WordEnrichment | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [recent, setRecent] = useState<string[]>([]);
  const [listening, setListening] = useState(false);

  function startVoiceSearch() {
    if (typeof window === "undefined") return;
    type SpeechRecInstance = {
      lang: string;
      interimResults: boolean;
      maxAlternatives: number;
      onstart: (() => void) | null;
      onend: (() => void) | null;
      onerror: (() => void) | null;
      onresult:
        | ((e: {
            results?: ArrayLike<ArrayLike<{ transcript?: string }>>;
          }) => void)
        | null;
      start: () => void;
    };
    type SpeechRecCtor = new () => SpeechRecInstance;
    const win = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      setSavedNotice("Brauzeringizda ovozli qidiruv qo‘llab-quvvatlanmaydi.");
      return;
    }
    try {
      const rec = new SpeechRec();
      rec.lang = direction === "uz" ? "uz-UZ" : "de-DE";
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onstart = () => setListening(true);
      rec.onend = () => setListening(false);
      rec.onerror = () => setListening(false);
      rec.onresult = (e) => {
        const spoken = e.results?.[0]?.[0]?.transcript?.trim();
        if (spoken) onQueryChange(spoken);
      };
      rec.start();
    } catch {
      setListening(false);
    }
  }

  useEffect(() => {
    queueMicrotask(() => {
      setRecent(loadRecent());
    });
  }, []);

  const wordHits = useMemo(
    () => searchUnifiedGermanWords(query, direction, catalogWords, 12),
    [query, direction, catalogWords],
  );

  const grammarHits = useMemo(() => searchGrammarTopics(query), [query]);
  const collocationHits = useMemo(() => searchCollocations(query), [query]);

  function openWordHit(hit: UnifiedSearchHit) {
    setSelectedHit(hit);
    setAiEntry(null);
    setSavedNotice(null);
    setRecent(saveRecent(hit.lemma));
  }

  async function runAiLookup() {
    if (!query.trim() || aiBusy) return;
    setAiBusy(true);
    setSavedNotice(null);
    try {
      const res = await fetch("/api/words/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ q: query.trim(), direction }),
      });
      const data = (await res.json()) as { entry?: WordEnrichment };
      if (data.entry) {
        setAiEntry(data.entry);
        setSelectedHit(null);
        setRecent(saveRecent(data.entry.lemma));
      }
    } finally {
      setAiBusy(false);
    }
  }

  function addToReviewQueue(
    lemma: string,
    uzbek: string,
    article?: "der" | "die" | "das",
  ) {
    const prev = loadA0Progress();
    const display = article ? `${article} ${lemma}` : lemma;
    saveA0Progress(
      enqueueReviewItems(prev, [
        {
          itemKey: `dict-${lemma.toLowerCase()}`,
          german: display,
          uzbek,
          article,
          sourceUnit: "wisdom-search",
        },
      ]),
    );
    setSavedNotice(`"${display}" kunlik Takrorlash navbatiga qo‘shildi!`);
  }

  const activeEnrichment: WordEnrichment | null =
    aiEntry ?? selectedHit?.enrichment ?? null;
  const activeTitle = aiEntry?.lemma ?? selectedHit?.lemma ?? null;
  const activeArticle = aiEntry?.article ?? selectedHit?.article;
  const activePos = aiEntry?.pos ?? selectedHit?.pos ?? "So‘z";
  const activeCefr = aiEntry?.cefr ?? selectedHit?.cefr ?? "A1";
  const activeUzbek = aiEntry?.uzbek ?? selectedHit?.uzbek ?? "";
  const activePlural = aiEntry?.plural ?? selectedHit?.plural;

  return (
    <section
      aria-label="Nemischa-O‘zbekcha aqlli qidiruv"
      className="mt-6 rounded-3xl border border-[var(--border)] bg-gradient-to-b from-[#F3F2FF]/80 to-[var(--card)] p-4 shadow-sm sm:p-6"
    >
      {/* Pill Search Bar with Inline DE / UZ Toggle */}
      <div className="relative flex flex-col gap-3">
        <div className="flex items-center gap-2 rounded-2xl border-2 border-[#4338CA]/30 bg-[var(--surface)] px-3 py-1.5 shadow-xs focus-within:border-[#4338CA]">
          <Icon name="search" className="size-5 shrink-0 text-[#4338CA]" />
          <label htmlFor="wisdom-german-search" className="sr-only">
            Nemischa yoki o‘zbekcha so‘z qidirish
          </label>
          <input
            id="wisdom-german-search"
            type="search"
            value={query}
            onChange={(e) => {
              onQueryChange(e.target.value);
              setAiEntry(null);
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && tab === "soz") {
                if (wordHits.length > 0) openWordHit(wordHits[0]);
                else void runAiLookup();
              } else if (e.key === "Escape") {
                onQueryChange("");
                setSelectedHit(null);
                setAiEntry(null);
              }
            }}
            placeholder="So‘zni qidirish (masalan: Buch, lernen, qaror, uber)..."
            autoComplete="off"
            className="min-h-11 min-w-0 flex-1 bg-transparent text-base font-semibold text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
          />

          {/* Voice Search Button */}
          <button
            type="button"
            onClick={startVoiceSearch}
            aria-label="Ovoz orqali qidirish"
            title="Ovoz orqali qidirish"
            className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold transition ${
              listening
                ? "bg-amber-500 text-white animate-pulse"
                : "bg-[var(--soft)] text-[#4338CA] hover:bg-[#4338CA] hover:text-white"
            }`}
          >
            🎙️
          </button>

          {/* Inline Direction Toggle (DE / UZ / All) */}
          <div
            className="flex shrink-0 items-center rounded-xl bg-[var(--soft)] p-1"
            role="group"
            aria-label="Qidiruv tili"
          >
            {(
              [
                { id: "de", label: "DE" },
                { id: "uz", label: "UZ" },
                { id: "both", label: "DE↔UZ" },
              ] as const
            ).map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => onDirectionChange(d.id)}
                className={`min-h-9 rounded-lg px-2.5 text-xs font-extrabold transition ${
                  direction === d.id
                    ? "bg-[#4338CA] text-white shadow-xs"
                    : "text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {d.label}
              </button>
            ))}
          </div>
        </div>

        {/* Wisdom 3 Scope Tabs + Quick German Umlauts */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2" role="tablist">
            {(
              [
                {
                  id: "soz",
                  label: "So‘z",
                  count: query ? wordHits.length : null,
                },
                {
                  id: "grammatika",
                  label: "Grammatika",
                  count: grammarHits.length,
                },
                {
                  id: "kollokatsiya",
                  label: "Kollokatsiyalar",
                  count: collocationHits.length,
                },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-xs font-extrabold transition ${
                  tab === item.id
                    ? "border-[#4338CA] bg-[#4338CA] text-white"
                    : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#7C76F0]"
                }`}
              >
                <span>{item.label}</span>
                {item.count !== null && (
                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[11px] ${
                      tab === item.id
                        ? "bg-white/20 text-white"
                        : "bg-[var(--soft)] text-[var(--muted)]"
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Quick German Umlauts */}
          <div className="flex items-center gap-1.5">
            {["ä", "ö", "ü", "ß"].map((ch) => (
              <button
                key={ch}
                type="button"
                onClick={() => onQueryChange(`${query}${ch}`)}
                aria-label={`${ch} harfini qo‘shish`}
                className="min-h-10 min-w-10 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-sm font-black text-[var(--text)] hover:border-[#4338CA]"
              >
                {ch}
              </button>
            ))}
          </div>
        </div>

        {/* Recent Searches */}
        {!query && recent.length > 0 && tab === "soz" && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-xs font-bold text-[var(--muted)]">
              So‘nggi qidiruvlar:
            </span>
            {recent.map((term) => (
              <button
                key={term}
                type="button"
                onClick={() => onQueryChange(term)}
                className="min-h-9 rounded-full border border-[var(--border)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--text)] hover:border-[#4338CA]"
              >
                {term}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* ================= TAB 1: SO'Z (LIVE SUGGESTIONS + DETAIL) ================= */}
      {tab === "soz" && (
        <div className="mt-4 space-y-4">
          {/* Live Wisdom-style Instant Results */}
          {query.trim().length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] divide-y divide-[var(--border)]">
              {wordHits.length > 0 ? (
                wordHits.slice(0, 7).map((hit) => (
                  <div
                    key={hit.id}
                    className={`flex items-center justify-between gap-3 px-4 py-3 transition hover:bg-[#F3F2FF]/60 ${
                      selectedHit?.id === hit.id ? "bg-[#F3F2FF]" : ""
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => openWordHit(hit)}
                      className="min-w-0 flex-1 text-left"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {hit.article && (
                          <span
                            className={`rounded-md border px-1.5 py-0.5 text-xs font-extrabold ${ARTICLE_STYLES[hit.article]}`}
                          >
                            {hit.article}
                          </span>
                        )}
                        <span className="text-base font-black text-[var(--text)]">
                          {hit.lemma}
                        </span>
                        <span className="rounded-md bg-[var(--soft)] px-2 py-0.5 text-xs font-bold text-[#4338CA]">
                          {hit.pos}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-sm text-[var(--muted)]">
                        {hit.uzbek}
                      </p>
                    </button>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-lg bg-[#F3F2FF] px-2 py-1 text-xs font-black text-[#4338CA]">
                        {hit.cefr}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          playTts(
                            hit.article
                              ? `${hit.article} ${hit.lemma}`
                              : hit.lemma,
                          )
                        }
                        aria-label={`${hit.lemma} talaffuzini tinglash`}
                        className="flex size-10 items-center justify-center rounded-xl bg-[var(--soft)] text-[#4338CA] hover:bg-[#4338CA] hover:text-white"
                      >
                        <Icon name="sound" className="size-4" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="p-5 text-center space-y-3">
                  <p className="text-sm font-bold text-[var(--text)]">
                    &ldquo;{query}&rdquo; asosiy ro‘yxatda topilmadi.
                  </p>
                  <button
                    type="button"
                    disabled={aiBusy}
                    onClick={() => void runAiLookup()}
                    className="min-h-11 rounded-xl bg-[#4338CA] px-5 text-xs font-extrabold text-white hover:bg-[#2A2490] disabled:opacity-50"
                  >
                    {aiBusy
                      ? "Tahlil qilinmoqda..."
                      : `✨ "${query}" uchun to‘liq tahlil va talaffuz`}
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Rich Wisdom-style Word Detail Panel */}
          {activeTitle && (
            <article className="space-y-4 rounded-3xl border-2 border-[#4338CA]/25 bg-[var(--surface)] p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    {activeArticle && (
                      <span
                        className={`rounded-lg border px-2.5 py-0.5 text-sm font-black ${ARTICLE_STYLES[activeArticle]}`}
                      >
                        {activeArticle}
                      </span>
                    )}
                    <h2 className="text-2xl font-black text-[var(--text)]">
                      {activeTitle}
                    </h2>
                    <span className="rounded-lg bg-[#F3F2FF] px-2.5 py-0.5 text-xs font-black text-[#4338CA]">
                      {activeCefr} · {activePos}
                    </span>
                    {(aiEntry
                      ? aiEntry.status === "reviewed"
                      : (selectedHit?.status ?? "reviewed") === "reviewed") && (
                      <span className="rounded-lg bg-emerald-100 px-2 py-0.5 text-xs font-extrabold text-emerald-800">
                        ✅ Tekshirilgan
                      </span>
                    )}
                    {selectedHit?.certTag && (
                      <span className="rounded-lg bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-900">
                        {selectedHit.certTag}
                      </span>
                    )}
                    {selectedHit?.frequencyRank && (
                      <span className="rounded-lg bg-[var(--soft)] px-2 py-0.5 text-xs font-bold text-[var(--muted)]">
                        Top #{selectedHit.frequencyRank}
                      </span>
                    )}
                  </div>
                  {activeEnrichment?.ipa && (
                    <p className="mt-1 text-xs font-semibold text-[var(--muted)]">
                      Talaffuz: {activeEnrichment.ipa}
                    </p>
                  )}
                  <p className="mt-2 text-lg font-extrabold text-[#4338CA]">
                    {activeUzbek}
                  </p>
                </div>

                {/* Audio Normal + Slow + Save to FSRS */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      playTts(
                        activeArticle
                          ? `${activeArticle} ${activeTitle}`
                          : activeTitle,
                        false,
                      )
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl bg-[#4338CA] px-3.5 text-xs font-extrabold text-white"
                  >
                    <Icon name="sound" className="size-4" /> Tinglash
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      playTts(
                        activeArticle
                          ? `${activeArticle} ${activeTitle}`
                          : activeTitle,
                        true,
                      )
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 text-xs font-extrabold text-[var(--text)]"
                  >
                    🐢 Sekin
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      addToReviewQueue(activeTitle, activeUzbek, activeArticle)
                    }
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[#F59E0B]/50 bg-[#FEF3C7] px-3.5 text-xs font-extrabold text-[#92400E]"
                  >
                    ⭐ Takrorlashga
                  </button>
                </div>
              </div>

              {savedNotice && (
                <p className="rounded-xl bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-800">
                  ✅ {savedNotice}
                </p>
              )}

              {/* Multi-Sense Accordions (Wisdom Word Detail: Ma'nolari + Ta'rif + Ko'proq misollar + Premium Sinonimlar & Grammatika) */}
              {activeEnrichment?.senses &&
                activeEnrichment.senses.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">
                      Ma’nolari ({activeEnrichment.senses.length})
                    </p>
                    {activeEnrichment.senses.map((sense, sIdx) => (
                      <details
                        key={sense.id}
                        open={sIdx === 0}
                        className="group rounded-2xl border border-[var(--border)] bg-[var(--soft)]/70 p-4"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.preventDefault();
                                addToReviewQueue(
                                  activeTitle,
                                  sense.uzbek,
                                  activeArticle,
                                );
                              }}
                              title="Shu ma’noni Takrorlashga saqlash"
                              aria-label="Shu ma’noni saqlash"
                              className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#4338CA]/40 bg-[#F3F2FF] text-sm font-black text-[#4338CA] hover:bg-[#4338CA] hover:text-white"
                            >
                              +
                            </button>
                            <span className="text-base font-black text-[var(--text)]">
                              {sIdx + 1}. {sense.uzbek}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-[var(--muted)] group-open:rotate-180 transition-transform">
                            ▼
                          </span>
                        </summary>

                        <div className="mt-3 space-y-3 border-t border-[var(--border)] pt-3">
                          <p className="text-xs text-[var(--muted)]">
                            <strong className="text-[var(--text)]">
                              Ta’rif:
                            </strong>{" "}
                            {sense.definitionDe}
                          </p>

                          {/* Sense Examples */}
                          <div className="space-y-2">
                            {sense.examples.map((ex, i) => (
                              <div
                                key={i}
                                className="flex items-start justify-between gap-2 rounded-xl bg-[var(--surface)] p-3 text-sm"
                              >
                                <div>
                                  <p className="font-bold text-[var(--text)]">
                                    • {ex.de}
                                  </p>
                                  <p className="mt-0.5 text-xs text-[var(--muted)]">
                                    {ex.uz}
                                  </p>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => playTts(ex.de)}
                                  aria-label="Misolni tinglash"
                                  className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--soft)] text-[#4338CA]"
                                >
                                  <Icon name="sound" className="size-4" />
                                </button>
                              </div>
                            ))}
                          </div>

                          {/* Expandable Extra Examples (Ko'proq misollar) */}
                          {sense.moreExamples &&
                            sense.moreExamples.length > 0 && (
                              <details className="rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-xs">
                                <summary className="cursor-pointer font-extrabold text-[#4338CA]">
                                  Ko‘proq misollar ({sense.moreExamples.length})
                                </summary>
                                <div className="mt-2 space-y-2">
                                  {sense.moreExamples.map((m, i) => (
                                    <div key={i} className="space-y-0.5">
                                      <span className="inline-block rounded bg-[#F3F2FF] px-1.5 py-0.5 text-[11px] font-bold text-[#4338CA]">
                                        {m.pattern}
                                      </span>
                                      <p className="font-bold text-[var(--text)]">
                                        {m.de}
                                      </p>
                                      <p className="text-[var(--muted)]">
                                        {m.uz}
                                      </p>
                                    </div>
                                  ))}
                                </div>
                              </details>
                            )}

                          {/* Wisdom Premium-Grade Nuance Synonyms (Unlocked) */}
                          {sense.nuanceSynonyms &&
                            sense.nuanceSynonyms.length > 0 && (
                              <div className="space-y-2 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-3.5 text-xs">
                                <p className="font-black uppercase tracking-wider text-emerald-800">
                                  ✨ Sinonimlar va ma’no farqi
                                </p>
                                {sense.nuanceSynonyms.map((syn) => (
                                  <div
                                    key={syn.word}
                                    className="rounded-xl bg-white p-2.5 space-y-1"
                                  >
                                    <p className="font-extrabold text-[var(--text)]">
                                      {syn.word}{" "}
                                      <span className="font-semibold text-emerald-700">
                                        – {syn.uzbek}
                                      </span>
                                    </p>
                                    <p className="text-[var(--muted)]">
                                      {syn.nuanceUz}
                                    </p>
                                    <p className="font-semibold text-[var(--text)]">
                                      • {syn.exampleDe}{" "}
                                      <span className="font-normal text-[var(--muted)]">
                                        ({syn.exampleUz})
                                      </span>
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}

                          {/* Wisdom Premium-Grade Word Grammar Rules (Incorrect vs Correct) */}
                          {sense.grammarRules &&
                            sense.grammarRules.length > 0 && (
                              <div className="space-y-2 rounded-2xl border border-[#4338CA]/25 bg-[#F3F2FF] p-3.5 text-xs">
                                <p className="font-black uppercase tracking-wider text-[#4338CA]">
                                  📘 Grammatika (Xato vs To‘g‘ri)
                                </p>
                                {sense.grammarRules.map((gr) => (
                                  <div
                                    key={gr.titleUz}
                                    className="rounded-xl bg-white p-2.5 space-y-1"
                                  >
                                    <p className="font-extrabold text-[var(--text)]">
                                      {gr.titleUz}
                                    </p>
                                    <p className="text-[var(--muted)]">
                                      {gr.ruleUz}
                                    </p>
                                    <p className="text-rose-700">
                                      ❌ {gr.incorrectDe}
                                    </p>
                                    <p className="font-bold text-emerald-700">
                                      ✅ {gr.correctDe}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            )}
                        </div>
                      </details>
                    ))}
                  </div>
                )}

              {/* Grouped Collocations Accordion (So'z birikmalari) */}
              {activeEnrichment?.collocationGroups &&
                activeEnrichment.collocationGroups.length > 0 && (
                  <details className="rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4">
                    <summary className="cursor-pointer text-sm font-black text-[var(--text)]">
                      🔗 So‘z birikmalari (Kollokatsiyalar)
                    </summary>
                    <div className="mt-3 space-y-3">
                      {activeEnrichment.collocationGroups.map((grp) => (
                        <div key={grp.groupTitle} className="space-y-1.5">
                          <p className="text-[11px] font-black uppercase tracking-wider text-[#4338CA]">
                            {grp.groupTitle}
                          </p>
                          <div className="grid gap-2 sm:grid-cols-2">
                            {grp.items.map((it) => (
                              <button
                                key={it.de}
                                type="button"
                                onClick={() => playTts(it.exampleDe)}
                                className="rounded-xl bg-[var(--surface)] p-2.5 text-left text-xs hover:border-[#4338CA] border border-transparent"
                              >
                                <p className="font-extrabold text-[var(--text)]">
                                  🔊 {it.de}{" "}
                                  <span className="font-semibold text-[#4338CA]">
                                    — {it.uz}
                                  </span>
                                </p>
                                <p className="mt-0.5 text-[var(--muted)]">
                                  {it.exampleDe}
                                </p>
                              </button>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  </details>
                )}

              {/* Thesaurus Accordion (Tezaurus) */}
              {activeEnrichment?.thesaurus &&
                activeEnrichment.thesaurus.length > 0 && (
                  <details className="rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4">
                    <summary className="cursor-pointer text-sm font-black text-[var(--text)]">
                      📚 Tezaurus (Aloqador so‘zlar ·{" "}
                      {activeEnrichment.thesaurus.length})
                    </summary>
                    <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {activeEnrichment.thesaurus.map((card) => (
                        <button
                          key={card.word}
                          type="button"
                          onClick={() =>
                            onQueryChange(
                              card.word.replace(/^(der|die|das)\s+/i, ""),
                            )
                          }
                          className="rounded-xl bg-[var(--surface)] p-3 text-left text-xs transition hover:border-[#4338CA] border border-[var(--border)]"
                        >
                          <p className="font-black text-[var(--text)]">
                            {card.word}
                          </p>
                          <p className="font-bold text-[#4338CA]">
                            {card.uzbek}
                          </p>
                          <p className="mt-0.5 text-[var(--muted)]">
                            {card.noteUz}
                          </p>
                        </button>
                      ))}
                    </div>
                  </details>
                )}

              {/* Grammar / Forms */}
              {(activePlural || activeEnrichment?.verbForms) && (
                <div className="rounded-2xl bg-[var(--soft)] p-4 text-sm">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    Grammatik shakllar
                  </p>
                  {activePlural && (
                    <p className="mt-1 font-bold text-[var(--text)]">
                      Ko‘plik (Plural):{" "}
                      <span className="text-[#4338CA]">{activePlural}</span>
                    </p>
                  )}
                  {activeEnrichment?.verbForms && (
                    <div className="mt-2 grid grid-cols-3 gap-2 text-xs font-bold">
                      <div className="rounded-xl bg-[var(--surface)] p-2">
                        <span className="block text-[var(--muted)]">
                          Präsens
                        </span>
                        {activeEnrichment.verbForms.praesens3}
                      </div>
                      <div className="rounded-xl bg-[var(--surface)] p-2">
                        <span className="block text-[var(--muted)]">
                          Präteritum
                        </span>
                        {activeEnrichment.verbForms.praeteritum}
                      </div>
                      <div className="rounded-xl bg-[var(--surface)] p-2">
                        <span className="block text-[var(--muted)]">
                          Perfekt
                        </span>
                        {activeEnrichment.verbForms.perfekt}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Wisdom Signature Feature: Difference / Nuance */}
              {activeEnrichment?.differenceUz && (
                <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
                  <p className="text-xs font-black uppercase tracking-wider text-amber-800">
                    💡 Farqi nimada? · {activeEnrichment.differenceUz.pair}
                  </p>
                  <p className="mt-1 leading-relaxed">
                    {activeEnrichment.differenceUz.explanationUz}
                  </p>
                </div>
              )}

              {/* Collocations */}
              {activeEnrichment && activeEnrichment.collocations.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">
                    Kollokatsiyalar (Tabiiy so‘z birikmalari)
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {activeEnrichment.collocations.map((col) => (
                      <button
                        key={col.de}
                        type="button"
                        onClick={() => playTts(col.de)}
                        className="flex min-h-11 items-center justify-between gap-2 rounded-xl border border-[var(--border)] bg-[var(--soft)] px-3 py-2 text-left text-xs hover:border-[#4338CA]"
                      >
                        <div>
                          <p className="font-extrabold text-[var(--text)]">
                            {col.de}
                          </p>
                          <p className="text-[var(--muted)]">{col.uz}</p>
                        </div>
                        <span className="text-[#4338CA]">🔊</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Thesaurus: Synonyms & Antonyms */}
              {activeEnrichment &&
                (activeEnrichment.synonyms.length > 0 ||
                  activeEnrichment.antonyms.length > 0) && (
                  <div className="flex flex-wrap gap-4">
                    {activeEnrichment.synonyms.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-black uppercase tracking-wider text-emerald-700">
                          Sinonimlar
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {activeEnrichment.synonyms.map((s) => (
                            <button
                              key={s}
                              type="button"
                              onClick={() => onQueryChange(s)}
                              className="min-h-9 rounded-full bg-emerald-50 px-3 text-xs font-bold text-emerald-800 hover:bg-emerald-100"
                            >
                              {s}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                    {activeEnrichment.antonyms.length > 0 && (
                      <div className="space-y-1.5">
                        <p className="text-xs font-black uppercase tracking-wider text-rose-700">
                          Antonimlar
                        </p>
                        <div className="flex flex-wrap gap-1.5">
                          {activeEnrichment.antonyms.map((a) => (
                            <button
                              key={a}
                              type="button"
                              onClick={() => onQueryChange(a)}
                              className="min-h-9 rounded-full bg-rose-50 px-3 text-xs font-bold text-rose-800 hover:bg-rose-100"
                            >
                              {a}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              {/* Examples & Idioms */}
              {((activeEnrichment?.examples.length ?? 0) > 0 ||
                selectedHit?.catalogWord?.example_de) && (
                <div className="space-y-2">
                  <h3 className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">
                    Misol gaplar
                  </h3>
                  {(
                    activeEnrichment?.examples ?? [
                      {
                        de: selectedHit!.catalogWord!.example_de!,
                        uz: selectedHit!.catalogWord!.example_uz ?? "",
                      },
                    ]
                  ).map((ex, i) => (
                    <div
                      key={i}
                      className="flex items-start justify-between gap-3 rounded-xl bg-[var(--soft)] p-3 text-sm"
                    >
                      <div>
                        <p className="font-bold text-[var(--text)]">{ex.de}</p>
                        {ex.uz && (
                          <p className="mt-0.5 text-xs text-[var(--muted)]">
                            {ex.uz}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => playTts(ex.de)}
                        aria-label="Misol gapni tinglash"
                        className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-[var(--surface)] text-[#4338CA]"
                      >
                        <Icon name="sound" className="size-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {activeEnrichment?.idioms &&
                activeEnrichment.idioms.length > 0 && (
                  <div className="space-y-1.5">
                    <h3 className="text-xs font-black uppercase tracking-wider text-[var(--muted)]">
                      Iboralar (Idiome)
                    </h3>
                    {activeEnrichment.idioms.map((id) => (
                      <div
                        key={id.de}
                        className="rounded-xl border border-[var(--border)] px-3 py-2 text-xs"
                      >
                        <span className="font-extrabold text-[var(--text)]">
                          {id.de}
                        </span>{" "}
                        — <span className="text-[var(--muted)]">{id.uz}</span>
                      </div>
                    ))}
                  </div>
                )}
            </article>
          )}
        </div>
      )}

      {/* ================= TAB 2: GRAMMATIKA ================= */}
      {tab === "grammatika" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {grammarHits.map((g) => (
            <article
              key={g.id}
              className="space-y-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-lg bg-[#F3F2FF] px-2.5 py-0.5 text-xs font-black text-[#4338CA]">
                  {g.cefr}
                </span>
                <span className="text-xs font-bold text-[var(--muted)]">
                  {g.titleDe}
                </span>
              </div>
              <h3 className="text-base font-black text-[var(--text)]">
                {g.titleUz}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                {g.summaryUz}
              </p>
              <ul className="list-disc space-y-1 pl-4 text-xs font-semibold text-[var(--text)]">
                {g.rulesUz.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
              <div className="space-y-1 pt-1">
                {g.examples.map((ex) => (
                  <button
                    key={ex.de}
                    type="button"
                    onClick={() => playTts(ex.de)}
                    className="flex w-full items-center justify-between rounded-xl bg-[var(--soft)] px-3 py-2 text-left text-xs"
                  >
                    <span>
                      <strong>{ex.de}</strong> — {ex.uz}
                    </span>
                    <span>🔊</span>
                  </button>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}

      {/* ================= TAB 3: KOLLOKATSIYALAR ================= */}
      {tab === "kollokatsiya" && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {collocationHits.map((c) => (
            <article
              key={c.id}
              className="flex flex-col justify-between gap-2 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-lg bg-[#F3F2FF] px-2 py-0.5 text-xs font-black text-[#4338CA]">
                    {c.cefr} · {c.categoryUz}
                  </span>
                  <button
                    type="button"
                    onClick={() => playTts(c.german)}
                    aria-label={`${c.german} talaffuzini tinglash`}
                    className="flex size-9 items-center justify-center rounded-xl bg-[var(--soft)] text-[#4338CA]"
                  >
                    <Icon name="sound" className="size-4" />
                  </button>
                </div>
                <h3 className="mt-1.5 text-base font-black text-[var(--text)]">
                  {c.german}
                </h3>
                <p className="text-sm font-bold text-[#4338CA]">{c.uzbek}</p>
              </div>
              <button
                type="button"
                onClick={() => playTts(c.exampleDe)}
                className="rounded-xl bg-[var(--soft)] px-3 py-2 text-left text-xs text-[var(--muted)] hover:text-[var(--text)]"
              >
                <span className="font-bold text-[var(--text)]">
                  🔊 {c.exampleDe}
                </span>
                <span className="mt-0.5 block">{c.exampleUz}</span>
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
