"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import {
  A0_FINAL_PASS_PCT,
  A0_UNITS,
  getAllA0LessonCount,
} from "@/lib/a0/curriculum";
import {
  createDefaultA0Progress,
  getDueReviewCards,
  loadA0Progress,
  type A0ProgressState,
} from "@/lib/a0/srs-queue";

export function A0PathHub() {
  const [progress, setProgress] = useState<A0ProgressState>(() =>
    createDefaultA0Progress(),
  );
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setProgress(loadA0Progress());
      setHydrated(true);
    });
  }, []);

  const totalLessons = getAllA0LessonCount();
  const completedCount = Object.keys(progress.completedLessons).length;
  const overallPct = Math.round(
    (completedCount / Math.max(1, totalLessons)) * 100,
  );
  const dueCards = getDueReviewCards(progress.reviewCards, 10);
  const goalPct = Math.min(
    100,
    Math.round(
      (progress.todayMinutes / Math.max(1, progress.dailyGoalMinutes)) * 100,
    ),
  );

  // Find next unfinished lesson for the single primary "Davom etish" CTA
  let nextLessonHref = `/a0/${A0_UNITS[0].slug}/${A0_UNITS[0].lessons[0].slug}`;
  let nextLessonLabel = `${A0_UNITS[0].lessons[0].titleUz}`;
  outer: for (const unit of A0_UNITS) {
    for (const lesson of unit.lessons) {
      const key = `${unit.slug}:${lesson.slug}`;
      if (!progress.completedLessons[key]) {
        nextLessonHref = `/a0/${unit.slug}/${lesson.slug}`;
        nextLessonLabel = `${unit.unitNumber}-bo‘lim · ${lesson.titleUz}`;
        break outer;
      }
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-[1000px] space-y-6 pb-16">
        {/* Hero Progress & Daily Goal Card */}
        <section className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm sm:p-6">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F2FF] px-3 py-1 text-xs font-extrabold text-[#4338CA]">
                🌱 A0 BOSHLANG‘ICH YO‘L · {overallPct}%
              </span>
              <h1 className="text-2xl font-black text-[var(--text)] sm:text-3xl">
                Nemis tilini 0 dan o‘rganish
              </h1>
              <p className="max-w-xl text-sm text-[var(--muted)]">
                Har bir dars 3–7 daqiqa. Barcha tushuntirishlar o‘zbek tilida,
                har bir nemischa so‘zda audio va tarjima bor.
              </p>
            </div>

            {/* Daily goal ring + Streak + XP */}
            <div className="flex items-center gap-4">
              <div
                className="relative flex size-20 shrink-0 items-center justify-center rounded-full"
                style={{
                  background: `conic-gradient(#4338CA ${goalPct * 3.6}deg, #E5E3F3 0deg)`,
                }}
                aria-label={`Kunlik maqsad ${goalPct}%`}
              >
                <div className="flex size-16 flex-col items-center justify-center rounded-full bg-[var(--surface)]">
                  <span className="text-sm font-black text-[var(--text)]">
                    {progress.todayMinutes}/{progress.dailyGoalMinutes}
                  </span>
                  <span className="text-xs text-[var(--muted)]">daq</span>
                </div>
              </div>

              <div className="space-y-1.5 text-xs font-bold">
                <div className="rounded-xl bg-[#FEF3C7] px-3 py-1.5 text-[#92400E]">
                  🔥 {progress.streakDays} kun{" "}
                  {progress.weekendFreezeUsed && "· ❄️ Dam olish himoyasi"}
                </div>
                <div className="rounded-xl bg-[#F3F2FF] px-3 py-1.5 text-[#4338CA]">
                  ⚡ {progress.xp} XP · {completedCount}/{totalLessons} dars
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Link
              href={nextLessonHref}
              className="inline-flex min-h-[54px] flex-1 items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white shadow-sm transition hover:bg-[#2A2490]"
            >
              Davom etish: {nextLessonLabel} →
            </Link>
            <Link
              href="/a0/review"
              className="inline-flex min-h-[54px] items-center justify-center gap-2 rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-5 text-sm font-extrabold text-[var(--text)] hover:border-[#4338CA]"
            >
              🔁 Takrorlash ({hydrated ? dueCards.length : 0})
            </Link>
          </div>
        </section>

        {/* Unit Map (Units 1 to 7) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-black text-[var(--text)]">
              O‘quv xaritasi (8 ta bo‘lim)
            </h2>
            <Link
              href="/tests/placement"
              className="min-h-11 inline-flex items-center text-sm font-bold text-[#4338CA] hover:underline"
            >
              Darajamni aniqlash →
            </Link>
          </div>

          <div className="grid gap-4">
            {A0_UNITS.map((unit) => {
              const unitDone = unit.lessons.filter(
                (l) => progress.completedLessons[`${unit.slug}:${l.slug}`],
              ).length;
              const unitPct = Math.round(
                (unitDone / unit.lessons.length) * 100,
              );
              return (
                <article
                  key={unit.slug}
                  className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#F3F2FF] text-2xl">
                        {unit.iconEmoji}
                      </span>
                      <div>
                        <p className="text-xs font-extrabold uppercase tracking-wider text-[#4338CA]">
                          {unit.unitNumber}-bo‘lim · {unit.titleDe}
                        </p>
                        <h3 className="text-lg font-black text-[var(--text)]">
                          {unit.titleUz}
                        </h3>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {unit.descriptionUz}
                        </p>
                      </div>
                    </div>
                    <span className="rounded-full bg-[var(--soft)] px-3 py-1 text-xs font-extrabold text-[var(--text)]">
                      {unitDone}/{unit.lessons.length} dars ({unitPct}%)
                    </span>
                  </div>

                  {/* Lesson pills */}
                  <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                    {unit.lessons.map((lesson) => {
                      const done = Boolean(
                        progress.completedLessons[
                          `${unit.slug}:${lesson.slug}`
                        ],
                      );
                      return (
                        <Link
                          key={lesson.slug}
                          href={`/a0/${unit.slug}/${lesson.slug}`}
                          className={`flex min-h-[52px] items-center justify-between gap-2 rounded-2xl border px-4 py-2.5 text-sm font-bold transition ${
                            done
                              ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                              : "border-[var(--border)] bg-[var(--soft)] text-[var(--text)] hover:border-[#4338CA] hover:bg-[#F3F2FF]"
                          }`}
                        >
                          <span className="truncate">
                            {lesson.lessonNumber}. {lesson.titleUz}
                          </span>
                          <span className="shrink-0 text-xs font-extrabold">
                            {done ? "✅" : `${lesson.estimatedMinutes} daq`}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </article>
              );
            })}

            {/* Final Check, after all content units */}
            <article className="rounded-3xl border-2 border-[#4338CA]/30 bg-gradient-to-br from-[#F3F2FF] to-[var(--surface)] p-5 shadow-sm">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-start gap-3">
                  <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[#4338CA] text-2xl text-white">
                    🏆
                  </span>
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-[#4338CA]">
                      {A0_UNITS.length + 1}-bo‘lim · A0 Yakuniy tekshiruv
                    </p>
                    <h3 className="text-lg font-black text-[var(--text)]">
                      A1 darajasini ochish tekshiruvi
                    </h3>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                      12 ta aralash savol, vaqt chegarasisiz.{" "}
                      {A0_FINAL_PASS_PCT}% to‘plasangiz A1 yo‘li ochiladi!
                    </p>
                    {progress.finalCheckPassed && (
                      <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800">
                        ✅ Muvaffaqiyatli o‘tildi ({progress.finalCheckBestPct}
                        %) — A1 ochildi!
                      </p>
                    )}
                  </div>
                </div>
                <Link
                  href="/a0/final-check"
                  className="inline-flex min-h-[52px] shrink-0 items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white hover:bg-[#2A2490]"
                >
                  {progress.finalCheckPassed
                    ? "Qayta topshirish"
                    : "Tekshiruvni boshlash →"}
                </Link>
              </div>
            </article>
          </div>
        </section>
      </div>
    </Shell>
  );
}
