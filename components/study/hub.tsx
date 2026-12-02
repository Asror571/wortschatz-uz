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
      <div>
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl text-[var(--text)]">
          {t("hubTitle")}
        </h1>
        <p className="mt-1.5 text-sm leading-6 text-[var(--muted)]">
          {t("hubDetail")}
        </p>
        <div className="mt-4 flex flex-wrap gap-2.5">
          <Link
            href="/study/categories"
            className="inline-flex min-h-10 items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] transition-colors"
          >
            <span>📁</span>
            <span>Kategoriyalar</span>
          </Link>
          <Link
            href="/study/articles"
            className="inline-flex min-h-10 items-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-2 text-xs font-bold text-[var(--text)] hover:bg-[var(--soft)] transition-colors"
          >
            <span>🔵</span>
            <span>Artikllar</span>
          </Link>
        </div>
      </div>

      {/* BIG AMBER 3D CTA (Figma Part 3.1 & 3.2) */}
      <Link
        href={
          active && draft
            ? draft.href + (draft.href.includes("?") ? "&" : "?") + "resume=1"
            : sessionHref(emptySelection, { start: "1" })
        }
        className="card-3d relative overflow-hidden rounded-[24px] bg-gradient-to-r from-amber-500 via-amber-500 to-yellow-500 text-amber-950 shadow-[0_6px_0_#B45309] mt-6 flex items-center justify-between gap-4 p-6 sm:p-7 group cursor-pointer transition-transform active:translate-y-1"
      >
        <div className="z-10">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/40 px-3 py-0.5 text-[10px] font-black uppercase tracking-wider text-amber-950">
            ⚡ TAVSIYA ETILGAN MASHG‘ULOT
          </span>
          <span className="block text-2xl font-black tracking-tight text-white drop-shadow-xs mt-2">
            {t("continue")}
          </span>
          <span className="mt-1 block text-sm font-bold text-amber-100 tabular-nums">
            {t(active ? "resumeDetail" : "continueDetail", {
              count: draft?.remaining.length ?? 0,
            })}
          </span>
        </div>
        <div className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-white/20 text-white shadow-xs backdrop-blur-xs group-hover:scale-105 transition-transform">
          <Icon name="arrow" className="size-7" />
        </div>
      </Link>

      {/* 3 CORE SELECTORS (Kategoriyalar / Darslar / Artikllar) */}
      <section
        aria-label={t("learningPaths")}
        data-testid="study-selectors"
        className="mt-8 grid gap-4 sm:grid-cols-3"
      >
        {/* Card 1: Kategoriyalar */}
        <Link
          href="/study/categories"
          className="card-3d card-3d-interactive flex flex-col justify-between p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs hover:border-primary/40 transition-all"
        >
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400 shadow-xs">
              <Icon name="folder" className="size-6" />
            </div>
            <h3 className="mt-4 text-lg font-black text-[var(--text)]">
              Kategoriyalar
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)] leading-5">
              45 ta kundalik hayot mavzulari: Oila, Ovqat, Transport, Uy...
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-[var(--border)]">
            <span className="text-xs font-bold text-[var(--muted)]">
              {pools.categories.length} ta so‘z
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black text-primary">
              <span>Ochish</span>
              <Icon name="arrow" className="size-3.5" />
            </span>
          </div>
        </Link>

        {/* Card 2: Darslar A1.1 */}
        <Link
          href="/study/lessons"
          className="card-3d card-3d-interactive flex flex-col justify-between p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs hover:border-primary/40 transition-all"
        >
          <div>
            <div className="flex size-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-600 dark:text-rose-400 shadow-xs">
              <Icon name="book" className="size-6" />
            </div>
            <h3 className="mt-4 text-lg font-black text-[var(--text)]">
              Darslar A1.1
            </h3>
            <p className="mt-1 text-xs text-[var(--muted)] leading-5">
              12 ta bosqichma-bosqich tizimli darslar yo‘li.
            </p>
          </div>
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-[var(--border)]">
            <span className="text-xs font-bold text-[var(--muted)]">
              12 dars
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black text-primary">
              <span>Ochish</span>
              <Icon name="arrow" className="size-3.5" />
            </span>
          </div>
        </Link>

        {/* Card 3: Artikllar */}
        <Link
          href="/study/articles"
          className="card-3d card-3d-interactive flex flex-col justify-between p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs hover:border-primary/40 transition-all"
        >
          <div>
            <div className="flex items-center -space-x-1.5 size-12">
              <span className="flex size-7 items-center justify-center rounded-full bg-[#3B82F6] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                der
              </span>
              <span className="flex size-7 items-center justify-center rounded-full bg-[#F43F5E] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
                die
              </span>
              <span className="flex size-7 items-center justify-center rounded-full bg-[#22C55E] text-[10px] font-black text-white ring-2 ring-[var(--card)]">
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
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-[var(--border)]">
            <span className="text-xs font-bold text-[var(--muted)]">
              {pools.articles.length} ta ot so‘z
            </span>
            <span className="inline-flex items-center gap-1 text-xs font-black text-primary">
              <span>Ochish</span>
              <Icon name="arrow" className="size-3.5" />
            </span>
          </div>
        </Link>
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
