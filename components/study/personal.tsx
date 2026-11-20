"use client";
import { useRef } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import {
  CollectionHeader,
  WordRow,
  WordDrawer,
  useSaved,
  useFilterURL,
} from "./shared";
import { emptySelection, sessionHref } from "@/lib/navigation/core";
import { learningInsights } from "@/lib/learning/insights";
export function PersonalWords({
  review = false,
  fresh = false,
}: {
  review?: boolean;
  fresh?: boolean;
}) {
  const t = useTranslations("Nav");
  const { catalog, status, states, now } = useLearning();
  const { ids } = useSaved();
  const { params, update } = useFilterURL();
  const visibleLimit = Math.min(
    1000,
    Math.max(40, Number(params.get("limit")) || 40),
  );
  const opened = useRef(false);
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  const mode: "saved" | "difficult" | "new" = fresh
    ? "new"
    : params.get("tab") === "difficult"
      ? "difficult"
      : "saved";
  const info = learningInsights(catalog.words, states, new Date(now));
  const words = review
    ? info.due
    : fresh
      ? catalog.words.filter((w) => !states[w.id])
      : mode === "saved"
        ? catalog.words.filter((w) => ids.includes(w.id))
        : info.difficult;
  const word = words.find((w) => w.id === params.get("word"));
  const selection = {
    ...emptySelection,
    reviewOnly: review,
    personal: review ? null : mode,
  };
  return (
    <Shell>
      <CollectionHeader
        title={t(fresh ? "newTitle" : review ? "review" : "myWords")}
        detail={t(
          fresh ? "newDetail" : review ? "reviewDetail" : "myWordsDetail",
          {
            count: ids.length,
          },
        )}
      />
      {!review && !fresh ? (
        <div className="mt-5 flex gap-2">
          {["saved", "difficult"].map((tab) => (
            <button
              key={tab}
              aria-pressed={mode === tab}
              onClick={() => update({ tab, word: null })}
              className={`min-h-11 rounded-full border px-5 text-sm font-semibold ${mode === tab ? "border-primary bg-primary text-white" : "border-border bg-white text-slate-600"}`}
            >
              {t(tab)}
            </button>
          ))}
        </div>
      ) : null}
      {words.length ? (
        <>
          <Link
            href={sessionHref(selection, {
              start: "1",
              size: review ? "5" : "10",
            })}
            className="primary-link mt-5"
          >
            {t(review ? "quickReview" : "startLearning")}
          </Link>
          <div className="surface mt-5 px-4">
            {words.slice(0, visibleLimit).map((w) => (
              <WordRow
                key={w.id}
                word={w}
                state={states[w.id]}
                onOpen={() => {
                  opened.current = true;
                  update({ word: w.id }, true);
                }}
              />
            ))}
          </div>
          {words.length > visibleLimit ? (
            <button
              className="mt-4 min-h-12 rounded-full border border-border bg-white px-5 text-base font-semibold text-primary"
              onClick={() => update({ limit: String(visibleLimit + 40) })}
            >
              {t("showMore", {
                count: Math.min(40, words.length - visibleLimit),
              })}
            </button>
          ) : null}
        </>
      ) : (
        <section className="surface mt-6 p-6">
          <h2 className="text-xl font-bold">
            {t(fresh ? "noNew" : review ? "noDue" : "noSaved")}
          </h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            {t(
              fresh ? "noNewDetail" : review ? "noDueDetail" : "noSavedDetail",
            )}
          </p>
          <Link href="/study/categories" className="primary-link mt-5">
            {t("categories")}
          </Link>
        </section>
      )}
      {word ? (
        <WordDrawer
          key={word.id}
          word={word}
          onClose={() => {
            if (opened.current) {
              opened.current = false;
              window.history.back();
            } else update({ word: null });
          }}
        />
      ) : null}
    </Shell>
  );
}
