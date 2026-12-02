"use client";
import Link from "next/link";
import { sessionHref, emptySelection } from "@/lib/navigation/core";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { WordCard } from "@/components/learning/word-card";
import { CollectionHeader, StarButton } from "./shared";
import { safeReturn } from "@/lib/navigation/core";
import { Icon } from "@/components/design/icon";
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
            className="card-3d mt-5 space-y-4 p-6 sm:p-7"
            aria-label={t("learningStatus")}
          >
            <h2 className="text-lg font-bold tracking-tight">{t("learningStatus")}</h2>
            <div className="flex items-center gap-2">
              <span className={`size-2.5 rounded-full ${!states[word.id] ? "bg-primary" : states[word.id].mastered ? "bg-[var(--ds-green)]" : "bg-[var(--ds-accent)]"}`} />
              <p className="font-semibold text-sm">
                {t(
                  !states[word.id]
                    ? "wordNew"
                    : states[word.id].mastered
                      ? "wordMastered"
                      : "wordLearning",
                )}
              </p>
            </div>
            {states[word.id] ? (
              <p className="text-sm text-[var(--ds-muted)] tabular-nums">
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
            <div className="pt-2">
              <Link
                className="btn-3d btn-3d-primary min-h-12 w-full text-center font-bold"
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
            </div>
          </section>
        </div>
      ) : (
        <div className="card-3d mx-auto mt-8 max-w-md p-8 text-center">
          <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary">
            <Icon name="search" className="size-6" />
          </div>
          <h2 className="text-lg font-bold">{t("notFound")}</h2>
          <p className="mt-2 text-sm text-[var(--ds-muted)] leading-relaxed">
            {t("notFoundDetail")}
          </p>
          <Link href="/words" className="btn-3d btn-3d-primary mt-5 inline-flex">
            {t("library")}
          </Link>
        </div>
      )}
    </Shell>
  );
}
