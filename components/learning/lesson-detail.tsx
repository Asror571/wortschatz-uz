"use client";
import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { Shell, LoadingOrEmpty } from "./shell";
import { GermanWord } from "./word-card";
import { SpeakButton } from "@/components/audio/speak-button";
import { WordPicture } from "./word-picture";
import { Icon } from "@/components/design/icon";
import { categoryWords, learningInsights } from "@/lib/learning/insights";
import { collectionLevel, topicInfo } from "@/lib/learning/topics";
import { buildQueue } from "@/lib/srs";
export function LessonDetail({ id }: { id: string }) {
  const t = useTranslations("Lesson");
  const { catalog, status, states, now, daily } = useLearning();
  const [showMeaning, setShowMeaning] = useState(true);
  const [expanded, setExpanded] = useState(false);
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  const category = catalog.categories.find(
    (c) => c.id === id || c.slug === id,
  );
  if (!category)
    return (
      <Shell>
        <h1 className="text-2xl font-extrabold">{t("notFound")}</h1>
        <Link href="/categories?view=topic" className="primary-link mt-5">
          {t("back")}
        </Link>
      </Shell>
    );
  const words = categoryWords(category, catalog);
  const info = learningInsights(words, states, new Date(now));
  const locked =
    !catalog.user &&
    category.type === "lesson" &&
    category.slug !== "lektion-1";
  const planned = buildQueue(
    words,
    states,
    new Date(now),
    Math.max(0, catalog.settings.daily_goal - daily.new_words),
    Math.max(0, 100 - (daily.reviews - daily.new_words)),
  ).slice(0, 10);
  return (
    <Shell>
      <Link
        href={
          category.type === "topic"
            ? "/categories?view=topic"
            : "/categories?view=lesson"
        }
        className="quiet-link mb-5"
      >
        <Icon name="chevron" className="size-3 rotate-180" />
        {t("back")}
      </Link>
      <section className="course-hero rounded-[28px] p-5 sm:p-8">
        <span className="eyebrow">
          {collectionLevel(category.id, words)} ·{" "}
          {t(category.type === "lesson" ? "lesson" : "collection")}
        </span>
        <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
          {category.title_uz}
        </h1>
        {topicInfo(category.id) ? (
          <p lang="de" className="mt-2 text-base text-slate-600">
            {topicInfo(category.id)?.title}
          </p>
        ) : null}
        <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
          {t("intro")}
        </p>
        <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
          {[
            [words.length, "words"],
            [info.seen, "seen"],
            [info.mastered, "mastered"],
          ].map(([count, label]) => (
            <span
              key={label}
              className="rounded-full border border-[var(--border)] bg-white/80 px-3 py-2"
            >
              {t(String(label), { count: Number(count) })}
            </span>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <Link
            href={
              locked
                ? "/login"
                : `/study?category=${id}${planned.length ? "" : "&practice=1"}`
            }
            className="primary-link w-full text-sm sm:w-auto"
          >
            {t(
              locked
                ? "login"
                : !planned.length
                  ? "practice"
                  : info.seen
                    ? "continue"
                    : "start",
            )}
            <Icon name="arrow" className="size-4" />
          </Link>
          <p className="text-xs leading-5 text-slate-600">
            {t(planned.length ? "planned" : "nothingDue", {
              count: planned.length,
            })}
          </p>
        </div>
      </section>
      <div className="mt-7 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_270px]">
        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 className="section-title">{t("preview")}</h2>
            <button
              aria-pressed={!showMeaning}
              onClick={() => setShowMeaning(!showMeaning)}
              className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-4 text-xs font-bold text-primary"
            >
              <Icon name="repeat" className="size-3.5" />
              {t(showMeaning ? "hideMeaning" : "showMeaning")}
            </button>
          </div>
          <p className="mb-4 text-xs leading-6 text-slate-500">
            {t("previewHint")}
          </p>
          <div className="surface divide-y divide-border px-4">
            {words.slice(0, expanded ? words.length : 8).map((w) => (
              <article
                key={w.id}
                className="flex min-w-0 items-center gap-3 py-4"
              >
                <WordPicture word={w} compact concealLabel />
                <div className="min-w-0 flex-1">
                  <p className="break-words text-sm font-extrabold">
                    <GermanWord word={w} />
                  </p>
                  {showMeaning ? (
                    <p className="mt-2 break-words text-xs leading-5 text-slate-500">
                      {w.translation_uz}
                    </p>
                  ) : null}
                </div>
                <span className="hidden rounded-full bg-[var(--surface-blue)] px-3 py-1.5 text-[10px] font-bold text-primary sm:block">
                  {t(
                    !states[w.id]
                      ? "new"
                      : states[w.id].mastered
                        ? "solid"
                        : "learning",
                  )}
                </span>
                <SpeakButton
                  text={`${w.article ? `${w.article} ` : ""}${w.lemma}`}
                  label={`${w.lemma} talaffuzini tinglash`}
                />
              </article>
            ))}
          </div>
          {words.length > 8 ? (
            <button
              className="mt-4 min-h-12 w-full rounded-xl border border-border bg-white text-sm font-bold text-primary"
              onClick={() => setExpanded(!expanded)}
            >
              {t(expanded ? "showLess" : "showAll", { count: words.length })}
            </button>
          ) : null}
        </section>
        <aside className="surface p-5">
          <h2 className="text-base font-extrabold">{t("stepsTitle")}</h2>
          <ol className="mt-5 space-y-5">
            {["meet", "remember", "return"].map((key, i) => (
              <li key={key} className="flex gap-3">
                <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-[var(--surface-blue)] text-xs font-extrabold text-primary">
                  {i + 1}
                </span>
                <span>
                  <span className="block text-xs font-extrabold">
                    {t(`steps.${key}.title`)}
                  </span>
                  <span className="mt-1 block text-xs leading-6 text-slate-500">
                    {t(`steps.${key}.detail`)}
                  </span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-6 rounded-2xl bg-[#edf3df] p-4">
            <Icon name="spark" className="mb-3 size-5 text-[#4e6c2b]" />
            <p className="text-xs leading-6 text-[#4e6c2b]">{t("coach")}</p>
          </div>
        </aside>
      </div>
    </Shell>
  );
}
