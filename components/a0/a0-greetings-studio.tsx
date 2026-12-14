"use client";

import React, { useMemo, useState } from "react";
import {
  A0_GREETING_CARDS,
  A0_MINI_DIALOGUES,
  type A0GreetingCard,
} from "@/lib/a0/pedagogy-studio-data";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  AnswerOption,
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

type GreetingSubTab = "phrases" | "dialogues";
type PhraseFilter = "all" | A0GreetingCard["category"];

export function A0GreetingsStudio() {
  const [subTab, setSubTab] = useState<GreetingSubTab>("phrases");
  const [filter, setFilter] = useState<PhraseFilter>("all");
  const [activeDlgIdx, setActiveDlgIdx] = useState(0);
  const [showTranslations, setShowTranslations] = useState(true);
  const [pickedQuizIdx, setPickedQuizIdx] = useState<number | null>(null);

  const filteredCards = useMemo(
    () =>
      filter === "all"
        ? A0_GREETING_CARDS
        : A0_GREETING_CARDS.filter((c) => c.category === filter),
    [filter],
  );

  const activeDialogue = A0_MINI_DIALOGUES[activeDlgIdx];
  const quizAnswered = pickedQuizIdx !== null;
  const quizIsCorrect =
    pickedQuizIdx !== null && pickedQuizIdx === activeDialogue.quizCorrectIdx;

  return (
    <div className="space-y-4">
      <LummeoCard padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge tone="indigo">Salomlashuv va Muloqot · A0</Badge>
            <h2 className="mt-1 font-display text-lg font-bold text-[var(--lm-ink)]">
              Salomlashish, xushmuomalalik va jonli mini-dialoglar
            </h2>
          </div>
          <span className="text-xs font-bold text-[var(--lm-primary)]">
            {A0_GREETING_CARDS.length} ibora · {A0_MINI_DIALOGUES.length} dialog
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setSubTab("phrases")}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
              subTab === "phrases"
                ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
            }`}
          >
            Salom va Xushmuomalalik ({A0_GREETING_CARDS.length})
          </button>
          <button
            type="button"
            onClick={() => setSubTab("dialogues")}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
              subTab === "dialogues"
                ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
            }`}
          >
            Mini-Dialoglar va Mashq ({A0_MINI_DIALOGUES.length})
          </button>
        </div>
      </LummeoCard>

      {/* PHRASES VIEW */}
      {subTab === "phrases" && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: "all", label: `Barchasi (${A0_GREETING_CARDS.length})` },
                { id: "vaqt", label: "Kun vaqtiga qarab" },
                { id: "rasmiy", label: "Rasmiy (Sie)" },
                { id: "norasmiy", label: "Norasmiy (du)" },
                { id: "xushmuomalalik", label: "Rahmat va Kechirim" },
              ] as const
            ).map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                  filter === f.id
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {filteredCards.map((card) => (
              <LummeoCard key={card.id} padding="md" className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge
                        tone={
                          card.category === "rasmiy"
                            ? "indigo"
                            : card.category === "vaqt"
                              ? "amber"
                              : "success"
                        }
                      >
                        {card.registerLabel}
                      </Badge>
                      {card.timeHint && (
                        <span className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                          {card.timeHint}
                        </span>
                      )}
                    </div>
                    <h3
                      style={LATIN_EXT_FONT}
                      className="font-display text-lg font-extrabold text-[var(--lm-ink)]"
                    >
                      {card.de}
                    </h3>
                    <p className="text-sm font-bold text-[var(--lm-primary)]">
                      {card.uz}
                    </p>
                  </div>

                  <div className="flex shrink-0 flex-col gap-1.5">
                    <button
                      type="button"
                      aria-label={`${card.de} audiosi`}
                      onClick={() => playGermanAudio(card.de, "normal")}
                      className="grid size-11 min-h-[44px] min-w-[44px] place-items-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer touch-manipulation"
                    >
                      <LummeoIcon name="volume" className="size-4" />
                    </button>
                    <button
                      type="button"
                      aria-label={`${card.de} sekin audiosi`}
                      onClick={() => playGermanAudio(card.de, "slow")}
                      className="grid h-8 min-w-[44px] place-items-center rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[11px] font-bold text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                    >
                      0.75x
                    </button>
                  </div>
                </div>

                <p className="font-mono text-xs text-[var(--lm-ink-muted)]">
                  Talaffuzi: {card.pronunciationUz}
                </p>

                <button
                  type="button"
                  onClick={() => playGermanAudio(card.replyDe, "slow")}
                  className="flex min-h-[44px] w-full items-center justify-between gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 py-2 text-left hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                >
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                      Odatiy javobi
                    </p>
                    <p
                      style={LATIN_EXT_FONT}
                      className="text-xs font-bold text-[var(--lm-ink)]"
                    >
                      {card.replyDe}
                    </p>
                    <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                      {card.replyUz}
                    </p>
                  </div>
                  <LummeoIcon
                    name="volume"
                    className="size-4 shrink-0 text-[var(--lm-primary)]"
                  />
                </button>

                <div className="rounded-xl border border-[#F59E0B]/35 bg-[var(--lm-amber-soft)] px-3 py-2 text-[11px] font-medium text-[var(--lm-ink)]">
                  {card.tipUz}
                </div>
              </LummeoCard>
            ))}
          </div>
        </div>
      )}

      {/* DIALOGUES VIEW */}
      {subTab === "dialogues" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {A0_MINI_DIALOGUES.map((dlg, idx) => {
              const active = activeDlgIdx === idx;
              return (
                <button
                  key={dlg.id}
                  type="button"
                  onClick={() => {
                    setActiveDlgIdx(idx);
                    setPickedQuizIdx(null);
                  }}
                  className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                    active
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  {dlg.titleUz}
                </button>
              );
            })}
          </div>

          <LummeoCard padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <Badge
                  tone={
                    activeDialogue.register === "Rasmiy (Sie)"
                      ? "indigo"
                      : activeDialogue.register === "Norasmiy (du)"
                        ? "success"
                        : "amber"
                  }
                >
                  {activeDialogue.register}
                </Badge>
                <h3 className="mt-1 font-display text-lg font-bold text-[var(--lm-ink)]">
                  {activeDialogue.titleUz}
                </h3>
                <p className="text-xs text-[var(--lm-ink-secondary)]">
                  {activeDialogue.subtitleUz}
                </p>
              </div>
              <LummeoButton
                size="sm"
                variant="secondary"
                onClick={() => setShowTranslations((s) => !s)}
              >
                {showTranslations ? "Tarjimani yashirish" : "Tarjimani ko‘rish"}
              </LummeoButton>
            </div>

            <div className="space-y-2.5">
              {activeDialogue.lines.map((line, idx) => {
                const isEven = idx % 2 === 0;
                return (
                  <div
                    key={`${activeDialogue.id}-${idx}`}
                    className={`rounded-[16px] border p-3.5 ${
                      isEven
                        ? "border-[var(--lm-border)] bg-[var(--lm-surface-muted)]"
                        : "border-[var(--lm-primary)]/25 bg-[var(--lm-primary-soft)]/55"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0 space-y-1">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                          {line.speaker}
                        </p>
                        <p
                          style={LATIN_EXT_FONT}
                          className="text-sm font-bold leading-snug text-[var(--lm-ink)]"
                        >
                          {line.de}
                        </p>
                        <p className="font-mono text-[11px] text-[var(--lm-ink-muted)]">
                          {line.pronunciationUz}
                        </p>
                        {showTranslations && (
                          <p className="text-xs font-medium text-[var(--lm-ink-secondary)]">
                            {line.uz}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 gap-1.5">
                        <button
                          type="button"
                          aria-label={`${line.speaker} gapini eshitish`}
                          onClick={() => playGermanAudio(line.de, "normal")}
                          className="grid size-10 min-h-[44px] min-w-[44px] place-items-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer touch-manipulation"
                        >
                          <LummeoIcon name="volume" className="size-4" />
                        </button>
                        <button
                          type="button"
                          aria-label={`${line.speaker} gapini sekin eshitish`}
                          onClick={() => playGermanAudio(line.de, "slow")}
                          className="grid h-11 px-2.5 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-xs font-bold text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                        >
                          0.75x
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Interactive Roleplay Check inside Dialogue */}
            <div className="space-y-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-4">
              <Badge tone="amber">Suhbat mashqi</Badge>
              <p className="text-sm font-bold text-[var(--lm-ink)]">
                {activeDialogue.quizPromptUz}
              </p>
              <div className="grid gap-2">
                {activeDialogue.quizOptions.map((opt, idx) => {
                  const isCorrectOpt =
                    quizAnswered && idx === activeDialogue.quizCorrectIdx;
                  const isWrongOpt =
                    quizAnswered &&
                    pickedQuizIdx === idx &&
                    idx !== activeDialogue.quizCorrectIdx;
                  return (
                    <AnswerOption
                      key={opt}
                      title={opt}
                      indexLabel={String.fromCharCode(65 + idx)}
                      state={
                        isCorrectOpt
                          ? "correct"
                          : isWrongOpt
                            ? "wrong"
                            : pickedQuizIdx === idx
                              ? "selected"
                              : "default"
                      }
                      onClick={() => {
                        setPickedQuizIdx(idx);
                        playGermanAudio(opt, "normal");
                      }}
                    />
                  );
                })}
              </div>

              {quizAnswered && (
                <Toast
                  tone={quizIsCorrect ? "success" : "warning"}
                  title={
                    quizIsCorrect
                      ? "Barakalla! Eng tabiiy va to‘g‘ri javob."
                      : "Qayta o‘ylab ko‘ring — muloqot ohangiga e’tibor bering!"
                  }
                  description={activeDialogue.quizWhyUz}
                />
              )}
            </div>
          </LummeoCard>
        </div>
      )}
    </div>
  );
}
