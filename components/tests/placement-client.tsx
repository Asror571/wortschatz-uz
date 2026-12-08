"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { Icon } from "@/components/design/icon";
import { BrandMark } from "@/components/design/brand";
import { LumiMascot, LummeoIcon } from "@/components/lummeo";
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
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";

const PLACEMENT_STORAGE_KEY = "lummeo_placement_last_v1";

export function PlacementTestClient() {
  const [state, setState] = useState<PlacementState>(() =>
    createInitialPlacementState(),
  );
  const [selected, setSelected] = useState<string>("");
  const attemptIdRef = useRef<string>(createAttemptId("place"));

  useEffect(() => {
    const attemptId = attemptIdRef.current;
    trackLummeoEvent(
      {
        name: "mock_started",
        props: {
          kind: "placement",
          test_id: "cefr-placement",
          attempt_id: attemptId,
        },
      },
      { idempotencyKey: `mock_start:placement:${attemptId}` },
    );
    trackEvent("placement_started", {});
  }, []);

  const { catalog, refresh } = useLearning();
  const currentQuestion = state.finished
    ? null
    : selectNextPlacementQuestion(PLACEMENT_POOL, state);

  const result = useMemo(
    () =>
      state.finished || !currentQuestion ? computePlacementResult(state) : null,
    [state, currentQuestion],
  );
  const syncedAttemptRef = useRef<string | null>(null);

  useEffect(() => {
    if (!result) return;
    const attemptId = attemptIdRef.current;
    if (syncedAttemptRef.current === attemptId) return;
    syncedAttemptRef.current = attemptId;
    if (catalog?.user) {
      void fetch("/api/profile/onboarding", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: result.estimatedLevel,
          markCompleted: true,
        }),
      })
        .then(() => refresh())
        .catch(() => {});
    }
    let savedOk = true;
    try {
      window.localStorage.setItem(
        PLACEMENT_STORAGE_KEY,
        JSON.stringify({
          attemptId,
          estimatedLevel: result.estimatedLevel,
          lesenPct: result.lesenPct,
          hoerenPct: result.hoerenPct,
          completedAt: new Date().toISOString(),
        }),
      );
    } catch {
      savedOk = false;
    }

    if (savedOk) {
      const score = Math.round((result.lesenPct + result.hoerenPct) / 2);
      trackLummeoEvent(
        {
          name: "mock_completed",
          props: {
            kind: "placement",
            test_id: "cefr-placement",
            level: result.estimatedLevel,
            estimated_level: result.estimatedLevel,
            score,
            attempt_id: attemptId,
          },
        },
        { idempotencyKey: `mock_done:placement:${attemptId}` },
      );
      trackEvent(
        "placement_completed",
        {
          estimated_level: result.estimatedLevel,
          lesen_pct: result.lesenPct,
          hoeren_pct: result.hoerenPct,
          early_stopped_a0: state.earlyStoppedToA0,
        },
        { idempotencyKey: `placement_legacy:${attemptId}` },
      );
    } else {
      trackAnalyticsFailure("placement", "placement_save_failed", {
        test_id: "cefr-placement",
        kind: "placement",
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
    const nextAttempt = createAttemptId("place");
    attemptIdRef.current = nextAttempt;
    setState(createInitialPlacementState());
    setSelected("");
    trackLummeoEvent(
      {
        name: "mock_started",
        props: {
          kind: "placement",
          test_id: "cefr-placement",
          attempt_id: nextAttempt,
        },
      },
      { idempotencyKey: `mock_start:placement:${nextAttempt}` },
    );
    trackEvent("placement_started", { retry: true });
  }

  const pct = result
    ? 100
    : Math.round((state.history.length / PLACEMENT_MAX_QUESTIONS) * 100);

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[700px] space-y-5 pb-12">
        <div className="flex items-center gap-3 rounded-2xl border border-[#4338CA]/30 bg-gradient-to-r from-[#171449] via-[#2A2490] to-[#4338CA] px-4 py-3 text-white shadow-md">
          <Link
            href="/mock"
            aria-label="MOCK bo‘limiga qaytish"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors"
          >
            <Icon name="close" className="size-5" />
          </Link>
          <BrandMark className="hidden size-7 shrink-0 sm:block" />
          <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-white/15">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FFE29A] to-white transition-all duration-200"
              style={{ width: `${Math.max(6, pct)}%` }}
            />
          </div>
          <span className="rounded-lg bg-[#0F0D30]/80 px-2.5 py-1 font-mono text-xs font-extrabold text-[#FFE29A] tabular-nums">
            {result
              ? "Tugadi"
              : `${state.history.length + 1}/${PLACEMENT_MAX_QUESTIONS}`}
          </span>
        </div>

        <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-sm sm:p-7">
          {!result && currentQuestion ? (
            <div className="space-y-5">
              <div className="flex items-center justify-between text-xs font-semibold">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1 text-[var(--lm-primary)]">
                  <LummeoIcon
                    name={currentQuestion.skill === "lesen" ? "book" : "headphones"}
                    className="size-3.5"
                  />
                  {currentQuestion.skill === "lesen" ? "Lesen" : "Hören"}
                </span>
              </div>

              <h1 className="font-display text-lg font-bold text-[var(--lm-ink)] sm:text-xl">
                {currentQuestion.promptUz}
              </h1>

              {currentQuestion.passageDe && (
                <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-base leading-relaxed text-[var(--lm-ink)]">
                  {currentQuestion.passageDe}
                </div>
              )}

              {currentQuestion.audioText && (
                <button
                  type="button"
                  onClick={() => playGermanAudio(currentQuestion.audioText!)}
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[var(--lm-primary-soft)] px-5 text-sm font-extrabold text-[var(--lm-primary)] hover:bg-[#4338CA] hover:text-white transition-colors cursor-pointer"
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
                    className={`min-h-[52px] w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition cursor-pointer ${
                      selected === opt
                        ? "border-[#4338CA] bg-[var(--lm-primary-soft)] text-[var(--lm-ink)] ring-2 ring-[#4338CA]/15 dark:border-[#7C76F0] dark:bg-[#5B52EE]/25 dark:text-white"
                        : "border-[var(--line)] bg-[var(--bg)] text-[var(--lm-ink)] hover:border-[#7C76F0]"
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
                  className="min-h-[52px] rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-5 text-sm font-bold text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)] sm:w-40 cursor-pointer"
                >
                  Bilmayman
                </button>
                <button
                  type="button"
                  disabled={!selected}
                  onClick={() => submit(false)}
                  className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] dark:bg-[#5B52EE] dark:hover:bg-[#4338CA] disabled:opacity-45 cursor-pointer"
                >
                  Davom etish
                  <LummeoIcon name="arrowRight" className="size-4" />
                </button>
              </div>
            </div>
          ) : (
            result && (
              <div className="space-y-5 text-center">
                <div className="mx-auto flex flex-col items-center gap-2 rounded-3xl border border-[#7C76F0]/30 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-5 text-white">
                  <LumiMascot
                    pose={result.estimatedLevel === "A0" ? "cheer" : "trophy"}
                    size={76}
                  />
                  <span className="inline-flex rounded-full bg-[#F59E0B] px-4 py-1 text-xs font-extrabold text-[#171449]">
                    TAXMINIY DARAJA: {result.estimatedLevel}
                  </span>
                </div>
                <h1 className="font-display text-2xl font-black text-[var(--lm-ink)]">
                  {result.headlineUz}
                </h1>
                <p className="text-sm text-[var(--lm-ink-secondary)]">
                  {result.messageUz}
                </p>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                    <p className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[var(--lm-ink-muted)]">
                      <LummeoIcon name="book" className="size-3.5 text-[var(--lm-primary)]" />
                      Lesen
                    </p>
                    <p className="mt-1 text-2xl font-black text-[var(--lm-ink)] tabular-nums">
                      {result.lesenPct}%
                    </p>
                  </div>
                  <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                    <p className="inline-flex items-center justify-center gap-1.5 text-xs font-bold text-[var(--lm-ink-muted)]">
                      <LummeoIcon name="headphones" className="size-3.5 text-[var(--lm-primary)]" />
                      Hören
                    </p>
                    <p className="mt-1 text-2xl font-black text-[var(--lm-ink)] tabular-nums">
                      {result.hoerenPct}%
                    </p>
                  </div>
                </div>

                <div className="flex flex-col gap-2.5 pt-2">
                  <Link
                    href={result.recommendedHref}
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] dark:bg-[#5B52EE]"
                  >
                    {result.estimatedLevel === "A0"
                      ? "A0 yo‘lini boshlash"
                      : `${result.estimatedLevel} darslariga o‘tish`}
                    <LummeoIcon name="arrowRight" className="size-4" />
                  </Link>
                  {result.estimatedLevel !== "A0" && (
                    <Link
                      href={`/tests/cefr/${result.estimatedLevel.toLowerCase()}-set-1`}
                      className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-2xl border-2 border-[#4338CA]/30 bg-[var(--lm-primary-soft)] px-5 text-sm font-extrabold text-[var(--lm-primary)]"
                    >
                      <LummeoIcon name="pen" className="size-4" />
                      4 ko‘nikmali to‘liq testni topshirish
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={restart}
                    className="min-h-11 text-sm font-bold text-[var(--lm-ink-muted)] hover:text-[var(--lm-ink)] cursor-pointer"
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
