"use client";
import { AiWaitlist } from "./ai-waitlist";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { useLearning } from "@/components/learning/provider";
import { HubCard, useSaved } from "./shared";
import { Icon } from "@/components/design/icon";
import { useOnboarding } from "@/lib/onboarding/store";
import { useJourney, resumable } from "@/lib/navigation/store";
import {
  collectionProgress,
  sessionHref,
  emptySelection,
} from "@/lib/navigation/core";
import { learningInsights, categoryWords } from "@/lib/learning/insights";
import { HomeSearch } from "@/components/learning/home-search";
export function StudyHub() {
  const t = useTranslations("Nav");
  const screen = useTranslations("Screens");
  const { catalog, status, states, now } = useLearning();
  const { ids } = useSaved();
  const localProfile = useOnboarding((s) => s.profile);
  const draft = useJourney((s) => s.draft),
    last = useJourney((s) => s.lastMode);
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  if (!catalog.words.length)
    return (
      <Shell>
        <h1 className="mb-6 text-3xl font-bold">{t("hubTitle")}</h1>
        <LoadingOrEmpty empty />
      </Shell>
    );
  const favorites =
    catalog.learning_profile?.topic_ids ?? localProfile?.topic_ids ?? [];
  const savedProgress = collectionProgress(
    catalog.words.filter((w) => ids.includes(w.id)),
    states,
  );
  const info = learningInsights(catalog.words, states, new Date(now));
  const active = resumable(draft, catalog.user?.id ?? "guest", new Date(now));
  const pools = {
    categories: catalog.words.filter((w) =>
      catalog.links.some((l) => l.word_id === w.id),
    ),
    lessons: catalog.words.filter((w) => w.lektion !== null),
    articles: catalog.words.filter(
      (w) => w.pos === "noun" && !w.pl_only && w.article,
    ),
  };
  return (
    <Shell>
      <p className="eyebrow">{t("study")}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t("hubTitle")}</h1>
      <p className="mt-3 text-base leading-7 text-[var(--ds-muted)]">
        {t("hubDetail")}
      </p>
      <Link
        href={
          active && draft
            ? draft.href + (draft.href.includes("?") ? "&" : "?") + "resume=1"
            : sessionHref(emptySelection, { start: "1" })
        }
        className="card-3d bg-[var(--primary)] text-white shadow-[0_5px_0_var(--primary-edge)] mt-6 flex items-center justify-between gap-4 p-6 sm:p-7 group cursor-pointer transition-transform active:translate-y-1"
      >
        <span>
          <span className="block text-xl font-bold tracking-tight">{t("continue")}</span>
          <span className="mt-2 block text-base leading-7 text-white/90 tabular-nums">
            {t(active ? "resumeDetail" : "continueDetail", {
              count: draft?.remaining.length ?? 0,
            })}
          </span>
        </span>
        <Icon name="arrow" className="size-6 shrink-0 transition-transform group-hover:translate-x-1" />
      </Link>
      <section
        aria-label={t("learningPaths")}
        data-testid="study-selectors"
        className="mt-7 grid gap-4 md:grid-cols-2 xl:grid-cols-3"
      >
        {(["categories", "lessons", "articles"] as const).map((key, i) => {
          const progress = collectionProgress(pools[key], states);
          return (
            <HubCard
              key={key}
              href={`/study/${key}`}
              title={t(key)}
              detail={t(`${key}Detail`)}
              icon={(["grid", "book", "cards"] as const)[i]}
              seen={progress.mastered}
              total={progress.total}
              selected={last === key}
              badge={t("masteryCount", {
                count: progress.mastered,
                total: progress.total,
              })}
            />
          );
        })}
      </section>
      <Link href="/words" className="card-3d card-3d-interactive next-action mt-5">
        <span className="path-icon">
          <Icon name="search" />
        </span>
        <span className="flex-1">
          <strong className="block">{screen("dictionary")}</strong>
          <span className="mt-2 block text-sm text-[var(--ds-muted)]">
            {screen("dictionaryDetail")}
          </span>
        </span>
        <Icon name="chevron" />
      </Link>
      <div className="mt-5">
        <HomeSearch />
      </div>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <HubCard
          href="/study/review"
          title={t("review")}
          detail={t(info.due.length ? "reviewDetail" : "reviewNone")}
          icon="repeat"
          seen={0}
          total={0}
          badge={t("due", { count: info.due.length })}
        />
        <HubCard
          href="/study/my-words"
          title={t("myWords")}
          detail={t("myWordsDetail", { count: ids.length })}
          icon="flag"
          seen={savedProgress.mastered}
          total={savedProgress.total}
        />
      </div>
      <div className="mt-5">
        <AiWaitlist compact />
      </div>
      {favorites.length ? (
        <section className="mt-7">
          <h2 className="text-xl font-bold">{t("favoriteTopics")}</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {catalog.categories
              .filter((c) => favorites.includes(c.id))
              .map((c) => (
                <Link
                  key={c.id}
                  href={`/study/categories/${c.slug}`}
                  className="surface flex items-center justify-between gap-3 p-5"
                >
                  <span className="font-bold">
                    {c.title_uz}
                    <span className="mt-1 block text-sm font-normal text-slate-600">
                      {t("words", { count: categoryWords(c, catalog).length })}
                    </span>
                  </span>
                  <Icon name="chevron" />
                </Link>
              ))}
          </div>
        </section>
      ) : null}
    </Shell>
  );
}
