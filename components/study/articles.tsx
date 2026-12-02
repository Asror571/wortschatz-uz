"use client";
import { useEffect } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { CollectionHeader, HubCard, useScrollRestore } from "./shared";
import { useJourney } from "@/lib/navigation/store";
import { collectionProgress } from "@/lib/navigation/core";
export function ArticleCollections() {
  const t = useTranslations("Nav");
  const { catalog, states, status } = useLearning();
  useScrollRestore(status === "ready");
  useEffect(() => {
    try {
      useJourney.getState().setMode("articles");
    } catch {}
  }, []);
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  return (
    <Shell>
      <CollectionHeader title={t("articles")} detail={t("articlesDetail")} />
      <div className="mt-6 grid gap-4 lg:grid-cols-3">
        {(["der", "die", "das"] as const).map((article, i) => {
          const words = catalog.words.filter(
              (w) => w.pos === "noun" && !w.pl_only && w.article === article,
            ),
            p = collectionProgress(words, states);
          return (
            <div
              key={article}
              className={[
                "text-blue-600 dark:text-blue-400",
                "text-rose-600 dark:text-rose-400",
                "text-emerald-600 dark:text-emerald-400",
              ][i]}
            >
              <HubCard
                href={`/study/articles/${article}`}
                title={`${["■", "▲", "●"][i]} ${article.toUpperCase()}`}
                detail={t("words", { count: words.length })}
                icon="cards"
                seen={p.mastered}
                total={p.total}
              />
            </div>
          );
        })}
      </div>
      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <Link href="/articles" className="surface interactive-card block rounded-2xl p-6">
          <h2 className="text-xl font-bold">{t("mixedArticles")}</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--ds-muted)]">
            {t("mixedArticlesDetail")}
          </p>
        </Link>
        <Link href="/articles#rules" className="surface interactive-card block rounded-2xl p-6">
          <h2 className="text-xl font-bold">{t("rules")}</h2>
          <p className="mt-3 text-sm leading-6 text-[var(--ds-muted)]">
            {t("rulesDetail")}
          </p>
        </Link>
      </div>
    </Shell>
  );
}
