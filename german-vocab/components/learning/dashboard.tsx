"use client";
import { useMemo } from "react";
import Link from "next/link";
import { useJourney, resumable } from "@/lib/navigation/store";
import { useOnboarding } from "@/lib/onboarding/store";
import { HomeSearch } from "./home-search";
import { ProgressRing } from "./progress-ring";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { Shell, LoadingOrEmpty } from "./shell";
import { Icon, type IconName } from "@/components/design/icon";
import {
  learningInsights,
  recommendedCategory,
  categoryWords,
} from "@/lib/learning/insights";
import { buildQueue, tashkentDay } from "@/lib/srs";
import { currentStreak } from "@/lib/learning/progress";

export function Dashboard() {
  const t = useTranslations("Home");
  const screen = useTranslations("Screens");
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
    () => (catalog ? recommendedCategory(catalog, states, new Date(now)) : null),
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
    [catalog, recommended, words, states, now, goal, daily.new_words, daily.reviews],
  );
  const missionCount =
    canResume && draft ? draft.remaining.length : planned.length;
  const studyHref = `/study/session?start=1${recommended ? `&category=${recommended.id}` : ""}`;
  const lessons = useMemo(
    () => catalog?.categories.filter((c) => c.type === "lesson") ?? [],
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
  const recentLessons = useMemo(
    () =>
      lessons.filter((c) =>
        categoryWords(c, catalog!).some((w) => states[w.id]),
      ),
    [lessons, catalog, states],
  );
  const lessonPreview = useMemo(
    () =>
      [
        ...new Map(
          [
            ...(recommended?.type === "lesson" ? [recommended] : []),
            ...recentLessons,
            ...lessons,
          ].map((c) => [c.id, c]),
        ).values(),
      ].slice(0, 3),
    [recommended, recentLessons, lessons],
  );
  const week = useMemo(() => {
    return Array.from({ length: 7 }, (_, i) => {
      const date = new Date(`${tashkentDay(new Date(now))}T12:00:00+05:00`);
      date.setUTCDate(date.getUTCDate() - 6 + i);
      return {
        day: tashkentDay(date),
        label: learn(`weekdays.${date.getUTCDay()}`),
        active: activeDays.includes(tashkentDay(date)),
      };
    });
  }, [now, learn, activeDays]);
  const intro = (
    <header className="home-intro mb-6 relative pr-14">
      <Link
        href="/words"
        aria-label={learn("dictionary")}
        className="btn-press absolute right-0 top-0 flex size-11 items-center justify-center rounded-full border border-border bg-[var(--ds-surface)] text-primary hover:border-primary shadow-xs transition-colors"
      >
        <Icon name="search" className="size-5" />
      </Link>
      <p className="eyebrow">{t("learningHome")}</p>
      <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
        {t("warmWelcome")}
      </h1>
      <p className="mt-3 hidden max-w-2xl text-base leading-7 text-slate-600 sm:block">
        {t(
          canResume
            ? "resumeWelcome"
            : insights.due.length
              ? "dueWelcome"
              : "smallWelcome",
          { count: insights.due.length },
        )}
      </p>
      <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)] sm:hidden">
        {t("mobileWelcome")}
      </p>
    </header>
  );
  if (!catalog || status !== "ready")
    return (
      <Shell>
        {intro}
        <LoadingOrEmpty />
      </Shell>
    );
  return (
    <Shell>
      {intro}
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_292px]">
        <div className="min-w-0 space-y-7">
          <section className="card-3d relative overflow-hidden p-6 sm:p-8">
            <div className="grid items-center gap-6 sm:grid-cols-[minmax(0,1fr)_180px]">
              <div>
                <span className="home-mission-label mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--surface-blue)] px-3.5 py-1.5 text-[10px] font-extrabold tracking-wider text-primary shadow-xs">
                  <Icon name="flag" className="size-3.5" />
                  {t("mission")}
                </span>
                <h2 className="max-w-md text-[32px] leading-[1.12] font-extrabold tracking-[-.055em] sm:text-[40px]">
                  {t(
                    !words.length
                      ? "contentPendingHero"
                      : canResume
                        ? "resumeHero"
                        : insights.due.length
                          ? "reviewHero"
                          : planned.length
                            ? "learnHero"
                            : "restHero",
                    {
                      count: missionCount,
                    },
                  )}
                </h2>
                <p className="home-mission-copy mt-4 max-w-md text-sm leading-6 text-[var(--ds-muted)]">
                  {t(
                    !words.length
                      ? "contentPendingDetail"
                      : canResume
                        ? "resumeWelcome"
                        : insights.due.length
                          ? "reviewDetail"
                          : planned.length
                            ? "learnDetail"
                            : "restDetail",
                    { count: insights.due.length },
                  )}
                </p>
                {words.length ? (
                  <div className="home-mission-action mt-6">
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
                      className="btn-3d btn-3d-accent min-h-14 px-8 text-base shadow-[0_5px_0_var(--accent-edge)] inline-flex items-center gap-3 w-full sm:w-auto"
                    >
                      <span>
                        {canResume || planned.length
                          ? learn("continue")
                          : t("lightPractice")}
                      </span>
                      <Icon name="arrow" className="size-5" />
                    </Link>
                    <p className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[var(--ds-muted)]">
                      <Icon name="clock" className="size-3.5" />
                      {t("sessionMeta", {
                        count: missionCount,
                      })}
                    </p>
                  </div>
                ) : (
                  <div className="home-mission-action mt-6">
                    <LoadingOrEmpty empty={status === "ready"} />
                  </div>
                )}
              </div>
              <div className="daily-focus">
                <ProgressRing
                  value={daily.new_words}
                  max={goal}
                  label={learn("dailyGoal")}
                />
                <div>
                  <p className="text-sm font-bold">{screen("dailyTitle")}</p>
                  <p className="mt-2 text-sm text-[var(--ds-muted)] tabular-nums">
                    {screen("dailyCount", { count: daily.new_words, goal })}
                  </p>
                  <p className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                    <Icon name="flame" className="size-4" />
                    {t("streak", { count: streak })} 🔥
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-4 text-[10px] font-semibold text-[var(--ds-muted)] sm:text-xs">
              {(["meet", "recall", "repeat"] as const).map((key, i) => (
                <p key={key} className="flex items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-[var(--surface-blue)] text-[10px] font-extrabold text-primary">
                    {i + 1}
                  </span>
                  {t(`method.${key}`)}
                </p>
              ))}
            </div>
          </section>

          {/* 3 ta Katta Tanlov Kartochkasi (Kategoriyalar, Darslar, Artikllar) */}
          <section aria-label="Asosiy o'quv bo'limlari">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="section-title">O‘quv yo‘nalishlari</h2>
              <span className="text-xs font-semibold text-[var(--ds-muted)]">3 ta asosiy bo‘lim</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              {/* 1. Kategoriyalar */}
              <Link
                href="/study/categories"
                className="card-3d card-3d-interactive flex flex-col justify-between p-5 sm:p-6 group"
              >
                <div>
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary shadow-xs">
                    <Icon name="grid" className="size-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold group-hover:text-primary transition-colors">
                    Kategoriyalar
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-[var(--ds-muted)]">
                    Oila, Ovqat, Transport, Shahar va kundalik mavzular bo‘yicha lug‘atlar
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-bold text-primary">
                  <span className="tabular-nums">
                    {catalog?.categories.filter((c) => c.type === "topic").length ?? 0} ta mavzu
                  </span>
                  <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              {/* 2. Darslar */}
              <Link
                href="/study/lessons"
                className="card-3d card-3d-interactive flex flex-col justify-between p-5 sm:p-6 group"
              >
                <div>
                  <div className="flex size-12 items-center justify-center rounded-2xl bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 shadow-xs">
                    <Icon name="book" className="size-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold group-hover:text-primary transition-colors">
                    Darslar (A1.1)
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-[var(--ds-muted)]">
                    Kutubxonadagi 12 ta tizimli dars bo‘yicha bosqichma-bosqich o‘rganish
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-bold text-primary">
                  <span className="tabular-nums">{lessons.length} ta dars</span>
                  <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>

              {/* 3. Artikllar */}
              <Link
                href="/study/articles"
                className="card-3d card-3d-interactive flex flex-col justify-between p-5 sm:p-6 group"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="flex size-8 items-center justify-center rounded-xl bg-blue-500/15 text-xs font-black text-blue-600 dark:text-blue-400">
                      der
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-xl bg-rose-500/15 text-xs font-black text-rose-600 dark:text-rose-400">
                      die
                    </span>
                    <span className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/15 text-xs font-black text-emerald-600 dark:text-emerald-400">
                      das
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-extrabold group-hover:text-primary transition-colors">
                    Artikllar (der/die/das)
                  </h3>
                  <p className="mt-1.5 text-xs leading-5 text-[var(--ds-muted)]">
                    Ranglar bilan eslab qolish va jins qoidalarini mustahkamlash
                  </p>
                </div>
                <div className="mt-5 flex items-center justify-between border-t border-[var(--border)] pt-3 text-xs font-bold text-primary">
                  <span className="tabular-nums">3 ta to‘plam</span>
                  <Icon name="arrow" className="size-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            </div>
          </section>

          {/* Takrorlash kartochkasi */}
          <section
            className="grid gap-4 sm:grid-cols-2"
            aria-label={screen("reviewTitle")}
          >
            <Link href="/study/review" className="card-3d card-3d-interactive next-action">
              <span className="path-icon shadow-xs">
                <Icon name="repeat" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-base font-bold">{screen("reviewTitle")}</strong>
                <span className="mt-1 block text-sm text-[var(--ds-muted)] tabular-nums">
                  {screen(
                    insights.due.length ? "reviewDetail" : "reviewEmpty",
                    { count: insights.due.length },
                  )}
                </span>
              </span>
              <Icon name="chevron" className="size-5 shrink-0 text-[var(--ds-muted)]" />
            </Link>
            <Link
              href="/study/session?mode=multiple_choice_de_uz&practice=1&start=1&size=5"
              className="card-3d card-3d-interactive next-action"
            >
              <span className="path-icon shadow-xs">
                <Icon name="spark" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block text-base font-bold">{screen("challengeTitle")}</strong>
                <span className="mt-1 block text-sm text-[var(--ds-muted)]">
                  {screen("challengeDetail")}
                </span>
              </span>
              <Icon name="chevron" className="size-5 shrink-0 text-[var(--ds-muted)]" />
            </Link>
          </section>
          <section
            aria-label={learn("today")}
            className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-[var(--ds-surface)] py-4 shadow-xs"
          >
            {[
              { count: insights.due.length, key: "due", icon: "repeat" },
              { count: insights.seen, key: "seen", icon: "book" },
              { count: insights.mastered, key: "mastered", icon: "check" },
            ].map((stat) => (
              <div key={stat.key} className="px-3 sm:px-5">
                <Icon
                  name={stat.icon as IconName}
                  className="mb-2 size-4 text-primary"
                />
                <p className="text-2xl font-extrabold sm:text-3xl tabular-nums">
                  {stat.count}
                </p>
                <p className="mt-1 text-[11px] leading-4 text-[var(--ds-muted)] sm:text-xs">
                  {t(`stats.${stat.key}`)}
                </p>
              </div>
            ))}
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="section-title">{t("choosePractice")}</h2>
              <span className="hidden text-[11px] font-semibold text-[var(--ds-muted)] sm:block">
                {t("choosePracticeHint")}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-4">
              <Activity
                href="/games#picture_recall"
                icon="cards"
                color="bg-[var(--surface-blue)] text-primary"
                title={t("pictureTitle")}
                detail={t("pictureDetail")}
                badge={t("untimed")}
              />
              <Activity
                href="/articles"
                icon="grid"
                color="bg-[var(--ds-green)]/15 text-[var(--ds-green)]"
                title={t("articleTitle")}
                detail={t("articleDetail")}
                badge="■ der · ▲ die · ● das"
              />
            </div>
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="section-title">{t("lessonPath")}</h2>
              <Link href="/study/lessons" className="quiet-link hover:underline">
                {t("allLessons")}
                <Icon name="chevron" className="size-3" />
              </Link>
            </div>
            <div className="surface divide-y divide-border px-4 sm:px-5 shadow-xs">
              {lessonPreview.map((lesson, i) => {
                const items = categoryWords(lesson, catalog!);
                const seen = items.filter((w) => states[w.id]).length;
                const locked = !catalog?.user && lesson.slug !== "lektion-1";
                return (
                  <Link
                    key={lesson.id}
                    href={locked ? "/login" : `/lessons/${lesson.id}`}
                    className="flex items-center gap-3 py-4 sm:py-5 hover:bg-[var(--ds-pale)]/40 -mx-4 sm:-mx-5 px-4 sm:px-5 transition-colors rounded-xl"
                  >
                    <span
                      className={`flex size-11 sm:size-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold tabular-nums shadow-xs ${recommended?.id === lesson.id ? "bg-primary text-white" : "bg-[var(--surface-blue)] text-primary"}`}
                    >
                      {String(
                        Number(lesson.slug.replace("lektion-", "")) || i + 1,
                      ).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold">
                        {lesson.title_uz}
                      </span>
                      <span className="mt-1 block text-[11px] text-[var(--ds-muted)] tabular-nums">
                        {t("lessonSeen", { seen, total: items.length })}
                      </span>
                    </span>
                    <span className="hidden rounded-full bg-[var(--surface-blue)] px-3 py-1.5 text-[10px] font-bold text-primary sm:block">
                      {t(seen ? "inProgress" : "notStarted")}
                    </span>
                    <Icon
                      name="chevron"
                      className="size-4 shrink-0 text-[var(--ds-muted)]"
                    />
                  </Link>
                );
              })}
              {!lessonPreview.length ? (
                <p className="py-5 text-sm text-[var(--ds-muted)]">
                  {learn("loadingDetail")}
                </p>
              ) : null}
            </div>
          </section>
        </div>
        <aside className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <section className="card-3d p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold">{t("dailyPlan")}</h2>
              <Icon name="target" className="size-4 text-primary" />
            </div>
            <ul className="mt-5 space-y-4">
              {[
                {
                  done: daily.new_words >= Math.min(10, goal),
                  title: t("planLearn", { count: Math.min(10, goal) }),
                  detail: t("planLearnDetail"),
                },
                {
                  done: insights.seen > 0 && insights.due.length === 0,
                  title: t("planReview"),
                  detail: t(
                    insights.seen ? "planReviewDetail" : "planReviewNew",
                  ),
                },
              ].map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <span
                    className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border ${item.done ? "border-[var(--ds-green)]/40 bg-[var(--ds-green)]/15 text-[var(--ds-green)]" : "border-[var(--border)] text-[var(--ds-muted)]"}`}
                  >
                    {item.done ? (
                      <Icon name="check" className="size-3.5" />
                    ) : (
                      <span className="text-[10px] font-bold tabular-nums">{i + 1}</span>
                    )}
                  </span>
                  <span>
                    <span className="block text-xs font-bold">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-[11px] leading-5 text-[var(--ds-muted)]">
                      {item.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/progress"
              className="quiet-link mt-4 w-full justify-center border-t border-[var(--border)] pt-3 hover:underline"
            >
              {t("openProgress")}
              <Icon name="arrow" className="size-3.5" />
            </Link>
          </section>

          <section className="card-3d p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-extrabold">{t("yourRhythm")}</h2>
              <span className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 tabular-nums">
                <Icon name="flame" className="size-4" />
                {streak} 🔥
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {week.map((day, i) => (
                <div key={day.day} className="text-center">
                  <span className="hidden text-[10px] font-semibold text-[var(--ds-muted)] sm:block">
                    {day.label}
                  </span>
                  <span
                    aria-label={`${day.day}: ${learn(day.active ? "dayActive" : "dayEmpty")}`}
                    className={`mt-2 flex aspect-square items-center justify-center rounded-full text-xs font-bold tabular-nums transition-transform active:scale-95 ${day.active ? "bg-primary text-white shadow-xs" : i === 6 ? "border-2 border-[var(--border)] bg-[var(--surface-blue)] text-primary" : "bg-[var(--surface-blue)] text-[var(--ds-muted)]"}`}
                  >
                    {day.active ? (
                      <Icon name="check" className="size-3" />
                    ) : (
                      "·"
                    )}
                  </span>
                </div>
              ))}
            </div>
            <p className="mt-4 text-[11px] leading-5 text-[var(--ds-muted)]">
              {t("rhythmHint")}
            </p>
          </section>

          {/* Kelajakdagi Mock Imtihonlar kengayish bloki */}
          <section className="card-3d p-5 border-dashed relative overflow-hidden bg-gradient-to-br from-[var(--card)] to-[var(--surface-blue)]/50">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-base select-none" aria-hidden="true">🔒</span>
                <h2 className="text-sm font-extrabold">Mock Imtihonlar</h2>
              </div>
              <span className="rounded-full bg-[var(--surface-blue)] px-2.5 py-0.5 text-[10px] font-extrabold text-primary border border-primary/20">
                Tez kunda
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-5 text-[var(--ds-muted)]">
              Goethe-Zertifikat A1/A2, ÖSD va telc xalqaro imtihonlari formati bo‘yicha to‘liq sinov testlari platformaga qo‘shilmoqda.
            </p>
          </section>

          <section className="card-3d card-3d-banner p-5 shadow-xs">
            <Icon name="repeat" className="mb-3 size-6 text-amber-300" />
            <h2 className="text-lg font-extrabold tracking-tight text-white">
              {t(insights.difficult.length ? "repairTitle" : "coachTitle")}
            </h2>
            <p className="mt-2 text-xs leading-5 text-white/85">
              {t(insights.difficult.length ? "repairDetail" : "coachDetail", {
                count: insights.difficult.length,
              })}
            </p>
            <Link
              href={
                insights.difficult.length
                  ? "/games#mistake_recall"
                  : "/study?mode=typing"
              }
              className="banner-cta mt-4 inline-flex items-center gap-2 text-xs font-bold text-amber-300 hover:underline"
            >
              {t("coachAction")}
              <Icon name="arrow" className="size-3.5" />
            </Link>
          </section>
        </aside>
      </div>
      {!catalog?.user && status === "ready" ? (
        <p className="mt-6 text-xs leading-6 text-slate-500">
          {learn("guestNotice")}
        </p>
      ) : null}
      <section className="surface mt-7 p-5 sm:p-7">
        <h2 className="text-xl font-bold">{t("quickSearchTitle")}</h2>
        <p className="mt-2 text-base leading-7 text-slate-600">
          {t("quickSearchHint")}
        </p>
        <HomeSearch />
        <div className="mt-4 flex flex-wrap gap-2">
          {[
            { href: "/words", label: "dictionary", icon: "book" },
            { href: "/study/categories", label: "categories", icon: "grid" },
            { href: "/study/articles", label: "articles", icon: "cards" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center gap-2 rounded-full border border-border px-4 text-sm font-semibold text-primary"
            >
              <Icon name={item.icon as IconName} className="size-4" />
              {item.label === "categories"
                ? t("topicShortcut")
                : learn(item.label)}
            </Link>
          ))}
        </div>
      </section>
    </Shell>
  );
}
function Activity({
  href,
  icon,
  color,
  title,
  detail,
  badge,
}: {
  href: string;
  icon: IconName;
  color: string;
  title: string;
  detail: string;
  badge: string;
}) {
  return (
    <Link
      href={href}
      className="surface lesson-tile interactive-card flex min-w-0 flex-col p-4 sm:p-5 shadow-xs"
    >
      <span
        className={`mb-4 flex size-11 items-center justify-center rounded-2xl shadow-xs ${color}`}
      >
        <Icon name={icon} className="size-5" />
      </span>
      <h3 className="text-base font-extrabold sm:text-lg">{title}</h3>
      <p className="mt-2 flex-1 text-[11px] leading-5 text-[var(--ds-muted)] sm:text-xs">
        {detail}
      </p>
      <span className="mt-4 flex items-center justify-between gap-2 text-[10px] font-bold text-primary">
        <span className="truncate">{badge}</span>
        <Icon name="arrow" className="size-3.5 shrink-0" />
      </span>
    </Link>
  );
}
