"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { LumiMascot } from "@/components/lummeo";
import {
  A0ExerciseCard,
  playGermanAudio,
  type ExerciseResult,
} from "@/components/a0/exercises";
import { A0_UNITS, getLessonBySlug } from "@/lib/a0/curriculum";
import {
  enqueueReviewItems,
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

type Stage = "intro" | "items" | "explain" | "exercises" | "summary";

const ARTICLE_BADGE: Record<"der" | "die" | "das", string> = {
  der: "bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]",
  die: "bg-[#FFF1F2] text-[#BE123C] border-[#FECDD3]",
  das: "bg-[#F0FDF4] text-[#15803D] border-[#BBF7D0]",
};

export function A0LessonPlayer({
  unitSlug,
  lessonSlug,
}: {
  unitSlug: string;
  lessonSlug: string;
}) {
  const found = getLessonBySlug(unitSlug, lessonSlug);
  const [stage, setStage] = useState<Stage>("intro");
  const [exIndex, setExIndex] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [unknownCount, setUnknownCount] = useState(0);
  const attemptIdRef = useRef<string>(createAttemptId("a0u"));

  function startExercises() {
    if (!found) return;
    const lessonKey = `${unitSlug}:${lessonSlug}`;
    const attemptId = attemptIdRef.current;
    trackLummeoEvent(
      {
        name: "lesson_started",
        props: {
          lesson_id: lessonKey,
          level: "A0",
          unit_id: unitSlug,
          attempt_id: attemptId,
        },
      },
      { idempotencyKey: `lesson_start:${lessonKey}:${attemptId}` },
    );
    trackEvent("a0_lesson_started", {
      unit_slug: unitSlug,
      lesson_slug: lessonSlug,
    });
    setStage("exercises");
  }

  if (!found) {
    return (
      <Shell immersive>
        <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h1 className="text-xl font-black text-[var(--text)]">
            Dars topilmadi
          </h1>
          <p className="mt-2 text-sm text-[var(--muted)]">
            Bu dars hali mavjud emas yoki manzil noto‘g‘ri.
          </p>
          <Link
            href="/a0"
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white"
          >
            A0 xaritasiga qaytish
          </Link>
        </div>
      </Shell>
    );
  }

  const { unit, lesson } = found;
  const totalExercises = lesson.exercises.length;
  const progressPct =
    stage === "intro"
      ? 10
      : stage === "items"
        ? 25
        : stage === "explain"
          ? 40
          : stage === "exercises"
            ? 40 +
              Math.round(((exIndex + 1) / Math.max(1, totalExercises)) * 55)
            : 100;

  function finishLesson(finalCorrect: number) {
    const scorePct = Math.round(
      (finalCorrect / Math.max(1, totalExercises)) * 100,
    );
    const current = loadA0Progress();
    const streak = updateStreakWithWeekendFreeze(current);
    const key = `${unit.slug}:${lesson.slug}`;
    const alreadyDone = Boolean(current.completedLessons[key]);
    const xpGain = alreadyDone
      ? Math.round(lesson.xpReward / 2)
      : lesson.xpReward;

    const withCards = enqueueReviewItems(
      current,
      lesson.items.map((item) => ({
        itemKey: item.key,
        german: item.german,
        uzbek: item.uzbek,
        article: item.article,
        emoji: item.emoji,
        sourceUnit: unit.slug,
      })),
    );

    const savedOk = saveA0Progress({
      ...withCards,
      ...streak,
      xp: withCards.xp + xpGain,
      todayMinutes: withCards.todayMinutes + lesson.estimatedMinutes,
      completedLessons: {
        ...withCards.completedLessons,
        [key]: {
          scorePct,
          xpEarned: xpGain,
          completedAt: new Date().toISOString(),
        },
      },
    });

    if (savedOk) {
      const attemptId = attemptIdRef.current;
      trackLummeoEvent(
        {
          name: "lesson_completed",
          props: {
            lesson_id: key,
            level: "A0",
            unit_id: unit.slug,
            attempt_id: attemptId,
            score: scorePct,
            stars: scorePct >= 90 ? 3 : scorePct >= 75 ? 2 : scorePct >= 60 ? 1 : 0,
            offline: typeof navigator !== "undefined" ? !navigator.onLine : false,
          },
        },
        { idempotencyKey: `lesson_completed:${key}:${attemptId}` },
      );
      trackEvent("a0_lesson_completed", {
        unit_slug: unit.slug,
        lesson_slug: lesson.slug,
        score_pct: scorePct,
        xp_earned: xpGain,
      });
    } else {
      trackAnalyticsFailure("lesson", "lesson_save_failed", {
        level: "A0",
        lesson_id: key,
      });
    }
    setStage("summary");
  }

  function handleExerciseDone(res: ExerciseResult) {
    const nextCorrect = correctCount + (res.correct ? 1 : 0);
    setCorrectCount(nextCorrect);
    if (res.usedUnknown) setUnknownCount((u) => u + 1);

    if (exIndex + 1 < totalExercises) {
      setExIndex((i) => i + 1);
    } else {
      finishLesson(nextCorrect);
    }
  }

  // Compute next lesson link
  let nextHref = "/a0";
  let nextTitle = "A0 xaritasiga qaytish";
  const uIdx = A0_UNITS.findIndex((u) => u.slug === unit.slug);
  const lIdx = unit.lessons.findIndex((l) => l.slug === lesson.slug);
  if (lIdx >= 0 && lIdx + 1 < unit.lessons.length) {
    const nl = unit.lessons[lIdx + 1];
    nextHref = `/a0/${unit.slug}/${nl.slug}`;
    nextTitle = `Keyingi dars: ${nl.titleUz} →`;
  } else if (uIdx >= 0 && uIdx + 1 < A0_UNITS.length) {
    const nu = A0_UNITS[uIdx + 1];
    nextHref = `/a0/${nu.slug}/${nu.lessons[0].slug}`;
    nextTitle = `${nu.unitNumber}-bo‘limga o‘tish →`;
  } else {
    nextHref = "/a0/final-check";
    nextTitle = "8-bo‘lim: A0 Yakuniy tekshiruv →";
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[680px] space-y-5 pb-24">
        {/* Top bar */}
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
              style={{ width: `${progressPct}%` }}
            />
          </div>
          <span className="text-xs font-extrabold text-[var(--lm-ink-muted)]">
            {progressPct}%
          </span>
        </div>

        {/* Main Card */}
        <section className="rounded-3xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-5 shadow-sm sm:p-7">
          {stage === "intro" && (
            <div className="space-y-5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
                {unit.iconEmoji} {unit.unitNumber}-bo‘lim ·{" "}
                {lesson.lessonNumber}-dars · {lesson.estimatedMinutes} daqiqa
              </span>
              <h1 className="text-2xl font-black text-[var(--text)] sm:text-3xl">
                {lesson.titleUz}
              </h1>
              <p className="text-sm font-semibold text-[#4338CA]">
                {lesson.titleDe}
              </p>
              <p className="rounded-2xl bg-[var(--soft)] p-4 text-base text-[var(--text)]">
                {lesson.hookUz}
              </p>
              <button
                type="button"
                onClick={() => setStage("items")}
                className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white shadow-sm hover:bg-[#2A2490]"
              >
                Davom etish →
              </button>
            </div>
          )}

          {stage === "items" && (
            <div className="space-y-5">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#4338CA]">
                  1-qadam · Yangi so‘z va tovushlar
                </p>
                <h2 className="mt-1 text-xl font-black text-[var(--text)]">
                  Tinglang va eslab qoling
                </h2>
              </div>

              <div className="space-y-3">
                {lesson.items.map((item) => (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.emoji && (
                            <span className="text-2xl">{item.emoji}</span>
                          )}
                          <span className="text-lg font-black text-[var(--text)]">
                            {item.german}
                          </span>
                          {item.article && (
                            <span
                              className={`rounded-lg border px-2 py-0.5 text-xs font-extrabold ${ARTICLE_BADGE[item.article]}`}
                            >
                              {item.article}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-[var(--muted)]">
                          {item.uzbek}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => playGermanAudio(item.german)}
                        aria-label={`${item.german} talaffuzini tinglash`}
                        className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[#4338CA] shadow-xs hover:bg-[#4338CA] hover:text-white"
                      >
                        <Icon name="sound" className="size-5" />
                      </button>
                    </div>

                    {item.mouthTipUz && (
                      <p className="mt-2 rounded-xl bg-[var(--surface)] px-3 py-2 text-xs text-[var(--text)]">
                        👄 <strong>Talaffuz siri:</strong> {item.mouthTipUz}
                      </p>
                    )}
                    {item.pitfallUz && (
                      <p className="mt-2 rounded-xl bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900">
                        ⚠️ <strong>O‘zbeklar ko‘p qiladigan xato:</strong>{" "}
                        {item.pitfallUz}
                      </p>
                    )}
                    {item.examples && item.examples.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-2">
                        {item.examples.map((exItem) => (
                          <button
                            key={exItem.de}
                            type="button"
                            onClick={() => playGermanAudio(exItem.de)}
                            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-bold text-[var(--text)] hover:border-[#4338CA]"
                          >
                            <span>🔊 {exItem.de}</span>
                            <span className="text-[var(--muted)]">
                              ({exItem.uz})
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <button
                type="button"
                onClick={() => setStage("explain")}
                className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white shadow-sm hover:bg-[#2A2490]"
              >
                Davom etish →
              </button>
            </div>
          )}

          {stage === "explain" && (
            <div className="space-y-5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                2-qadam · Qisqa qoida
              </p>
              <h2 className="text-xl font-black text-[var(--lm-ink)]">
                Eng muhim tushuntirish
              </h2>
              <div className="rounded-2xl border border-[var(--lm-primary)]/25 bg-[var(--lm-primary-soft)] p-5 text-base leading-relaxed text-[var(--lm-ink)]">
                {lesson.explanationUz}
              </div>
              <button
                type="button"
                onClick={startExercises}
                className="min-h-[54px] w-full rounded-2xl bg-[var(--lm-primary)] px-6 text-base font-extrabold text-white shadow-sm hover:bg-[var(--lm-primary-hover)] cursor-pointer"
              >
                Mashqlarni boshlash ({totalExercises} ta) →
              </button>
            </div>
          )}

          {stage === "exercises" && lesson.exercises[exIndex] && (
            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs font-extrabold text-[var(--lm-ink-muted)]">
                <span>
                  Mashq {exIndex + 1} / {totalExercises}
                </span>
                <span>+{lesson.xpReward} XP</span>
              </div>
              <A0ExerciseCard
                key={lesson.exercises[exIndex].id}
                exercise={lesson.exercises[exIndex]}
                nextAudioText={lesson.exercises[exIndex + 1]?.audioText}
                onComplete={handleExerciseDone}
              />
            </div>
          )}

          {stage === "summary" && (
            <div className="flex flex-col items-center space-y-5 text-center">
              <LumiMascot pose="trophy" size={104} />
              <h2 className="text-2xl font-black text-[var(--lm-ink)]">
                Dars yakunlandi!
              </h2>
              <p className="text-sm text-[var(--lm-ink-secondary)]">
                Yangi so‘zlar avtomatik ravishda kunlik{" "}
                <strong>Takrorlash</strong> navbatiga qo‘shildi.
              </p>
              <div className="grid w-full grid-cols-3 gap-3">
                <div className="rounded-2xl bg-[var(--lm-surface-muted)] p-3">
                  <p className="text-xl font-black text-[var(--lm-primary)]">
                    +{lesson.xpReward} XP
                  </p>
                  <p className="text-xs text-[var(--lm-ink-muted)]">Tajriba</p>
                </div>
                <div className="rounded-2xl bg-[var(--lm-surface-muted)] p-3">
                  <p className="text-xl font-black text-[var(--lm-success)]">
                    {Math.round(
                      (correctCount / Math.max(1, totalExercises)) * 100,
                    )}
                    %
                  </p>
                  <p className="text-xs text-[var(--lm-ink-muted)]">Aniqlik</p>
                </div>
                <div className="rounded-2xl bg-[var(--lm-surface-muted)] p-3">
                  <p className="text-xl font-black text-[var(--lm-ink)]">
                    {lesson.items.length} ta
                  </p>
                  <p className="text-xs text-[var(--lm-ink-muted)]">
                    Takrorlashga
                  </p>
                </div>
              </div>
              {unknownCount > 0 && (
                <p className="text-xs text-[var(--lm-ink-muted)]">
                  {unknownCount} ta savolda &ldquo;Bilmayman&rdquo; bosildi — bu
                  so‘zlar tez orada qayta ko‘rsatiladi.
                </p>
              )}
              <div className="flex w-full flex-col gap-2.5 pt-2 sm:flex-row">
                <Link
                  href="/a0"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-5 text-sm font-bold text-[var(--lm-ink)] sm:w-44"
                >
                  A0 xaritasi
                </Link>
                <Link
                  href={nextHref}
                  className="inline-flex min-h-[52px] flex-1 items-center justify-center rounded-2xl bg-[var(--lm-primary)] px-6 text-base font-extrabold text-white hover:bg-[var(--lm-primary-hover)]"
                >
                  {nextTitle}
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
