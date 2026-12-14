"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { useJourney, resumable } from "@/lib/navigation/store";
import { useOnboarding } from "@/lib/onboarding/store";
import { HomeSearch } from "./home-search";
import { ProgressRing } from "./progress-ring";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { Shell, LoadingOrEmpty } from "./shell";
import { Icon, type IconName } from "@/components/design/icon";
import { WordShortsStrip } from "./word-shorts";
import { LummeoHeroGraphic } from "@/components/design/brand";
import { speakGerman } from "@/lib/audio/speak";
import {
  learningInsights,
  recommendedCategory,
  categoryWords,
} from "@/lib/learning/insights";
import { buildQueue, tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";

export function Dashboard() {
  const t = useTranslations("Home");
  const learn = useTranslations("Learn");
  const { catalog, status, states, daily, now, events } = useLearning();
  const onboardingProfile = useOnboarding((state) => state.profile);
  const hasOnboarding = !!(onboardingProfile || catalog?.learning_profile);
  const draft = useJourney((s) => s.draft);
  const canResume = resumable(
    draft,
    catalog?.user?.id ?? "guest",
    new Date(now),
  );
  const words = useMemo(() => catalog?.words ?? [], [catalog?.words]);
  const insights = useMemo(
    () => learningInsights(words, states, new Date(now)),
    [words, states, now],
  );
  const recommended = useMemo(
    () =>
      catalog ? recommendedCategory(catalog, states, new Date(now)) : null,
    [catalog, states, now],
  );
  const goal = catalog?.settings.daily_goal ?? 10;
  const planned = useMemo(
    () =>
      catalog
        ? buildQueue(
            recommended ? categoryWords(recommended, catalog) : words,
            states,
            new Date(now),
            Math.max(0, goal - daily.new_words),
            Math.max(0, 100 - (daily.reviews - daily.new_words)),
          ).slice(0, 10)
        : [],
    [
      catalog,
      recommended,
      words,
      states,
      now,
      goal,
      daily.new_words,
      daily.reviews,
    ],
  );
  const studyHref = `/study/session?start=1${recommended ? `&category=${recommended.id}` : ""}`;
  const lessons = useMemo(
    () => catalog?.categories.filter((c) => c.type === "lesson") ?? [],
    [catalog?.categories],
  );
  const topics = useMemo(
    () => catalog?.categories.filter((c) => c.type === "topic") ?? [],
    [catalog?.categories],
  );

  const activeDays = useMemo(
    () =>
      catalog?.user
        ? catalog.active_days
        : events.map((e) => tashkentDay(new Date(e.created_at))),
    [catalog, events],
  );
  const streak = useMemo(
    () => currentStreak(activeDays, new Date(now)),
    [activeDays, now],
  );

  const userName = catalog?.user?.display_name || "O‘quvchi";
  const firstName = userName.split(" ")[0];

  // Tashkent formatted date capsule (e.g. "02-dek · Chor")
  const datePill = useMemo(() => {
    const d = new Date(now);
    const day = String(d.getDate()).padStart(2, "0");
    const monthsUz = [
      "yan",
      "fev",
      "mar",
      "apr",
      "may",
      "iyn",
      "iyl",
      "avg",
      "sen",
      "okt",
      "noy",
      "dek",
    ];
    const weekdaysUz = ["Yak", "Dush", "Sesh", "Chor", "Pay", "Jum", "Shan"];
    return `${day}-${monthsUz[d.getMonth()]} · ${weekdaysUz[d.getDay()]}`;
  }, [now]);

  // Weekday rhythm calculation
  const week = useMemo(() => {
    const weekdaysUz = ["Y", "D", "S", "Ch", "P", "J", "Sh"];
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(`${tashkentDay(new Date(now))}T12:00:00+05:00`);
      date.setUTCDate(date.getUTCDate() - 6 + i);
      const isToday = i === 6;
      const dayStr = tashkentDay(date);
      return {
        day: dayStr,
        label: weekdaysUz[date.getUTCDay()],
        active: activeDays.includes(dayStr) || (isToday && daily.new_words > 0),
        isToday,
      };
    });
  }, [now, activeDays, daily.new_words]);

  // Word of the day
  const wordOfDay = useMemo(() => {
    const word =
      catalog?.words.find((w) => w.lemma.toLowerCase() === "möglichkeit") ??
      catalog?.words.find((w) => w.article === "die") ??
      catalog?.words[0];
    return {
      german: word?.lemma ?? "Möglichkeit",
      article: word?.article ?? "die",
      uzbek: word?.translation_uz ?? "imkoniyat",
      phonetic: "[ˈmøːklɪçkaɪ̯t]",
    };
  }, [catalog?.words]);

  // Sound playing state for word of day
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  const playWordAudio = (text: string) => {
    speakGerman(text, {
      onStart: () => setIsPlayingAudio(true),
      onEnd: () => setIsPlayingAudio(false),
      onError: () => setIsPlayingAudio(false),
    });
  };

  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );

  const remainingGoal = Math.max(0, goal - daily.new_words);

  return (
    <Shell>
      {/* 1. GREETING & DATE BAR (Matches Figma Top Section) */}
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#4F46E5] animate-ping" />
            <p className="text-[11px] font-black uppercase tracking-wider text-[#4F46E5] dark:text-indigo-400">
              • GUTEN TAG! · XAYRLI KUN!
            </p>
          </div>
          <h1 className="mt-1 text-3xl sm:text-4xl font-black tracking-tight text-[var(--text)]">
            Salom, {firstName} 👋
          </h1>
          <p className="mt-1 text-sm font-medium text-[var(--muted)]">
            Bugun yangi so‘zlar, yangi imkoniyatlar.
          </p>
        </div>

        {/* Date Capsule Badge */}
        <div className="flex items-center gap-2 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-3.5 py-2 text-xs font-bold text-[var(--muted)] shadow-xs">
          <Icon name="clock" className="size-3.5 text-primary" />
          <span className="tabular-nums font-extrabold text-[var(--text)]">
            {datePill}
          </span>
        </div>
      </div>

      {/* 1.5 ONE-TAP SEARCH BAR (Wisdom-inspired instant access from Home) */}
      <form
        action="/words"
        method="GET"
        className="mb-6 flex items-center gap-2 rounded-2xl border-2 border-[#4338CA]/25 bg-[var(--card)] px-3.5 py-2 shadow-xs focus-within:border-[#4338CA]"
      >
        <Icon name="search" className="size-5 shrink-0 text-[#4338CA]" />
        <label htmlFor="home-quick-search" className="sr-only">
          Nemischa yoki o‘zbekcha so‘z qidirish
        </label>
        <input
          id="home-quick-search"
          name="q"
          type="search"
          placeholder="Nemischa yoki o‘zbekcha so‘z qidiring (masalan: Buch, lernen, qaror)..."
          className="min-h-11 min-w-0 flex-1 bg-transparent text-sm font-semibold text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none"
        />
        <Link
          href="/ai-translate"
          className="hidden sm:inline-flex min-h-10 items-center rounded-xl bg-[var(--soft)] px-3 text-xs font-extrabold text-[#4338CA] hover:bg-[#F3F2FF]"
        >
          ✨ AI tarjimon
        </Link>
        <button
          type="submit"
          className="min-h-10 shrink-0 rounded-xl bg-[#4338CA] px-4 text-xs font-extrabold text-white hover:bg-[#2A2490]"
        >
          Qidirish
        </button>
      </form>

      {/* 2. MAIN 2-COLUMN GRID (Content Left max-w + Right Sidebar w-[320px]) */}
      <div className="grid items-start gap-7 xl:grid-cols-[minmax(0,1fr)_320px]">
        {/* LEFT COLUMN: HERO BANNER + WORD SHORTS + 3 ENTRY TILES + ACTIONS */}
        <div className="min-w-0 space-y-7">
          <WordShortsStrip />
          {/* HERO BANNER CARD (Lummeo Dark Indigo Hero) */}
          <section className="relative overflow-hidden rounded-[24px] border border-[#2A2490]/40 bg-[var(--hero)] p-6 text-white sm:p-8">
            <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_220px]">
              <div className="min-w-0 z-10">
                {/* Eyebrow Pill */}
                <span className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-bold tracking-wider uppercase text-[#F3F2FF]">
                  <span className="size-1.5 rounded-full bg-[#F59E0B]" />
                  BUGUNGI KEYINGI QADAM
                </span>

                <h2 className="text-2xl sm:text-3xl lg:text-[34px] leading-tight font-black tracking-tight text-white">
                  Bir so‘zdan{" "}
                  <span className="block text-[#B9B1FF]">yangi dunyoga.</span>
                </h2>

                <p className="mt-3 max-w-md text-sm leading-6 text-[#BFBCDB]">
                  Katta suhbatlar kichik darslardan boshlanadi. Bugun o‘zingizga
                  5 daqiqa ajrating.
                </p>

                {/* 3D Amber CTA Button */}
                <div className="mt-6 flex flex-col items-start gap-2.5">
                  <Link
                    href={
                      canResume && draft
                        ? draft.href +
                          (draft.href.includes("?") ? "&" : "?") +
                          "resume=1"
                        : planned.length
                          ? !insights.seen && !hasOnboarding
                            ? "/onboarding"
                            : studyHref
                          : "/games"
                    }
                    className="inline-flex min-h-12 items-center justify-center gap-2.5 rounded-2xl border-b-4 border-[#B45309] bg-[#F59E0B] px-7 py-3 text-sm font-extrabold text-[#17153B] transition hover:brightness-105 active:translate-y-1 active:border-b-0"
                  >
                    <span>
                      {canResume || planned.length
                        ? "Davom etish"
                        : t("lightPractice")}
                    </span>
                    <Icon name="arrow" className="size-4.5" />
                  </Link>

                  <p className="text-xs font-medium text-[#BFBCDB]">
                    {recommended
                      ? `A1.1 · ${recommended.title_uz}`
                      : "A1.1 · 4-dars · Meine Familie"}
                  </p>
                </div>
              </div>

              {/* Right Lummeo 3D Brand Illustration */}
              <div className="hidden sm:flex justify-end items-center">
                <LummeoHeroGraphic className="w-48 h-44 sm:w-52 sm:h-48" />
              </div>
            </div>
          </section>

          {/* 3. CENTER SECTION: "Qayerdan boshlaymiz?" (3 Cards in a Row) */}
          <section aria-label="Qayerdan boshlaymiz">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-black tracking-tight text-[var(--text)]">
                Qayerdan boshlaymiz?
              </h2>
              <span className="text-xs font-bold text-[var(--muted)]">
                Sizga mos yo‘lni tanlang
              </span>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              {/* Card 1: Kategoriyalar */}
              <Link
                href="/study/categories"
                className="group card-3d card-3d-interactive flex flex-col justify-between p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] hover:border-primary/40 transition-all shadow-xs"
              >
                <div>
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 shadow-xs">
                    <Icon name="folder" className="size-6" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[var(--text)] group-hover:text-primary transition-colors">
                    Kategoriyalar
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)] leading-5">
                    {topics.length || 45} ta qiziqarli mavzu
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-primary">
                  <span>Boshlash</span>
                  <Icon
                    name="arrow"
                    className="size-3.5 transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Link>

              {/* Card 2: Darslar A1.1 */}
              <Link
                href="/study/lessons"
                className="group card-3d card-3d-interactive flex flex-col justify-between p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] hover:border-primary/40 transition-all shadow-xs"
              >
                <div>
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 shadow-xs">
                    <Icon name="book" className="size-6" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[var(--text)] group-hover:text-primary transition-colors">
                    Darslar A1.1
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)] leading-5">
                    {lessons.length || 12} ta bosqichma-bosqich dars
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-primary">
                  <span>Boshlash</span>
                  <Icon
                    name="arrow"
                    className="size-3.5 transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Link>

              {/* Card 3: Artikllar */}
              <Link
                href="/study/articles"
                className="group card-3d card-3d-interactive flex flex-col justify-between p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] hover:border-primary/40 transition-all shadow-xs"
              >
                <div>
                  <div className="flex items-center -space-x-1.5">
                    <span className="flex size-7 items-center justify-center rounded-full bg-[#3B82F6] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                      der
                    </span>
                    <span className="flex size-7 items-center justify-center rounded-full bg-[#F43F5E] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                      die
                    </span>
                    <span className="flex size-7 items-center justify-center rounded-full bg-[#22C55E] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                      das
                    </span>
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[var(--text)] group-hover:text-primary transition-colors">
                    Artikllar
                  </h3>
                  <p className="mt-1 text-xs text-[var(--muted)] leading-5">
                    der, die, das — oson!
                  </p>
                </div>
                <div className="mt-5 flex items-center gap-1.5 text-xs font-bold text-primary">
                  <span>Boshlash</span>
                  <Icon
                    name="arrow"
                    className="size-3.5 transition-transform group-hover:translate-x-1"
                  />
                </div>
              </Link>
            </div>
          </section>

          {/* 4. REPETITION ACTION CARD ("Xotirani charxlaymizmi?") */}
          <Link
            href="/study/review"
            className="group card-3d card-3d-interactive flex items-center justify-between p-5 rounded-2xl border border-[var(--border)] bg-[var(--card)] hover:border-primary/40 transition-all shadow-xs"
          >
            <div className="flex items-center gap-4">
              <div className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-orange-500/15 text-orange-600 text-xl shadow-xs">
                🧠
              </div>
              <div>
                <h3 className="text-base font-extrabold text-[var(--text)] group-hover:text-primary transition-colors">
                  Xotirani charxlaymizmi?
                </h3>
                <p className="mt-1 text-xs text-[var(--muted)] leading-5">
                  O‘rganilgan so‘zlarni eslab qolish darajasini tekshiring
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 text-xs font-extrabold text-primary shrink-0 pl-2">
              <span>Takrorlash</span>
              <Icon
                name="arrow"
                className="size-4 transition-transform group-hover:translate-x-1"
              />
            </div>
          </Link>

          {/* Quick Stats Counter Row */}
          <section
            aria-label={learn("today")}
            className="grid grid-cols-3 divide-x divide-[var(--border)] rounded-2xl border border-[var(--border)] bg-[var(--card)] py-4 shadow-xs"
          >
            {[
              { count: insights.due.length, key: "due", icon: "repeat" },
              { count: insights.seen, key: "seen", icon: "book" },
              { count: insights.mastered, key: "mastered", icon: "check" },
            ].map((stat) => (
              <div key={stat.key} className="px-4 sm:px-6">
                <Icon
                  name={stat.icon as IconName}
                  className="mb-1.5 size-4 text-primary"
                />
                <p className="text-2xl font-black sm:text-3xl tabular-nums text-[var(--text)]">
                  {stat.count}
                </p>
                <p className="mt-1 text-[11px] font-semibold text-[var(--muted)]">
                  {t(`stats.${stat.key}`)}
                </p>
              </div>
            ))}
          </section>

          {/* Quick Search Section */}
          <section className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 sm:p-6 shadow-xs">
            <h2 className="text-lg font-black text-[var(--text)]">
              {t("quickSearchTitle")}
            </h2>
            <p className="mt-1 text-xs text-[var(--muted)]">
              {t("quickSearchHint")}
            </p>
            <div className="mt-4">
              <HomeSearch />
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {[
                { href: "/words", label: "dictionary", icon: "cards" },
                {
                  href: "/study/categories",
                  label: "categories",
                  icon: "folder",
                },
                { href: "/study/articles", label: "articles", icon: "spark" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface-blue)]/50 px-3.5 text-xs font-bold text-primary hover:bg-[var(--surface-blue)] transition-colors"
                >
                  <Icon name={item.icon as IconName} className="size-3.5" />
                  <span>
                    {item.label === "categories"
                      ? t("topicShortcut")
                      : learn(item.label)}
                  </span>
                </Link>
              ))}
            </div>
          </section>
        </div>

        {/* RIGHT COLUMN: KUNLIK MAQSAD + STREAK TRACKER + KUN SO'ZI (w-[320px]) */}
        <aside className="space-y-6">
          {/* 1. KUNLIK MAQSAD CARD */}
          <section className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black uppercase tracking-wider text-[var(--muted)]">
                KUNLIK MAQSAD
              </span>
              <span className="rounded-full bg-[var(--surface-blue)] px-2 py-0.5 text-[10px] font-extrabold text-primary">
                HAR KUNI
              </span>
            </div>

            <div className="mt-5 flex flex-col items-center text-center">
              <div className="relative">
                <ProgressRing
                  value={daily.new_words}
                  max={goal}
                  label={learn("dailyGoal")}
                />
                <span className="absolute -bottom-1 -right-1 flex size-7 items-center justify-center rounded-full bg-amber-400 text-white shadow-xs">
                  <Icon name="zap" className="size-4" />
                </span>
              </div>

              <p className="mt-4 text-base font-black text-[var(--text)] tabular-nums">
                {daily.new_words} / {goal} yangi so‘z
              </p>

              <p className="mt-1 text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                Zo‘r ketyapsiz! 💪
              </p>

              <p className="mt-1 text-[11px] text-[var(--muted)]">
                {remainingGoal > 0
                  ? `Maqsadga yana ${remainingGoal} ta so‘z qoldi.`
                  : "Bugungi kunlik maqsad to‘liq bajarildi! 🎉"}
              </p>
            </div>
          </section>

          {/* 2. TO'XTAMANG, ASROR! (Streak Tracker) */}
          <section className="card-3d rounded-2xl border border-[var(--border)] bg-[var(--card)] p-5 shadow-xs">
            <div className="flex items-center gap-2">
              <span className="text-lg" aria-hidden="true">
                🔥
              </span>
              <h2 className="text-sm font-black text-[var(--text)]">
                To‘xtamang, {firstName}!
              </h2>
            </div>
            <p className="mt-1 text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
              {streak} kun ketma-ket
            </p>

            {/* 7 Day Indicators */}
            <div className="mt-4 grid grid-cols-7 gap-1.5">
              {week.map((item) => (
                <div
                  key={item.day}
                  className="flex flex-col items-center gap-1.5"
                >
                  <span className="text-xs font-bold text-[var(--muted)]">
                    {item.label}
                  </span>
                  <div
                    className={`flex size-8 items-center justify-center rounded-full text-xs font-bold transition-transform ${
                      item.isToday
                        ? "bg-[#F59E0B] text-[#17153B] ring-2 ring-[#F59E0B]/30"
                        : item.active
                          ? "bg-[var(--amber-soft)] text-[var(--amber-text)]"
                          : "bg-[var(--soft)] text-[var(--muted)]"
                    }`}
                  >
                    {item.isToday ? (
                      <Icon name="flame" className="size-4" />
                    ) : item.active ? (
                      <Icon name="check" className="size-3.5" />
                    ) : (
                      "·"
                    )}
                  </div>
                </div>
              ))}
            </div>

            <p className="mt-4 text-xs leading-5 text-[var(--muted)]">
              Yaxshi odat — eng kuchli super kuch.
            </p>
          </section>

          {/* 3. KUN SO'ZI CARD (High-Contrast Dark Indigo Hero Surface) */}
          <section className="relative overflow-hidden rounded-[20px] border border-[#2A2490]/40 bg-[var(--hero)] p-5 text-white shadow-sm">
            {/* Header: Title + 44x44 Sound Button */}
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-[#FDE68A]">
                <span className="size-1.5 rounded-full bg-[#F59E0B]" />
                KUN SO‘ZI
              </span>
              <button
                type="button"
                onClick={() => playWordAudio(wordOfDay.german)}
                aria-label="Kun so‘zini tinglash"
                className={`flex size-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white hover:bg-white/20 active:scale-95 transition ${
                  isPlayingAudio ? "ring-2 ring-[#F59E0B] animate-pulse" : ""
                }`}
              >
                <Icon name="sound" className="size-5" />
              </button>
            </div>

            {/* German Word */}
            <div className="mt-3">
              <span className="inline-flex items-center justify-center rounded-lg bg-white/15 px-2.5 py-1 text-xs font-extrabold text-[#FDE68A]">
                {wordOfDay.article}
              </span>
              <h3 className="mt-2.5 text-2xl font-black tracking-tight text-white">
                {wordOfDay.german}
              </h3>
              <p className="mt-1 text-sm font-semibold text-[#E5E3F3]">
                {wordOfDay.uzbek}
              </p>
              <p className="mt-2 text-xs italic text-[#BFBCDB]">
                „Jeder Tag ist eine neue Möglichkeit.“
              </p>
            </div>
          </section>

          {/* 4. HÖREN A1-C2 LIVE MODULE CARD */}
          <Link
            href="/hoeren"
            className="block rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 transition hover:border-[#4338CA] shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-black text-[var(--text)]">
                Hören (A1–C2)
              </h2>
              <span className="rounded-full bg-[var(--indigo-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--indigo)]">
                Yangi
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              0 dan Ekspertgacha audio dialoglar, kalit so‘zlar va
              tushuntirishli testlar.
            </p>
          </Link>

          {/* 5. VIDEO DARSLAR MODULE CARD */}
          <Link
            href="/video"
            className="block rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 transition hover:border-[#4338CA] shadow-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-sm font-black text-[var(--text)]">
                Video darslar
              </h2>
              <span className="rounded-full bg-[var(--indigo-soft)] px-2.5 py-0.5 text-xs font-extrabold text-[var(--indigo)]">
                Yangi
              </span>
            </div>
            <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
              Gap-gap subtitr, kalit so‘zlar va ovoz orqali gapirish mashqi —
              darhol ball bilan.
            </p>
          </Link>
        </aside>
      </div>
    </Shell>
  );
}
