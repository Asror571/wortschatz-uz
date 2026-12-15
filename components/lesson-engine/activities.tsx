"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import type {
  LessonActivityConfig,
  LessonWordItem,
  ListeningBlock,
  ReadingBlock,
} from "@/lib/roadmap/curriculum";
import {
  buildQuizOptions,
  evaluateGermanTyping,
  getArticleRuleHint,
} from "@/packages/gamification";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  Input,
  LummeoButton,
  LummeoCard,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { GermanKeyboardBar } from "@/components/search/german-keyboard-bar";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  MiniDialogActivity,
  SentenceBuilderActivity,
} from "./new-activities";

export interface ActivityOutcome {
  correct: number;
  total: number;
  wrongWordIds: string[];
}

/* -------------------------------------------------------------------------- */
/* 1. Intro Cards                                                             */
/* -------------------------------------------------------------------------- */

export function IntroCardsActivity({
  words,
  onComplete,
}: {
  words: LessonWordItem[];
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const [idx, setIdx] = useState(0);
  const word = words[idx];
  if (!word) return null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-[var(--lm-ink-muted)]">
        <span>Yangi so‘zlar bilan tanishish</span>
        <span className="font-mono">
          {idx + 1} / {words.length}
        </span>
      </div>

      <LummeoCard padding="lg" className="flex flex-col items-center text-center">
        {word.article ? <ArticleChip article={word.article} size="lg" /> : null}
        <h2 className="mt-3 font-display text-3xl font-bold text-[var(--lm-ink)]">
          {word.lemma}
        </h2>
        {word.ipa ? (
          <p className="mt-1 font-mono text-xs text-[var(--lm-ink-muted)]">
            {word.ipa}
          </p>
        ) : null}
        <p className="mt-3 text-lg font-bold text-[var(--lm-primary)]">
          {word.translationUz}
        </p>

        <div className="mt-4 w-full rounded-[16px] bg-[var(--lm-surface-muted)] p-3.5 text-left">
          <p className="text-sm font-bold text-[var(--lm-ink)]">
            {word.exampleDe}
          </p>
          <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
            {word.exampleUz}
          </p>
        </div>

        <div className="mt-4 flex gap-2">
          <LummeoButton
            size="sm"
            variant="secondary"
            onClick={() =>
              playGermanAudio(
                word.article ? `${word.article} ${word.lemma}` : word.lemma,
                "normal",
              )
            }
          >
            🔊 Oddiy
          </LummeoButton>
          <LummeoButton
            size="sm"
            variant="secondary"
            onClick={() =>
              playGermanAudio(
                word.article ? `${word.article} ${word.lemma}` : word.lemma,
                "slow",
              )
            }
          >
            🐢 Sekin
          </LummeoButton>
        </div>
      </LummeoCard>

      <LummeoButton
        size="lg"
        fullWidth
        onClick={() => {
          if (idx + 1 < words.length) {
            setIdx((i) => i + 1);
          } else {
            onComplete({ correct: 0, total: 0, wrongWordIds: [] });
          }
        }}
      >
        {idx + 1 < words.length ? "Keyingi so‘z →" : "Mashqlarga o‘tish"}
      </LummeoButton>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 2. Matching (up to 10 pairs, double-tap full text, shake on wrong)         */
/* -------------------------------------------------------------------------- */

export function MatchingActivity({
  words,
  pairCount = 6,
  onComplete,
}: {
  words: LessonWordItem[];
  pairCount?: number;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const prefersReduced = useReducedMotion();
  const subset = useMemo(() => words.slice(0, Math.min(pairCount, words.length)), [words, pairCount]);
  const rightOrder = useMemo(() => {
    const arr = [...subset];
    // Deterministic interleaving
    return arr.sort((a, b) => a.translationUz.localeCompare(b.translationUz));
  }, [subset]);

  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [wrongPair, setWrongPair] = useState<{ left: string; right: string } | null>(null);
  const [wrongWordIds, setWrongWordIds] = useState<string[]>([]);
  const [revealText, setRevealText] = useState<string | null>(null);

  function pickRight(rightId: string) {
    if (!selectedLeft || matchedIds.includes(rightId)) return;
    if (selectedLeft === rightId) {
      const nextMatched = [...matchedIds, rightId];
      setMatchedIds(nextMatched);
      setSelectedLeft(null);
      setWrongPair(null);
      if (nextMatched.length === subset.length) {
        const wrongUnique = Array.from(new Set(wrongWordIds));
        onComplete({
          correct: Math.max(0, subset.length - wrongUnique.length),
          total: subset.length,
          wrongWordIds: wrongUnique,
        });
      }
    } else {
      setWrongPair({ left: selectedLeft, right: rightId });
      setWrongWordIds((prev) => [...prev, selectedLeft]);
      window.setTimeout(() => {
        setWrongPair(null);
        setSelectedLeft(null);
      }, 450);
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-[var(--lm-ink-muted)]">
        <span>Juftlashtirish (to‘liq matn uchun 2 marta bosing)</span>
        <span className="font-mono">
          {matchedIds.length} / {subset.length}
        </span>
      </div>

      {revealText && (
        <Toast
          tone="info"
          title={revealText}
          onDismiss={() => setRevealText(null)}
        />
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          {subset.map((w) => {
            const matched = matchedIds.includes(w.id);
            const isWrong = wrongPair?.left === w.id;
            const selected = selectedLeft === w.id;
            const fullLabel = w.article ? `${w.article} ${w.lemma}` : w.lemma;
            return (
              <motion.button
                key={w.id}
                type="button"
                disabled={matched}
                animate={
                  isWrong && !prefersReduced
                    ? { x: [0, -6, 6, -4, 4, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.3 }}
                onClick={() => setSelectedLeft(w.id)}
                onDoubleClick={() => setRevealText(fullLabel)}
                className={`min-h-[52px] w-full truncate rounded-[14px] border border-b-4 px-3 text-left text-sm font-bold transition-colors cursor-pointer ${
                  matched
                    ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)] opacity-60"
                    : isWrong
                      ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]"
                      : selected
                        ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
                        : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
                }`}
              >
                {fullLabel}
              </motion.button>
            );
          })}
        </div>

        <div className="space-y-2">
          {rightOrder.map((w) => {
            const matched = matchedIds.includes(w.id);
            const isWrong = wrongPair?.right === w.id;
            return (
              <motion.button
                key={w.id}
                type="button"
                disabled={matched}
                animate={
                  isWrong && !prefersReduced
                    ? { x: [0, -6, 6, -4, 4, 0] }
                    : { x: 0 }
                }
                transition={{ duration: 0.3 }}
                onClick={() => pickRight(w.id)}
                onDoubleClick={() => setRevealText(w.translationUz)}
                className={`min-h-[52px] w-full truncate rounded-[14px] border border-b-4 px-3 text-left text-sm font-semibold transition-colors cursor-pointer ${
                  matched
                    ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)] opacity-60"
                    : isWrong
                      ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]"
                      : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:bg-[var(--lm-surface-muted)]"
                }`}
              >
                {w.translationUz}
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 3. Quiz (DE->UZ, UZ->DE, Listening, Gap-Fill; re-queue wrongs up to 2x)    */
/* -------------------------------------------------------------------------- */

export function SolutionStepCard({ word }: { word: LessonWordItem }) {
  const [expanded, setExpanded] = useState(false);
  const articleHint =
    word.article && word.pos === "noun"
      ? getArticleRuleHint(word.lemma, word.article)
      : null;

  return (
    <div className="rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/70 p-3 text-left text-xs">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          className="font-extrabold text-[var(--lm-primary)] underline cursor-pointer"
        >
          {expanded ? "Yechimni yopish" : "📖 Yechimni ko‘rish"}
        </button>
        <button
          type="button"
          onClick={() =>
            playGermanAudio(
              word.article ? `${word.article} ${word.lemma}` : word.lemma,
              "slow",
            )
          }
          className="font-bold text-[var(--lm-ink-secondary)] hover:text-[var(--lm-primary)] cursor-pointer"
        >
          🔊 Eshitish
        </button>
      </div>
      {expanded && (
        <div className="mt-2 space-y-1 border-t border-[var(--lm-border)] pt-2">
          <p className="font-bold text-[var(--lm-ink)]">
            1. Ma’nosi: {word.article ? `${word.article} ` : ""}
            {word.lemma} — {word.translationUz}
          </p>
          {articleHint && (
            <p className="text-[var(--lm-ink-secondary)]">
              2. Artikl qoidasi: {articleHint}
            </p>
          )}
          <p className="text-[var(--lm-ink-secondary)]">
            {articleHint ? "3." : "2."} Misol: {word.exampleDe} ({word.exampleUz})
          </p>
        </div>
      )}
    </div>
  );
}

interface QueuedQuestion {
  word: LessonWordItem;
  retryCount: number;
}

export function QuizActivity({
  words,
  distractorPool,
  mode,
  questionCount = 4,
  onComplete,
}: {
  words: LessonWordItem[];
  distractorPool?: LessonWordItem[];
  mode: "quiz_de_uz" | "quiz_uz_de" | "quiz_listening" | "quiz_gap_fill";
  questionCount?: number;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const initialQueue = useMemo<QueuedQuestion[]>(
    () =>
      words
        .slice(0, Math.min(questionCount, words.length))
        .map((w) => ({ word: w, retryCount: 0 })),
    [words, questionCount],
  );

  const [queue, setQueue] = useState<QueuedQuestion[]>(initialQueue);
  const [cursor, setCursor] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [correctFirstTry, setCorrectFirstTry] = useState(0);
  const [wrongWordIds, setWrongWordIds] = useState<string[]>([]);

  const current = queue[cursor];
  const options = useMemo(() => {
    if (!current) return [];
    const dir = mode === "quiz_uz_de" || mode === "quiz_gap_fill" ? "uz_de" : "de_uz";
    return buildQuizOptions(
      current.word,
      distractorPool && distractorPool.length > 0 ? distractorPool : words,
      dir,
      cursor + 17,
      mode === "quiz_gap_fill"
        ? { gapSentenceDe: current.word.gapSentenceDe }
        : undefined,
    );
  }, [current, words, distractorPool, mode, cursor]);

  if (!current) return null;

  const chosenOption = options.find((o) => o.id === pickedId);

  function choose(optionId: string, isCorrect: boolean) {
    if (pickedId) return;
    setPickedId(optionId);
    if (isCorrect) {
      if (current.retryCount === 0) {
        setCorrectFirstTry((c) => c + 1);
      }
    } else {
      setWrongWordIds((prev) =>
        prev.includes(current.word.id) ? prev : [...prev, current.word.id],
      );
      if (current.retryCount < 2) {
        setQueue((prev) => [
          ...prev,
          { word: current.word, retryCount: current.retryCount + 1 },
        ]);
      }
    }
  }

  function advance() {
    setPickedId(null);
    if (cursor + 1 < queue.length) {
      setCursor((c) => c + 1);
    } else {
      onComplete({
        correct: correctFirstTry,
        total: initialQueue.length,
        wrongWordIds,
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-[var(--lm-ink-muted)]">
        <span>
          {current.retryCount > 0 ? "🔁 Xatoni qayta urinish" : "To‘g‘ri javobni tanlang"}
        </span>
        <span className="font-mono">
          {cursor + 1} / {queue.length}
        </span>
      </div>

      <LummeoCard padding="lg" className="text-center">
        {mode === "quiz_listening" ? (
          <div className="flex flex-col items-center gap-3">
            <LummeoButton
              variant="secondary"
              onClick={() => playGermanAudio(current.word.lemma, "normal")}
            >
              🔊 So‘zni eshitish
            </LummeoButton>
            <p className="text-xs text-[var(--lm-ink-muted)]">
              Eshitgan so‘zingizning tarjimasini tanlang
            </p>
          </div>
        ) : mode === "quiz_gap_fill" ? (
          <p className="font-display text-xl font-bold text-[var(--lm-ink)]">
            {current.word.gapSentenceDe ?? `___ (${current.word.translationUz})`}
          </p>
        ) : mode === "quiz_uz_de" ? (
          <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
            {current.word.translationUz}
          </h2>
        ) : (
          <div className="flex flex-col items-center gap-2">
            {current.word.article ? (
              <ArticleChip article={current.word.article} />
            ) : null}
            <h2 className="font-display text-2xl font-bold text-[var(--lm-ink)]">
              {current.word.lemma}
            </h2>
          </div>
        )}
      </LummeoCard>

      <div className="grid gap-2.5">
        {options.map((opt, idx) => {
          const state = !pickedId
            ? "default"
            : opt.isCorrect
              ? "correct"
              : opt.id === pickedId
                ? "wrong"
                : "disabled";
          return (
            <AnswerOption
              key={opt.id}
              indexLabel={String.fromCharCode(65 + idx)}
              title={opt.label}
              state={state}
              onClick={() => choose(opt.id, opt.isCorrect)}
            />
          );
        })}
      </div>

      {pickedId && (
        <div className="space-y-3">
          <Toast
            tone={chosenOption?.isCorrect ? "success" : "error"}
            title={
              chosenOption?.isCorrect
                ? "Ajoyib! To‘g‘ri javob."
                : `To‘g‘ri javob: ${options.find((o) => o.isCorrect)?.label ?? ""}`
            }
            description={
              mode === "quiz_gap_fill"
                ? `${(current.word.gapSentenceDe ?? current.word.exampleDe).replace(
                    "___",
                    options.find((o) => o.isCorrect)?.label ?? current.word.lemma,
                  )} — ${current.word.translationUz}${
                    current.word.article ? ` (${current.word.article} ${current.word.lemma})` : ""
                  }`
                : undefined
            }
          />
          {!chosenOption?.isCorrect && (
            <SolutionStepCard key={`${current.word.id}-${cursor}`} word={current.word} />
          )}
          <LummeoButton size="lg" fullWidth onClick={advance}>
            Davom etish →
          </LummeoButton>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 4. Typing Activity (umlaut warning, noun cap hint, article-less partial)   */
/* -------------------------------------------------------------------------- */

export function TypingActivity({
  words,
  questionCount = 3,
  onComplete,
}: {
  words: LessonWordItem[];
  questionCount?: number;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const items = useMemo(() => words.slice(0, Math.min(questionCount, words.length)), [words, questionCount]);
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState("");
  const [checked, setChecked] = useState<ReturnType<typeof evaluateGermanTyping> | null>(null);
  const [scoreSum, setScoreSum] = useState(0);
  const [wrongWordIds, setWrongWordIds] = useState<string[]>([]);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const actionRef = React.useRef<HTMLDivElement>(null);

  const word = items[idx];
  if (!word) return null;

  const expectedAnswer = word.article ? `${word.article} ${word.lemma}` : word.lemma;

  function insertAtCursor(char: string) {
    const el = inputRef.current;
    if (!el) {
      setAnswer((a) => a + char);
      return;
    }
    const start = el.selectionStart ?? answer.length;
    const end = el.selectionEnd ?? answer.length;
    const nextVal = answer.slice(0, start) + char + answer.slice(end);
    setAnswer(nextVal);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + char.length, start + char.length);
    });
  }

  function keepActionVisible() {
    window.setTimeout(() => {
      actionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 180);
  }

  function check() {
    const res = evaluateGermanTyping(answer, word.lemma, {
      article: word.article,
      isNoun: word.pos === "noun",
    });
    setChecked(res);
    if (res.accepted) {
      setScoreSum((s) => s + res.credit);
    } else {
      setWrongWordIds((prev) => [...prev, word.id]);
    }
  }

  function next() {
    setChecked(null);
    setAnswer("");
    if (idx + 1 < items.length) {
      setIdx((i) => i + 1);
    } else {
      onComplete({
        correct: Math.floor(scoreSum),
        total: items.length,
        wrongWordIds,
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-[var(--lm-ink-muted)]">
        <span>Nemis tilida yozing</span>
        <span className="font-mono">
          {idx + 1} / {items.length}
        </span>
      </div>

      <LummeoCard padding="lg" className="text-center">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
          O‘zbekcha ma’nosi
        </p>
        <h2 className="mt-1 font-display text-2xl font-bold text-[var(--lm-ink)]">
          {word.translationUz}
        </h2>
        {word.pos === "noun" && (
          <p className="mt-1 text-xs text-[var(--lm-ink-muted)]">
            Ot (artikli bilan yozish tavsiya etiladi)
          </p>
        )}
      </LummeoCard>

      <Input
        ref={inputRef}
        label="Javobingiz"
        value={answer}
        disabled={Boolean(checked)}
        onFocus={keepActionVisible}
        onChange={(e) => setAnswer(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !checked && answer.trim()) check();
        }}
        placeholder="Masalan: der Apfel"
      />

      <GermanKeyboardBar
        expectedAnswer={expectedAnswer}
        onInsert={insertAtCursor}
      />

      <div ref={actionRef}>
        {!checked ? (
          <LummeoButton
            size="lg"
            fullWidth
            disabled={!answer.trim()}
            onClick={check}
          >
            Tekshirish
          </LummeoButton>
        ) : (
          <div className="space-y-3">
            <Toast
              tone={checked.accepted ? "success" : "error"}
              title={
                checked.accepted
                  ? checked.credit === 1
                    ? "To‘g‘ri!"
                    : "Qisman to‘g‘ri (0.75 ball)"
                  : `To‘g‘ri javob: ${checked.expectedDisplay}`
              }
              description={checked.warningsUz.join(" · ") || undefined}
            />
            {!checked.accepted && (
              <SolutionStepCard key={`typing-${word.id}-${idx}`} word={word} />
            )}
            <LummeoButton size="lg" fullWidth onClick={next}>
              Keyingi →
            </LummeoButton>
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 5. Article Game (der/die/das, combo, 3 hearts, timer ring, suffix hints)   */
/* -------------------------------------------------------------------------- */

export function ArticleGameActivity({
  words,
  onComplete,
}: {
  words: LessonWordItem[];
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const nouns = useMemo(
    () => words.filter((w) => w.article === "der" || w.article === "die" || w.article === "das"),
    [words],
  );
  const [idx, setIdx] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [combo, setCombo] = useState(0);
  const [untimedMode, setUntimedMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(12);
  const [correct, setCorrect] = useState(0);
  const [wrongWordIds, setWrongWordIds] = useState<string[]>([]);
  const [mistakeHint, setMistakeHint] = useState<string | null>(null);

  const word = nouns[idx];

  useEffect(() => {
    if (!word || mistakeHint || untimedMode) return;
    const t = window.setInterval(() => {
      setSecondsLeft((s) => (s > 1 ? s - 1 : 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [word, mistakeHint, untimedMode]);

  if (nouns.length === 0) {
    return (
      <LummeoButton
        fullWidth
        onClick={() => onComplete({ correct: 1, total: 1, wrongWordIds: [] })}
      >
        Davom etish
      </LummeoButton>
    );
  }

  function finishOrAdvance(nextIdx: number, nextHearts: number, nextCorrect: number, nextWrongs: string[]) {
    if (nextIdx >= nouns.length || nextHearts <= 0) {
      onComplete({
        correct: nextCorrect,
        total: nouns.length,
        wrongWordIds: nextWrongs,
      });
    } else {
      setIdx(nextIdx);
      setSecondsLeft(12);
      setMistakeHint(null);
    }
  }

  function answerArticle(choice: "der" | "die" | "das") {
    if (!word || mistakeHint) return;
    const expected = word.article!;
    if (choice === expected) {
      const nextCorrect = correct + 1;
      setCorrect(nextCorrect);
      setCombo((c) => c + 1);
      finishOrAdvance(idx + 1, hearts, nextCorrect, wrongWordIds);
    } else {
      const nextHearts = hearts - 1;
      const nextWrongs = wrongWordIds.includes(word.id)
        ? wrongWordIds
        : [...wrongWordIds, word.id];
      setHearts(nextHearts);
      setCombo(0);
      setWrongWordIds(nextWrongs);
      setMistakeHint(getArticleRuleHint(word.lemma, expected));
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-bold text-[var(--lm-danger)]">
          {"❤️".repeat(Math.max(0, hearts))}
          {"🤍".repeat(Math.max(0, 3 - hearts))}
        </span>
        <div className="flex items-center gap-2">
          <Badge tone="amber">Combo x{combo}</Badge>
          <button
            type="button"
            aria-pressed={untimedMode}
            onClick={() => setUntimedMode((u) => !u)}
            className={`min-h-[34px] rounded-full border px-3 text-xs font-bold transition-colors cursor-pointer ${
              untimedMode
                ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                : "border-[var(--lm-primary)]/40 bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]"
            }`}
          >
            {untimedMode ? "Taymersiz" : `${secondsLeft}s · Taymerni to‘xtatish`}
          </button>
        </div>
      </div>

      <LummeoCard padding="lg" className="text-center">
        <p className="text-xs font-bold text-[var(--lm-ink-muted)]">
          {idx + 1} / {nouns.length}
        </p>
        <h2 className="mt-2 font-display text-3xl font-bold text-[var(--lm-ink)]">
          {word.lemma}
        </h2>
        <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
          {word.translationUz}
        </p>
      </LummeoCard>

      {mistakeHint ? (
        <div className="space-y-3">
          <Toast
            tone="warning"
            title={`To‘g‘ri artikl: ${word.article} ${word.lemma}`}
            description={mistakeHint}
          />
          <LummeoButton
            size="lg"
            fullWidth
            onClick={() =>
              finishOrAdvance(idx + 1, hearts, correct, wrongWordIds)
            }
          >
            Keyingi so‘z →
          </LummeoButton>
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2.5">
          {(["der", "die", "das"] as const).map((art) => (
            <button
              key={art}
              type="button"
              onClick={() => answerArticle(art)}
              className="flex min-h-[60px] flex-col items-center justify-center rounded-[16px] border-b-4 font-display text-base font-bold text-white active:translate-y-[2px] cursor-pointer"
              style={{
                backgroundColor:
                  art === "der" ? "#3B82F6" : art === "die" ? "#F4607A" : "#22A06B",
                borderColor:
                  art === "der" ? "#1D4ED8" : art === "die" ? "#BE123C" : "#15803D",
              }}
            >
              <span aria-hidden="true" className="text-xs">
                {art === "der" ? "■" : art === "die" ? "▲" : "●"}
              </span>
              <span>{art}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 6. Reading Activity (tap-a-word popup + numbered question chips)           */
/* -------------------------------------------------------------------------- */

export function ReadingActivity({
  block,
  onComplete,
}: {
  block: ReadingBlock;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const [qIdx, setQIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [popupWord, setPopupWord] = useState<{ word: string; meaning: string } | null>(null);

  const tokens = block.textDe.split(/(\s+)/);
  const q = block.questions[qIdx];

  function submitAll() {
    let correct = 0;
    for (const item of block.questions) {
      if (answers[item.id] === item.correctIndex) correct += 1;
    }
    onComplete({ correct, total: block.questions.length, wrongWordIds: [] });
  }

  return (
    <div className="space-y-4">
      <LummeoCard padding="md" className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
            📖 {block.titleDe}
          </h2>
          <Badge tone="neutral">{block.titleUz}</Badge>
        </div>
        <p className="text-xs text-[var(--lm-ink-muted)]">
          Tarjimasini ko‘rish uchun matndagi istalgan so‘zga bosing:
        </p>
        <p className="text-[15px] leading-7 text-[var(--lm-ink)]">
          {tokens.map((tok, i) => {
            const clean = tok.replace(/[.,!?;:]/g, "");
            const meaning = block.glossary[clean];
            if (!meaning) return <React.Fragment key={i}>{tok}</React.Fragment>;
            return (
              <button
                key={i}
                type="button"
                onClick={() => setPopupWord({ word: clean, meaning })}
                className="inline min-h-0 rounded-md px-0.5 font-semibold underline decoration-dotted decoration-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer"
              >
                {tok}
              </button>
            );
          })}
        </p>
        {popupWord && (
          <Toast
            tone="info"
            title={`${popupWord.word} — ${popupWord.meaning}`}
            onDismiss={() => setPopupWord(null)}
          />
        )}
      </LummeoCard>

      {/* Numbered chips */}
      <div className="flex items-center gap-2">
        {block.questions.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setQIdx(idx)}
            className={`grid size-10 min-h-[44px] min-w-[44px] place-items-center rounded-xl border font-mono text-sm font-bold cursor-pointer ${
              idx === qIdx
                ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                : typeof answers[item.id] === "number"
                  ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                  : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
            }`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      {q && (
        <div className="space-y-2.5">
          <p className="text-sm font-bold text-[var(--lm-ink)]">{q.promptUz}</p>
          {q.options.map((opt, idx) => (
            <AnswerOption
              key={opt}
              indexLabel={String.fromCharCode(65 + idx)}
              title={opt}
              state={answers[q.id] === idx ? "selected" : "default"}
              onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: idx }))}
            />
          ))}
        </div>
      )}

      <div className="flex gap-2">
        {qIdx > 0 && (
          <LummeoButton variant="secondary" onClick={() => setQIdx((i) => i - 1)}>
            ← Oldingi
          </LummeoButton>
        )}
        {qIdx + 1 < block.questions.length ? (
          <LummeoButton fullWidth onClick={() => setQIdx((i) => i + 1)}>
            Keyingi savol →
          </LummeoButton>
        ) : (
          <LummeoButton
            fullWidth
            disabled={Object.keys(answers).length < block.questions.length}
            onClick={submitAll}
          >
            O‘qishni yakunlash
          </LummeoButton>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 7. Listening Activity (scrubber, 0.75x/1x, play limit, transcript reveal)  */
/* -------------------------------------------------------------------------- */

export function ListeningActivity({
  block,
  testMode = false,
  onComplete,
}: {
  block: ListeningBlock;
  testMode?: boolean;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const [speed, setSpeed] = useState<0.75 | 1>(1);
  const [plays, setPlays] = useState(0);
  const [scrubber, setScrubber] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const playLimitReached = testMode && plays >= block.maxPlaysInTestMode;

  function playAudio() {
    if (playLimitReached) return;
    setPlays((p) => p + 1);
    setScrubber(35);
    playGermanAudio(block.transcriptDe, speed === 0.75 ? "slow" : "normal");
    window.setTimeout(() => setScrubber(100), 1200);
  }

  function finish() {
    if (!submitted) {
      setSubmitted(true);
      return;
    }
    let correct = 0;
    for (const q of block.questions) {
      if (answers[q.id] === q.correctIndex) correct += 1;
    }
    onComplete({ correct, total: block.questions.length, wrongWordIds: [] });
  }

  return (
    <div className="space-y-4">
      <LummeoCard padding="md" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
            🎧 {block.titleUz}
          </h2>
          <div className="flex gap-1">
            {([0.75, 1] as const).map((sp) => (
              <button
                key={sp}
                type="button"
                onClick={() => setSpeed(sp)}
                className={`min-h-[36px] rounded-lg px-2.5 font-mono text-xs font-bold cursor-pointer ${
                  speed === sp
                    ? "bg-[var(--lm-primary)] text-white"
                    : "bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
                }`}
              >
                {sp}x
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <LummeoButton
            size="sm"
            variant="primary"
            disabled={playLimitReached}
            onClick={playAudio}
          >
            {playLimitReached ? "Limit tugadi" : "▶ Tinglash"}
          </LummeoButton>
          <input
            type="range"
            aria-label="Audio joylashuvi"
            min={0}
            max={100}
            value={scrubber}
            onChange={(e) => setScrubber(Number(e.target.value))}
            className="flex-1 accent-[#4F46E5]"
          />
        </div>

        {testMode && (
          <p className="text-xs text-[var(--lm-ink-muted)]">
            Test rejimi: {plays} / {block.maxPlaysInTestMode} marta tinglandi
          </p>
        )}

        {submitted && (
          <div className="rounded-[14px] bg-[var(--lm-surface-muted)] p-3 text-sm">
            <p className="font-bold text-[var(--lm-ink)]">{block.transcriptDe}</p>
            <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
              {block.transcriptUz}
            </p>
          </div>
        )}
      </LummeoCard>

      {block.questions.map((q) => (
        <div key={q.id} className="space-y-2">
          <p className="text-sm font-bold text-[var(--lm-ink)]">{q.promptUz}</p>
          {q.options.map((opt, idx) => {
            const state = submitted
              ? idx === q.correctIndex
                ? "correct"
                : answers[q.id] === idx
                  ? "wrong"
                  : "disabled"
              : answers[q.id] === idx
                ? "selected"
                : "default";
            return (
              <AnswerOption
                key={opt}
                indexLabel={String.fromCharCode(65 + idx)}
                title={opt}
                state={state}
                onClick={() =>
                  !submitted && setAnswers((p) => ({ ...p, [q.id]: idx }))
                }
              />
            );
          })}
        </div>
      ))}

      <LummeoButton
        size="lg"
        fullWidth
        disabled={Object.keys(answers).length < block.questions.length}
        onClick={finish}
      >
        {submitted ? "Davom etish →" : "Tekshirish va matnni ko‘rish"}
      </LummeoButton>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* 8. Optional Essay Activity                                                 */
/* -------------------------------------------------------------------------- */

export function EssayActivity({
  promptDe,
  promptUz,
  onComplete,
}: {
  promptDe: string;
  promptUz: string;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const [text, setText] = useState("");
  return (
    <div className="space-y-4">
      <LummeoCard padding="md" className="space-y-2">
        <Badge tone="amber">Ixtiyoriy · AI Insho</Badge>
        <p className="font-display text-base font-bold text-[var(--lm-ink)]">
          {promptDe}
        </p>
        <p className="text-xs text-[var(--lm-ink-secondary)]">{promptUz}</p>
      </LummeoCard>
      <Textarea
        label="Nemischa matningiz"
        value={text}
        onChange={(e) => setText(e.target.value)}
        maxChars={600}
        placeholder="Hallo! Ich heiße..."
      />
      <LummeoButton
        size="lg"
        fullWidth
        onClick={() => onComplete({ correct: 1, total: 1, wrongWordIds: [] })}
      >
        {text.trim() ? "Saqlash va yakunlash" : "O‘tkazib yuborish"}
      </LummeoButton>
    </div>
  );
}

export function ActivityRenderer({
  activity,
  words,
  distractorPool,
  onComplete,
}: {
  activity: LessonActivityConfig;
  words: LessonWordItem[];
  distractorPool?: LessonWordItem[];
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  switch (activity.type) {
    case "intro_cards":
      return <IntroCardsActivity words={words} onComplete={onComplete} />;
    case "matching":
      return (
        <MatchingActivity
          words={words}
          pairCount={activity.config?.pairCount ?? 6}
          onComplete={onComplete}
        />
      );
    case "quiz_de_uz":
    case "quiz_uz_de":
    case "quiz_listening":
    case "quiz_gap_fill":
      return (
        <QuizActivity
          words={words}
          distractorPool={distractorPool}
          mode={activity.type}
          questionCount={activity.config?.questionCount ?? 4}
          onComplete={onComplete}
        />
      );
    case "quiz_typing":
      return (
        <TypingActivity
          words={words}
          questionCount={activity.config?.questionCount ?? 3}
          onComplete={onComplete}
        />
      );
    case "article_game":
      return <ArticleGameActivity words={words} onComplete={onComplete} />;
    case "sentence_builder":
      return (
        <SentenceBuilderActivity
          words={words}
          questionCount={activity.config?.questionCount ?? 3}
          onComplete={onComplete}
        />
      );
    case "mini_dialog":
      return activity.config?.miniDialog ? (
        <MiniDialogActivity
          dialog={activity.config.miniDialog}
          onComplete={onComplete}
        />
      ) : null;
    case "reading":
      return activity.config?.reading ? (
        <ReadingActivity block={activity.config.reading} onComplete={onComplete} />
      ) : null;
    case "listening":
      return activity.config?.listening ? (
        <ListeningActivity
          block={activity.config.listening}
          testMode={activity.config.testMode}
          onComplete={onComplete}
        />
      ) : null;
    case "essay":
      return (
        <EssayActivity
          promptDe={activity.config?.essayPromptDe ?? "Schreiben Sie 3 Sätze."}
          promptUz={activity.config?.essayPromptUz ?? "3 ta nemischa gap yozing."}
          onComplete={onComplete}
        />
      );
    default:
      return null;
  }
}
