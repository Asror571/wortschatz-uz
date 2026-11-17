"use client";
import { Icon } from "@/components/design/icon";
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
      <div
        role="tablist"
        aria-label={t("categoryViews")}
        className="mb-5 grid grid-cols-2 rounded-full border border-border bg-white p-1"
      >
        {(["lesson", "topic"] as const).map((value) => (
          <button
            key={value}
            role="tab"
            aria-selected={type === value}
            aria-controls="category-panel"
            id={`tab-${value}`}
            onClick={() => setView(value)}
            className={`rounded-full px-2 py-2 text-sm font-semibold ${type === value ? "bg-primary text-white" : "text-slate-700"}`}
          >
            {t(value === "lesson" ? "byLesson" : "byTopic")}
          </button>
        ))}
      </div>
      {type === "topic" ? (
        <div className="mb-6">
          <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-bold">{topics("title")}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {topics("inventory", {
                  topics: owner.length,
                  words: owner.reduce((sum, c) => sum + c.words.length, 0),
                })}
              </p>
            </div>
            <span className="text-xs text-slate-500">{topics("source")}</span>
          </div>
          <label className="sr-only" htmlFor="topic-search">
            {topics("search")}
          </label>
          <div className="relative">
            <Icon
              name="search"
              className="absolute top-4 left-4 size-5 text-primary"
            />
            <input
              id="topic-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={topics("searchPlaceholder")}
              className="min-h-13 w-full rounded-full border border-border bg-white py-3 pr-4 pl-12 text-base"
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
                className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${level === value ? "border-primary bg-primary text-white" : "border-border bg-white text-slate-600"}`}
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
        aria-labelledby={`tab-${type}`}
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
            <article
              key={category.id}
              data-topic-slug={category.slug}
              className="lesson-tile surface flex flex-col p-5 sm:p-6"
            >
              <div className="mb-5 flex items-center justify-between">
                <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--surface-blue)] font-bold text-primary">
                  {category.type === "lesson" ? (
                    category.slug.replace("lektion-", "").padStart(2, "0")
                  ) : info ? (
                    String(info.order).padStart(2, "0")
                  ) : (
                    <Icon name="book" />
                  )}
                </span>
                <span className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-slate-600">
                  {locked
                    ? t("login")
                    : collectionLevel(category.id, words) || "A1.1"}
                </span>
              </div>
              <h3 className="text-lg font-bold">{category.title_uz}</h3>
              {info ? (
                <p lang="de" className="mt-1 text-sm text-slate-500">
                  {info.title}
                </p>
              ) : null}
              <p className="mt-3 text-base text-slate-600">
                {locked ? t("locked") : t("wordCount", { count: words.length })}
              </p>
              <p className="mt-3 text-xs text-slate-500">
                {home("lessonSeen", { seen, total: words.length })}
              </p>
              <progress
                className="mt-3 h-2 w-full"
                max={100}
                value={percent}
                aria-label={t("masteredProgress", { percent })}
              />
              <p className="mt-2 text-xs text-slate-500">
                {t("masteredProgress", { percent })}
              </p>
              <div className="mt-auto pt-5">
                {locked ? (
                  <Link className="primary-link w-full text-sm" href="/login">
                    {t("login")}
                  </Link>
                ) : words.length ? (
                  <>
                    <Link
                      className="primary-link w-full text-sm"
                      href={`/study?category=${category.id}${canStudy ? "" : "&practice=1"}`}
                    >
                      {topics(
                        !canStudy ? "practice" : seen ? "continue" : "start",
                      )}
                      <Icon name="arrow" className="size-4" />
                    </Link>
                    <Link
                      className="mt-3 inline-flex min-h-11 w-full items-center justify-center text-sm font-semibold text-primary"
                      href={`/lessons/${category.id}`}
                    >
                      {t("lessonOverview")}
                    </Link>
                  </>
                ) : (
                  <span className="inline-flex min-h-11 text-sm text-slate-500">
                    {t("notReady")}
                  </span>
                )}
              </div>
            </article>
          );
        })}
      </div>
      {!categories.length ? (
        <p className="surface mt-5 p-5 text-base leading-7 text-slate-600">
          {type === "topic" && (query || level !== "all")
            ? topics("noResults")
            : t("topicsPending")}
        </p>
      ) : null}
    </section>
  );
}
