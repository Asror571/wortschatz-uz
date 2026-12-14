"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  A0_GRAMMAR_DRILLS,
  A0_GRAMMAR_TOPICS,
  type A0GrammarDrill,
} from "@/lib/a0/pedagogy-studio-data";
import { GermanKeyboardBar } from "@/components/search/german-keyboard-bar";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  AnswerOption,
  Badge,
  Input,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Toast,
} from "@/components/lummeo";

const LATIN_EXT_FONT: React.CSSProperties = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Helvetica Neue", Arial, sans-serif',
};

function shuffleDeterministic<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  }
  for (let i = arr.length - 1; i > 0; i--) {
    hash = (hash * 1664525 + 1013904223) >>> 0;
    const j = hash % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function normalizeAnswer(val: string): string {
  return val
    .trim()
    .toLowerCase()
    .replace(/[.,!?‘’'"]/g, "")
    .replace(/\s+/g, " ");
}

type GrammarMode = "rules" | "drills";

export function A0GrammarStudio() {
  const [mode, setMode] = useState<GrammarMode>("rules");
  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    A0_GRAMMAR_TOPICS[0].id,
  );
  const [drillFilterTopicId, setDrillFilterTopicId] = useState<string>("all");
  const [drillIdx, setDrillIdx] = useState(0);
  const [pickedOption, setPickedOption] = useState<string>("");
  const [typedFill, setTypedFill] = useState<string>("");
  const [pickedTokenIndices, setPickedTokenIndices] = useState<number[]>([]);
  const [showHint, setShowHint] = useState(false);
  const [checkedCorrect, setCheckedCorrect] = useState<boolean | null>(null);
  const [solvedIds, setSolvedIds] = useState<string[]>([]);
  const fillInputRef = useRef<HTMLInputElement>(null);

  const activeTopic =
    A0_GRAMMAR_TOPICS.find((t) => t.id === selectedTopicId) ??
    A0_GRAMMAR_TOPICS[0];

  const activeDrills = useMemo(() => {
    if (drillFilterTopicId === "all") return A0_GRAMMAR_DRILLS;
    return A0_GRAMMAR_DRILLS.filter((d) => d.topicId === drillFilterTopicId);
  }, [drillFilterTopicId]);

  const currentDrill: A0GrammarDrill | undefined =
    activeDrills[drillIdx] ?? activeDrills[0];

  const shuffledTokens = useMemo(() => {
    if (!currentDrill?.orderedTokens) return [];
    return shuffleDeterministic(currentDrill.orderedTokens, currentDrill.id);
  }, [currentDrill]);

  const builtSentence = pickedTokenIndices
    .map((idx) => shuffledTokens[idx])
    .join(" ");

  function resetDrillAttempt() {
    setPickedOption("");
    setTypedFill("");
    setPickedTokenIndices([]);
    setShowHint(false);
    setCheckedCorrect(null);
  }

  function insertChar(ch: string) {
    const el = fillInputRef.current;
    if (!el) {
      setTypedFill((prev) => prev + ch);
      return;
    }
    const start = el.selectionStart ?? typedFill.length;
    const end = el.selectionEnd ?? typedFill.length;
    const next = typedFill.slice(0, start) + ch + typedFill.slice(end);
    setTypedFill(next);
    window.requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(start + ch.length, start + ch.length);
    });
  }

  function checkCurrentDrill() {
    if (!currentDrill) return;
    let isCorrect = false;
    if (currentDrill.type === "choice") {
      isCorrect =
        normalizeAnswer(pickedOption) ===
        normalizeAnswer(currentDrill.correctAnswer);
    } else if (currentDrill.type === "fill") {
      const candidate = pickedOption || typedFill;
      const accepted = [
        currentDrill.correctAnswer,
        ...(currentDrill.acceptedAnswers ?? []),
      ].map(normalizeAnswer);
      isCorrect = accepted.includes(normalizeAnswer(candidate));
    } else if (currentDrill.type === "order") {
      isCorrect =
        normalizeAnswer(builtSentence) ===
        normalizeAnswer(currentDrill.correctAnswer);
    }

    setCheckedCorrect(isCorrect);
    playGermanAudio(currentDrill.audioText, "normal");
    if (isCorrect && !solvedIds.includes(currentDrill.id)) {
      setSolvedIds((prev) => [...prev, currentDrill.id]);
    }
  }

  const canCheck = (() => {
    if (!currentDrill || checkedCorrect !== null) return false;
    if (currentDrill.type === "choice") return Boolean(pickedOption);
    if (currentDrill.type === "fill")
      return Boolean(pickedOption || typedFill.trim());
    if (currentDrill.type === "order")
      return pickedTokenIndices.length === shuffledTokens.length;
    return false;
  })();

  return (
    <div className="space-y-4">
      {/* Header Card */}
      <LummeoCard padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge tone="indigo">Grammatika Laboratoriyasi · A0 → A1</Badge>
            <h2 className="mt-1 font-display text-lg font-bold text-[var(--lm-ink)]">
              O‘zbek tili bilan qiyosiy nemis grammatikasi va mashqlar
            </h2>
          </div>
          <span className="rounded-full bg-[var(--lm-success-soft)] px-3 py-1 text-xs font-extrabold text-[var(--lm-success)]">
            Yechilgan: {solvedIds.length}/{A0_GRAMMAR_DRILLS.length}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setMode("rules")}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
              mode === "rules"
                ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
            }`}
          >
            Qoidalar va Jadvallar ({A0_GRAMMAR_TOPICS.length})
          </button>
          <button
            type="button"
            onClick={() => setMode("drills")}
            className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-extrabold transition-colors cursor-pointer touch-manipulation ${
              mode === "drills"
                ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
            }`}
          >
            Amaliy Mashqlar ({A0_GRAMMAR_DRILLS.length})
          </button>
        </div>
      </LummeoCard>

      {/* RULES VIEW */}
      {mode === "rules" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {A0_GRAMMAR_TOPICS.map((topic) => {
              const active = topic.id === activeTopic.id;
              return (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={`min-h-[44px] rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors cursor-pointer touch-manipulation ${
                    active
                      ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:text-[var(--lm-ink)]"
                  }`}
                >
                  {topic.order}. {topic.badge}
                </button>
              );
            })}
          </div>

          <LummeoCard padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div className="space-y-1">
                <Badge tone="amber">
                  {activeTopic.order}-mavzu · {activeTopic.badge}
                </Badge>
                <h3 className="font-display text-xl font-bold text-[var(--lm-ink)]">
                  {activeTopic.titleUz}
                </h3>
                <p className="text-xs font-medium text-[var(--lm-ink-secondary)]">
                  {activeTopic.subtitleUz}
                </p>
              </div>
              <LummeoButton
                size="sm"
                variant="primary"
                onClick={() => {
                  setDrillFilterTopicId(activeTopic.id);
                  setDrillIdx(0);
                  resetDrillAttempt();
                  setMode("drills");
                }}
              >
                <LummeoIcon name="play" className="size-4" />
                Mavzu mashqi
              </LummeoButton>
            </div>

            <div className="rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4 text-sm leading-relaxed text-[var(--lm-ink)]">
              {activeTopic.ruleSummaryUz}
            </div>

            {/* Structured Formula Table */}
            <div className="overflow-hidden rounded-[16px] border border-[var(--lm-border)]">
              <div className="divide-y divide-[var(--lm-border)] bg-[var(--lm-surface)]">
                {activeTopic.formulaRows.map((row, idx) => (
                  <div
                    key={`${activeTopic.id}-row-${idx}`}
                    className="grid gap-2 px-3.5 py-2.5 text-xs sm:grid-cols-3 sm:items-center"
                  >
                    <span className="font-extrabold text-[var(--lm-primary)]">
                      {row.left}
                    </span>
                    <span
                      style={LATIN_EXT_FONT}
                      className="font-bold text-[var(--lm-ink)]"
                    >
                      {row.middle}
                    </span>
                    <span className="text-[var(--lm-ink-secondary)]">
                      {row.right}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pedagogical Trap Alert */}
            <div className="rounded-[16px] border border-[#F59E0B]/40 bg-[var(--lm-amber-soft)] p-3.5">
              <p className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#875007] dark:text-[#FCD34D]">
                <LummeoIcon name="alert" className="size-4" />
                O‘zbek o‘quvchisi ko‘p qiladigan xato:
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--lm-ink)]">
                {activeTopic.pitfallUz}
              </p>
            </div>

            {/* Clickable Audio Examples */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                Jonli misollar (bosing — eshitasiz)
              </p>
              <div className="grid gap-2">
                {activeTopic.examples.map((ex) => (
                  <button
                    key={ex.de}
                    type="button"
                    onClick={() => playGermanAudio(ex.de, "normal")}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3.5 py-2.5 text-left hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                  >
                    <div className="min-w-0">
                      <p
                        style={LATIN_EXT_FONT}
                        className="text-sm font-bold text-[var(--lm-ink)]"
                      >
                        {ex.de}
                      </p>
                      <p className="text-xs text-[var(--lm-ink-secondary)]">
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
            </div>
          </LummeoCard>
        </div>
      )}

      {/* DRILLS VIEW */}
      {mode === "drills" && currentDrill && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setDrillFilterTopicId("all");
                setDrillIdx(0);
                resetDrillAttempt();
              }}
              className={`min-h-[40px] rounded-xl border px-3 text-xs font-bold cursor-pointer touch-manipulation ${
                drillFilterTopicId === "all"
                  ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                  : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
              }`}
            >
              Barcha mashqlar ({A0_GRAMMAR_DRILLS.length})
            </button>
            {A0_GRAMMAR_TOPICS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setDrillFilterTopicId(t.id);
                  setDrillIdx(0);
                  resetDrillAttempt();
                }}
                className={`min-h-[40px] rounded-xl border px-3 text-xs font-bold cursor-pointer touch-manipulation ${
                  drillFilterTopicId === t.id
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                    : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                }`}
              >
                {t.badge}
              </button>
            ))}
          </div>

          <LummeoCard padding="lg" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="indigo">
                Mashq {drillIdx + 1} / {activeDrills.length}
              </Badge>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowHint((h) => !h)}
                  className="inline-flex min-h-[40px] items-center gap-1 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 text-xs font-bold text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] cursor-pointer touch-manipulation"
                >
                  <LummeoIcon name="lightbulb" className="size-4 text-[#F59E0B]" />
                  Yordam
                </button>
                <LummeoButton
                  size="sm"
                  variant="secondary"
                  onClick={() => playGermanAudio(currentDrill.audioText, "slow")}
                >
                  <LummeoIcon name="slow" className="size-4" />
                  Eshitish
                </LummeoButton>
              </div>
            </div>

            <h3 className="font-display text-base font-bold text-[var(--lm-ink)]">
              {currentDrill.promptUz}
            </h3>

            {currentDrill.sentenceDe && (
              <div
                style={LATIN_EXT_FONT}
                className="rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4 text-center text-lg font-extrabold text-[var(--lm-ink)]"
              >
                {currentDrill.sentenceDe}
              </div>
            )}

            {showHint && (
              <div className="rounded-xl border border-[#F59E0B]/40 bg-[var(--lm-amber-soft)] px-3.5 py-2.5 text-xs font-medium text-[var(--lm-ink)]">
                {currentDrill.hintUz}
              </div>
            )}

            {/* TYPE: CHOICE */}
            {currentDrill.type === "choice" && currentDrill.options && (
              <div className="grid gap-2.5">
                {currentDrill.options.map((opt, idx) => {
                  const isSolved = checkedCorrect !== null;
                  const isCorrectOpt =
                    isSolved &&
                    normalizeAnswer(opt) ===
                      normalizeAnswer(currentDrill.correctAnswer);
                  const isWrongOpt =
                    isSolved &&
                    pickedOption === opt &&
                    normalizeAnswer(opt) !==
                      normalizeAnswer(currentDrill.correctAnswer);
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
                            : pickedOption === opt
                              ? "selected"
                              : "default"
                      }
                      disabled={isSolved}
                      onClick={() => {
                        setPickedOption(opt);
                      }}
                    />
                  );
                })}
              </div>
            )}

            {/* TYPE: FILL (Quick options + manual keyboard) */}
            {currentDrill.type === "fill" && (
              <div className="space-y-3">
                {currentDrill.options && (
                  <div className="flex flex-wrap gap-2">
                    {currentDrill.options.map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        disabled={checkedCorrect !== null}
                        onClick={() => {
                          setPickedOption(opt);
                          setTypedFill(opt);
                        }}
                        className={`min-h-[44px] rounded-xl border border-b-2 px-4 text-sm font-bold transition-colors cursor-pointer touch-manipulation ${
                          pickedOption === opt ||
                          normalizeAnswer(typedFill) === normalizeAnswer(opt)
                            ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                            : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
                        }`}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}

                <Input
                  ref={fillInputRef}
                  value={typedFill}
                  disabled={checkedCorrect !== null}
                  onChange={(e) => {
                    setTypedFill(e.target.value);
                    setPickedOption("");
                  }}
                  placeholder="Yoki javobni yozing..."
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && canCheck) {
                      checkCurrentDrill();
                    }
                  }}
                />
                <GermanKeyboardBar
                  onInsert={(ch) => {
                    if (checkedCorrect === null) insertChar(ch);
                  }}
                />
              </div>
            )}

            {/* TYPE: ORDER (Sentence builder) */}
            {currentDrill.type === "order" && (
              <div className="space-y-3">
                <div className="min-h-[60px] rounded-[16px] border-2 border-dashed border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] p-3 flex flex-wrap items-center gap-2">
                  {pickedTokenIndices.length === 0 ? (
                    <span className="text-xs font-medium text-[var(--lm-ink-muted)]">
                      Pastdagi bo‘laklarni V2 tartibda bosing...
                    </span>
                  ) : (
                    pickedTokenIndices.map((tokenIdx, pos) => (
                      <button
                        key={`${tokenIdx}-${pos}`}
                        type="button"
                        disabled={checkedCorrect !== null}
                        onClick={() =>
                          setPickedTokenIndices((prev) =>
                            prev.filter((_, i) => i !== pos),
                          )
                        }
                        className="min-h-[40px] rounded-xl border border-[var(--lm-primary)] bg-[var(--lm-primary)] px-3 py-1 text-sm font-bold text-white cursor-pointer"
                      >
                        {shuffledTokens[tokenIdx]}
                      </button>
                    ))
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {shuffledTokens.map((tok, idx) => {
                    const used = pickedTokenIndices.includes(idx);
                    return (
                      <button
                        key={`${tok}-${idx}`}
                        type="button"
                        disabled={used || checkedCorrect !== null}
                        onClick={() =>
                          setPickedTokenIndices((prev) => [...prev, idx])
                        }
                        className={`min-h-[44px] rounded-xl border border-b-2 px-3.5 py-2 text-sm font-bold transition-colors cursor-pointer touch-manipulation ${
                          used
                            ? "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-muted)] opacity-45"
                            : "border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                        }`}
                      >
                        {tok}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Action / Feedback */}
            {checkedCorrect === null ? (
              <LummeoButton
                size="lg"
                fullWidth
                disabled={!canCheck}
                onClick={checkCurrentDrill}
              >
                Tekshirish
              </LummeoButton>
            ) : (
              <div className="space-y-3">
                <Toast
                  tone={checkedCorrect ? "success" : "error"}
                  title={
                    checkedCorrect
                      ? "Barakalla! To‘g‘ri javob."
                      : `To‘g‘ri javob: ${currentDrill.correctAnswer}`
                  }
                  description={currentDrill.explanationUz}
                />
                <div className="flex gap-2">
                  {!checkedCorrect && (
                    <LummeoButton
                      size="lg"
                      variant="secondary"
                      onClick={resetDrillAttempt}
                    >
                      Qayta urinish
                    </LummeoButton>
                  )}
                  <LummeoButton
                    size="lg"
                    fullWidth
                    onClick={() => {
                      resetDrillAttempt();
                      setDrillIdx((i) => (i + 1) % activeDrills.length);
                    }}
                  >
                    Keyingi mashq →
                  </LummeoButton>
                </div>
              </div>
            )}
          </LummeoCard>
        </div>
      )}
    </div>
  );
}
