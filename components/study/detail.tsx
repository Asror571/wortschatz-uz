"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { Icon } from "@/components/design/icon";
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
  const allSaved = words.length > 0 && words.every((w) => ids.includes(w.id));
  const progressPct = words.length
    ? Math.min(100, Math.round((info.seen / words.length) * 100))
    : 0;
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
      <section className="mt-5 rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 shadow-sm">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--indigo-soft)] px-3 py-1 text-xs font-black text-[var(--indigo)]">
            <span className="size-1.5 rounded-full bg-[#F59E0B]" />
            {category ? collectionLevel(category.id, words) : "der · die · das"}
          </span>
          <span className="text-sm font-black tabular-nums text-[var(--indigo)]">
            {progressPct}%
          </span>
        </div>

        {category && topicInfo(category.id) ? (
          <p
            lang="de"
            className="mt-2.5 text-base font-extrabold text-[var(--text)]"
          >
            {topicInfo(category.id)?.title}
          </p>
        ) : null}

        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-[var(--track)]">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
          />
        </div>

        <div className="mt-4 flex flex-wrap gap-2 text-xs font-extrabold">
          <span className="rounded-xl bg-[var(--soft)] px-3 py-1.5 text-[var(--text)]">
            {t("words", { count: words.length })}
          </span>
          <span className="rounded-xl bg-[var(--soft)] px-3 py-1.5 text-[var(--muted)]">
            {t("seen", { count: info.seen })}
          </span>
          <span className="rounded-xl bg-[var(--soft)] px-3 py-1.5 text-[var(--muted)]">
            {t("due", { count: info.due.length })}
          </span>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <Link
            href={primary}
            className="flex min-h-13 flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#3730A3] bg-[#4F46E5] px-5 text-sm sm:text-base font-black text-white transition hover:brightness-105 active:translate-y-0.5 active:border-b-0"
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
              className="inline-flex min-h-13 items-center rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 text-sm font-extrabold text-[var(--indigo)] hover:border-[#4F46E5]"
            >
              {t("review")}
            </Link>
          ) : null}
        </div>
      </section>

      <div className="mt-4 flex flex-wrap gap-2">
        <Link
          href={sessionHref(selection, { practice: "1", back: path })}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-extrabold text-[var(--text)] hover:border-[#4F46E5] transition-colors"
        >
          <Icon name="cards" className="size-4 text-[var(--indigo)]" />
          {t("exercises")}
        </Link>
        <Link
          href={sessionHref(selection, {
            practice: "1",
            mode: "typing",
            start: "1",
            back: path,
          })}
          className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-extrabold text-[var(--text)] hover:border-[#4F46E5] transition-colors"
        >
          <Icon name="target" className="size-4 text-[#F59E0B]" />
          {t("test")}
        </Link>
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
          className="inline-flex min-h-10 items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-extrabold text-[var(--text)] hover:border-[#4F46E5] transition-colors disabled:opacity-50"
        >
          <span aria-hidden="true" className="text-[#F59E0B]">
            {allSaved ? "★" : "☆"}
          </span>
          {t(allSaved ? "saved" : "saveAll")}
        </button>
        {article ? (
          <Link
            href="/articles"
            className="inline-flex min-h-10 items-center rounded-xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-extrabold text-[var(--text)] hover:border-[#4F46E5] transition-colors"
          >
            {t("articleGame")}
          </Link>
        ) : null}
      </div>
      {saveError ? (
        <p role="alert" className="mt-3 text-sm text-[#F43F5E]">
          {t("saveError")}
        </p>
      ) : null}
      <section id="collection-words" className="mt-6 scroll-mt-5">
        <h2 className="text-lg font-black text-[var(--text)]">
          {t("wordList")}
        </h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <label className="sr-only" htmlFor="detail-search">
            {t("wordSearch")}
          </label>
          <input
            id="detail-search"
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder={t("wordSearch")}
            className="min-h-12 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 text-base text-[var(--text)] focus:border-[#4F46E5] focus:outline-none"
          />
          <label className="flex min-w-0 items-center gap-2 text-xs font-extrabold text-[var(--muted)]">
            {t("sort")}
            <select
              value={sort}
              onChange={(e) => update({ sort: e.target.value })}
              className="min-h-12 min-w-0 flex-1 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3 text-sm font-bold text-[var(--text)]"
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
          <p className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 text-sm font-semibold text-[var(--muted)]">
            {t("noWords")}
          </p>
        ) : null}
      </section>
      {word ? <WordDrawer key={word.id} word={word} onClose={close} /> : null}
    </Shell>
  );
}
