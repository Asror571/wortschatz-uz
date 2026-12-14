"use client";

import React, { useMemo, useState } from "react";
import { A0_ALPHABET, type A0AlphabetLetter } from "@/lib/a0/phase6-curriculum";
import {
  A0_PHONETIC_COMBINATIONS,
  A0_SOUND_QUIZ_ITEMS,
} from "@/lib/a0/pedagogy-studio-data";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  Badge,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Toast,
} from "@/components/lummeo";

const LATIN_EXT_FONT: React.CSSProperties = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Helvetica Neue", Arial, sans-serif',
};

type AlphabetSubTab = "letters" | "combos" | "quiz";
type ComboFilter = "all" | "diftong" | "undosh" | "chozish";

export function A0AlphabetStudio() {
  const [subTab, setSubTab] = useState<AlphabetSubTab>("letters");
  const [letterFilter, setLetterFilter] = useState<"all" | "special">("all");
  const [selectedLetter, setSelectedLetter] = useState<A0AlphabetLetter>(
    A0_ALPHABET[1] ?? A0_ALPHABET[0],
  );
  const [comboFilter, setComboFilter] = useState<ComboFilter>("all");

  // Sound quiz state (16 items)
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizPicked, setQuizPicked] = useState<string | null>(null);
  const [quizStatus, setQuizStatus] = useState<"idle" | "correct" | "wrong">(
    "idle",
  );
  const [quizSolvedCount, setQuizSolvedCount] = useState(0);

  const filteredLetters = useMemo(
    () =>
      letterFilter === "special"
        ? A0_ALPHABET.filter((item) => item.special)
        : A0_ALPHABET,
    [letterFilter],
  );

  const filteredCombos = useMemo(
    () =>
      comboFilter === "all"
        ? A0_PHONETIC_COMBINATIONS
        : A0_PHONETIC_COMBINATIONS.filter((c) => c.category === comboFilter),
    [comboFilter],
  );

  const activeQuizItem = A0_SOUND_QUIZ_ITEMS[quizIdx];

  return (
    <div className="space-y-4">
      {/* Studio Sub-Navigation */}
      <LummeoCard padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge tone="amber">Fonetika Markazi · A0</Badge>
            <h2 className="mt-1 font-display text-lg font-bold text-[var(--lm-ink)]">
              Nemis alifbosi, diftonglar va talaffuz mashqlari
            </h2>
          </div>
          <span className="text-xs font-bold text-[var(--lm-primary)]">
            {A0_ALPHABET.length} harf · {A0_PHONETIC_COMBINATIONS.length} birikma
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2">
          {(
            [
              { id: "letters", label: `Harflar (${A0_ALPHABET.length})` },
              {
                id: "combos",
                label: `Birikmalar (${A0_PHONETIC_COMBINATIONS.length})`,
              },
              {
                id: "quiz",
                label: `Tovush mashqi (${A0_SOUND_QUIZ_ITEMS.length})`,
              },
            ] as const
          ).map((tab) => {
            const active = subTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setSubTab(tab.id)}
                className={`min-h-[44px] rounded-xl border px-2.5 py-2 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
                  active
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </LummeoCard>

      {/* TAB 1: LETTERS A-Z + UMLAUTS */}
      {subTab === "letters" && (
        <LummeoCard padding="md" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setLetterFilter("all")}
                className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                  letterFilter === "all"
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                }`}
              >
                Barchasi ({A0_ALPHABET.length})
              </button>
              <button
                type="button"
                onClick={() => setLetterFilter("special")}
                style={LATIN_EXT_FONT}
                className={`min-h-[44px] rounded-xl border px-3.5 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                  letterFilter === "special"
                    ? "border-[#F59E0B] bg-[#F59E0B] text-[#100F26]"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                }`}
              >
                Maxsus harflar (ä, ö, ü, {"\u00DF"})
              </button>
            </div>
            <span className="text-xs font-medium text-[var(--lm-ink-muted)]">
              Harfga bosing — sekin eshitiladi
            </span>
          </div>

          <div
            className={`grid gap-2 ${
              letterFilter === "special"
                ? "grid-cols-4"
                : "grid-cols-5 sm:grid-cols-6"
            }`}
          >
            {filteredLetters.map((item) => {
              const active = selectedLetter.letter === item.letter;
              return (
                <button
                  key={item.letter}
                  type="button"
                  style={LATIN_EXT_FONT}
                  onClick={() => {
                    setSelectedLetter(item);
                    playGermanAudio(item.exampleDe, "slow");
                  }}
                  className={`flex min-h-[48px] flex-col items-center justify-center rounded-[12px] border border-b-2 px-1 py-1 text-sm font-bold transition-transform active:translate-y-[1px] cursor-pointer touch-manipulation ${
                    active
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                      : item.special
                        ? "border-[#F59E0B] bg-[#FFFBEB] text-[#875007] dark:bg-[#3F2D16] dark:text-[#FCD34D]"
                        : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                  }`}
                >
                  <span>{item.letter}</span>
                  <span
                    className={`text-[10px] font-semibold leading-none ${
                      active ? "text-white/85" : "text-[var(--lm-ink-muted)]"
                    }`}
                  >
                    {item.uzbekSound.split(" ")[0]}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Detailed Inspector for Selected Letter */}
          <div className="space-y-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <button
                  type="button"
                  aria-label={`${selectedLetter.exampleDe} talaffuzini eshitish`}
                  onClick={() =>
                    playGermanAudio(selectedLetter.exampleDe, "slow")
                  }
                  style={LATIN_EXT_FONT}
                  className="grid size-14 shrink-0 place-items-center rounded-2xl bg-[var(--lm-primary)] text-xl font-extrabold text-white hover:bg-[var(--lm-primary-hover)] cursor-pointer touch-manipulation"
                >
                  {selectedLetter.letter}
                </button>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-bold text-[var(--lm-ink)]">
                      Tovushi:{" "}
                      <span className="text-[var(--lm-primary)]">
                        {selectedLetter.uzbekSound}
                      </span>
                    </p>
                    {selectedLetter.ipa && (
                      <span className="rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--lm-ink-muted)]">
                        {selectedLetter.ipa}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--lm-ink-secondary)]">
                    <strong className="text-[var(--lm-ink)]">Artikulyatsiya:</strong>{" "}
                    {selectedLetter.mouthTipUz}
                  </p>
                  <p className="text-xs font-semibold text-[var(--lm-ink)]">
                    Misol:{" "}
                    <span className="text-[var(--lm-primary)]">
                      {selectedLetter.exampleDe}
                    </span>{" "}
                    — {selectedLetter.exampleUz}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <LummeoButton
                  size="sm"
                  variant="secondary"
                  onClick={() =>
                    playGermanAudio(selectedLetter.exampleDe, "normal")
                  }
                >
                  <LummeoIcon name="volume" className="size-4" />
                  1x
                </LummeoButton>
                <LummeoButton
                  size="sm"
                  variant="amber"
                  onClick={() =>
                    playGermanAudio(selectedLetter.exampleDe, "slow")
                  }
                >
                  <LummeoIcon name="slow" className="size-4" />
                  0.75x
                </LummeoButton>
              </div>
            </div>

            {selectedLetter.pitfallUz && (
              <div className="rounded-xl border border-[#F59E0B]/40 bg-[var(--lm-amber-soft)] px-3 py-2 text-xs font-medium text-[var(--lm-ink)]">
                <span className="font-extrabold text-[#875007] dark:text-[#FCD34D]">
                  Diqqat (N1/N2 eslatma):{" "}
                </span>
                {selectedLetter.pitfallUz}
              </div>
            )}
          </div>
        </LummeoCard>
      )}

      {/* TAB 2: DIPHTHONGS & DIGRAPHS */}
      {subTab === "combos" && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `Barchasi (${A0_PHONETIC_COMBINATIONS.length})` },
                { id: "diftong", label: "Diftonglar (ei, ie, eu, au)" },
                { id: "undosh", label: "Undosh birikmalari (sch, ch, sp, st, z)" },
                { id: "chozish", label: "Cho‘zish (h)" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setComboFilter(f.id)}
                className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                  comboFilter === f.id
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredCombos.map((item) => (
              <LummeoCard key={item.id} padding="md" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span
                      style={LATIN_EXT_FONT}
                      className="inline-flex min-h-[40px] min-w-[56px] items-center justify-center rounded-xl bg-[var(--lm-primary-soft)] px-2.5 font-display text-base font-extrabold text-[var(--lm-primary)]"
                    >
                      {item.combo}
                    </span>
                    <div>
                      <p className="text-sm font-extrabold text-[var(--lm-ink)]">
                        = {item.uzbekSound}
                      </p>
                      <p className="font-mono text-[11px] text-[var(--lm-ink-muted)]">
                        IPA: {item.ipa}
                      </p>
                    </div>
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[var(--lm-ink-secondary)]">
                  {item.ruleUz}
                </p>

                <div className="rounded-xl border border-[#F59E0B]/35 bg-[var(--lm-amber-soft)] px-3 py-2 text-[11px] font-medium text-[var(--lm-ink)]">
                  <strong className="text-[#875007] dark:text-[#FCD34D]">
                    Xatodan saqlaning:{" "}
                  </strong>
                  {item.pitfallUz}
                </div>

                <div className="grid gap-2">
                  {item.examples.map((ex) => (
                    <button
                      key={ex.de}
                      type="button"
                      onClick={() => playGermanAudio(ex.de, "slow")}
                      className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 py-2 text-left hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                    >
                      <div className="min-w-0">
                        <span
                          style={LATIN_EXT_FONT}
                          className="text-sm font-bold text-[var(--lm-ink)]"
                        >
                          {ex.de}
                        </span>
                        <span className="ml-2 font-mono text-xs text-[var(--lm-primary)]">
                          [{ex.readingUz}]
                        </span>
                        <p className="text-[11px] text-[var(--lm-ink-muted)]">
                          {ex.uz}
                        </p>
                      </div>
                      <LummeoIcon
                        name="volume"
                        className="size-4 shrink-0 text-[var(--lm-primary)]"
                      />
                    </button>
                  ))}
                </div>
              </LummeoCard>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: EXPANDED SOUND QUIZ */}
      {subTab === "quiz" && (
        <LummeoCard padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Badge tone="indigo">
                Savol {quizIdx + 1} / {A0_SOUND_QUIZ_ITEMS.length}
              </Badge>
              <h3 className="mt-1 font-display text-base font-bold text-[var(--lm-ink)]">
                Audioni eshiting va qaysi harf/birikma ekanini toping
              </h3>
            </div>
            <span className="rounded-full bg-[var(--lm-success-soft)] px-3 py-1 text-xs font-extrabold text-[var(--lm-success)]">
              To‘g‘ri: {quizSolvedCount}
            </span>
          </div>

          <div className="flex flex-col items-center gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-5 text-center">
            <p className="text-xs font-semibold text-[var(--lm-ink-secondary)]">
              {activeQuizItem.hintUz}
            </p>
            <div className="flex flex-wrap justify-center gap-2">
              <LummeoButton
                size="md"
                variant="primary"
                onClick={() => playGermanAudio(activeQuizItem.audioWord, "normal")}
              >
                <LummeoIcon name="volume" className="size-4" />
                So‘zni eshitish (1x)
              </LummeoButton>
              <LummeoButton
                size="md"
                variant="amber"
                onClick={() => playGermanAudio(activeQuizItem.audioWord, "slow")}
              >
                <LummeoIcon name="slow" className="size-4" />
                Sekin (0.75x)
              </LummeoButton>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
            {activeQuizItem.options.map((opt) => {
              const isPicked = quizPicked === opt;
              const isCorrectBtn = quizStatus === "correct" && isPicked;
              const isWrongBtn = quizStatus === "wrong" && isPicked;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={quizStatus === "correct"}
                  style={LATIN_EXT_FONT}
                  onClick={() => {
                    setQuizPicked(opt);
                    if (opt === activeQuizItem.answer) {
                      if (quizStatus !== "correct") {
                        setQuizSolvedCount((c) => c + 1);
                      }
                      setQuizStatus("correct");
                    } else {
                      setQuizStatus("wrong");
                    }
                  }}
                  className={`min-h-[52px] rounded-xl border border-b-2 text-base font-extrabold transition-colors cursor-pointer touch-manipulation ${
                    isCorrectBtn
                      ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-success)]"
                      : isWrongBtn
                        ? "border-[var(--lm-danger)] bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]"
                        : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)]"
                  }`}
                >
                  {opt}
                </button>
              );
            })}
          </div>

          {quizStatus === "correct" && (
            <div className="space-y-3">
              <Toast
                tone="success"
                title={`To‘g‘ri! “${activeQuizItem.audioWord}” so‘zida “${activeQuizItem.answer}” bor.`}
                description={activeQuizItem.tip}
              />
              <LummeoButton
                size="md"
                fullWidth
                onClick={() => {
                  const nextIdx = (quizIdx + 1) % A0_SOUND_QUIZ_ITEMS.length;
                  setQuizIdx(nextIdx);
                  setQuizPicked(null);
                  setQuizStatus("idle");
                  playGermanAudio(
                    A0_SOUND_QUIZ_ITEMS[nextIdx].audioWord,
                    "slow",
                  );
                }}
              >
                Keyingi tovush mashqi →
              </LummeoButton>
            </div>
          )}

          {quizStatus === "wrong" && (
            <Toast
              tone="warning"
              title="Yana bir bor eshiting!"
              description={activeQuizItem.tip}
            />
          )}
        </LummeoCard>
      )}
    </div>
  );
}
