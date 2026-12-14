"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { LumiMascot } from "@/components/lummeo";
import { playGermanAudio } from "@/components/a0/exercises";
import {
  getDueReviewCards,
  loadA0Progress,
  saveA0Progress,
  scheduleFsrsCard,
  updateStreakWithWeekendFreeze,
  type FsrsCard,
  type ReviewRating,
} from "@/lib/a0/srs-queue";
import { trackEvent } from "@/lib/analytics/events";
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";

export function A0ReviewSession() {
  const [cards, setCards] = useState<FsrsCard[]>([]);
  const [hydrated, setHydrated] = useState(false);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [goodCount, setGoodCount] = useState(0);
  const attemptIdRef = useRef<string>(createAttemptId("a0rev"));
  const requeuedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    queueMicrotask(() => {
      const state = loadA0Progress();
      const due = getDueReviewCards(state.reviewCards, 10);
      setCards(due);
      setHydrated(true);
      if (due.length > 0) {
        const attemptId = attemptIdRef.current;
        trackLummeoEvent(
          {
            name: "vocabulary_practice_started",
            props: {
              lesson_id: "a0-review",
              level: "A0",
              mode: "fsrs",
              total: due.length,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `vocab_start:a0-review:${attemptId}` },
        );
      }
    });
  }, []);

  function rate(rating: ReviewRating) {
    const currentCard = cards[idx];
    if (!currentCard) return;

    const updatedCard = scheduleFsrsCard(currentCard, rating);
    const state = loadA0Progress();
    const nextCards = {
      ...state.reviewCards,
      [updatedCard.itemKey]: updatedCard,
    };

    const isGood = rating === "good" || rating === "easy";
    const nextGood = goodCount + (isGood ? 1 : 0);
    setGoodCount(nextGood);

    let nextQueue = cards;
    if (rating === "again" && !requeuedKeysRef.current.has(currentCard.itemKey)) {
      requeuedKeysRef.current.add(currentCard.itemKey);
      nextQueue = [...cards, updatedCard];
      setCards(nextQueue);
    }

    if (idx + 1 < nextQueue.length) {
      saveA0Progress({ ...state, reviewCards: nextCards });
      setIdx((i) => i + 1);
      setRevealed(false);
    } else {
      const streak = updateStreakWithWeekendFreeze(state);
      const savedOk = saveA0Progress({
        ...state,
        ...streak,
        xp: state.xp + 15,
        todayMinutes: state.todayMinutes + 3,
        reviewCards: nextCards,
      });
      recordLearningActivity({ xpEarned: 15, lessonIncrement: 0 });
      if (savedOk) {
        const attemptId = attemptIdRef.current;
        const score = Math.round(
          (nextGood / Math.max(1, cards.length)) * 100,
        );
        trackLummeoEvent(
          {
            name: "vocabulary_practice_completed",
            props: {
              lesson_id: "a0-review",
              level: "A0",
              mode: "fsrs",
              score,
              correct: nextGood,
              total: cards.length,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `vocab_done:a0-review:${attemptId}` },
        );
        trackEvent("review_session_completed", {
          cards_reviewed: cards.length,
          good_count: nextGood,
        });
      } else {
        trackAnalyticsFailure("vocabulary_practice", "review_save_failed", {
          level: "A0",
          lesson_id: "a0-review",
        });
      }
      setCompleted(true);
    }
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[600px] space-y-5 pb-24">
        <div className="flex items-center justify-between">
          <Link
            href="/a0"
            aria-label="A0 xaritasiga qaytish"
            className="flex size-11 items-center justify-center rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink)]"
          >
            <Icon name="close" className="size-5" />
          </Link>
          <span className="text-sm font-extrabold text-[var(--lm-ink)]">
            Kunlik Takrorlash (FSRS)
          </span>
          <span className="text-xs font-bold text-[var(--lm-ink-muted)]">
            {cards.length > 0
              ? `${Math.min(idx + 1, cards.length)}/${cards.length}`
              : "0/0"}
          </span>
        </div>

        <section className="rounded-3xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-6 shadow-sm">
          {!hydrated ? (
            <div className="h-48 animate-pulse rounded-2xl bg-[var(--lm-surface-muted)]" />
          ) : cards.length === 0 ? (
            <div className="flex flex-col items-center space-y-4 py-6 text-center">
              <LumiMascot pose="wave" size={96} />
              <h1 className="text-xl font-black text-[var(--lm-ink)]">
                Bugungi takrorlash tayyor!
              </h1>
              <p className="text-sm text-[var(--lm-ink-secondary)]">
                Hozircha navbatda so‘z yo‘q. Chuqurlashtirilgan A0 darsini tugatsangiz, o‘rgangan
                so‘zlaringiz avtomatik shu yerga tushadi.
              </p>
              <Link
                href="/a0"
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-[var(--lm-primary)] px-6 text-sm font-extrabold text-white hover:bg-[var(--lm-primary-hover)]"
              >
                A0 darslariga o‘tish →
              </Link>
            </div>
          ) : completed ? (
            <div className="flex flex-col items-center space-y-4 py-6 text-center">
              <LumiMascot pose="trophy" size={104} />
              <h1 className="text-2xl font-black text-[var(--lm-ink)]">
                Takrorlash yakunlandi!
              </h1>
              <p className="text-sm text-[var(--lm-ink-secondary)]">
                {cards.length} ta so‘z ko‘rib chiqildi · +15 XP qo‘shildi.
              </p>
              <Link
                href="/a0"
                className="inline-flex min-h-[52px] items-center justify-center rounded-2xl bg-[var(--lm-primary)] px-6 text-sm font-extrabold text-white hover:bg-[var(--lm-primary-hover)]"
              >
                Davom etish →
              </Link>
            </div>
          ) : (
            <div className="space-y-6 text-center">
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={() => playGermanAudio(cards[idx].german, "normal")}
                  className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[var(--lm-primary-soft)] px-5 text-sm font-extrabold text-[var(--lm-primary)] cursor-pointer"
                >
                  <Icon name="sound" className="size-5" />
                  Tinglash (1x)
                </button>
                <button
                  type="button"
                  onClick={() => playGermanAudio(cards[idx].german, "slow")}
                  className="inline-flex min-h-12 items-center rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] px-4 text-xs font-extrabold text-[var(--lm-ink)] cursor-pointer"
                >
                  0.75x
                </button>
              </div>

              <div className="py-4">
                <p className="text-3xl font-black text-[var(--lm-ink)]">
                  {cards[idx].german}
                </p>
                {revealed && (
                  <p className="mt-3 text-xl font-bold text-[var(--lm-primary)]">
                    {cards[idx].uzbek}
                  </p>
                )}
              </div>

              {!revealed ? (
                <button
                  type="button"
                  onClick={() => {
                    setRevealed(true);
                    playGermanAudio(cards[idx].german);
                  }}
                  className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490]"
                >
                  Javobni ko‘rish
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                  <button
                    type="button"
                    onClick={() => rate("again")}
                    className="min-h-12 rounded-2xl border border-amber-300 bg-amber-50 px-3 text-sm font-extrabold text-amber-900"
                  >
                    Qayta
                  </button>
                  <button
                    type="button"
                    onClick={() => rate("hard")}
                    className="min-h-12 rounded-2xl border border-[var(--border)] bg-[var(--soft)] px-3 text-sm font-extrabold text-[var(--text)]"
                  >
                    Qiyin
                  </button>
                  <button
                    type="button"
                    onClick={() => rate("good")}
                    className="min-h-12 rounded-2xl bg-[#4338CA] px-3 text-sm font-extrabold text-white"
                  >
                    Yaxshi
                  </button>
                  <button
                    type="button"
                    onClick={() => rate("easy")}
                    className="min-h-12 rounded-2xl bg-emerald-600 px-3 text-sm font-extrabold text-white"
                  >
                    Juda oson
                  </button>
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
