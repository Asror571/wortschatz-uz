"use client";
import Link from "next/link";
import { sessionHref, emptySelection } from "@/lib/navigation/core";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { WordCard } from "@/components/learning/word-card";
import { CollectionHeader, StarButton } from "./shared";
import { safeReturn } from "@/lib/navigation/core";
export function WordDetail({ id, from }: { id: string; from?: string }) {
  const t = useTranslations("Nav");
  const { catalog, status, states } = useLearning();
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  const word = catalog.words.find((w) => w.id === id);
  return (
    <Shell>
      <CollectionHeader
        title={word?.lemma ?? t("notFound")}
        parent={safeReturn(from)}
        parentLabel={t("library")}
      />
      {word ? (
        <div className="mx-auto mt-6 max-w-2xl">
          <div className="mb-3 flex justify-end">
            <StarButton word={word} />
          </div>
          <WordCard word={word} />
          <section
            className="surface mt-5 space-y-3 p-5"
            aria-label={t("learningStatus")}
          >
            <h2 className="text-lg font-bold">{t("learningStatus")}</h2>
            <p>
              {t(
                !states[word.id]
                  ? "wordNew"
                  : states[word.id].mastered
                    ? "wordMastered"
                    : "wordLearning",
              )}
            </p>
            {states[word.id] ? (
              <p>
                {t("nextDue", {
                  date: new Intl.DateTimeFormat("uz-UZ", {
                    timeZone: "Asia/Tashkent",
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                  }).format(new Date(states[word.id].due_at)),
                })}
              </p>
            ) : null}
            <Link
              className="primary-link"
              href={sessionHref(emptySelection, {
                word: word.id,
                mode: "flashcard",
                size: "5",
                practice: "1",
                start: "1",
                back: `/words/${word.id}`,
              })}
            >
              {t("recallCard")}
            </Link>
          </section>
        </div>
      ) : (
        <p className="surface mt-6 p-6 text-base text-slate-600">
          {t("notFoundDetail")}
        </p>
      )}
    </Shell>
  );
}
