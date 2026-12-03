"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { playGermanAudio } from "@/components/a0/exercises";
import { PLACEMENT_POOL } from "@/lib/cefr-tests/bank";
import {
  advancePlacement,
  computePlacementResult,
  createInitialPlacementState,
  PLACEMENT_MAX_QUESTIONS,
  selectNextPlacementQuestion,
  type PlacementState,
} from "@/lib/cefr-tests/placement";
import { trackEvent } from "@/lib/analytics/events";

export function PlacementTestClient() {
  const [state, setState] = useState<PlacementState>(() =>
    createInitialPlacementState(),
  );
  const [selected, setSelected] = useState<string>("");

  useEffect(() => {
    trackEvent("placement_started", {});
  }, []);

  const currentQuestion = state.finished
    ? null
    : selectNextPlacementQuestion(PLACEMENT_POOL, state);

  const result =
    state.finished || !currentQuestion ? computePlacementResult(state) : null;

  useEffect(() => {
    if (result) {
      trackEvent("placement_completed", {
        estimated_level: result.estimatedLevel,
        lesen_pct: result.lesenPct,
        hoeren_pct: result.hoerenPct,
        early_stopped_a0: state.earlyStoppedToA0,
      });
    }
  }, [result, state.earlyStoppedToA0]);

  function submit(isUnknown: boolean) {
    if (!currentQuestion) return;
    const isCorrect = !isUnknown && selected === currentQuestion.correctAnswer;
    const next = advancePlacement(state, {
      questionId: currentQuestion.id,
      level: currentQuestion.level,
      skill: currentQuestion.skill,
      correct: isCorrect,
      isUnknown,
    });
    setState(next);
    setSelected("");
  }

  function restart() {
    setState(createInitialPlacementState());
    setSelected("");
    trackEvent("placement_started", { retry: true });
  }

  const pct = result
    ? 100
    : Math.round((state.history.length / PLACEMENT_MAX_QUESTIONS) * 100);

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[680px] space-y-5 pb-12">
        <div className="flex items-center gap-3">
          <Link
            href="/tests"
            aria-label="Testlar sahifasiga qaytish"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface)] text-[var(--text)]"
          >
            <Icon name="close" className="size-5" />
          </Link>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--soft)]">
            <div
              className="h-full rounded-full bg-[#4338CA] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-[var(--muted)]">
            {result
              ? "Tugadi"
              : `${state.history.length + 1}/${PLACEMENT_MAX_QUESTIONS}`}
          </span>
        </div>

        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-7">
          {!result && currentQuestion ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-extrabold">
                <span className="rounded-full bg-[#F3F2FF] px-3 py-1 text-[#4338CA]">
                  🧭 Darajamni aniqlash ·{" "}
                  {currentQuestion.skill === "lesen" ? "📖 Lesen" : "🎧 Hören"}
                </span>
                <span className="text-[var(--muted)]">Moslashuvchan test</span>
              </div>

              <h1 className="text-lg font-extrabold text-[var(--text)]">
                {currentQuestion.promptUz}
              </h1>

              {currentQuestion.passageDe && (
                <div className="rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4 text-base leading-relaxed text-[var(--text)]">
                  {currentQuestion.passageDe}
                </div>
              )}

              {currentQuestion.audioText && (
                <button
                  type="button"
                  onClick={() => playGermanAudio(currentQuestion.audioText!)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#F3F2FF] px-5 text-sm font-extrabold text-[#4338CA] hover:bg-[#4338CA] hover:text-white"
                >
                  <Icon name="sound" className="size-5" />
                  Audioni tinglash
                </button>
              )}

              <div className="space-y-2.5">
                {currentQuestion.options.map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setSelected(opt)}
                    className={`min-h-[52px] w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition ${
                      selected === opt
                        ? "border-[#4338CA] bg-[#F3F2FF] text-[#17153B]"
                        : "border-[var(--border)] bg-[var(--surface)] text-[var(--text)] hover:border-[#7C76F0]"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={() => submit(true)}
                  className="min-h-[52px] rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-bold text-[var(--muted)] hover:bg-[var(--soft)] sm:w-40"
                >
                  Bilmayman
                </button>
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => submit(false)}
                  className="min-h-[52px] flex-1 rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] disabled:opacity-45"
                >
                  Davom etish →
                </button>
              </div>
            </div>
          ) : (
            result && (
              <div className="space-y-5 text-center">
                <div className="mx-auto flex size-20 items-center justify-center rounded-3xl bg-[#F3F2FF] text-4xl">
                  {result.estimatedLevel === "A0" ? "🌱" : "🎯"}
                </div>
                <span className="inline-flex rounded-full bg-[#F3F2FF] px-4 py-1 text-xs font-extrabold text-[#4338CA]">
                  TAXMINIY DARAJA: {result.estimatedLevel}
                </span>
                <h1 className="text-2xl font-black text-[var(--text)]">
                  {result.headlineUz}
                </h1>
                <p className="text-sm text-[var(--muted)]">
                  {result.messageUz}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-[var(--soft)] p-4">
                    <p className="text-xs font-bold text-[var(--muted)]">
                      📖 Lesen
                    </p>
                    <p className="mt-1 text-2xl font-black text-[var(--text)]">
                      {result.lesenPct}%
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[var(--soft)] p-4">
                    <p className="text-xs font-bold text-[var(--muted)]">
                      🎧 Hören
                    </p>
                    <p className="mt-1 text-2xl font-black text-[var(--text)]">
                      {result.hoerenPct}%
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-2">
                  <Link
                    href={result.recommendedHref}
                    className="inline-flex min-h-[54px] items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490]"
                  >
                    {result.estimatedLevel === "A0"
                      ? "A0 yo‘lini boshlash →"
                      : `${result.estimatedLevel} darslariga o‘tish →`}
                  </Link>
                  {result.estimatedLevel !== "A0" && (
                    <Link
                      href={`/tests/cefr/${result.estimatedLevel.toLowerCase()}-set-1?module=schreiben`}
                      className="inline-flex min-h-[50px] items-center justify-center rounded-2xl border-2 border-[#4338CA]/30 bg-[#F3F2FF] px-5 text-sm font-extrabold text-[#4338CA]"
                    >
                      ✍️ Yozish va gapirishni ham tekshirish
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={restart}
                    className="min-h-11 text-sm font-bold text-[var(--muted)] hover:text-[var(--text)]"
                  >
                    Testni qayta topshirish
                  </button>
                </div>
              </div>
            )
          )}
        </section>
      </div>
    </Shell>
  );
}
