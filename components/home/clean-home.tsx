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
import { loadGuestSnapshot } from "@/lib/auth/guest-merge";

interface GoalRecommendation {
  badge: string;
  title: string;
  sub: string;
  href: string;
  icon: "shield" | "graduation" | "user" | "target" | "book";
}

const GOAL_RECOMMENDATIONS: Record<string, GoalRecommendation> = {
  family: {
    badge: "OILAVIY KO‘CHISH UCHUN",
    title: "Oila va hujjatlar darsi",
    sub: "Familienzusammenführung uchun zarur so‘z va iboralar",
    href: "/lesson/b1-u6-l1",
    icon: "user",
  },
  work: {
    badge: "ISH VA KARYERA UCHUN",
    title: "Mehnat xavfsizligi va muloqot darsi",
    sub: "Ish joyida kerak bo‘ladigan amaliy lug‘at",
    href: "/lesson/b2-u6-l1",
    icon: "shield",
  },
  study: {
    badge: "O‘QISH UCHUN",
    title: "Studienkolleg va universitet darsi",
    sub: "Germaniyada o‘qish uchun akademik lug‘at",
    href: "/lesson/c1-u5-l2",
    icon: "graduation",
  },
  move: {
    badge: "GERMANIYAGA KO‘CHISH UCHUN",
    title: "Hayot va viza bo‘yicha sinov",
    sub: "Kundalik hayot va rasmiy ishlar uchun mock test",
    href: "/tests?level=B1&pack=hayot_viza",
    icon: "target",
  },
  cert: {
    badge: "SERTIFIKATGA TAYYORGARLIK",
    title: "Goethe/telc mock imtihon",
    sub: "To‘liq 4 ko‘nikma bo‘yicha sinov topshiring",
    href: "/tests",
    icon: "book",
  },
};

export function CleanHome() {
  const router = useRouter();
  const { catalog, daily } = useLearning();
  const [searchQuery, setSearchQuery] = useState("");
  const [savedCount, setSavedCount] = useState(0);
  const [lessonsDone, setLessonsDone] = useState(0);
  const [nextLesson, setNextLesson] = useState<RoadmapLesson | null>(null);
  const [isResuming, setIsResuming] = useState(false);
  const [levelInfo, setLevelInfo] = useState<LevelInfo | null>(null);
  const [levelProgressList, setLevelProgressList] = useState<
    { level: string; done: number; total: number; pct: number }[]
  >([]);
  const [goalRec, setGoalRec] = useState<GoalRecommendation | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      setSavedCount(loadSavedSearchWords().length);
      const goalId = loadGuestSnapshot().onboarding?.goal;
      setGoalRec(goalId ? (GOAL_RECOMMENDATIONS[goalId] ?? null) : null);
      const progress = loadRoadmapProgress();
      const passedCount = ALL_ROADMAP_LESSONS.filter((l) =>
        isLessonPassed(progress[l.id]?.bestScore ?? 0),
      ).length;
      setLessonsDone(passedCount || Object.keys(progress).length);

      const levels = ["A0", "A1", "A2", "B1", "B2", "C1"] as const;
      setLevelProgressList(
        levels.map((lvl) => {
          const lvlLessons = ALL_ROADMAP_LESSONS.filter((l) => l.level === lvl);
          const done = lvlLessons.filter((l) =>
            isLessonPassed(progress[l.id]?.bestScore ?? 0),
          ).length;
          const total = lvlLessons.length;
          return {
            level: lvl,
            done,
            total,
            pct: total > 0 ? Math.round((done / total) * 100) : 0,
          };
        }),
      );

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

  const firstName = catalog?.user?.display_name?.split(" ")[0] ?? "";
  const activeRoadmapPct =
    ALL_ROADMAP_LESSONS.length > 0
      ? Math.round((lessonsDone / ALL_ROADMAP_LESSONS.length) * 100)
      : 0;

  return (
    <Shell>
      <div className="mx-auto max-w-6xl space-y-6 pb-8">
        {/* Top Clean Editorial Header */}
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--lm-border)] pb-5">
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lm-primary)]">
              <span className="size-1.5 rounded-full bg-[var(--lm-amber)]" />
              Lummeo · O‘quv maydoni
            </p>
            <h1 className="mt-1.5 font-display text-2xl font-extrabold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
              {firstName
                ? `Xayrli kun, ${firstName}!`
                : "Bugun nimani o‘rganamiz?"}
            </h1>
            <p className="mt-1 max-w-xl text-sm text-[var(--lm-ink-secondary)]">
              Rejangizni davom ettiring yoki kerakli nemischa so‘zni tezda
              toping.
            </p>
          </div>
          <div className="flex items-center gap-3">
            {levelInfo ? (
              <div className="hidden sm:flex items-center gap-2.5 rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] px-3.5 py-1.5 shadow-xs">
                <ProgressRing
                  value={levelInfo.percent}
                  tone="primary"
                  size={34}
                  strokeWidth={4}
                  label={`Daraja ${levelInfo.level} jarayoni`}
                >
                  <span className="text-[10px] font-extrabold text-[var(--lm-primary)]">
                    {levelInfo.level}
                  </span>
                </ProgressRing>
                <div className="pr-1">
                  <p className="text-xs font-bold text-[var(--lm-ink)]">
                    Daraja {levelInfo.level}
                  </p>
                  <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                    {levelInfo.remainingXp} XP qoldi
                  </p>
                </div>
              </div>
            ) : null}
            <LumiMascot pose="wave" size={62} />
          </div>
        </header>

        {/* Ustozation-style CEFR Level Progression Stepper */}
        {levelProgressList.length > 0 ? (
          <section
            aria-label="CEFR darajalar bo‘yicha jarayon"
            className="rounded-[var(--lm-radius-xl)] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-4 sm:p-5 shadow-[var(--lm-shadow-card)]"
          >
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-[var(--lm-ink-muted)]">
                O‘quv yo‘lingiz (A0–C1)
              </p>
              <Link
                href="/roadmap"
                className="inline-flex min-h-0 items-center gap-1 text-xs font-bold text-[var(--lm-primary)] hover:underline"
              >
                To‘liq dasturni ochish
                <LummeoIcon name="arrowRight" className="size-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
              {levelProgressList.map((item) => {
                const isCurrent = nextLesson?.level === item.level;
                const isDone = item.total > 0 && item.done >= item.total;
                return (
                  <Link
                    key={item.level}
                    href={`/roadmap?level=${item.level}`}
                    className={`group flex flex-col items-center justify-center gap-1 rounded-2xl border px-2 py-2.5 text-center transition-all ${
                      isCurrent
                        ? "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)]/70 ring-1 ring-[var(--lm-primary)]/20"
                        : isDone
                          ? "border-[var(--lm-success)]/40 bg-[var(--lm-success-soft)]/50"
                          : "border-[var(--lm-border)] bg-[var(--lm-bg)] hover:border-[var(--lm-border-strong)]"
                    }`}
                  >
                    <span
                      className={`grid size-9 place-items-center rounded-full text-xs font-extrabold transition-transform group-hover:scale-105 ${
                        isDone
                          ? "bg-[var(--lm-primary)] text-[var(--lm-on-primary)]"
                          : isCurrent
                            ? "border-2 border-[var(--lm-primary)] bg-[var(--lm-surface)] text-[var(--lm-primary)]"
                            : "border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"
                      }`}
                    >
                      {item.level}
                    </span>
                    <span className="text-[11px] font-bold text-[var(--lm-ink)] tabular-nums">
                      {isDone
                        ? "Tayyor"
                        : item.pct > 0
                          ? `${item.pct}%`
                          : `${item.done}/${item.total}`}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        ) : null}

        {/* Main Hero Action + Crisp Stats Row */}
        <section
          aria-label="Bugungi o‘qish va natijalar"
          className="grid gap-4 lg:grid-cols-[minmax(0,1.55fr)_minmax(260px,0.85fr)]"
        >
          <LummeoCard
            padding="lg"
            className="flex flex-col justify-between gap-5 border-[var(--lm-border)] bg-[var(--lm-surface)]"
          >
            <div className="rounded-2xl border border-[var(--lm-primary)]/18 bg-[var(--lm-primary-soft)]/55 p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[var(--lm-primary)]">
                  <span className="size-2 rounded-full bg-[var(--lm-amber)]" />
                  {lessonsDone > 0
                    ? `DAVOM ETISH · ${nextLesson?.level ?? "A0"}`
                    : `BOSHLASH · ${nextLesson?.level ?? "A0"}`}
                </span>
                {nextLesson ? (
                  <span className="rounded-full bg-[var(--lm-surface)] px-2.5 py-0.5 text-[11px] font-bold text-[var(--lm-ink-secondary)] border border-[var(--lm-border)]">
                    ~{nextLesson.estimatedMinutes} daqiqa
                  </span>
                ) : null}
              </div>

              <h2 className="mt-2.5 max-w-xl font-display text-xl font-extrabold leading-snug tracking-tight text-[var(--lm-ink)] sm:text-2xl">
                {nextLesson?.titleUz ?? "Yo‘l xaritangizni oching"}
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-[var(--lm-ink-secondary)]">
                {nextLesson
                  ? `${nextLesson.level} daraja · ${nextLesson.words?.length ?? 5} ta asosiy so‘z va interaktiv mashq`
                  : "Darajangizga mos darslarni tanlang va o‘z sur’atingizda o‘rganing."}
              </p>

              <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-[var(--lm-surface)] border border-[var(--lm-border)]/70">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[var(--lm-primary)] to-[var(--lm-amber)] transition-all duration-300"
                  style={{ width: `${Math.max(8, activeRoadmapPct)}%` }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={nextLesson ? `/lesson/${nextLesson.id}` : "/roadmap"}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full bg-[var(--lm-primary)] px-6 text-sm font-bold text-[var(--lm-on-primary)] shadow-xs transition hover:bg-[var(--lm-primary-hover)]"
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
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-full border border-[var(--lm-border-strong)] bg-[var(--lm-bg)] px-5 text-sm font-bold text-[var(--lm-ink)] transition hover:border-[var(--lm-primary)]"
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
            {catalog ? (
              <div className="col-span-2 lg:col-span-1 flex items-center gap-3 rounded-[var(--lm-radius-xl)] border border-[var(--lm-border)] bg-[var(--lm-surface)] px-4 py-3.5 shadow-[var(--lm-shadow-card)]">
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
                  size={44}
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
                  <p className="text-xs font-semibold text-[var(--lm-ink-secondary)] tabular-nums">
                    {Math.min(daily.new_words, catalog.settings.daily_goal)}/
                    {catalog.settings.daily_goal} ta so‘z
                  </p>
                </div>
              </div>
            ) : null}

            <Link href="/roadmap" className="group block">
              <LummeoCard
                variant="interactive"
                padding="md"
                className="flex h-full items-center gap-3 border-[var(--lm-border)]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                  <LummeoIcon name="book" className="size-5" />
                </span>
                <div>
                  <p className="text-xl font-extrabold tabular-nums text-[var(--lm-ink)]">
                    {lessonsDone}
                  </p>
                  <p className="text-xs font-medium text-[var(--lm-ink-secondary)]">
                    tugallangan dars
                  </p>
                </div>
              </LummeoCard>
            </Link>
            <Link href="/words" className="group block">
              <LummeoCard
                variant="interactive"
                padding="md"
                className="flex h-full items-center gap-3 border-[var(--lm-border)]"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)]">
                  <LummeoIcon name="cards" className="size-5" />
                </span>
                <div>
                  <p className="text-xl font-extrabold tabular-nums text-[var(--lm-ink)]">
                    {savedCount}
                  </p>
                  <p className="text-xs font-medium text-[var(--lm-ink-secondary)]">
                    saqlangan so‘z
                  </p>
                </div>
              </LummeoCard>
            </Link>
          </div>
        </section>

        {goalRec ? (
          <Link href={goalRec.href} className="group block">
            <LummeoCard
              variant="interactive"
              padding="md"
              className="flex items-center gap-3 border-[var(--lm-border)]"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lm-amber-soft)] text-[var(--lm-amber-edge)]">
                <LummeoIcon name={goalRec.icon} className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-[var(--lm-amber-edge)]">
                  {goalRec.badge}
                </p>
                <p className="mt-0.5 truncate text-sm font-bold text-[var(--lm-ink)]">
                  {goalRec.title}
                </p>
                <p className="truncate text-xs text-[var(--lm-ink-secondary)]">
                  {goalRec.sub}
                </p>
              </div>
              <LummeoIcon
                name="arrowRight"
                className="size-4 shrink-0 text-[var(--lm-ink-secondary)]"
              />
            </LummeoCard>
          </Link>
        ) : null}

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
              className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--lm-primary)] px-5 text-sm font-bold text-[var(--lm-on-primary)] transition hover:bg-[var(--lm-primary-hover)]"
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
