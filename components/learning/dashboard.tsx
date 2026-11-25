"use client";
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
  const words = catalog?.words ?? [];
  const insights = learningInsights(words, states, new Date(now));
  const recommended = catalog
    ? recommendedCategory(catalog, states, new Date(now))
    : null;
  const goal = catalog?.settings.daily_goal ?? 10;
  const planned = catalog
    ? buildQueue(
        recommended ? categoryWords(recommended, catalog) : words,
        states,
        new Date(now),
        Math.max(0, goal - daily.new_words),
        Math.max(0, 100 - (daily.reviews - daily.new_words)),
      ).slice(0, 10)
    : [];
  const studyHref = `/study/session?start=1${recommended ? `&category=${recommended.id}` : ""}`;
  const lessons = catalog?.categories.filter((c) => c.type === "lesson") ?? [];
  const activeDays = catalog?.user
    ? catalog.active_days
    : events.map((e) => tashkentDay(new Date(e.created_at)));
  const streak = currentStreak(activeDays, new Date(now));
  const recentLessons = lessons.filter((c) =>
    categoryWords(c, catalog!).some((w) => states[w.id]),
  );
  const lessonPreview = [
    ...new Map(
      [
        ...(recommended?.type === "lesson" ? [recommended] : []),
        ...recentLessons,
        ...lessons,
      ].map((c) => [c.id, c]),
    ).values(),
  ].slice(0, 3);
  const week = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(`${tashkentDay(new Date(now))}T12:00:00+05:00`);
    date.setUTCDate(date.getUTCDate() - 6 + i);
    return {
      day: tashkentDay(date),
      label: learn(`weekdays.${date.getUTCDay()}`),
      active: activeDays.includes(tashkentDay(date)),
    };
  });
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  return (
    <Shell>
      <header className="mb-6 relative pr-14">
        <Link
          href="/words"
          aria-label={learn("dictionary")}
          className="absolute right-0 top-0 flex size-11 items-center justify-center rounded-full border border-border bg-white text-primary"
        >
          <Icon name="search" className="size-5" />
        </Link>
        <p className="eyebrow">{t("learningHome")}</p>
        <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
          {t("warmWelcome")}
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-7 text-slate-600">
          {t(
            canResume
              ? "resumeWelcome"
              : insights.due.length
                ? "dueWelcome"
                : "smallWelcome",
            { count: insights.due.length },
          )}
        </p>
      </header>
      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_292px]">
        <div className="min-w-0 space-y-7">
          <section className="course-hero relative overflow-hidden rounded-[28px] p-5 sm:p-8">
            <div className="grid items-center gap-5 sm:grid-cols-[minmax(0,1fr)_180px]">
              <div>
                <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--border)] bg-white/80 px-3 py-1.5 text-[10px] font-extrabold tracking-wider text-primary">
                  <Icon name="flag" className="size-3.5" />
                  {t("mission")}
                </span>
                <h2 className="max-w-md text-[32px] leading-[1.12] font-extrabold tracking-[-.055em] sm:text-[40px]">
                  {t(
                    !words.length
                      ? "contentPendingHero"
                      : insights.due.length
                        ? "reviewHero"
                        : planned.length
                          ? "learnHero"
                          : "restHero",
                    { count: planned.length },
                  )}
                </h2>
                <p className="mt-4 max-w-md text-sm leading-6 text-[var(--text-secondary)]">
                  {t(
                    !words.length
                      ? "contentPendingDetail"
                      : insights.due.length
                        ? "reviewDetail"
                        : planned.length
                          ? "learnDetail"
                          : "restDetail",
                    { count: insights.due.length },
                  )}
                </p>
                {words.length ? (
                  <div className="mt-6">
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
                      className="primary-link w-full text-sm sm:w-auto"
                    >
                      {canResume || planned.length
                        ? learn("continue")
                        : t("lightPractice")}
                      <Icon name="arrow" className="size-4" />
                    </Link>
                    <p className="mt-3 flex items-center gap-2 text-[11px] font-medium text-[var(--text-secondary)]">
                      <Icon name="clock" className="size-3.5" />
                      {t("sessionMeta", { count: planned.length })}
                    </p>
                  </div>
                ) : (
                  <div className="mt-6">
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
                  <p className="mt-2 text-sm text-[var(--ds-muted)]">
                    {screen("dailyCount", { count: daily.new_words, goal })}
                  </p>
                  <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-[var(--ds-notice)]">
                    <Icon name="flame" className="size-4" />
                    {t("streak", { count: streak })}
                  </p>
                </div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-3 gap-2 border-t border-[var(--border)] pt-4 text-[10px] font-semibold text-[var(--text-secondary)] sm:text-xs">
              {(["meet", "recall", "repeat"] as const).map((key, i) => (
                <p key={key} className="flex items-center gap-2">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-white text-[10px] font-extrabold text-primary">
                    {i + 1}
                  </span>
                  {t(`method.${key}`)}
                </p>
              ))}
            </div>
          </section>
          <section
            className="grid gap-4 sm:grid-cols-2"
            aria-label={screen("reviewTitle")}
          >
            <Link href="/study/review" className="surface next-action">
              <span className="path-icon">
                <Icon name="repeat" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block">{screen("reviewTitle")}</strong>
                <span className="mt-2 block text-sm text-[var(--ds-muted)]">
                  {screen(
                    insights.due.length ? "reviewDetail" : "reviewEmpty",
                    { count: insights.due.length },
                  )}
                </span>
              </span>
              <Icon name="chevron" />
            </Link>
            <Link
              href="/study/session?mode=multiple_choice_de_uz&practice=1&start=1&size=5"
              className="surface next-action"
            >
              <span className="path-icon">
                <Icon name="spark" />
              </span>
              <span className="min-w-0 flex-1">
                <strong className="block">{screen("challengeTitle")}</strong>
                <span className="mt-2 block text-sm text-[var(--ds-muted)]">
                  {screen("challengeDetail")}
                </span>
              </span>
              <Icon name="chevron" />
            </Link>
          </section>
          <section
            aria-label={learn("today")}
            className="grid grid-cols-3 divide-x divide-border rounded-2xl border border-border bg-white py-4"
          >
            {[
              { count: insights.due.length, key: "due", icon: "repeat" },
              { count: insights.seen, key: "seen", icon: "book" },
              { count: insights.mastered, key: "mastered", icon: "check" },
            ].map((stat) => (
              <div key={stat.key} className="px-3 sm:px-5">
                <Icon
                  name={stat.icon as IconName}
                  className="mb-3 size-4 text-primary"
                />
                <p className="text-2xl font-extrabold sm:text-3xl">
                  {stat.count}
                </p>
                <p className="mt-1 text-[10px] leading-4 text-slate-500 sm:text-xs">
                  {t(`stats.${stat.key}`)}
                </p>
              </div>
            ))}
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="section-title">{t("choosePractice")}</h2>
              <span className="hidden text-[10px] font-semibold text-slate-500 sm:block">
                {t("choosePracticeHint")}
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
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
                color="bg-[#edf3df] text-[#536c2f]"
                title={t("articleTitle")}
                detail={t("articleDetail")}
                badge="■ der · ▲ die · ● das"
              />
            </div>
          </section>
          <section>
            <div className="mb-4 flex items-center justify-between gap-3">
              <h2 className="section-title">{t("lessonPath")}</h2>
              <Link href="/study/lessons" className="quiet-link">
                {t("allLessons")}
                <Icon name="chevron" className="size-3" />
              </Link>
            </div>
            <div className="surface divide-y divide-border px-4 sm:px-5">
              {lessonPreview.map((lesson, i) => {
                const items = categoryWords(lesson, catalog!);
                const seen = items.filter((w) => states[w.id]).length;
                const locked = !catalog?.user && lesson.slug !== "lektion-1";
                return (
                  <Link
                    key={lesson.id}
                    href={locked ? "/login" : `/lessons/${lesson.id}`}
                    className="flex items-center gap-3 py-5"
                  >
                    <span
                      className={`flex size-12 shrink-0 items-center justify-center rounded-2xl text-sm font-extrabold ${recommended?.id === lesson.id ? "bg-primary text-white" : "bg-[var(--surface-blue)] text-primary"}`}
                    >
                      {String(
                        Number(lesson.slug.replace("lektion-", "")) || i + 1,
                      ).padStart(2, "0")}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-extrabold">
                        {lesson.title_uz}
                      </span>
                      <span className="mt-1 block text-[11px] text-slate-500">
                        {t("lessonSeen", { seen, total: items.length })}
                      </span>
                    </span>
                    <span className="hidden rounded-full bg-[var(--surface-blue)] px-3 py-1.5 text-[10px] font-bold text-primary sm:block">
                      {t(seen ? "inProgress" : "notStarted")}
                    </span>
                    <Icon
                      name="chevron"
                      className="size-4 shrink-0 text-slate-400"
                    />
                  </Link>
                );
              })}
              {!lessonPreview.length ? (
                <p className="py-5 text-sm text-slate-500">
                  {learn("loadingDetail")}
                </p>
              ) : null}
            </div>
          </section>
        </div>
        <aside className="grid min-w-0 gap-5 sm:grid-cols-2 xl:grid-cols-1">
          <section className="surface p-5">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-extrabold">{t("dailyPlan")}</h2>
              <Icon name="target" className="size-4 text-primary" />
            </div>
            <div className="mt-5 flex items-center justify-between gap-3">
              <div>
                <p className="text-2xl font-bold">
                  {daily.new_words} / {goal}
                </p>
                <p className="mt-2 text-xs text-slate-600">{t("newWords")}</p>
                <p className="mt-2 flex items-center gap-1 text-xs font-semibold text-[var(--warm-text)]">
                  <Icon name="flame" className="size-4" />
                  {t("streak", { count: streak })}
                </p>
              </div>
              <ProgressRing
                value={daily.new_words}
                max={goal}
                label={learn("dailyGoal")}
              />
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
                    className={`mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full border ${item.done ? "border-[#d5e4ba] bg-[#edf3df] text-[#4e6c2b]" : "border-[var(--border)] text-slate-500"}`}
                  >
                    {item.done ? (
                      <Icon name="check" className="size-3.5" />
                    ) : (
                      <span className="text-[10px] font-bold">{i + 1}</span>
                    )}
                  </span>
                  <span>
                    <span className="block text-xs font-bold">
                      {item.title}
                    </span>
                    <span className="mt-1 block text-[11px] leading-5 text-slate-500">
                      {item.detail}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            <Link
              href="/progress"
              className="quiet-link mt-4 w-full justify-center border-t border-border pt-3"
            >
              {t("openProgress")}
              <Icon name="arrow" className="size-3.5" />
            </Link>
          </section>
          <section className="surface p-5">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-sm font-extrabold">{t("yourRhythm")}</h2>
              <span className="flex items-center gap-1 text-xs font-bold text-[var(--warm-text)]">
                <Icon name="flame" className="size-4" />
                {streak}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {week.map((day, i) => (
                <div key={day.day} className="text-center">
                  <span className="hidden text-[10px] font-semibold text-slate-500 sm:block">
                    {day.label}
                  </span>
                  <span
                    aria-label={`${day.day}: ${learn(day.active ? "dayActive" : "dayEmpty")}`}
                    className={`mt-2 flex aspect-square items-center justify-center rounded-full text-xs ${day.active ? "bg-primary text-white" : i === 6 ? "border-2 border-[var(--border)] bg-[var(--surface-blue)] text-primary" : "bg-[var(--surface-blue)] text-slate-500"}`}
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
            <p className="mt-4 text-[11px] leading-5 text-slate-500">
              {t("rhythmHint")}
            </p>
          </section>
          <section className="rounded-[24px] bg-[var(--banner-blue)] p-5 text-white">
            <Icon name="repeat" className="mb-4 size-6 text-[#dbe9ab]" />
            <h2 className="text-lg font-extrabold">
              {t(insights.difficult.length ? "repairTitle" : "coachTitle")}
            </h2>
            <p className="mt-3 text-xs leading-6 text-[#dbe7f0]">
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
              className="mt-4 inline-flex items-center gap-3 text-xs font-extrabold text-[#e0ecb5]"
            >
              {t("coachAction")}
              <Icon name="arrow" className="size-4" />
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
      className="surface lesson-tile flex min-w-0 flex-col p-4 sm:p-5"
    >
      <span
        className={`mb-4 flex size-11 items-center justify-center rounded-2xl ${color}`}
      >
        <Icon name={icon} className="size-5" />
      </span>
      <h3 className="text-base font-extrabold sm:text-lg">{title}</h3>
      <p className="mt-2 flex-1 text-[11px] leading-5 text-slate-500 sm:text-xs">
        {detail}
      </p>
      <span className="mt-4 flex items-center justify-between gap-2 text-[10px] font-bold text-primary">
        {badge}
        <Icon name="arrow" className="size-3.5 shrink-0" />
      </span>
    </Link>
  );
}
