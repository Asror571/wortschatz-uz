"use client";
import {
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  SegmentedControl,
} from "@/components/lummeo";
import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { LoadingOrEmpty } from "./shell";
import { buildQueue } from "@/lib/srs";
import { categoryWords } from "@/lib/learning/insights";
import { topicInfo, collectionLevel } from "@/lib/learning/topics";
export function CategoryGrid({
  initialView,
}: {
  initialView?: "lesson" | "topic";
}) {
  const t = useTranslations("Learn");
  const topics = useTranslations("Topics");
  const home = useTranslations("Home");
  const { catalog, states, status, daily, now } = useLearning();
  const [chosenView, setView] = useState<"lesson" | "topic" | undefined>(
    initialView,
  );
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState("all");
  if (!catalog || status !== "ready") return <LoadingOrEmpty />;
  const visible = catalog.categories.map((category) => ({
    category,
    words: categoryWords(category, catalog),
  }));
  const owner = visible.filter(
    ({ category, words }) => topicInfo(category.id) && words.length,
  );
  const type = chosenView ?? (owner.length ? "topic" : "lesson");
  const search = query.trim().toLocaleLowerCase("uz");
  const categories = visible
    .filter(
      ({ category, words }) =>
        category.type === type &&
        (type === "lesson" || words.length > 0) &&
        (type === "lesson" ||
          ((level === "all" ||
            collectionLevel(category.id, words).startsWith(level)) &&
            (!search ||
              `${category.title_uz} ${topicInfo(category.id)?.title ?? ""}`
                .toLocaleLowerCase("uz")
                .includes(search)))),
    )
    .sort((a, b) =>
      type === "topic"
        ? Number(!!topicInfo(b.category.id)) -
            Number(!!topicInfo(a.category.id)) ||
          a.category.sort_order - b.category.sort_order
        : a.category.sort_order - b.category.sort_order,
    );
  return (
    <section>
      <SegmentedControl
        ariaLabel={t("categoryViews")}
        className="mb-5 w-full"
        value={type}
        onChange={setView}
        options={(["lesson", "topic"] as const).map((value) => ({
          value,
          label: t(value === "lesson" ? "byLesson" : "byTopic"),
        }))}
      />
      {type === "topic" ? (
        <div className="mb-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold text-[var(--lm-ink)]">
                {topics("title")}
              </h2>
              <p className="mt-2 text-sm leading-6 text-[var(--lm-ink-secondary)]">
                {topics("inventory", {
                  topics: owner.length,
                  words: owner.reduce((sum, c) => sum + c.words.length, 0),
                })}
              </p>
            </div>
            <span className="text-xs text-[var(--lm-ink-muted)]">
              {topics("source")}
            </span>
          </div>
          <label className="sr-only" htmlFor="topic-search">
            {topics("search")}
          </label>
          <div className="relative">
            <LummeoIcon
              name="search"
              className="absolute top-4 left-4 size-5 text-[var(--lm-primary)]"
            />
            <input
              id="topic-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={topics("searchPlaceholder")}
              className="min-h-13 w-full rounded-full border border-[var(--lm-border)] bg-[var(--lm-surface)] py-3 pr-4 pl-12 text-base text-[var(--lm-ink)]"
            />
          </div>
          <div
            role="group"
            aria-label={topics("levelFilter")}
            className="mt-4 flex gap-2"
          >
            {["all", "A1", "A2"].map((value) => (
              <button
                key={value}
                aria-pressed={level === value}
                onClick={() => setLevel(value)}
                className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${level === value ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white" : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)]"}`}
              >
                {value === "all" ? topics("all") : value}
              </button>
            ))}
          </div>
        </div>
      ) : null}
      <div
        role="tabpanel"
        id="category-panel"
        aria-label={t(type === "lesson" ? "byLesson" : "byTopic")}
        className="grid grid-cols-1 gap-4 min-[560px]:grid-cols-2 xl:grid-cols-3"
      >
        {categories.map(({ category, words }) => {
          const seen = words.filter((w) => states[w.id]).length,
            mastered = words.filter((w) => states[w.id]?.mastered).length;
          const locked =
            !catalog.user &&
            category.type === "lesson" &&
            category.slug !== "lektion-1";
          const percent = words.length
            ? Math.round((mastered / words.length) * 100)
            : 0;
          const info = topicInfo(category.id);
          const canStudy =
            buildQueue(
              words,
              states,
              new Date(now),
              Math.max(0, catalog.settings.daily_goal - daily.new_words),
              Math.max(0, 100 - (daily.reviews - daily.new_words)),
            ).length > 0;
          return (
            <LummeoCard
              key={category.id}
              variant="interactive"
              padding="lg"
              data-topic-slug={category.slug}
              className="flex flex-col"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--lm-primary-soft)] font-bold text-[var(--lm-primary)]">
                  {category.type === "lesson" ? (
                    category.slug.replace("lektion-", "").padStart(2, "0")
                  ) : info ? (
                    String(info.order).padStart(2, "0")
                  ) : (
                    <LummeoIcon name="book" className="size-5" />
                  )}
                </span>
                <span className="rounded-full border border-[var(--lm-border)] px-3 py-1.5 text-xs font-semibold text-[var(--lm-ink-secondary)]">
                  {locked
                    ? t("login")
                    : collectionLevel(category.id, words) || "A1.1"}
                </span>
              </div>
              <h3 className="text-lg font-bold text-[var(--lm-ink)]">
                {category.title_uz}
              </h3>
              {info ? (
                <p
                  lang="de"
                  className="mt-1 text-sm text-[var(--lm-ink-muted)]"
                >
                  {info.title}
                </p>
              ) : null}
              <p className="mt-3 text-base text-[var(--lm-ink-secondary)]">
                {locked ? t("locked") : t("wordCount", { count: words.length })}
              </p>
              <p className="mt-3 text-xs text-[var(--lm-ink-muted)]">
                {home("lessonSeen", { seen, total: words.length })}
              </p>
              <div className="mt-3">
                <ProgressBar
                  value={percent}
                  tone="success"
                  label={t("masteredProgress", { percent })}
                />
              </div>
              <p className="mt-2 text-xs text-[var(--lm-ink-muted)]">
                {t("masteredProgress", { percent })}
              </p>
              <div className="mt-auto pt-5">
                {locked ? (
                  <Link
                    className="text-sm font-semibold text-[var(--lm-primary)]"
                    href="/login"
                  >
                    {t("login")}
                  </Link>
                ) : words.length ? (
                  <>
                    <Link
                      className="inline-flex items-center gap-1 text-sm font-semibold text-[var(--lm-primary)]"
                      href={`/study?category=${category.id}${canStudy ? "" : "&practice=1"}`}
                    >
                      {topics(
                        !canStudy ? "practice" : seen ? "continue" : "start",
                      )}
                      <LummeoIcon name="arrowRight" className="size-4" />
                    </Link>
                    <Link
                      className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-[var(--lm-primary)]"
                      href={`/lessons/${category.id}`}
                    >
                      {t("lessonOverview")}
                    </Link>
                  </>
                ) : (
                  <span className="inline-flex min-h-11 text-sm text-[var(--lm-ink-muted)]">
                    {t("notReady")}
                  </span>
                )}
              </div>
            </LummeoCard>
          );
        })}
      </div>
      {!categories.length ? (
        <p className="rounded-[20px] border border-[var(--lm-border)] bg-[var(--lm-surface)] mt-5 p-5 text-base leading-7 text-[var(--lm-ink-secondary)]">
          {type === "topic" && (query || level !== "all")
            ? topics("noResults")
            : t("topicsPending")}
        </p>
      ) : null}
    </section>
  );
}
