"use client";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { WordCard } from "@/components/learning/word-card";
import { CollectionHeader, StarButton } from "./shared";
import { safeReturn } from "@/lib/navigation/core";
export function WordDetail({ id, from }: { id: string; from?: string }) {
  const t = useTranslations("Nav");
  const { catalog, status } = useLearning();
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
        </div>
      ) : (
        <p className="surface mt-6 p-6 text-base text-slate-600">
          {t("notFoundDetail")}
        </p>
      )}
    </Shell>
  );
}
