"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import {
  LumiMascot,
  LummeoCard,
  LummeoIcon,
  ProgressRing,
  SearchField,
} from "@/components/lummeo";
import { useLearning } from "@/components/learning/provider";
import {
  ALL_ROADMAP_LESSONS,
  type RoadmapLesson,
} from "@/lib/roadmap/curriculum";
import { isLessonPassed } from "@/packages/gamification";
import { loadSavedSearchWords } from "@/lib/search/saved-words-store";
import {
  loadAutosavedSession,
  loadRoadmapProgress,
} from "@/lib/roadmap/progress-store";
import { levelFromXp, type LevelInfo } from "@/lib/xp/config";
import { loadRetentionSnapshot } from "@/lib/retention/streak-xp-srs";

export function CleanHome() {
  const router = useRouter();
  const { catalog, daily } = useLearning();
  const [searchQuery, setSearchQuery] = useState("");
  const [savedCount, setSavedCount] = useState(0);
  const [lessonsDone, setLessonsDone] = useState(0);
  const [nextLesson, setNextLesson] = useState<RoadmapLesson | null>(null);
  const [isResuming, setIsResuming] = useState(false);
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setSavedCount(loadSavedSearchWords().length);
      const progress = loadRoadmapProgress();
      setLessonsDone(Object.keys(progress).length);

      const inProgress = ALL_ROADMAP_LESSONS.find((l) => {
        if (isLessonPassed(progress[l.id]?.bestScore ?? 0)) return false;
        const autosave = loadAutosavedSession(l.id);
        return !!autosave && autosave.activityIndex > 0;
      });
      const upcoming =
        inProgress ??
        ALL_ROADMAP_LESSONS.find(
          (l) => !isLessonPassed(progress[l.id]?.bestScore ?? 0),
        ) ??
        ALL_ROADMAP_LESSONS[0];
      setIsResuming(!!inProgress);
      setNextLesson(upcoming ?? null);

      setLevelInfo(levelFromXp(loadRetentionSnapshot().totalXp));
    });
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <Shell>
      <div className="mx-auto max-w-6xl space-y-8 pb-8">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-[var(--lm-primary)]">
              Lummeo · O‘quv maydoni
            </p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-[var(--lm-ink)] sm:text-4xl">
              Bugun nimani o‘rganamiz?
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-[var(--lm-ink-secondary)]">
              Rejangizni davom ettiring yoki kerakli so‘zni tezda toping.
            </p>
          </div>
          <LumiMascot pose="wave" size={72} />
        </header>

        <section
          aria-label="Daraja va kunlik maqsad"
          className="flex flex-wrap gap-3"
        >
          {levelInfo ? (
            <div className="flex min-w-[220px] flex-1 items-center gap-3 rounded-[var(--lm-radius-xl)] border border-[var(--lm-border)] bg-[var(--lm-surface)] px-4 py-3 shadow-[var(--lm-shadow-card)]">
              <ProgressRing
                value={levelInfo.percent}
                tone="primary"
                size={48}
                strokeWidth={5}
                label={`Daraja ${levelInfo.level} jarayoni`}
              >
                <span className="text-xs font-extrabold text-[var(--lm-primary)]">
                  {levelInfo.level}
                </span>
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--lm-ink)]">
                  Daraja {levelInfo.level}
                </p>
                <p className="text-xs font-semibold text-[var(--lm-ink-secondary)]">
                  {levelInfo.remainingXp} XP qoldi
                </p>
              </div>
            </div>
          ) : null}
          {catalog ? (
            <div className="flex min-w-[220px] flex-1 items-center gap-3 rounded-[var(--lm-radius-xl)] border border-[var(--lm-border)] bg-[var(--lm-surface)] px-4 py-3 shadow-[var(--lm-shadow-card)]">
              <ProgressRing
                value={Math.min(
                  100,
                  Math.round(
                    (daily.new_words /
                      Math.max(1, catalog.settings.daily_goal)) *
                      100,
                  ),
                )}
                tone="amber"
                size={48}
                strokeWidth={5}
                label="Bugungi maqsad"
              >
                <LummeoIcon
                  name="target"
                  className="size-4 shrink-0 text-[var(--lm-amber-edge)]"
                />
              </ProgressRing>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-[var(--lm-ink)]">
                  Bugungi maqsad
                </p>
                <p className="text-xs font-semibold text-[var(--lm-ink-secondary)]">
                  {Math.min(daily.new_words, catalog.settings.daily_goal)}/
                  {catalog.settings.daily_goal}
                </p>
              </div>
            </div>
          ) : null}
        </section>

        <section
          aria-label="Bugungi o‘qish va natijalar"
          className="grid gap-4 lg:grid-cols-[minmax(0,1.5fr)_minmax(240px,0.8fr)]"
        >
          <LummeoCard
            padding="lg"
            className="relative flex flex-col justify-between gap-7 overflow-hidden border-[var(--lm-primary)]/25 bg-gradient-to-br from-[var(--lm-surface)] via-[var(--lm-surface)] to-[var(--lm-primary-soft)]/45 shadow-[var(--lm-shadow-card)]"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-[var(--lm-primary)]/12 blur-2xl"
            />
            <div className="relative z-10">
              <span className="inline-flex items-center gap-2 rounded-full bg-[var(--lm-primary-soft)] px-3 py-1.5 text-xs font-bold text-[var(--lm-primary)]">
                <LummeoIcon name="sparkles" className="size-4" />
                {lessonsDone > 0 ? "Keyingi qadam" : "Boshlash uchun"}
              </span>
              <h2 className="mt-5 max-w-xl font-display text-2xl font-extrabold leading-tight tracking-tight text-[var(--lm-ink)] sm:text-3xl">
                {nextLesson?.titleUz ?? "Yo‘l xaritangizni oching"}
              </h2>
              <p className="mt-2 text-sm text-[var(--lm-ink-secondary)]">
                {nextLesson
                  ? `${nextLesson.level} daraja · taxminan ${nextLesson.estimatedMinutes} daqiqa`
                  : "Darajangizga mos darslarni tanlang va o‘z sur’atingizda o‘rganing."}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href={
                  nextLesson ? `/roadmap?lesson=${nextLesson.id}` : "/roadmap"
                }
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl bg-[var(--lm-primary)] px-5 text-sm font-bold text-white shadow-sm transition hover:opacity-90"
              >
                <LummeoIcon name="play" className="size-4" />
                {isResuming
                  ? "Darsni davom ettirish"
                  : lessonsDone > 0
                    ? "Keyingi darsni boshlash"
                    : "Birinchi darsni boshlash"}
                <LummeoIcon name="arrowRight" className="size-4" />
              </Link>
              <Link
                href="/roadmap?level=A0"
                className="inline-flex min-h-12 items-center justify-center gap-2 rounded-2xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)] px-5 text-sm font-bold text-[var(--lm-ink)] transition hover:border-[var(--lm-primary)]"
              >
                <LummeoIcon
                  name="graduation"
                  className="size-4 text-[var(--lm-primary)]"
                />
                Noldan boshlash
              </Link>
            </div>
          </LummeoCard>

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-1">
            <Link href="/roadmap" className="group block">
              <LummeoCard
                variant="interactive"
                padding="md"
                className="h-full border-[var(--lm-border)] transition-colors group-hover:border-[var(--lm-primary)]/50"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                  <LummeoIcon name="book" className="size-5" />
                </span>
                <p className="mt-4 text-2xl font-extrabold tabular-nums text-[var(--lm-ink)]">
                  {lessonsDone}
                </p>
                <p className="mt-1 text-xs font-medium text-[var(--lm-ink-secondary)]">
                  tugallangan dars
                </p>
              </LummeoCard>
            </Link>
            <Link href="/words" className="group block">
              <LummeoCard
                variant="interactive"
                padding="md"
                className="h-full border-[var(--lm-border)] transition-colors group-hover:border-[var(--lm-amber)]/50"
              >
                <span className="grid size-10 place-items-center rounded-xl bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)]">
                  <LummeoIcon name="cards" className="size-5" />
                </span>
                <p className="mt-4 text-2xl font-extrabold tabular-nums text-[var(--lm-ink)]">
                  {savedCount}
                </p>
                <p className="mt-1 text-xs font-medium text-[var(--lm-ink-secondary)]">
                  saqlangan so‘z
                </p>
              </LummeoCard>
            </Link>
          </div>
        </section>

        <LummeoCard
          padding="md"
          className="flex flex-col gap-3 sm:flex-row sm:items-center"
        >
          <div className="shrink-0 sm:mr-2">
            <h2 className="font-display text-base font-bold text-[var(--lm-ink)]">
              Lug‘atdan qidirish
            </h2>
            <p className="text-xs text-[var(--lm-ink-secondary)]">
              Nemischa yoki o‘zbekcha so‘z kiriting
            </p>
          </div>
          <form
            onSubmit={handleSearchSubmit}
            className="flex min-w-0 flex-1 items-stretch gap-2"
          >
            <label htmlFor="home-word-search" className="sr-only">
              Nemischa yoki o‘zbekcha so‘z qidiring
            </label>
            <div className="min-w-0 flex-1">
              <SearchField
                id="home-word-search"
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Masalan: Haus yoki uy"
                aria-label="Nemischa yoki o‘zbekcha so‘z qidiring"
              />
            </div>
            <button
              type="submit"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-2xl bg-[var(--lm-primary)] px-4 text-sm font-bold text-white transition hover:opacity-90 sm:px-5"
            >
              <LummeoIcon name="search" className="size-4" />
              <span className="hidden sm:inline">Qidirish</span>
            </button>
          </form>
        </LummeoCard>

        <section aria-labelledby="learning-paths-heading">
          <div className="mb-4 flex items-end justify-between gap-3">
            <div>
              <h2
                id="learning-paths-heading"
                className="font-display text-xl font-extrabold text-[var(--lm-ink)]"
              >
                O‘rganish bo‘limlari
              </h2>
              <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                Maqsadingizga mos yo‘nalishni tanlang.
              </p>
            </div>
            <Link
              href="/study"
              className="hidden min-h-10 items-center gap-1 text-sm font-bold text-[var(--lm-primary)] hover:underline sm:inline-flex"
            >
              Barcha bo‘limlar
              <LummeoIcon name="arrowRight" className="size-4" />
            </Link>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                href: "/search",
                icon: "search" as const,
                title: "Lug‘at va Qidirish",
                desc: "Artikllar, grammatika, audio talaffuz va AI tarjimon.",
                color: "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]",
              },
              {
                href: "/roadmap",
                icon: "map" as const,
                title: "Yo‘l xaritasi (A0–C1)",
                desc:
                  lessonsDone > 0
                    ? `${lessonsDone} ta dars yakunlangan`
                    : "Qisqa, bosqichma-bosqich interaktiv darslar.",
                color: "bg-[var(--lm-success-soft)] text-[var(--lm-success)]",
              },
              {
                href: "/words",
                icon: "cards" as const,
                title: "So‘zlarim va Kartochkalar",
                desc:
                  savedCount > 0
                    ? `${savedCount} ta saqlangan so‘z`
                    : "Saqlangan so‘zlarni 3D kartochkalarda yodlang.",
                color: "bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)]",
              },
              {
                href: "/mock",
                icon: "target" as const,
                title: "MOCK Imtihonlar (A1–B2)",
                desc: "Ausbildung, Viza, to‘liq CEFR 4-ko‘nikma va daraja aniqlash.",
                color: "bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]",
              },
            ].map((item) => (
              <Link key={item.href} href={item.href} className="group block">
                <LummeoCard
                  variant="interactive"
                  padding="md"
                  className="flex h-full flex-col items-start gap-4 transition-transform group-hover:-translate-y-0.5"
                >
                  <span
                    className={`grid size-12 shrink-0 place-items-center rounded-2xl ${item.color}`}
                  >
                    <LummeoIcon name={item.icon} className="size-6" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[var(--lm-ink)] group-hover:text-[var(--lm-primary)]">
                        {item.title}
                      </h3>
                      <LummeoIcon
                        name="arrowRight"
                        className="size-4 text-[var(--lm-ink-muted)] transition-transform group-hover:translate-x-0.5"
                      />
                    </div>
                    <p className="mt-1 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                      {item.desc}
                    </p>
                  </div>
                </LummeoCard>
              </Link>
            ))}
          </div>
        </section>

        <section aria-labelledby="practice-heading">
          <div className="mb-4">
            <h2
              id="practice-heading"
              className="font-display text-xl font-extrabold text-[var(--lm-ink)]"
            >
              Qo‘shimcha mashqlar
            </h2>
            <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
              Gapirish, yozish va savollaringiz ustida ishlang.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {[
              {
                href: "/video",
                icon: "play" as const,
                title: "Video darslar",
                sub: "Subtitr, so‘zlar va gapirish",
                tone: "bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]",
              },
              {
                href: "/tutor",
                icon: "sparkles" as const,
                title: "AI Repetitor",
                sub: "Grammatika va rolli suhbat",
                tone: "bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)]",
              },
              {
                href: "/ai-essay",
                icon: "pen" as const,
                title: "AI Insho",
                sub: "Yozma xatolarni tekshirish",
                tone: "bg-[var(--lm-success-soft)] text-[var(--lm-success)]",
              },
              {
                href: "/speaking",
                icon: "mic" as const,
                title: "Sprechen",
                sub: "Talaffuz mashqi",
                tone: "bg-[var(--lm-danger-soft)] text-[var(--lm-danger)]",
              },
            ].map((extra) => (
              <Link key={extra.href} href={extra.href} className="group block">
                <LummeoCard
                  variant="interactive"
                  padding="sm"
                  className="flex items-center gap-3 transition-transform group-hover:-translate-y-0.5"
                >
                  <span
                    className={`grid size-11 shrink-0 place-items-center rounded-xl ${extra.tone}`}
                  >
                    <LummeoIcon name={extra.icon} className="size-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-bold text-[var(--lm-ink)] group-hover:text-[var(--lm-primary)]">
                      {extra.title}
                    </p>
                    <p className="truncate text-xs text-[var(--lm-ink-muted)]">
                      {extra.sub}
                    </p>
                  </div>
                </LummeoCard>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </Shell>
  );
}
