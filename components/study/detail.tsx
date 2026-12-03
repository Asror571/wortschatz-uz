"use client";
import { useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { Icon } from "@/components/design/icon";
import { categoryWords, learningInsights } from "@/lib/learning/insights";
import { buildQueue } from "@/lib/srs";
import { collectionLevel } from "@/lib/learning/topics";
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
  const { ids } = useSaved();
  const { params, path, update } = useFilterURL();
  const visibleLimit = Math.min(
    1000,
    Math.max(40, Number(params.get("limit")) || 40),
  );
  const opened = useRef(false);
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
  const word = catalog.words.find(
    (w) => w.id === params.get("word") && words.some((p) => p.id === w.id),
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
      <section className="mt-4 rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 shadow-sm">
        <div className="flex items-center justify-between gap-3 text-xs font-extrabold">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--indigo-soft)] px-3 py-1 text-[var(--indigo)]">
            <span className="size-1.5 rounded-full bg-[#F59E0B]" />
            {category ? collectionLevel(category.id, words) : "der · die · das"}
          </span>
          <span className="tabular-nums text-[var(--muted)]">
            {info.seen} / {words.length} ({progressPct}%)
          </span>
        </div>

        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[var(--track)]">
          <div
            style={{ width: `${progressPct}%` }}
            className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
          />
        </div>

        <div className="mt-4 flex items-center gap-2.5">
          <Link
            href={primary}
            className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-2xl border-b-4 border-[#3730A3] bg-[#4F46E5] px-5 text-sm sm:text-base font-black text-white transition hover:brightness-105 active:translate-y-0.5 active:border-b-0"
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
              className="inline-flex min-h-12 items-center rounded-2xl border border-[var(--line)] bg-[var(--soft)] px-4 text-sm font-extrabold text-[var(--indigo)] hover:border-[#4F46E5]"
            >
              {t("review")}
            </Link>
          ) : null}
        </div>
      </section>

      <section id="collection-words" className="mt-5 scroll-mt-5">
        <div className="grid gap-2.5 sm:grid-cols-2">
          {words.slice(0, visibleLimit).map((w) => (
            <WordRow
              key={w.id}
              word={w}
              state={states[w.id]}
              onOpen={() => open(w.id)}
            />
          ))}
        </div>
        {words.length > visibleLimit ? (
          <button
            className="mt-4 min-h-11 w-full rounded-2xl border border-[var(--line)] bg-[var(--card)] px-5 text-sm font-extrabold text-[var(--indigo)] hover:border-[#4F46E5] transition-colors"
            onClick={() => update({ limit: String(visibleLimit + 40) })}
          >
            {t("showMore", {
              count: Math.min(40, words.length - visibleLimit),
            })}
          </button>
        ) : null}
        {!words.length ? (
          <p className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-5 text-sm font-semibold text-[var(--muted)]">
            {t("noWords")}
          </p>
        ) : null}
      </section>
      {word ? <WordDrawer key={word.id} word={word} onClose={close} /> : null}
    </Shell>
  );
}
