"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { LumiMascot } from "@/components/lummeo";
import { A0ExerciseCard, type ExerciseResult } from "@/components/a0/exercises";
import {
  A0_FINAL_CHECK_QUESTIONS,
  A0_FINAL_PASS_PCT,
  A0_UNITS,
  getUnitBySlug,
} from "@/lib/a0/curriculum";
import {
  loadA0Progress,
  saveA0Progress,
  updateStreakWithWeekendFreeze,
} from "@/lib/a0/srs-queue";
import { trackEvent } from "@/lib/analytics/events";
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";

export function A0FinalCheck() {
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [missedUnits, setMissedUnits] = useState<string[]>([]);
  const [done, setDone] = useState(false);
  const attemptIdRef = useRef<string>(createAttemptId("a0fc"));

  useEffect(() => {
    const attemptId = attemptIdRef.current;
    trackLummeoEvent(
      {
        name: "lesson_started",
        props: {
          lesson_id: "a0-final-check",
          level: "A0",
          unit_id: "unit-8-final-check",
          attempt_id: attemptId,
        },
      },
      { idempotencyKey: `lesson_start:a0-final-check:${attemptId}` },
    );
  }, []);

  const total = A0_FINAL_CHECK_QUESTIONS.length;
  const currentQ = A0_FINAL_CHECK_QUESTIONS[index];
  const pct = done
    ? Math.round((correct / total) * 100)
    : Math.round((index / total) * 100);
  const passed = pct >= A0_FINAL_PASS_PCT;

  function handleAnswer(res: ExerciseResult) {
    const nextCorrect = correct + (res.correct ? 1 : 0);
    const nextMissed = res.correct
      ? missedUnits
      : Array.from(new Set([...missedUnits, currentQ.unitSlug]));

    setCorrect(nextCorrect);
    setMissedUnits(nextMissed);

    if (index + 1 < total) {
      setIndex((i) => i + 1);
    } else {
      const finalPct = Math.round((nextCorrect / total) * 100);
      const isPass = finalPct >= A0_FINAL_PASS_PCT;
      const prev = loadA0Progress();
      const streak = updateStreakWithWeekendFreeze(prev);
      const savedOk = saveA0Progress({
        ...prev,
        ...streak,
        xp: prev.xp + (isPass ? 50 : 15),
        finalCheckPassed: prev.finalCheckPassed || isPass,
        finalCheckBestPct: Math.max(prev.finalCheckBestPct, finalPct),
      });
      if (savedOk) {
        const attemptId = attemptIdRef.current;
        trackLummeoEvent(
          {
            name: "lesson_completed",
            props: {
              lesson_id: "a0-final-check",
              level: "A0",
              unit_id: "unit-8-final-check",
              attempt_id: attemptId,
              score: finalPct,
              stars: isPass ? 3 : finalPct >= 60 ? 2 : 1,
              offline:
                typeof navigator !== "undefined" ? !navigator.onLine : false,
            },
          },
          { idempotencyKey: `lesson_completed:a0-final-check:${attemptId}` },
        );
        trackEvent("a0_lesson_completed", {
          unit_slug: "unit-8-final-check",
          lesson_slug: "a0-final-check",
          score_pct: finalPct,
          passed: isPass,
        });
      } else {
        trackAnalyticsFailure("lesson", "lesson_save_failed", {
          level: "A0",
          lesson_id: "a0-final-check",
        });
      }
      setDone(true);
    }
  }

  function retry() {
    const nextAttempt = createAttemptId("a0fc");
    attemptIdRef.current = nextAttempt;
    setIndex(0);
    setCorrect(0);
    setMissedUnits([]);
    setDone(false);
    trackLummeoEvent(
      {
        name: "lesson_started",
        props: {
          lesson_id: "a0-final-check",
          level: "A0",
          unit_id: "unit-8-final-check",
          attempt_id: nextAttempt,
        },
      },
      { idempotencyKey: `lesson_start:a0-final-check:${nextAttempt}` },
    );
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[680px] space-y-5 pb-24">
        <div className="flex items-center gap-3">
          <Link
            href="/a0"
            aria-label="A0 xaritasiga qaytish"
            className="flex size-11 shrink-0 items-center justify-center rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
          >
            <Icon name="close" className="size-5" />
          </Link>
          <div className="h-3 flex-1 overflow-hidden rounded-full bg-[var(--lm-surface-muted)]">
            <div
              className="h-full rounded-full bg-[var(--lm-primary)] transition-all duration-200"
              style={{ width: `${pct}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-[var(--lm-ink-muted)]">
            {done ? `${total}/${total}` : `${index + 1}/${total}`}
          </span>
        </div>

        <section className="rounded-3xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-sm sm:p-7">
          {!done && currentQ ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-extrabold text-[var(--lm-primary)]">
                <span>
                  {A0_UNITS.length + 1}-bo‘lim · A0 Yakuniy tekshiruv (vaqt
                  chegarasiz)
                </span>
                <span>O‘tish bali: {A0_FINAL_PASS_PCT}%</span>
              </div>
              <A0ExerciseCard
                key={currentQ.id}
                exercise={currentQ}
                nextAudioText={A0_FINAL_CHECK_QUESTIONS[index + 1]?.audioText}
                onComplete={handleAnswer}
              />
            </div>
          ) : (
            <div className="flex flex-col items-center space-y-5 text-center">
              <LumiMascot pose={passed ? "trophy" : "think"} size={104} />
              <h1 className="text-2xl font-black text-[var(--lm-ink)]">
                {passed
                  ? "Tabriklaymiz! A1 yo‘li ochildi!"
                  : "Hali tayyor emas, mana reja"}
              </h1>
              <p className="text-base font-bold text-[var(--lm-primary)]">
                Natija: {correct} / {total} ({pct}%)
              </p>

              {!passed && missedUnits.length > 0 && (
                <div className="w-full rounded-2xl border border-[#F59E0B]/40 bg-[var(--lm-amber-soft)] p-4 text-left">
                  <p className="text-sm font-extrabold text-[var(--lm-ink)]">
                    Qayta ko‘rib chiqish tavsiya etiladigan bo‘limlar:
                  </p>
                  <ul className="mt-2 space-y-2">
                    {missedUnits.map((uSlug) => {
                      const u = getUnitBySlug(uSlug);
                      if (!u) return null;
                      return (
                        <li key={uSlug}>
                          <Link
                            href={`/a0/${u.slug}/${u.lessons[0].slug}`}
                            className="flex min-h-11 items-center justify-between rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3 py-2 text-sm font-bold text-[var(--lm-ink)] hover:border-[var(--lm-primary)]"
                          >
                            <span>
                              {u.unitNumber}-bo‘lim: {u.titleUz}
                            </span>
                            <span className="text-xs text-[var(--lm-primary)]">
                              Takrorlash →
                            </span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="flex w-full flex-col gap-2.5 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={retry}
                  className="min-h-[52px] rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-5 text-sm font-bold text-[var(--lm-ink)] sm:w-44 cursor-pointer"
                >
                  Qayta urinish
                </button>
                <Link
                  href={passed ? "/roadmap" : "/a0"}
                  className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-[var(--lm-primary)] px-6 text-base font-extrabold text-white hover:bg-[var(--lm-primary-hover)]"
                >
                  {passed ? "A1 darajasiga o‘tish →" : "A0 xaritasiga qaytish"}
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
