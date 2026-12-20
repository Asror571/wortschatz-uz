"use client";
import { GameBest, recordBest } from "./record";
import { CarRace } from "./car-race";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { Shell } from "@/components/learning/shell";
import { GermanWord, WordCard } from "@/components/learning/word-card";
import { WordPicture } from "@/components/learning/word-picture";
import { Exercise } from "@/components/learning/exercise";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/design/icon";
import { LummeoButton, LummeoCard, LummeoIcon } from "@/components/lummeo";
import {
  practiceWords,
  pictureOptions,
  pairDeck,
  isPair,
  type PracticeMode,
  type PairCard,
} from "@/lib/games/core";
import { lessonMistakeWords } from "@/lib/games/mistake-words";
import { german, shuffled } from "@/lib/learning/exercises";
import { checkTyping } from "@/lib/typing/check";
import type { Word } from "@/lib/learning/schema";

export function PracticeHub() {
  const t = useTranslations("Games");
  const { catalog, states } = useLearning();
  const [mode, setMode] = useState<PracticeMode | null>(null);
  const [deck, setDeck] = useState<Word[]>([]);
  const [seed, setSeed] = useState(0);
  const words = catalog?.words ?? [];
  function start(value: PracticeMode) {
    // Roadmap-lesson mistakes live in the "My Words" store, not the dictionary
    // catalog above, so mistake_recall would otherwise always be empty for a
    // learner who only does roadmap lessons. Fold them in for this mode only.
    const pool = value === "mistake_recall" ? lessonMistakeWords() : null;
    const poolWords = pool ? [...words, ...pool.words] : words;
    const poolLapses = pool ? { ...states, ...pool.lapses } : states;
    setDeck(
      shuffled(
        practiceWords(
          value,
          shuffled(poolWords),
          poolLapses,
          value === "memory_pairs" ? 4 : value === "car_race" ? 8 : 5,
        ),
      ),
    );
    setMode(value);
    setSeed((s) => s + 1);
  }
  return (
    <Shell immersive={mode !== null}>
      {mode ? (
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center gap-3">
            <LummeoButton
              variant="secondary"
              size="sm"
              aria-label={t("exit")}
              className="size-11 justify-center px-0"
              onClick={() => setMode(null)}
            >
              <LummeoIcon name="x" className="size-4" />
            </LummeoButton>
            <div>
              <p className="eyebrow">{t("practiceOnly")}</p>
              <h1 className="mt-1 text-lg font-bold">{t(`names.${mode}`)}</h1>
            </div>
          </div>
          {mode === "car_race" ? (
            <CarRace
              key={seed}
              words={deck}
              allWords={words}
              onBack={() => setMode(null)}
            />
          ) : (
            <Practice
              key={seed}
              mode={mode}
              typingMode={catalog?.settings.typing_mode ?? "lenient"}
              words={deck}
              allWords={words}
              onBack={() => setMode(null)}
            />
          )}
        </div>
      ) : (
        <div className="space-y-8">
          {/* HEADER */}
          <div>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl text-[var(--lm-ink)]">
              O‘ynang. O‘rganing. Yodingizda qolsin.
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--lm-ink-secondary)]">
              Besh daqiqa zavq — bir umrga bilim.
            </p>
          </div>

          {/* TEZKOR ARTIKLLAR 3D BANNER (From Figma Part 3.4 & 3.5) */}
          <section className="card-3d relative overflow-hidden rounded-[28px] border-2 border-[var(--lm-border)] bg-gradient-to-r from-[var(--lm-primary-soft)] via-[var(--lm-surface)] to-[var(--lm-amber-soft)] p-6 sm:p-7 shadow-xs">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex items-center -space-x-1">
                    <span className="flex size-6 items-center justify-center rounded-full bg-[var(--lm-der)] text-[9px] font-black text-white ring-2 ring-white dark:ring-slate-900">
                      der
                    </span>
                    <span className="flex size-6 items-center justify-center rounded-full bg-[var(--lm-die)] text-[9px] font-black text-white ring-2 ring-white dark:ring-slate-900">
                      die
                    </span>
                    <span className="flex size-6 items-center justify-center rounded-full bg-[var(--lm-das)] text-[9px] font-black text-white ring-2 ring-white dark:ring-slate-900">
                      das
                    </span>
                  </div>
                  <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-700 dark:text-amber-400">
                    Ommabop rejim
                  </span>
                </div>

                <h2 className="text-xl sm:text-2xl font-black text-[var(--text)]">
                  Tezkor artikllar o‘yini
                </h2>
                <p className="max-w-xl text-xs sm:text-sm text-[var(--muted)] leading-5">
                  So‘zning artiklini 3 soniya ichida to‘g‘ri toping! Combo
                  to‘plang va der/die/das artikllarini adashtirmasdan yodda
                  saqlang.
                </p>
              </div>

              <div className="shrink-0">
                <Link
                  href="/articles"
                  className="btn-3d btn-3d-accent min-h-[48px] px-6 text-sm font-black text-white shadow-[0_4px_0_var(--accent-edge)] inline-flex items-center gap-2"
                >
                  <span>O‘ynash</span>
                  <Icon name="arrow" className="size-4" />
                </Link>
              </div>
            </div>
          </section>

          {/* 4 CORE GAMES FROM FIGMA BRIEF PART 3.5 */}
          <section aria-label="Asosiy o‘yinlar">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black tracking-tight text-[var(--lm-ink)]">
                Laboratoriya o‘yinlari
              </h2>
              <span className="text-xs font-bold text-[var(--lm-ink-secondary)]">
                4 ta maxsus format
              </span>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              {/* Game 1: Rasmni taning */}
              <LummeoCard
                variant="interactive"
                padding="lg"
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 text-xl shadow-xs">
                      🖼️
                    </span>
                    <span className="rounded-full bg-[var(--surface-blue)] px-2.5 py-0.5 text-[10px] font-black text-primary">
                      Vizual xotira
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-black text-[var(--lm-ink)]">
                    Rasmni taning
                  </h3>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] leading-5">
                    Suratga qarab, unga mos to‘g‘ri nemischa so‘z va artiklini
                    variantlar orasidan tanlang.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <GameBest mode="picture_choice" />
                  <LummeoButton
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => start("picture_choice")}
                    rightIcon={
                      <LummeoIcon name="arrowRight" className="size-3.5" />
                    }
                  >
                    Boshlash
                  </LummeoButton>
                </div>
              </LummeoCard>

              {/* Game 2: Xotira juftliklari */}
              <LummeoCard
                variant="interactive"
                padding="lg"
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-primary text-xl shadow-xs">
                      🧩
                    </span>
                    <span className="rounded-full bg-indigo-500/15 px-2.5 py-0.5 text-[10px] font-black text-primary">
                      4×4 Match
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-black text-[var(--lm-ink)]">
                    Xotira juftliklari
                  </h3>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] leading-5">
                    Kartalarni ochib, nemischa so‘z va uning o‘zbekcha tarjimasi
                    juftliklarini imkon qadar kam urinishda toping.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <GameBest mode="memory_pairs" />
                  <LummeoButton
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => start("memory_pairs")}
                    rightIcon={
                      <LummeoIcon name="arrowRight" className="size-3.5" />
                    }
                  >
                    Boshlash
                  </LummeoButton>
                </div>
              </LummeoCard>

              {/* Game 3: Yozib topish */}
              <LummeoCard
                variant="interactive"
                padding="lg"
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-600 text-xl shadow-xs">
                      ✍️
                    </span>
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black text-emerald-600">
                      Orfografiya
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-black text-[var(--lm-ink)]">
                    Yozib topish
                  </h3>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] leading-5">
                    O‘zbekcha ma’nosi beriladi — nemischa so‘zni artikli bilan
                    klaviaturadan to‘g‘ri yozib kiritish kerak (ä, ö, ü, ß
                    qo‘llab-quvvatlanadi).
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <GameBest mode="word_builder" />
                  <LummeoButton
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => start("word_builder")}
                    rightIcon={
                      <LummeoIcon name="arrowRight" className="size-3.5" />
                    }
                  >
                    Boshlash
                  </LummeoButton>
                </div>
              </LummeoCard>

              {/* Game 4: Xatolar ustaxonasi */}
              <LummeoCard
                variant="interactive"
                padding="lg"
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 text-xl shadow-xs">
                      🛠️
                    </span>
                    <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10px] font-black text-rose-600">
                      SRS Qayta ishlash
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-black text-[var(--lm-ink)]">
                    Xatolar ustaxonasi
                  </h3>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] leading-5">
                    Avvalgi dars va o‘yinlarda xato qilingan so‘zlarni qayta
                    ishlab, xotirada 100% mustahkamlash navbati.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <GameBest mode="mistake_recall" />
                  <LummeoButton
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => start("mistake_recall")}
                    rightIcon={
                      <LummeoIcon name="arrowRight" className="size-3.5" />
                    }
                  >
                    Boshlash
                  </LummeoButton>
                </div>
              </LummeoCard>

              {/* Game 5: Mashina poygasi */}
              <LummeoCard
                variant="interactive"
                padding="lg"
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="flex size-12 items-center justify-center rounded-2xl bg-sky-500/15 text-sky-600 text-xl shadow-xs">
                      🚗
                    </span>
                    <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-black text-sky-600">
                      Tezkor reja
                    </span>
                  </div>

                  <h3 className="mt-4 text-lg font-black text-[var(--lm-ink)]">
                    Mashina poygasi
                  </h3>
                  <p className="mt-1 text-xs text-[var(--lm-ink-secondary)] leading-5">
                    Vaqt tugashidan oldin to‘g‘ri nemischa so‘zni tanlang —
                    mashinangiz tezlashsin, xato yoki kechikish uni to‘xtatadi.
                  </p>
                </div>

                <div className="mt-6 space-y-3">
                  <GameBest mode="car_race" />
                  <LummeoButton
                    variant="primary"
                    size="sm"
                    fullWidth
                    onClick={() => start("car_race")}
                    rightIcon={
                      <LummeoIcon name="arrowRight" className="size-3.5" />
                    }
                  >
                    Boshlash
                  </LummeoButton>
                </div>
              </LummeoCard>
            </div>
          </section>

          {/* EXTRA SESSION MODES */}
          <section className="pt-2">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-[var(--muted)] mb-3">
              Qo‘shimcha mashq turlari
            </h3>
            <div className="grid gap-3 sm:grid-cols-3">
              <Link
                href="/study/session?mode=listening&practice=1&start=1"
                className="card-3d p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-center gap-3 hover:border-primary/40 transition-colors"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-[var(--surface-blue)] text-primary">
                  <Icon name="headphones" className="size-5" />
                </span>
                <div>
                  <h4 className="text-xs font-black text-[var(--text)]">
                    Tinglab tushunish
                  </h4>
                  <p className="text-[11px] text-[var(--muted)]">
                    Hören mashqlari
                  </p>
                </div>
              </Link>

              <Link
                href="/study/session?mode=multiple_choice_de_uz&practice=1&start=1"
                className="card-3d p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-center gap-3 hover:border-primary/40 transition-colors"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-[var(--surface-blue)] text-primary">
                  <Icon name="spark" className="size-5" />
                </span>
                <div>
                  <h4 className="text-xs font-black text-[var(--text)]">
                    Klassik viktorina
                  </h4>
                  <p className="text-[11px] text-[var(--muted)]">
                    4 ta variantli test
                  </p>
                </div>
              </Link>

              <Link
                href="/mock"
                className="card-3d p-4 rounded-xl border border-[var(--border)] bg-[var(--card)] flex items-center gap-3 hover:border-primary/40 transition-colors"
              >
                <span className="flex size-10 items-center justify-center rounded-lg bg-amber-500/15 text-amber-600">
                  <Icon name="crown" className="size-5" />
                </span>
                <div>
                  <h4 className="text-xs font-black text-[var(--text)]">
                    Mock Imtihonlar
                  </h4>
                  <p className="text-[11px] text-[var(--muted)]">
                    Goethe / ÖSD / telc
                  </p>
                </div>
              </Link>
            </div>
          </section>
        </div>
      )}
    </Shell>
  );
}
function Practice({
  mode,
  words,
  allWords,
  typingMode,
  onBack,
}: {
  mode: PracticeMode;
  words: Word[];
  allWords: Word[];
  typingMode: "strict" | "lenient";
  onBack: () => void;
}) {
  const t = useTranslations("Games");
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<
    { word: Word; correct: boolean; hint: boolean }[]
  >([]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    hint: boolean;
  } | null>(null);
  const [hint, setHint] = useState(false);
  const [readyId, setReadyId] = useState<string | null>(null);
  const [pairs] = useState(() => pairDeck(words));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [solved, setSolved] = useState<string[]>([]);
  const [pairTries, setPairTries] = useState(0);
  const [mismatch, setMismatch] = useState(false);
  const { catalog } = useLearning();
  const word = words[index];
  const complete =
    mode === "memory_pairs"
      ? solved.length === words.length
      : index >= words.length;
  const recorded = useRef(false);
  useEffect(() => {
    if (!complete || recorded.current || words.length === 0) return;
    recorded.current = true;
    recordBest(
      catalog?.user?.id ?? "guest",
      mode,
      mode === "memory_pairs"
        ? solved.length
        : results.filter((r) => r.correct).length,
      mode === "memory_pairs" ? words.length : results.length,
    );
  }, [complete, catalog?.user?.id, mode, solved.length, results, words.length]);
  function answer(value: string) {
    if (!word || feedback) return;
    const result = checkTyping(value, word, typingMode);
    setResults((r) => [...r, { word, correct: result.correct && !hint, hint }]);
    setFeedback({ correct: result.correct, hint });
  }
  function flip(card: PairCard) {
    if (
      solved.includes(card.wordId) ||
      flipped.includes(card.id) ||
      flipped.length >= 2
    )
      return;
    const next = [...flipped, card.id];
    setFlipped(next);
    if (next.length === 2) {
      setPairTries((n) => n + 1);
      const first = pairs.find((c) => c.id === next[0])!;
      if (isPair(first, card)) {
        setSolved((s) => [...s, card.wordId]);
        setFlipped([]);
      } else setMismatch(true);
    }
  }
  if (complete)
    return (
      <section className="surface p-6 text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-[var(--lm-success-soft)] text-[var(--lm-success)]">
          <Icon name="check" className="size-8" />
        </div>
        <h2 className="text-2xl font-bold">{t("complete")}</h2>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {mode === "memory_pairs"
            ? t("pairsResult", { pairs: solved.length, tries: pairTries })
            : t("result", {
                correct: results.filter((r) => r.correct).length,
                total: results.length,
              })}
        </p>
        <p className="mt-4 rounded-xl bg-[var(--surface-blue)] p-4 text-xs leading-6 text-primary">
          {t("transfer")}
        </p>
        {results.some((r) => !r.correct) ? (
          <ul className="mt-5 space-y-2 text-left">
            {results
              .filter((r) => !r.correct)
              .map((r) => (
                <li
                  key={r.word.id}
                  className="rounded-xl border border-border p-3"
                >
                  <GermanWord word={r.word} />
                  <p className="mt-1 text-xs text-slate-500">
                    {r.word.translation_uz}
                  </p>
                </li>
              ))}
          </ul>
        ) : null}
        <Link href="/study" className="primary-link mt-6 w-full text-sm">
          {t("studyNext")}
          <Icon name="arrow" className="size-4" />
        </Link>
        <Button variant="outline" className="mt-4 w-full" onClick={onBack}>
          {t("back")}
        </Button>
      </section>
    );
  if (mode === "memory_pairs")
    return (
      <section>
        <p className="mb-4 text-sm leading-6 text-slate-500">
          {t("pairPrompt")}
        </p>
        <div className="mb-4 flex justify-between text-xs text-slate-600">
          <span>
            {t("pairsCount", { count: solved.length, total: words.length })}
          </span>
          <span>{t("tries", { count: pairTries })}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pairs.map((card, i) => {
            const shown =
              flipped.includes(card.id) || solved.includes(card.wordId);
            const item = words.find((w) => w.id === card.wordId)!;
            return (
              <button
                key={card.id}
                data-testid={`pair-${card.face}-${card.wordId}`}
                aria-label={
                  shown
                    ? card.face === "word"
                      ? german(item)
                      : item.translation_uz
                    : t("hiddenCard", { number: i + 1 })
                }
                disabled={solved.includes(card.wordId) || mismatch}
                onClick={() => flip(card)}
                className={`flex min-h-32 items-center justify-center overflow-hidden rounded-2xl border-2 p-3 text-sm font-bold ${shown ? "border-[var(--border)] bg-white" : "border-[var(--surface-blue)] bg-[var(--surface-blue)] text-primary"} disabled:opacity-100`}
              >
                {shown ? (
                  card.face === "picture" ? (
                    <WordPicture word={item} compact concealLabel />
                  ) : (
                    <GermanWord word={item} />
                  )
                ) : (
                  <Icon name="cards" className="size-7" />
                )}
              </button>
            );
          })}
        </div>
        {mismatch ? (
          <div
            role="status"
            className="mt-4 rounded-xl bg-[var(--lm-amber-soft)] p-4"
          >
            <p className="text-sm text-[var(--lm-amber-edge)]">
              {t("pairMismatch")}
            </p>
            <Button
              className="mt-3 w-full"
              onClick={() => {
                setFlipped([]);
                setMismatch(false);
              }}
            >
              {t("tryAgain")}
            </Button>
          </div>
        ) : null}
      </section>
    );
  if (!word) return null;
  return (
    <section>
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
        <span>{t("question", { number: index + 1, total: words.length })}</span>
        <span>{t("noTimer")}</span>
      </div>
      <progress
        className="mb-5 h-2 w-full"
        max={words.length}
        value={index}
        aria-label={t("progress")}
      />
      {feedback ? (
        <div key={`${word.id}-feedback`} role="status" className="surface p-5">
          <h2
            className={`mb-4 text-xl font-bold ${feedback.correct && !feedback.hint ? "text-primary" : "text-[var(--lm-amber-edge)]"}`}
          >
            {t(
              feedback.hint
                ? "withHint"
                : feedback.correct
                  ? "correct"
                  : "repair",
            )}
          </h2>
          <WordCard word={word} />
          <p className="mt-4 text-xs leading-6 text-slate-500">
            {t(feedback.correct ? "sayTogether" : "lookTogether")}
          </p>
          <Button
            className="mt-5 w-full"
            onClick={() => {
              setIndex((i) => i + 1);
              setFeedback(null);
              setHint(false);
            }}
          >
            {t("next")}
          </Button>
        </div>
      ) : mode === "word_builder" || mode === "mistake_recall" ? (
        <Exercise
          key={word.id}
          word={word}
          pool={allWords}
          mode={mode === "word_builder" ? "scramble" : "typing"}
          busy={false}
          onAnswer={answer}
        />
      ) : (
        <div key={`${word.id}-question`} className="surface p-5">
          <h2 className="mb-4 text-center text-sm font-bold">
            {t(mode === "picture_choice" ? "chooseWord" : "writeWord")}
          </h2>
          <WordPicture
            key={`${word.id}-image`}
            word={word}
            onReady={() => setReadyId(word.id)}
          />
          {mode === "picture_choice" ? (
            <PictureChoices
              key={`${word.id}-choices`}
              word={word}
              pool={allWords}
              onAnswer={answer}
              disabled={readyId !== word.id}
            />
          ) : (
            <form
              className="mt-5"
              onSubmit={(event) => {
                event.preventDefault();
                const value = new FormData(event.currentTarget).get("answer");
                if (typeof value === "string" && value.trim()) answer(value);
              }}
            >
              <label
                htmlFor="picture-answer"
                className="mb-2 block text-sm font-semibold"
              >
                {t("answer")}
              </label>
              <input
                id="picture-answer"
                name="answer"
                disabled={readyId !== word.id}
                required
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="min-h-13 w-full rounded-xl border border-border p-3 text-base"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {["ä", "ö", "ü", "ß"].map((char) => (
                  <button
                    key={char}
                    type="button"
                    className="min-w-11 rounded-lg border border-border p-2"
                    onClick={(event) => {
                      const form = event.currentTarget.form;
                      const input = form?.elements.namedItem("answer");
                      if (input instanceof HTMLInputElement) {
                        input.setRangeText(
                          char,
                          input.selectionStart ?? input.value.length,
                          input.selectionEnd ?? input.value.length,
                          "end",
                        );
                        input.focus();
                      }
                    }}
                  >
                    {char}
                  </button>
                ))}
              </div>
              {hint ? (
                <p className="mt-4 text-sm text-slate-600">
                  {word.translation_uz}
                </p>
              ) : (
                <button
                  type="button"
                  className="mt-3 inline-flex items-center text-xs font-semibold text-primary underline"
                  onClick={() => setHint(true)}
                >
                  {t("showHint")}
                </button>
              )}
              <Button disabled={readyId !== word.id} className="mt-4 w-full">
                {t("check")}
              </Button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
function PictureChoices({
  word,
  pool,
  onAnswer,
  disabled,
}: {
  word: Word;
  pool: Word[];
  onAnswer: (answer: string) => void;
  disabled: boolean;
}) {
  const [choices] = useState(() => pictureOptions(word, pool));
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {choices.map((w) => (
        <Button
          key={w.id}
          disabled={disabled}
          variant="outline"
          className="answer-choice min-h-16 h-auto break-words whitespace-normal border-2 p-3 text-left text-sm"
          onClick={() => onAnswer(german(w))}
        >
          <GermanWord word={w} />
        </Button>
      ))}
    </div>
  );
}
