"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import { useOptionalLearning } from "@/components/learning/provider";
import type {
  LessonActivityConfig,
  RoadmapLesson,
} from "@/lib/roadmap/curriculum";
import {
  clearAutosavedSession,
  flushPendingLessonEvents,
  loadAutosavedSession,
  saveAutosavedSession,
  saveLessonCompletionLocal,
} from "@/lib/roadmap/progress-store";
import {
  LESSON_PASS_THRESHOLD,
  calculateLessonXp,
  calculateStars,
  isLessonPassed,
} from "@/packages/gamification";
import {
  enqueueWrongWordsForSrs,
  recordLearningActivity,
} from "@/lib/retention/streak-xp-srs";
import { detectAnalyticsPlatform } from "@/lib/analytics/campaign";
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";
import {
  ArticleChip,
  Badge,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  Modal,
  ProgressBar,
  Toast,
} from "@/components/lummeo";
import { ActivityRenderer, type ActivityOutcome } from "./activities";

export function LessonRunner({ lesson }: { lesson: RoadmapLesson }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const learning = useOptionalLearning();
  const dirsParam = searchParams.get("dirs") ?? "lesen,hoeren";
  const includeEssay = searchParams.get("essay") === "1";
  const attemptIdRef = useRef<string>(createAttemptId("les"));

  const activeSequence = useMemo<LessonActivityConfig[]>(() => {
    const dirs = dirsParam.split(",");
    return lesson.activities.filter((act) => {
      if (act.type === "essay") return includeEssay;
      if (act.type === "reading" && !dirs.includes("lesen")) return false;
      if (
        (act.type === "listening" || act.type === "quiz_listening") &&
        !dirs.includes("hoeren")
      ) {
        return false;
      }
      return true;
    });
  }, [lesson.activities, dirsParam, includeEssay]);

  const [activityIdx, setActivityIdx] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [wrongWordIds, setWrongWordIds] = useState<string[]>([]);
  const [startedAtMs, setStartedAtMs] = useState<number>(() => Date.now());
  const [elapsedSec, setElapsedSec] = useState(1);
  const [finished, setFinished] = useState(false);
  const [exitModalOpen, setExitModalOpen] = useState(false);
  const [resumedBanner, setResumedBanner] = useState(false);
  const [mistakePracticeMode, setMistakePracticeMode] = useState(false);

  // Resume interrupted session if autosaved state exists + log lesson_started
  useEffect(() => {
    const attemptId = attemptIdRef.current;
    trackLummeoEvent(
      {
        name: "lesson_started",
        props: {
          lesson_id: lesson.id,
          level: lesson.level,
          unit_id: lesson.unitId,
          attempt_id: attemptId,
        },
      },
      { idempotencyKey: `lesson_start:${lesson.id}:${attemptId}` },
    );
    const saved = loadAutosavedSession(lesson.id);
    if (saved && saved.activityIndex > 0 && saved.activityIndex < activeSequence.length) {
      queueMicrotask(() => {
        setActivityIdx(saved.activityIndex);
        setCorrectCount(saved.correctCount);
        setTotalAnswered(saved.totalAnswered);
        setWrongWordIds(saved.wrongWordIds);
        setStartedAtMs(saved.startedAtMs);
        setResumedBanner(true);
      });
    }
  }, [lesson.id, lesson.level, lesson.unitId, activeSequence.length]);

  const currentActivity = activeSequence[activityIdx];

  function handleMistakePracticeComplete(outcome: ActivityOutcome) {
    setWrongWordIds(outcome.wrongWordIds);
    setMistakePracticeMode(false);
    setFinished(true);
  }

  function handleActivityComplete(outcome: ActivityOutcome) {
    const nextCorrect = correctCount + outcome.correct;
    const nextTotal = totalAnswered + outcome.total;
    const nextWrongs = Array.from(
      new Set([...wrongWordIds, ...outcome.wrongWordIds]),
    );

    setCorrectCount(nextCorrect);
    setTotalAnswered(nextTotal);
    setWrongWordIds(nextWrongs);

    if (currentActivity) {
      trackLummeoEvent({
        name: "exercise_answered",
        props: {
          lesson_id: lesson.id,
          activity_type: currentActivity.type,
          correct: outcome.correct,
          total: outcome.total,
        },
      });
    }

    if (activityIdx + 1 < activeSequence.length) {
      const nextIdx = activityIdx + 1;
      setActivityIdx(nextIdx);
      // Autosave session state after every completed step
      saveAutosavedSession({
        lessonId: lesson.id,
        activityIndex: nextIdx,
        correctCount: nextCorrect,
        totalAnswered: nextTotal,
        wrongWordIds: nextWrongs,
        startedAtMs,
        updatedAt: new Date().toISOString(),
      });
    } else {
      // Lesson finished -> compute XP + stars + save locally + sync idempotently
      const accuracy =
        nextTotal > 0 ? Math.round((nextCorrect / nextTotal) * 100) : 100;
      const lessonPassed = isLessonPassed(accuracy);
      const stars = calculateStars(accuracy);
      const xp = calculateLessonXp({
        correctAnswers: nextCorrect,
        totalQuestions: Math.max(1, nextTotal),
        activityKind: "lesson",
      });
      const localSave = saveLessonCompletionLocal(
        lesson.id,
        accuracy,
        stars,
        xp.cappedTotal,
      );
      const isOnline = typeof navigator !== "undefined" ? navigator.onLine : true;
      const isSignedIn = Boolean(learning?.catalog?.user?.id);
      const retention = recordLearningActivity({
        xpEarned: xp.cappedTotal,
        lessonIncrement: lessonPassed ? 1 : 0,
        syncRemote: !(isSignedIn && isOnline),
      });
      const completionKey = `lesson_completed:${localSave.event.clientEventId}`;

      const emitCompleted = () => {
        trackLummeoEvent(
          {
            name: "lesson_completed",
            props: {
              lesson_id: lesson.id,
              level: lesson.level,
              unit_id: lesson.unitId,
              attempt_id: localSave.event.clientEventId,
              score: accuracy,
              stars,
              offline: !isOnline,
            },
          },
          { idempotencyKey: completionKey },
        );
        trackLummeoEvent(
          {
            name: "streak_continued",
            props: {
              streak_days: retention.streak,
              freeze_used: retention.lastFreezeUsedOn === retention.todayDate,
            },
          },
          { idempotencyKey: `streak:${retention.todayDate}:${retention.streak}` },
        );
      };

      if (!localSave.savedOk) {
        trackAnalyticsFailure("lesson", "lesson_save_failed", {
          level: lesson.level,
          lesson_id: lesson.id,
        });
      } else if (!isSignedIn || !isOnline) {
        emitCompleted();
      } else {
        void flushPendingLessonEvents({
          level: lesson.level,
          platform: detectAnalyticsPlatform(),
        }).then((syncedCount) => {
          if (syncedCount > 0) {
            emitCompleted();
          } else {
            trackAnalyticsFailure("lesson", "lesson_server_sync_failed", {
              level: lesson.level,
              lesson_id: lesson.id,
            });
          }
        });
      }

      const missedItems = lesson.words.filter((w) => nextWrongs.includes(w.id));
      enqueueWrongWordsForSrs(missedItems);
      clearAutosavedSession(lesson.id);
      setElapsedSec(Math.max(1, Math.round((Date.now() - startedAtMs) / 1000)));
      setFinished(true);
    }
  }

  const accuracy =
    totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 100;
  const stars = calculateStars(accuracy);
  const passed = isLessonPassed(accuracy);
  const xpBreakdown = calculateLessonXp({
    correctAnswers: correctCount,
    totalQuestions: Math.max(1, totalAnswered),
    activityKind: "lesson",
  });
  const wrongWords = lesson.words.filter((w) => wrongWordIds.includes(w.id));

  if (mistakePracticeMode && wrongWords.length > 0) {
    return (
      <Shell immersive>
        <div className="mx-auto max-w-xl space-y-5 pb-12">
          <div className="flex items-center justify-between gap-2">
            <Badge tone="amber">🔁 Xatolarni takrorlash ({wrongWords.length} so‘z)</Badge>
            <button
              type="button"
              onClick={() => {
                setMistakePracticeMode(false);
                setFinished(true);
              }}
              className="min-h-[44px] rounded-xl px-3 text-sm font-bold text-[var(--lm-ink-muted)] cursor-pointer"
            >
              Yopish
            </button>
          </div>
          <ActivityRenderer
            activity={{
              id: "mistakes-mini",
              type: "quiz_de_uz",
              titleUz: "Xatolarni takrorlash",
              required: true,
              config: { questionCount: wrongWords.length },
            }}
            words={wrongWords}
            distractorPool={lesson.words}
            onComplete={handleMistakePracticeComplete}
          />
        </div>
      </Shell>
    );
  }

  if (finished) {
    return (
      <Shell immersive>
        <div className="mx-auto max-w-xl space-y-5 pb-12">
          <LummeoCard padding="lg" className="flex flex-col items-center text-center">
            <LumiMascot
              pose={stars === 3 ? "trophy" : passed ? "cheer" : "think"}
              size={120}
            />
            <p className="mt-3 text-3xl tracking-widest text-[#F59E0B]">
              {"★".repeat(stars)}
              {"☆".repeat(3 - stars)}
            </p>
            <h1 className="mt-2 font-display text-2xl font-bold text-[var(--lm-ink)]">
              {stars === 3
                ? "Mukammal natija!"
                : passed
                  ? "Dars muvaffaqiyatli yakunlandi!"
                  : "Yana bir urinib ko‘ring"}
            </h1>
            <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
              {passed
                ? "Keyingi bo‘lim (keyingi dars) Yo‘l xaritasida ochildi."
                : `Keyingi bo‘limga o‘tish uchun kamida ${LESSON_PASS_THRESHOLD}% natija kerak (hozir: ${accuracy}%).`}
            </p>

            {/* Stats grid */}
            <div className="mt-5 grid w-full grid-cols-3 gap-2.5">
              <div className="rounded-[16px] bg-[var(--lm-primary-soft)] p-3">
                <p className="font-mono text-lg font-bold text-[var(--lm-primary)]">
                  +{xpBreakdown.cappedTotal} XP
                </p>
                <p className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                  Tajriba
                </p>
              </div>
              <div className="rounded-[16px] bg-[var(--lm-success-soft)] p-3">
                <p className="font-mono text-lg font-bold text-[var(--lm-success)]">
                  {accuracy}%
                </p>
                <p className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                  Aniqlik
                </p>
              </div>
              <div className="rounded-[16px] bg-[var(--lm-surface-muted)] p-3">
                <p className="font-mono text-lg font-bold text-[var(--lm-ink)]">
                  {Math.floor(elapsedSec / 60)}:{String(elapsedSec % 60).padStart(2, "0")}
                </p>
                <p className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
                  Vaqt
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-6 flex w-full flex-col gap-2.5">
              {wrongWords.length > 0 && (
                <LummeoButton
                  variant="amber"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    setFinished(false);
                    setMistakePracticeMode(true);
                  }}
                >
                  🔁 Xatolarni takrorlash ({wrongWords.length})
                </LummeoButton>
              )}
              {!passed && (
                <LummeoButton
                  variant="secondary"
                  size="lg"
                  fullWidth
                  onClick={() => {
                    setActivityIdx(0);
                    setCorrectCount(0);
                    setTotalAnswered(0);
                    setWrongWordIds([]);
                    setStartedAtMs(Date.now());
                    setFinished(false);
                  }}
                >
                  🔄 Testni qayta topshirish ({LESSON_PASS_THRESHOLD}%+ kerak)
                </LummeoButton>
              )}
              <LummeoButton
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => router.push(`/roadmap?level=${lesson.level}`)}
              >
                Yo‘l xaritasiga qaytish
              </LummeoButton>
            </div>
          </LummeoCard>

          {/* New words learned */}
          <LummeoCard padding="md" className="space-y-3">
            <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
              Darsdagi so‘zlar ({lesson.words.length})
            </h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {lesson.words.map((w) => (
                <div
                  key={w.id}
                  className="flex items-center justify-between gap-2 rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 py-2"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {w.article ? <ArticleChip article={w.article} size="sm" /> : null}
                    <span className="truncate font-display text-sm font-bold text-[var(--lm-ink)]">
                      {w.lemma}
                    </span>
                  </div>
                  <span className="truncate text-xs text-[var(--lm-ink-secondary)]">
                    {w.translationUz}
                  </span>
                </div>
              ))}
            </div>
          </LummeoCard>
        </div>
      </Shell>
    );
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-xl space-y-5 pb-12">
        {/* Top bar */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            aria-label="Darsdan chiqish"
            onClick={() => setExitModalOpen(true)}
            className="grid size-11 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] text-sm font-bold text-[var(--lm-ink)] cursor-pointer"
          >
            ✕
          </button>
          <ProgressBar
            variant="segmented"
            segments={activeSequence.length}
            value={((activityIdx + 1) / Math.max(1, activeSequence.length)) * 100}
            className="flex-1"
          />
          <span className="font-mono text-xs font-bold text-[var(--lm-ink-muted)]">
            {activityIdx + 1}/{activeSequence.length}
          </span>
        </div>

        {resumedBanner && (
          <Toast
            tone="info"
            title="Oldingi joyingizdan davom ettirildi"
            onDismiss={() => setResumedBanner(false)}
          />
        )}

        {currentActivity && (
          <div key={currentActivity.id}>
            <div className="mb-3 flex items-center justify-between">
              <Badge tone="indigo">{currentActivity.titleUz}</Badge>
              <span className="text-xs font-semibold text-[var(--lm-ink-muted)]">
                {lesson.titleUz}
              </span>
            </div>
            <ActivityRenderer
              activity={currentActivity}
              words={lesson.words}
              onComplete={handleActivityComplete}
            />
          </div>
        )}
      </div>

      {/* Exit confirmation modal */}
      <Modal
        open={exitModalOpen}
        onClose={() => setExitModalOpen(false)}
        title="Darsdan chiqasizmi?"
        description="Jarayoningiz avtomatik saqlangan — keyinroq shu joydan davom ettirishingiz mumkin."
        footer={
          <>
            <LummeoButton variant="ghost" onClick={() => setExitModalOpen(false)}>
              Davom etish
            </LummeoButton>
            <LummeoButton
              variant="destructive"
              onClick={() => router.push("/roadmap")}
            >
              Chiqish
            </LummeoButton>
          </>
        }
      />
    </Shell>
  );
}
