"use client";
import { useDeferredValue, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { Shell, LoadingOrEmpty } from "./shell";
import {
  useFilterURL,
  useScrollRestore,
  WordDrawer,
} from "@/components/study/shared";
import { GermanWord } from "./word-card";
import { WordPicture } from "./word-picture";
import { visualFor } from "@/lib/learning/visuals";
import { Icon } from "@/components/design/icon";
import { SpeakButton } from "@/components/audio/speak-button";
import { learningStatus } from "@/lib/srs";
export function Dictionary() {
  const t = useTranslations("Dictionary");
  const nav = useTranslations("Nav");
  const { params, update } = useFilterURL();
  const { catalog, states, status } = useLearning();
  const query = params.get("q") ?? "";
  const setQuery = (value: string) => update({ q: value });
  const direction = (params.get("lang") ?? "both") as "de" | "uz" | "both";
  const setDirection = (value: string) => update({ lang: value });
  const search = useDeferredValue(query)
    .normalize("NFC")
    .trim()
    .toLocaleLowerCase("de");
  const article = params.get("article") ?? "all",
    lesson = params.get("lesson") ?? "all",
    topic = params.get("topic") ?? "all";
  const setArticle = (value: string) => update({ article: value }),
    setLesson = (value: string) => update({ lesson: value }),
    setTopic = (value: string) => update({ topic: value });
  const expanded = params.get("word");
  function setExpanded(value: string | null) {
    update({ word: value }, value !== null);
  }
  const [limit, setLimit] = useState(30);
  const view = (params.get("collection") ?? "all") as
    | "all"
    | "visual"
    | "supplemental"
    | "owner";
  const setView = (value: string) => update({ collection: value });
  const showFilters = params.get("filters") === "1";
  const filterCount =
    [article, lesson, topic].filter((value) => value !== "all").length +
    Number(direction !== "both");
  useScrollRestore(status === "ready");
  const words = (catalog?.words ?? []).filter(
    (w) =>
      (view === "all" ||
        (view === "visual"
          ? !!visualFor(w)
          : view === "owner"
            ? w.source === "owner_provided_topics_v1"
            : !!w.source_url)) &&
      (article === "all" || w.article === article) &&
      (lesson === "all" || String(w.lektion) === lesson) &&
      (topic === "all" ||
        !!catalog?.links.some(
          (link) => link.word_id === w.id && link.category_id === topic,
        )) &&
      (!search ||
        (direction === "de"
          ? `${w.article ?? ""} ${w.lemma}`
          : direction === "uz"
            ? w.translation_uz
            : `${w.article ?? ""} ${w.lemma} ${w.translation_uz}`
        )
          .toLocaleLowerCase("de")
          .includes(search)),
  );
  return (
    <Shell>
      <p className="eyebrow">{t("eyebrow")}</p>
      <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">{t("title")}</h1>
      <p className="mt-3 max-w-xl text-sm leading-6 text-slate-500">
        {t("intro")}
      </p>
      <section
        aria-label={t("learningPaths")}
        className="mt-6 grid gap-3 sm:grid-cols-3"
      >
        {(
          [
            {
              href: "/study/categories",
              icon: "grid",
              title: "categoryCard",
              detail: "categoryCardDetail",
              count:
                catalog?.categories.filter((c) => c.type === "topic").length ??
                0,
              tone: "bg-[var(--surface-blue)] text-primary",
            },
            {
              href: "/study/new",
              icon: "spark",
              title: "newCard",
              detail: "newCardDetail",
              count: catalog?.words.filter((w) => !states[w.id]).length ?? 0,
              tone: "bg-[var(--ds-green)]/15 text-[var(--ds-green)]",
            },
            {
              href: "/study/my-words?tab=difficult",
              icon: "repeat",
              title: "mistakesCard",
              detail: "mistakesCardDetail",
              count:
                catalog?.words.filter((w) => (states[w.id]?.lapses ?? 0) > 0)
                  .length ?? 0,
              tone: "bg-[var(--ds-notice)]/15 text-[var(--ds-notice)]",
            },
          ] as const
        ).map((card) => (
          <Link
            key={card.href}
            href={card.href}
            className="card-3d card-3d-interactive group flex min-h-32 items-center gap-4 rounded-2xl p-5 border border-[var(--border)] bg-[var(--card)] shadow-xs sm:flex-col sm:items-start sm:p-6"
          >
            <span
              className={`flex size-12 shrink-0 items-center justify-center rounded-2xl shadow-xs ${card.tone}`}
            >
              <Icon name={card.icon} className="size-6" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-lg font-black text-[var(--text)] tracking-tight">
                {t(card.title)}
              </span>
              <span className="mt-1 block text-xs leading-5 text-[var(--muted)]">
                {t(card.detail)}
              </span>
              <span className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold text-primary tabular-nums">
                {status === "ready"
                  ? t(
                      card.title === "categoryCard"
                        ? "categoryCount"
                        : "results",
                      { count: card.count },
                    )
                  : "…"}
                <Icon name="arrow" className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </span>
            </span>
          </Link>
        ))}
      </section>
      <div className="card-3d mt-7 p-5 sm:p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs">
        <label htmlFor="word-search" className="sr-only">
          {t("search")}
        </label>
        <div className="relative">
          <Icon
            name="search"
            className="absolute top-4 left-4 size-5 text-primary"
          />
          <input
            id="word-search"
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setLimit(30);
            }}
            placeholder={t("searchPlaceholder")}
            className="min-h-13 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface-blue)]/50 py-3 pr-12 pl-12 text-base text-[var(--text)] focus:border-primary focus:outline-none transition-colors"
          />
          {query ? (
            <button
              type="button"
              aria-label="Tozalash"
              onClick={() => {
                setQuery("");
                setLimit(30);
              }}
              className="absolute top-3.5 right-4 text-[var(--muted)] hover:text-[var(--text)]"
            >
              <Icon name="close" className="size-5" />
            </button>
          ) : null}
        </div>

        {/* QUICK ARTICLE FILTER CHIPS (Figma Part 3.6) */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setArticle("all");
              setLimit(30);
            }}
            className={`min-h-9 px-3.5 rounded-full text-xs font-black transition-all ${
              article === "all"
                ? "bg-primary text-white shadow-xs"
                : "bg-[var(--surface-blue)] text-[var(--muted)] hover:text-[var(--text)]"
            }`}
          >
            Barchasi
          </button>
          <button
            type="button"
            onClick={() => {
              setArticle("der");
              setLimit(30);
            }}
            className={`min-h-9 px-3.5 rounded-full text-xs font-black transition-all ${
              article === "der"
                ? "bg-[#3B82F6] text-white shadow-xs"
                : "bg-blue-500/10 text-[#3B82F6] hover:bg-blue-500/20"
            }`}
          >
            ■ der
          </button>
          <button
            type="button"
            onClick={() => {
              setArticle("die");
              setLimit(30);
            }}
            className={`min-h-9 px-3.5 rounded-full text-xs font-black transition-all ${
              article === "die"
                ? "bg-[#F43F5E] text-white shadow-xs"
                : "bg-rose-500/10 text-[#F43F5E] hover:bg-rose-500/20"
            }`}
          >
            ▲ die
          </button>
          <button
            type="button"
            onClick={() => {
              setArticle("das");
              setLimit(30);
            }}
            className={`min-h-9 px-3.5 rounded-full text-xs font-black transition-all ${
              article === "das"
                ? "bg-[#22C55E] text-white shadow-xs"
                : "bg-emerald-500/10 text-[#22C55E] hover:bg-emerald-500/20"
            }`}
          >
            ● das
          </button>
        </div>
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            aria-expanded={showFilters}
            aria-controls="dictionary-filters"
            onClick={() => update({ filters: showFilters ? null : "1" })}
            className="btn-press inline-flex min-h-11 items-center gap-2 rounded-full border border-border bg-[var(--ds-surface)] px-4 text-sm font-semibold text-primary transition-colors hover:border-primary"
          >
            <Icon name="grid" className="size-4" />
            {nav("filters")}
            {filterCount ? <span className="tabular-nums">({filterCount})</span> : ""}
          </button>
          <span role="status" className="text-sm text-[var(--ds-muted)] tabular-nums">
            {t("results", { count: words.length })}
          </span>
          {filterCount ? (
            <button
              onClick={() => {
                update({
                  article: null,
                  lesson: null,
                  topic: null,
                  lang: "both",
                });
                setLimit(30);
              }}
              className="btn-press min-h-11 text-sm font-semibold text-primary hover:underline"
            >
              {nav("clearFilters")}
            </button>
          ) : null}
        </div>
        {showFilters ? (
          <div
            id="dictionary-filters"
            className="mt-3 border-t border-border pt-2"
          >
            {" "}
            <label className="mt-3 flex items-center gap-3 text-xs font-semibold text-[var(--ds-muted)]">
              {t("direction")}
              <select
                value={direction}
                onChange={(e) => {
                  setDirection(e.target.value as "de" | "uz" | "both");
                  setLimit(30);
                }}
                className="min-h-11 min-w-0 flex-1 rounded-full border border-border bg-[var(--ds-surface)] px-3 text-sm"
              >
                <option value="both">{t("bothDirections")}</option>
                <option value="de">DE → UZ</option>
                <option value="uz">UZ → DE</option>
              </select>
            </label>
            <div className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
              <label className="sr-only" htmlFor="article-filter">
                {t("article")}
              </label>
              <select
                id="article-filter"
                className="min-h-11 min-w-0 w-full rounded-xl border border-border bg-[var(--ds-surface)] px-2 text-sm"
                value={article}
                onChange={(e) => {
                  setArticle(e.target.value);
                  setLimit(30);
                }}
              >
                <option value="all">{t("allArticles")}</option>
                <option value="der">■ der</option>
                <option value="die">▲ die</option>
                <option value="das">● das</option>
              </select>
              <label className="sr-only" htmlFor="lesson-filter">
                {t("lesson")}
              </label>
              <select
                id="lesson-filter"
                className="min-h-11 min-w-0 w-full rounded-xl border border-border bg-[var(--ds-surface)] px-2 text-sm"
                value={lesson}
                onChange={(e) => {
                  setLesson(e.target.value);
                  setLimit(30);
                }}
              >
                <option value="all">{t("allLessons")}</option>
                {Array.from(
                  new Set(
                    catalog?.words
                      .map((w) => w.lektion)
                      .filter((n): n is number => n !== null),
                  ),
                )
                  .sort((a, b) => a - b)
                  .map((n) => (
                    <option key={n} value={n}>
                      {t("lessonNumber", { number: n })}
                    </option>
                  ))}
              </select>
              <label className="sr-only" htmlFor="topic-filter">
                {t("topic")}
              </label>
              <select
                id="topic-filter"
                className="col-span-2 min-h-11 min-w-0 w-full rounded-xl border border-border bg-[var(--ds-surface)] px-3 text-sm"
                value={topic}
                onChange={(e) => {
                  setTopic(e.target.value);
                  setExpanded(null);
                  setLimit(30);
                }}
              >
                <option value="all">{t("allTopics")}</option>
                {catalog?.categories
                  .filter(
                    (c) =>
                      c.type === "topic" &&
                      catalog.links.some(
                        (l) =>
                          l.category_id === c.id &&
                          catalog.words.some((w) => w.id === l.word_id),
                      ),
                  )
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.title_uz}
                    </option>
                  ))}
              </select>
            </div>
          </div>
        ) : null}
      </div>
      <div
        className="mt-4 flex gap-2 overflow-x-auto py-1"
        aria-label={t("collections")}
      >
        {(["all", "visual", "supplemental", "owner"] as const).map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => {
              setView(value);
              setExpanded(null);
              setLimit(30);
            }}
            className={`btn-press min-h-11 shrink-0 rounded-full border px-3 text-xs font-bold transition-colors ${view === value ? "border-primary bg-[var(--surface-blue)] text-primary shadow-xs" : "border-border bg-[var(--ds-surface)] text-[var(--ds-muted)] hover:border-primary"}`}
          >
            {t(`collectionsNames.${value}`)}{" "}
            <span className="ml-1 tabular-nums">
              {
                (catalog?.words ?? []).filter(
                  (w) =>
                    value === "all" ||
                    (value === "visual"
                      ? visualFor(w)
                      : value === "owner"
                        ? w.source === "owner_provided_topics_v1"
                        : w.source_url),
                ).length
              }
            </span>
          </button>
        ))}
      </div>
      {status !== "ready" ? (
        <div className="mt-6">
          <LoadingOrEmpty />
        </div>
      ) : !words.length ? (
        <div className="surface mt-6 rounded-2xl p-8 text-center">
          <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary">
            <Icon name="search" className="size-6" />
          </div>
          <h2 className="text-lg font-bold">{t("empty")}</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--ds-muted)]">{t("emptyDetail")}</p>
          {filterCount || query ? (
            <button
              onClick={() => {
                update({
                  q: null,
                  article: null,
                  lesson: null,
                  topic: null,
                  lang: "both",
                });
                setLimit(30);
              }}
              className="btn-press mt-5 inline-flex min-h-11 items-center gap-2 rounded-xl border border-border bg-[var(--ds-surface)] px-4 text-sm font-semibold text-primary shadow-xs hover:border-primary"
            >
              <Icon name="close" className="size-4" />
              {nav("clearFilters")}
            </button>
          ) : null}
        </div>
      ) : (
        <div
          className={
            view === "visual"
              ? "mt-6 grid grid-cols-2 items-start gap-3 xl:grid-cols-3"
              : "mt-6 space-y-3"
          }
        >
          {words.slice(0, limit).map((w) => (
            <article
              key={w.id}
              className={`surface interactive-card flex items-center gap-2 overflow-hidden rounded-2xl ${view === "visual" && expanded === w.id ? "col-span-2 xl:col-span-3" : ""}`}
            >
              <button
                className={`flex min-w-0 flex-1 gap-3 text-left ${view === "visual" ? "flex-col p-3" : "items-center p-4 sm:p-5"}`}
                aria-expanded={expanded === w.id}
                aria-haspopup="dialog"
                onClick={() => setExpanded(expanded === w.id ? null : w.id)}
              >
                {!visualFor(w) ? (
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-lg font-bold ${w.article === "der" ? "bg-blue-500/15 text-blue-600 dark:text-blue-400" : w.article === "die" ? "bg-rose-500/15 text-rose-600 dark:text-rose-400" : w.article === "das" ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400" : "bg-[var(--surface-blue)] text-primary"}`}
                    aria-hidden="true"
                  >
                    {w.article === "der" ? (
                      "■"
                    ) : w.article === "die" ? (
                      "▲"
                    ) : w.article === "das" ? (
                      "●"
                    ) : (
                      <Icon name="book" className="size-4" />
                    )}
                  </span>
                ) : null}
                {visualFor(w) ? (
                  <span
                    className={
                      view === "visual" ? "block w-full" : "block shrink-0"
                    }
                  >
                    <WordPicture
                      word={w}
                      compact={view !== "visual"}
                      concealLabel
                    />
                  </span>
                ) : null}
                <span className="min-w-0 flex-1">
                  <span className="block break-words font-bold">
                    <GermanWord word={w} />
                  </span>
                  <span className="mt-1 block break-words text-sm text-[var(--ds-muted)]">
                    {w.translation_uz}
                  </span>
                </span>
                <span
                  className={`${view === "visual" ? "hidden" : "hidden sm:block"} rounded-full bg-[var(--surface-blue)] px-3 py-1.5 text-[10px] font-semibold text-primary`}
                >
                  {t(`status.${learningStatus(states[w.id])}`)}
                </span>
                <Icon
                  name="chevron"
                  className={`size-4 shrink-0 text-[var(--ds-muted)] transition-transform duration-200 ${expanded === w.id ? "rotate-90 text-primary" : ""}`}
                />
              </button>
              <div className="pr-3 sm:pr-4 shrink-0">
                <SpeakButton
                  text={`${w.article ? `${w.article} ` : ""}${w.lemma}`}
                  label={`${w.lemma} talaffuzini tinglash`}
                />
              </div>
            </article>
          ))}
          {words.length > limit ? (
            <button
              className="btn-press min-h-12 w-full rounded-xl border border-border bg-[var(--ds-surface)] text-sm font-bold text-primary shadow-xs transition-colors hover:border-primary"
              onClick={() => setLimit(limit + 30)}
            >
              {t("showMore")}
            </button>
          ) : null}
        </div>
      )}
      {catalog?.words.find((w) => w.id === expanded) ? (
        <WordDrawer
          word={catalog.words.find((w) => w.id === expanded)!}
          onClose={() => setExpanded(null)}
        />
      ) : null}
    </Shell>
  );
}
