"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { Icon } from "@/components/design/icon";
import { WordPicture } from "@/components/learning/word-picture";
import { ProgressRing } from "@/components/learning/progress-ring";
import { categoryWords, learningInsights } from "@/lib/learning/insights";
import { buildQueue } from "@/lib/srs";
import { collectionLevel, topicInfo } from "@/lib/learning/topics";
import {
  emptySelection,
  sessionHref,
  safeReturn,
  selectWords,
} from "@/lib/navigation/core";
import {
  CollectionHeader,
  WordRow,
  WordDrawer,
  useSaved,
  useFilterURL,
  useScrollRestore,
} from "./shared";
import { visualFor } from "@/lib/learning/visuals";
export function CollectionDetail({
  kind,
  identifier,
}: {
  kind: "categories" | "lessons" | "articles";
  identifier: string;
}) {
  const t = useTranslations("Nav");
  const { catalog, status, states, now, daily } = useLearning();
  const { ids, set } = useSaved();
  const { params, path, update } = useFilterURL();
  const visibleLimit = Math.min(
    1000,
    Math.max(40, Number(params.get("limit")) || 40),
  );
  const opened = useRef(false);
  const [saveBusy, setBusy] = useState(false),
    [saveError, setError] = useState(false);
  useScrollRestore(status === "ready");
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  const article =
    kind === "articles" && ["der", "die", "das"].includes(identifier)
      ? (identifier as "der" | "die" | "das")
      : null;
  const category =
    kind !== "articles"
      ? catalog.categories.find(
          (c) => c.id === identifier || c.slug === identifier,
        )
      : null;
  const selection = {
    ...emptySelection,
    categoryIds: category ? [category.id] : [],
    article,
  };
  if (!category && !article)
    return (
      <Shell>
        <CollectionHeader
          title={t("notFound")}
          parent={`/study/${kind}`}
          parentLabel={t(kind)}
        />
        <p className="surface mt-6 p-5 text-base">{t("notFoundDetail")}</p>
      </Shell>
    );
  const words = category
    ? categoryWords(category, catalog)
    : selectWords(catalog, selection, states, ids);
  const info = learningInsights(words, states, new Date(now));
  const title = category?.title_uz ?? article!.toUpperCase();
  const parent = safeReturn(params.get("from") ?? undefined, `/study/${kind}`);
  const q = params.get("q") ?? "",
    filter = params.get("status") ?? "all",
    sort = params.get("sort") ?? "default",
    view = params.get("view") ?? "list";
  const word = catalog.words.find(
    (w) => w.id === params.get("word") && words.some((p) => p.id === w.id),
  );
  const filtered = words
    .filter(
      (w) =>
        `${w.lemma} ${w.translation_uz}`
          .toLocaleLowerCase("de")
          .includes(q.toLocaleLowerCase("de")) &&
        (filter === "all" ||
          (filter === "new"
            ? !states[w.id]
            : filter === "mastered"
              ? states[w.id]?.mastered
              : !!states[w.id] && !states[w.id].mastered)),
    )
    .sort((a, b) =>
      sort === "az"
        ? a.lemma.localeCompare(b.lemma, "de")
        : sort === "hardest"
          ? (states[b.id]?.lapses ?? 0) - (states[a.id]?.lapses ?? 0)
          : 0,
    );
  const queue = buildQueue(
    words,
    states,
    new Date(now),
    Math.max(0, catalog.settings.daily_goal - daily.new_words),
    Math.max(0, 100 - (daily.reviews - daily.new_words)),
  );
  const primary = sessionHref(selection, {
    start: "1",
    size: "5",
    back: path,
    ...(!queue.length ? { practice: "1" } : {}),
  });
  const cover = words.find(visualFor);
  const allSaved = words.length > 0 && words.every((w) => ids.includes(w.id));
  function open(id: string) {
    opened.current = true;
    update({ word: id }, true);
  }
  function close() {
    if (opened.current) {
      opened.current = false;
      window.history.back();
    } else update({ word: null });
  }
  return (
    <Shell>
      <CollectionHeader title={title} parent={parent} parentLabel={t(kind)} />
      <section className="course-hero mt-6 grid items-center gap-5 rounded-3xl p-5 sm:grid-cols-[minmax(0,1fr)_180px] sm:p-7">
        <div>
          <p className="eyebrow">
            {category
              ? collectionLevel(category.id, words)
              : "■ der · ▲ die · ● das"}
          </p>
          {category && topicInfo(category.id) ? (
            <p lang="de" className="mt-2 text-lg font-semibold">
              {topicInfo(category.id)?.title}
            </p>
          ) : null}
          <p className="mt-4 text-base leading-7 text-slate-600">
            {t("collectionIntro")}
          </p>
          <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold">
            <span>{t("words", { count: words.length })}</span>
            <span>{t("seen", { count: info.seen })}</span>
            <span>{t("due", { count: info.due.length })}</span>
          </div>
        </div>
        <div className="flex items-center justify-center gap-4">
          {cover ? (
            <div className="hidden w-28 sm:block">
              <WordPicture word={cover} compact concealLabel />
            </div>
          ) : null}
          <ProgressRing
            value={info.seen}
            max={Math.max(1, words.length)}
            label={t("collectionProgress")}
          />
        </div>
      </section>
      <div className="mt-5 flex flex-wrap gap-2">
        <Link
          href={sessionHref(selection, { practice: "1", back: path })}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-semibold text-primary"
        >
          <Icon name="cards" className="size-4" />
          {t("exercises")}
        </Link>
        <Link
          href={sessionHref(selection, {
            practice: "1",
            mode: "typing",
            start: "1",
            back: path,
          })}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-semibold text-primary"
        >
          <Icon name="target" className="size-4" />
          {t("test")}
        </Link>
        <a
          href="#collection-words"
          className="inline-flex items-center rounded-full border border-border bg-white px-4 text-sm font-semibold text-primary"
        >
          {t("list")}
        </a>
        <button
          disabled={saveBusy || !words.length}
          onClick={async () => {
            setBusy(true);
            setError(false);
            try {
              await set(
                words.map((w) => w.id),
                !allSaved,
              );
            } catch {
              setError(true);
            } finally {
              setBusy(false);
            }
          }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 text-sm font-semibold text-primary"
        >
          <span aria-hidden="true">{allSaved ? "★" : "☆"}</span>
          {t(allSaved ? "saved" : "saveAll")}
        </button>
        {article ? (
          <Link
            href="/articles"
            className="inline-flex items-center rounded-full border border-border bg-white px-4 text-sm font-semibold text-primary"
          >
            {t("articleGame")}
          </Link>
        ) : null}
      </div>
      {saveError ? (
        <p role="alert" className="mt-3 text-sm text-red-800">
          {t("saveError")}
        </p>
      ) : null}
      <section id="collection-words" className="mt-7 scroll-mt-5">
        <h2 className="text-xl font-bold">{t("wordList")}</h2>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="sr-only" htmlFor="detail-search">
            {t("wordSearch")}
          </label>
          <input
            id="detail-search"
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder={t("wordSearch")}
            className="min-h-12 rounded-full border border-border bg-white px-4 text-base"
          />
          <label className="flex min-w-0 items-center gap-2 text-sm font-semibold">
            {t("sort")}
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value })}
              className="min-h-12 min-w-0 flex-1 rounded-full border border-border bg-white px-3"
            >
              <option value="default">{t("sourceOrder")}</option>
              <option value="az">A–Z</option>
              <option value="hardest">{t("hardest")}</option>
            </select>
          </label>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label={t("masteryFilter")}
            className="flex flex-wrap gap-2"
          >
            {["all", "new", "learning", "mastered"].map((value) => (
              <button
                key={value}
                aria-pressed={filter === value}
                onClick={() => update({ status: value })}
                className={`min-h-11 rounded-full border px-3 text-sm ${filter === value ? "border-primary bg-primary text-white" : "border-border bg-white text-slate-600"}`}
              >
                {t(value === "all" ? "all" : `mastery.${value}`)}
              </button>
            ))}
          </div>
          <button
            aria-pressed={view === "cards"}
            onClick={() =>
              update({ view: view === "cards" ? "list" : "cards" })
            }
            className="ml-auto min-h-11 rounded-full border border-border bg-white px-4 text-sm font-semibold text-primary"
          >
            {t(view === "cards" ? "list" : "cardsView")}
          </button>
        </div>
        <div
          className={`mt-4 ${view === "cards" ? "grid gap-3 sm:grid-cols-2" : "surface px-4"}`}
        >
          {filtered.slice(0, visibleLimit).map((w) => (
            <div key={w.id} className={view === "cards" ? "surface px-4" : ""}>
              <WordRow
                word={w}
                state={states[w.id]}
                onOpen={() => open(w.id)}
              />
            </div>
          ))}
        </div>
        {filtered.length > visibleLimit ? (
          <button
            className="mt-4 min-h-12 rounded-full border border-border bg-white px-5 text-base font-semibold text-primary"
            onClick={() => update({ limit: String(visibleLimit + 40) })}
          >
            {t("showMore", {
              count: Math.min(40, filtered.length - visibleLimit),
            })}
          </button>
        ) : null}
        {!filtered.length ? (
          <p className="surface mt-4 p-5 text-base text-slate-600">
            {t("noWords")}
          </p>
        ) : null}
      </section>
      <div className="sticky bottom-20 z-20 mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-white p-4 shadow-lg lg:bottom-4">
        <Link
          href={primary}
          className="primary-link min-w-0 flex-1 text-center text-sm"
        >
          {t(queue.length ? "startLearning" : "freePractice")}
          <Icon name="arrow" className="size-4 shrink-0" />
        </Link>
        {info.due.length ? (
          <Link
            href={sessionHref(
              { ...selection, reviewOnly: true },
              {
                start: "1",
                back: path,
                ...(!queue.length ? { practice: "1" } : {}),
              },
            )}
            className="inline-flex items-center rounded-full border border-border px-4 text-sm font-semibold text-primary"
          >
            {t("review")}
          </Link>
        ) : null}
      </div>
      {word ? <WordDrawer key={word.id} word={word} onClose={close} /> : null}
    </Shell>
  );
}
