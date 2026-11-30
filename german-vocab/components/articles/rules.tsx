"use client";
import { useTranslations } from "next-intl";
import type { Article, ArticleRule } from "@/lib/articles/schema";
export const ARTICLE_STYLE = {
  der: {
    symbol: "■",
    text: "text-[var(--der)]",
    button: "btn-3d btn-3d-der",
  },
  die: {
    symbol: "▲",
    text: "text-[var(--die)]",
    button: "btn-3d btn-3d-die",
  },
  das: {
    symbol: "●",
    text: "text-[var(--das)]",
    button: "btn-3d btn-3d-das",
  },
} as const;
export function ArticleBadge({ article }: { article: Article }) {
  const value = ARTICLE_STYLE[article];
  return (
    <span className={`font-bold ${value.text}`}>
      <span aria-hidden="true">{value.symbol} </span>
      {article}
    </span>
  );
}
export function RuleCard({ rule }: { rule: ArticleRule }) {
  const t = useTranslations("Articles");
  return (
    <article className="card-3d p-5 rounded-2xl">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">
          {rule.kind === "suffix" ? rule.pattern : t("semanticRule")}
        </h3>
        <ArticleBadge article={rule.article} />
      </div>
      <p className="mt-4 leading-7">{rule.explanation_uz}</p>
      {rule.examples.length ? (
        <div className="mt-4">
          <h4 className="text-sm font-semibold text-slate-600">
            {t("examples")}
          </h4>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm">
            {rule.examples.map((example, index) => (
              <li key={index}>{example}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {rule.exceptions.length ? (
        <div className="mt-4 rounded-lg bg-amber-50 p-3">
          <h4 className="text-sm font-semibold text-amber-950">
            {t("exceptions")}
          </h4>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-amber-950">
            {rule.exceptions.map((exception, index) => (
              <li key={index}>{exception}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </article>
  );
}
export function RuleCards({ rules }: { rules: ArticleRule[] }) {
  const t = useTranslations("Articles");
  const plural = rules.filter(
    (rule) => rule.kind === "semantic" && rule.pattern === "plural",
  );
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">{t("rules")}</h2>
      <p className="mt-3 text-sm leading-6 text-slate-600">
        {t("ruleCaution")}
      </p>
      {plural.length ? (
        <div className="mt-5">
          <h3 className="mb-3 font-semibold">{t("pluralReminder")}</h3>
          {plural.map((rule) => (
            <RuleCard key={rule.id} rule={rule} />
          ))}
        </div>
      ) : null}
      {rules.length ? (
        <div className="mt-5 grid items-start gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rules
            .filter((rule) => !plural.some((p) => p.id === rule.id))
            .map((rule) => (
              <RuleCard key={rule.id} rule={rule} />
            ))}
        </div>
      ) : (
        <p className="mt-5 rounded-xl border border-border p-5 text-sm text-slate-600">
          {t("noRules")}
        </p>
      )}
    </section>
  );
}
