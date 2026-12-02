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
  const draft = useJourney((s) => s.draft);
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
      {/* HEADER */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="size-2 rounded-full bg-[#F59E0B]" />
            <p className="text-[11px] font-black uppercase tracking-wider text-[var(--indigo)]">
              O‘RGANISH MARKAZI · LUMMEO
            </p>
          </div>
          <h1 className="mt-1 text-3xl font-black tracking-tight sm:text-4xl text-[var(--text)]">
            {t("hubTitle")}
          </h1>
          <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
            {t("hubDetail")}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/study/review"
            className="inline-flex min-h-10 items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-extrabold text-[var(--text)] hover:border-[#4F46E5] transition-colors"
          >
            <Icon name="repeat" className="size-3.5 text-[var(--indigo)]" />
            <span>{t("due", { count: info.due.length })}</span>
          </Link>
          <Link
            href="/study/my-words"
            className="inline-flex min-h-10 items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-3.5 py-2 text-xs font-extrabold text-[var(--text)] hover:border-[#4F46E5] transition-colors"
          >
            <Icon name="flag" className="size-3.5 text-[#F59E0B]" />
            <span>{ids.length} ta saqlangan</span>
          </Link>
        </div>
      </div>

      {/* LUMMEO INDIGO HERO CTA */}
      <Link
        href={
          active && draft
            ? draft.href + (draft.href.includes("?") ? "&" : "?") + "resume=1"
            : sessionHref(emptySelection, { start: "1" })
        }
        className="relative mt-6 flex items-center justify-between gap-4 overflow-hidden rounded-[24px] border border-[#2A2490]/40 bg-[var(--hero)] p-6 sm:p-7 text-white shadow-sm group transition hover:brightness-105 active:translate-y-0.5"
      >
        <div className="min-w-0 z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-[10px] font-black uppercase tracking-wider text-[#FDE68A]">
            <span className="size-1.5 rounded-full bg-[#F59E0B]" />
            TAVSIYA ETILGAN MASHG‘ULOT
          </span>
          <span className="mt-2.5 block text-2xl sm:text-3xl font-black tracking-tight text-white">
            {t("continue")}
          </span>
          <span className="mt-1 block text-sm font-semibold text-[#C7D2FE] tabular-nums">
            {t(active ? "resumeDetail" : "continueDetail", {
              count: draft?.remaining.length ?? 0,
            })}
          </span>
        </div>
        <div className="flex size-13 sm:size-14 shrink-0 items-center justify-center rounded-2xl bg-[#F59E0B] text-[#111827] shadow-sm group-hover:scale-105 transition-transform">
          <Icon name="arrow" className="size-6 sm:size-7" />
        </div>
      </Link>

      {/* 3 CORE SELECTORS (Kategoriyalar / Darslar / Artikllar) */}
      <section
        aria-label={t("learningPaths")}
        data-testid="study-selectors"
        className="mt-7 grid gap-4 sm:grid-cols-3"
      >
        {/* Card 1: Kategoriyalar */}
        <Link
          href="/study/categories"
          className="group flex flex-col justify-between rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 transition-all hover:border-[#4F46E5] hover:shadow-sm"
        >
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-[#F59E0B]/15 text-[#D97706] dark:text-[#FBBF24]">
              <Icon name="folder" className="size-6" />
            </div>
            <h3 className="mt-4 text-lg font-black text-[var(--text)]">
              Kategoriyalar
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)] leading-5">
              Kundalik hayot mavzulari: Oila, Ovqat, Transport, Uy...
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <span className="text-xs font-bold text-[var(--muted)] tabular-nums">
              {pools.categories.length} ta so‘z
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black text-[var(--indigo)] group-hover:translate-x-0.5 transition-transform">
              <span>Ochish</span>
              <Icon name="arrow" className="size-3.5" />
            </span>
          </div>
        </Link>

        {/* Card 2: Darslar A1.1 */}
        <Link
          href="/study/lessons"
          className="group flex flex-col justify-between rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 transition-all hover:border-[#4F46E5] hover:shadow-sm"
        >
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)]">
              <Icon name="book" className="size-6" />
            </div>
            <h3 className="mt-4 text-lg font-black text-[var(--text)]">
              Darslar A1.1
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)] leading-5">
              12 ta bosqichma-bosqich tizimli darslar yo‘li.
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <span className="text-xs font-bold text-[var(--muted)]">
              12 dars
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black text-[var(--indigo)] group-hover:translate-x-0.5 transition-transform">
              <span>Ochish</span>
              <Icon name="arrow" className="size-3.5" />
            </span>
          </div>
        </Link>

        {/* Card 3: Artikllar */}
        <Link
          href="/study/articles"
          className="group flex flex-col justify-between rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 sm:p-6 transition-all hover:border-[#4F46E5] hover:shadow-sm"
        >
          <div>
            <div className="flex items-center -space-x-1.5 h-12">
              <span className="flex size-8 items-center justify-center rounded-full bg-[var(--der)] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                der
              </span>
              <span className="flex size-8 items-center justify-center rounded-full bg-[var(--die)] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                die
              </span>
              <span className="flex size-8 items-center justify-center rounded-full bg-[var(--das)] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                das
              </span>
            </div>
            <h3 className="mt-4 text-lg font-black text-[var(--text)]">
              Artikllar
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)] leading-5">
              der, die, das — qoidalar va mashq to‘plamlari.
            </p>
          </div>
          <div className="mt-5 flex items-center justify-between border-t border-[var(--line)] pt-4">
            <span className="text-xs font-bold text-[var(--muted)] tabular-nums">
              {pools.articles.length} ta ot so‘z
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black text-[var(--indigo)] group-hover:translate-x-0.5 transition-transform">
              <span>Ochish</span>
              <Icon name="arrow" className="size-3.5" />
            </span>
          </div>
        </Link>
      </section>

      {/* DICTIONARY BANNER + SEARCH */}
      <Link
        href="/words"
        className="group mt-6 flex items-center justify-between gap-4 rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 transition-all hover:border-[#4F46E5] hover:shadow-sm"
      >
        <div className="flex min-w-0 items-center gap-4">
          <span className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--indigo-soft)] text-[var(--indigo)]">
            <Icon name="search" className="size-5" />
          </span>
          <div className="min-w-0">
            <strong className="block text-base font-black text-[var(--text)]">
              {screen("dictionary")}
            </strong>
            <span className="mt-0.5 block text-xs sm:text-sm text-[var(--muted)]">
              {screen("dictionaryDetail")}
            </span>
          </div>
        </div>
        <Icon
          name="chevron"
          className="size-5 shrink-0 text-[var(--muted)] group-hover:text-[var(--indigo)] transition-colors"
        />
      </Link>

      <div className="mt-4">
        <HomeSearch />
      </div>

      {/* REVIEW & SAVED */}
      <div className="mt-6 grid gap-4 lg:grid-cols-2">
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
          <h2 className="text-xl font-black text-[var(--text)]">
            {t("favoriteTopics")}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {catalog.categories
              .filter((c) => favorites.includes(c.id))
              .map((c) => (
                <Link
                  key={c.id}
                  href={`/study/categories/${c.slug}`}
                  className="group flex items-center justify-between gap-3 rounded-[20px] border border-[var(--line)] bg-[var(--card)] p-5 transition-all hover:border-[#4F46E5]"
                >
                  <span className="font-extrabold text-[var(--text)]">
                    {c.title_uz}
                    <span className="mt-1 block text-xs font-semibold text-[var(--muted)]">
                      {t("words", { count: categoryWords(c, catalog).length })}
                    </span>
                  </span>
                  <Icon
                    name="chevron"
                    className="size-4 shrink-0 text-[var(--muted)] group-hover:text-[var(--indigo)]"
                  />
                </Link>
              ))}
          </div>
        </section>
      ) : null}
    </Shell>
  );
}
