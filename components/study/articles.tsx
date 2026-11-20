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
              className={["text-blue-800", "text-red-800", "text-green-800"][i]}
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
        <Link href="/articles" className="surface block p-6">
          <h2 className="text-xl font-bold">{t("mixedArticles")}</h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            {t("mixedArticlesDetail")}
          </p>
        </Link>
        <Link href="/articles#rules" className="surface block p-6">
          <h2 className="text-xl font-bold">{t("rules")}</h2>
          <p className="mt-3 text-base leading-7 text-slate-600">
            {t("rulesDetail")}
          </p>
        </Link>
      </div>
    </Shell>
  );
}
