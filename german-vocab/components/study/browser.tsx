"use client";
import { useEffect, useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { Icon } from "@/components/design/icon";
import { useFilterURL, useScrollRestore, CollectionHeader } from "./shared";
import { categoryWords } from "@/lib/learning/insights";
import {
  collectionHref,
  collectionProgress,
  sessionHref,
  emptySelection,
} from "@/lib/navigation/core";
import { topicInfo, collectionLevel } from "@/lib/learning/topics";
import { useJourney } from "@/lib/navigation/store";
export function CollectionBrowser({
  kind,
}: {
  kind: "categories" | "lessons";
}) {
  const t = useTranslations("Nav");
  const searchRef = useRef<HTMLInputElement>(null);
  const { catalog, status, states } = useLearning();
  const { params, href, update } = useFilterURL();
  const q = params.get("q") ?? "",
    level = params.get("level") ?? "all",
    selecting = params.get("select") === "1",
    selected = (params.get("selected") ?? "").split(",").filter(Boolean);
  useScrollRestore(status === "ready");
  useEffect(() => {
    try {
      useJourney.getState().setMode(kind);
    } catch {}
  }, [kind]);
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  if (!catalog.words.length)
    return (
      <Shell>
        <h1 className="mb-6 text-3xl font-bold">{t(kind)}</h1>
        <LoadingOrEmpty empty />
      </Shell>
    );
  const base = catalog.categories
    .filter((c) => c.type === (kind === "categories" ? "topic" : "lesson"))
    .map((c) => ({ category: c, words: categoryWords(c, catalog) }))
    .filter((c) => c.words.length);
  const filtered = base
    .filter(
      ({ category: c, words }) =>
        (level === "all" || collectionLevel(c.id, words).startsWith(level)) &&
        `${c.title_uz} ${topicInfo(c.id)?.title ?? ""}`
          .toLocaleLowerCase("uz")
          .includes(q.toLocaleLowerCase("uz")),
    )
    .sort((a, b) =>
      kind === "categories"
        ? Number(!!topicInfo(b.category.id)) -
            Number(!!topicInfo(a.category.id)) ||
          a.category.sort_order - b.category.sort_order
        : a.category.sort_order - b.category.sort_order,
    );
  const validSelected = selected.filter((id) =>
    base.some((c) => c.category.id === id),
  );
  function toggle(id: string) {
    update({
      selected: (selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id]
      ).join(","),
    });
  }
  return (
    <Shell>
      <CollectionHeader title={t(kind)} detail={t(`${kind}Detail`)} />
      <div className="mt-6 flex gap-2">
        <label className="sr-only" htmlFor="collection-search">
          {t("collectionSearch")}
        </label>
        <div className="relative min-w-0 flex-1">
          <Icon
            name="search"
            className="absolute top-4 left-4 size-5 text-primary"
          />
          <input
            ref={searchRef}
            id="collection-search"
            aria-describedby="collection-result-count"
            type="search"
            value={q}
            onChange={(e) => update({ q: e.target.value })}
            placeholder={t("collectionSearch")}
            className={`min-h-13 w-full rounded-2xl border border-[var(--border)] bg-[var(--card)] py-3 pl-12 text-base text-[var(--text)] shadow-xs transition-colors focus:border-primary focus:outline-none ${q ? "pr-12" : "pr-4"}`}
          />
          {q ? (
            <button
              type="button"
              aria-label={t("clearCollectionSearch")}
              className="absolute inset-y-0 right-1 flex size-12 items-center justify-center text-[var(--muted)]"
              onClick={() => {
                update({ q: null });
                searchRef.current?.focus();
              }}
            >
              <Icon name="close" className="size-4" />
            </button>
          ) : null}
        </div>
        <button
          aria-pressed={selecting}
          onClick={() =>
            update({ select: selecting ? null : "1", selected: null })
          }
          className="min-h-13 rounded-2xl border border-[var(--border)] bg-[var(--card)] px-5 text-sm font-bold text-primary shadow-xs hover:border-primary/50 transition-colors"
        >
          {t(selecting ? "cancel" : "select")}
        </button>
      </div>
      <div
        role="group"
        aria-label={t("levelFilter")}
        className="mt-4 flex flex-wrap gap-2"
      >
        {["all", "A1", "A2", "B1", "B2"]
          .filter(
            (value) =>
              value === "all" ||
              value === level ||
              base.some(({ category, words }) =>
                collectionLevel(category.id, words).startsWith(value),
              ),
          )
          .map((value) => (
            <button
              key={value}
              aria-pressed={level === value}
              onClick={() => update({ level: value })}
              className={`min-h-11 shrink-0 rounded-2xl border px-5 text-sm font-bold transition-all ${
                level === value
                  ? "border-primary bg-primary text-white shadow-[0_3px_0_var(--primary-edge)]"
                  : "border-[var(--border)] bg-[var(--card)] text-[var(--muted)] hover:border-primary/40"
              }`}
            >
              {value === "all" ? t("all") : value}
            </button>
          ))}
      </div>
      <p
        id="collection-result-count"
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className="mt-4 text-sm text-[var(--ds-muted)]"
      >
        {t("collectionResults", { count: filtered.length })}
      </p>
      <div
        className={`mt-5 ${kind === "lessons" ? "mx-auto max-w-3xl space-y-4" : "grid gap-4 sm:grid-cols-2 xl:grid-cols-3"}`}
      >
        {filtered.map(({ category: c, words }, i) => {
          const progress = collectionProgress(words, states);
          const isDone = progress.percent === 100;
          const isInProgress = progress.percent > 0 && progress.percent < 100;
          const content = (
            <>
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`flex size-12 items-center justify-center rounded-2xl font-black text-sm shadow-xs ${
                    isDone
                      ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                      : isInProgress
                        ? "bg-amber-500/15 text-amber-600 dark:text-amber-400 ring-2 ring-amber-400/40"
                        : "bg-[var(--surface-blue)] text-primary"
                  }`}
                >
                  {isDone ? (
                    <Icon name="check" className="size-6 text-emerald-600 dark:text-emerald-400" />
                  ) : kind === "lessons" ? (
                    String(c.sort_order).padStart(2, "0")
                  ) : (
                    String(topicInfo(c.id)?.order ?? i + 1).padStart(2, "0")
                  )}
                </span>
                <div className="flex items-center gap-2">
                  {isDone ? (
                    <span className="rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-emerald-600 dark:text-emerald-400">
                      Tugallandi ✓
                    </span>
                  ) : isInProgress ? (
                    <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[10px] font-black uppercase text-amber-600 dark:text-amber-400">
                      Jarayonda
                    </span>
                  ) : null}
                  <span className="rounded-full border border-[var(--line)] bg-[var(--soft)] px-3 py-1 text-xs font-extrabold text-[var(--muted)]">
                    {collectionLevel(c.id, words)}
                  </span>
                </div>
                {selecting ? (
                  <span
                    aria-hidden="true"
                    className={`flex size-7 items-center justify-center rounded-full border ${selected.includes(c.id) ? "border-[#4F46E5] bg-[#4F46E5] text-white" : "border-[var(--line)]"}`}
                  >
                    {selected.includes(c.id) ? (
                      <Icon name="check" className="size-4" />
                    ) : null}
                  </span>
                ) : (
                  <Icon name="chevron" className="size-4 text-[var(--indigo)]" />
                )}
              </div>
              <h2 className="mt-4 text-lg font-black text-[var(--text)] tracking-tight">
                {c.title_uz}
              </h2>
              {topicInfo(c.id) ? (
                <p lang="de" className="mt-1 text-xs font-semibold text-[var(--muted)]">
                  {topicInfo(c.id)?.title}
                </p>
              ) : null}
              <p className="mt-3 text-xs font-bold text-[var(--muted)]">
                {t("words", { count: words.length })}
                {kind === "lessons"
                  ? ` · ${t("minutes", { count: Math.max(1, Math.ceil(words.length / 2)) })}`
                  : ""}
              </p>
              <div className="mt-4 w-full h-2 rounded-full bg-[var(--track)] overflow-hidden">
                <div
                  style={{ width: `${progress.percent}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${
                    isDone
                      ? "bg-emerald-500"
                      : isInProgress
                        ? "bg-[#F59E0B]"
                        : "bg-[#4F46E5]"
                  }`}
                />
              </div>
              <p className="mt-2 text-xs font-bold text-[var(--muted)] tabular-nums">
                {t("seenCount", { count: progress.seen, total: words.length })} ({progress.percent}%)
              </p>
            </>
          );
          return selecting ? (
            <button
              key={c.id}
              role="checkbox"
              aria-checked={selected.includes(c.id)}
              onClick={() => toggle(c.id)}
              className={`collection-card w-full rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 text-left transition hover:border-[#4F46E5] ${selected.includes(c.id) ? "border-[#4F46E5] ring-2 ring-[#4F46E5]/20" : ""}`}
            >
              {content}
            </button>
          ) : (
            <Link
              key={c.id}
              href={collectionHref(c) + "?from=" + encodeURIComponent(href)}
              className="collection-card block rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 transition hover:border-[#4F46E5] hover:shadow-sm"
            >
              {content}
            </Link>
          );
        })}
      </div>
      {!filtered.length ? (
        <section className="card-3d mt-6 p-8 text-center max-w-md mx-auto">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary">
            <Icon name="search" className="size-6" />
          </div>
          <h2 className="text-lg font-bold">{t("noCollections")}</h2>
          <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)]">
            {t("noCollectionsDetail")}
          </p>
          <button
            className="btn-3d btn-3d-primary mt-5 text-sm font-bold min-h-11 px-5"
            onClick={() => update({ q: null, level: null })}
          >
            {t("clearFilters")}
          </button>
        </section>
      ) : null}
      {selecting ? (
        <div className="sticky bottom-20 z-20 mt-5 flex items-center justify-between gap-3 rounded-2xl border border-border bg-[var(--ds-surface)] p-4 shadow-xl backdrop-blur-md lg:bottom-4">
          <p className="text-sm font-bold tabular-nums">
            {t("selected", { count: validSelected.length })}
          </p>
          {validSelected.length ? (
            <Link
              href={sessionHref(
                { ...emptySelection, categoryIds: validSelected },
                { start: "1" },
              )}
              className="primary-link btn-press text-sm"
            >
              {t("start")}
            </Link>
          ) : (
            <span className="text-sm text-[var(--ds-muted)]">{t("selectHint")}</span>
          )}
        </div>
      ) : null}
    </Shell>
  );
}
