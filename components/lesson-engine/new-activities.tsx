"use client";

import React, { useMemo, useState } from "react";
import type { LessonWordItem } from "@/lib/roadmap/curriculum";
import {
  buildSentenceTokens,
  type MiniDialogBlock,
} from "@/lib/lesson-engine/exercise-generator";
import {
  AnswerOption,
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Toast,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import { SolutionStepCard, type ActivityOutcome } from "./activities";

const LATIN_EXT_FONT: React.CSSProperties = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Helvetica Neue", Arial, sans-serif',
};

/* -------------------------------------------------------------------------- */
/* Sentence Builder ("Gap tuzish" — arrange scrambled German words)           */
/* -------------------------------------------------------------------------- */

export function SentenceBuilderActivity({
  words,
  questionCount = 3,
  onComplete,
}: {
  words: LessonWordItem[];
  questionCount?: number;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const items = useMemo(
    () =>
      words
        .filter((w) => w.exampleDe.trim().split(/\s+/).length >= 3)
        .slice(0, Math.min(questionCount, words.length)),
    [words, questionCount],
  );

  const [idx, setIdx] = useState(0);
  const [pickedIndices, setPickedIndices] = useState<number[]>([]);
  const [checked, setChecked] = useState<"correct" | "wrong" | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [wrongIds, setWrongIds] = useState<string[]>([]);

  const current = items[idx];

  const { correctTokens, scrambledTokens } = useMemo(() => {
    if (!current) return { correctTokens: [], scrambledTokens: [] };
    return buildSentenceTokens(current.exampleDe, idx + 11);
  }, [current, idx]);

  if (!current) {
    return (
      <LummeoButton
        size="lg"
        fullWidth
        onClick={() => onComplete({ correct: 1, total: 1, wrongWordIds: [] })}
      >
        Davom etish
      </LummeoButton>
    );
  }

  const builtSentence = pickedIndices.map((i) => scrambledTokens[i]).join(" ");
  const expectedSentence = correctTokens.join(" ");

  function verify() {
    const ok = builtSentence.toLowerCase() === expectedSentence.toLowerCase();
    setChecked(ok ? "correct" : "wrong");
    if (ok) {
      setCorrectCount((c) => c + 1);
      playGermanAudio(current.exampleDe, "normal");
    } else {
      setWrongIds((prev) =>
        prev.includes(current.id) ? prev : [...prev, current.id],
      );
    }
  }

  function advance() {
    setPickedIndices([]);
    setChecked(null);
    if (idx + 1 < items.length) {
      setIdx((i) => i + 1);
    } else {
      onComplete({
        correct: correctCount,
        total: items.length,
        wrongWordIds: wrongIds,
      });
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-xs font-bold text-[var(--lm-ink-muted)]">
        <span>So‘zlarni to‘g‘ri tartibda joylashtiring</span>
        <span className="font-mono">
          {idx + 1} / {items.length}
        </span>
      </div>

      <LummeoCard padding="md" className="space-y-3">
        <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
          O‘zbekcha gap
        </p>
        <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
          {current.exampleUz}
        </h2>

        {/* Dropzone: Selected sentence tokens */}
        <div className="min-h-[64px] rounded-[16px] border-2 border-dashed border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] p-3 flex flex-wrap gap-2 items-center">
          {pickedIndices.length === 0 ? (
            <span className="text-xs text-[var(--lm-ink-muted)]">
              Pastdagi so‘zlarni ketma-ket bosing...
            </span>
          ) : (
            pickedIndices.map((tokenIdx, pos) => (
              <button
                key={`${tokenIdx}-${pos}`}
                type="button"
                disabled={Boolean(checked)}
                onClick={() =>
                  setPickedIndices((prev) => prev.filter((_, p) => p !== pos))
                }
                style={LATIN_EXT_FONT}
                className="min-h-[40px] rounded-xl border border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] px-3 py-1.5 text-sm font-bold text-[var(--lm-primary)] cursor-pointer touch-manipulation"
              >
                {scrambledTokens[tokenIdx]}
              </button>
            ))
          )}
        </div>

        {/* Word bank chips */}
        <div className="flex flex-wrap gap-2 pt-1">
          {scrambledTokens.map((tok, i) => {
            const used = pickedIndices.includes(i);
            return (
              <button
                key={`${tok}-${i}`}
                type="button"
                disabled={used || Boolean(checked)}
                onClick={() => setPickedIndices((prev) => [...prev, i])}
                style={LATIN_EXT_FONT}
                className={`min-h-[44px] rounded-xl border border-b-2 px-3.5 py-2 text-sm font-bold transition-all cursor-pointer touch-manipulation ${
                  used
                    ? "border-transparent bg-[var(--lm-surface-muted)] text-transparent select-none"
                    : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)] active:translate-y-[1px]"
                }`}
              >
                {tok}
              </button>
            );
          })}
        </div>
      </LummeoCard>

      {!checked ? (
        <LummeoButton
          size="lg"
          fullWidth
          disabled={pickedIndices.length !== scrambledTokens.length}
          onClick={verify}
        >
          Tekshirish
        </LummeoButton>
      ) : (
        <div className="space-y-3">
          <Toast
            tone={checked === "correct" ? "success" : "error"}
            title={
              checked === "correct"
                ? "Ajoyib! Gap tartibi to‘g‘ri."
                : `To‘g‘ri gap: ${current.exampleDe}`
            }
          />
          {checked === "wrong" && (
            <SolutionStepCard key={`sb-${current.id}-${idx}`} word={current} />
          )}
          <LummeoButton size="lg" fullWidth onClick={advance}>
            Keyingi
          </LummeoButton>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Mini-Dialog Activity (2–4 turn everyday German conversation)               */
/* -------------------------------------------------------------------------- */

export function MiniDialogActivity({
  dialog,
  onComplete,
}: {
  dialog: MiniDialogBlock;
  onComplete: (outcome: ActivityOutcome) => void;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const isCorrect = picked === dialog.correctIndex;

  return (
    <div className="space-y-4">
      <LummeoCard padding="md" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Badge tone="indigo">{dialog.titleUz}</Badge>
          <span className="text-xs text-[var(--lm-ink-muted)]">
            Kundalik vaziyat
          </span>
        </div>
        <p className="text-xs text-[var(--lm-ink-secondary)]">
          {dialog.situationUz}
        </p>

        {/* Dialogue bubbles */}
        <div className="space-y-2.5 pt-1">
          {dialog.turnsBefore.map((turn, idx) => (
            <div
              key={idx}
              className={`flex items-start justify-between gap-2 rounded-[16px] p-3.5 ${
                turn.speaker === "A"
                  ? "bg-[var(--lm-surface-muted)]"
                  : "bg-[var(--lm-primary-soft)]"
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[var(--lm-primary)]">
                  {turn.name}
                </p>
                <p
                  style={LATIN_EXT_FONT}
                  className="mt-0.5 text-sm font-bold text-[var(--lm-ink)]"
                >
                  {turn.textDe}
                </p>
                <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                  {turn.textUz}
                </p>
              </div>
              <button
                type="button"
                aria-label="Gapni eshitish"
                onClick={() => playGermanAudio(turn.textDe, "normal")}
                className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
              >
                <LummeoIcon name="volume" className="size-4" />
              </button>
            </div>
          ))}

          {picked !== null && isCorrect && dialog.closingTurn && (
            <div className="flex items-start justify-between gap-2 rounded-[16px] border border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)] p-3.5">
              <div className="min-w-0">
                <p className="text-[11px] font-bold text-[var(--lm-success)]">
                  {dialog.closingTurn.name}
                </p>
                <p
                  style={LATIN_EXT_FONT}
                  className="mt-0.5 text-sm font-bold text-[var(--lm-ink)]"
                >
                  {dialog.closingTurn.textDe}
                </p>
                <p className="mt-0.5 text-xs text-[var(--lm-ink-secondary)]">
                  {dialog.closingTurn.textUz}
                </p>
              </div>
              <button
                type="button"
                aria-label="Javobni eshitish"
                onClick={() =>
                  playGermanAudio(dialog.closingTurn!.textDe, "normal")
                }
                className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-primary)] cursor-pointer"
              >
                <LummeoIcon name="volume" className="size-4" />
              </button>
            </div>
          )}
        </div>
      </LummeoCard>

      <div className="space-y-2">
        <p className="text-xs font-bold text-[var(--lm-ink-secondary)]">
          {dialog.promptUz}
        </p>
        {dialog.options.map((opt, idx) => (
          <AnswerOption
            key={opt.textDe}
            indexLabel={String.fromCharCode(65 + idx)}
            title={opt.textDe}
            subtitle={picked !== null ? opt.textUz : undefined}
            state={
              picked === null
                ? "default"
                : idx === dialog.correctIndex
                  ? "correct"
                  : idx === picked
                    ? "wrong"
                    : "disabled"
            }
            onClick={() => {
              if (picked !== null) return;
              setPicked(idx);
              playGermanAudio(opt.textDe, "normal");
            }}
          />
        ))}
      </div>

      {picked !== null && (
        <LummeoButton
          size="lg"
          fullWidth
          onClick={() =>
            onComplete({
              correct: isCorrect ? 1 : 0,
              total: 1,
              wrongWordIds: [],
            })
          }
        >
          Davom etish
        </LummeoButton>
      )}
    </div>
  );
}
