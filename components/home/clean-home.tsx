"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import {
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  SearchField,
} from "@/components/lummeo";
import { loadSavedSearchWords } from "@/lib/search/saved-words-store";
import { loadRoadmapProgress } from "@/lib/roadmap/progress-store";
import { markPanelEntered } from "@/lib/auth/panel-gate";

export function CleanHome() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [savedCount, setSavedCount] = useState(0);
  const [lessonsDone, setLessonsDone] = useState(0);

  useEffect(() => {
    markPanelEntered();
    queueMicrotask(() => {
      setSavedCount(loadSavedSearchWords().length);
      setLessonsDone(Object.keys(loadRoadmapProgress()).length);
    });
  }, []);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/search?q=${encodeURIComponent(q)}` : "/search");
  }

  return (
    <Shell>
      <div className="mx-auto max-w-4xl space-y-6 pb-8">
        {/* HERO: One clear entry point + Instant Search */}
        <LummeoCard padding="lg" className="space-y-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <LumiMascot pose="wave" size={72} />
              <div>
                <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
                  Nemis tilini oson o‘rganing
                </h1>
                <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
                  So‘z qidiring, qisqa dars boshlang yoki noldan alifboni o‘rganing.
                </p>
              </div>
            </div>
          </div>

          <form onSubmit={handleSearchSubmit} className="flex gap-2">
            <div className="flex-1">
              <SearchField
                value={searchQuery}
                onChange={setSearchQuery}
                placeholder="Nemischa yoki o‘zbekcha so‘z yozing (masalan: Hallo, olma)..."
              />
            </div>
            <LummeoButton type="submit" variant="primary">
              Qidirish
            </LummeoButton>
          </form>

          <div className="flex flex-wrap gap-2.5 pt-1">
            <Link href="/roadmap">
              <LummeoButton
                variant="primary"
                leftIcon={<LummeoIcon name="play" className="size-4" />}
              >
                {lessonsDone > 0 ? "Darsni davom ettirish" : "1-darsni boshlash"}
              </LummeoButton>
            </Link>
            <Link href="/a0">
              <LummeoButton
                variant="secondary"
                leftIcon={<LummeoIcon name="graduation" className="size-4" />}
              >
                0 dan boshlash (A0)
              </LummeoButton>
            </Link>
          </div>
        </LummeoCard>

        {/* 4 CORE PILLARS (Clean SVG icons, zero clutter) */}
        <section aria-label="Asosiy bo‘limlar" className="grid gap-3.5 sm:grid-cols-2">
          {[
            {
              href: "/search",
              icon: "search" as const,
              title: "Lug‘at va Qidirish",
              desc: "Artikllar, grammatika, audio talaffuz va AI tarjimon.",
              color: "bg-[#EEF0FF] text-[#4F46E5] dark:bg-[#27224F] dark:text-[#A5B4FC]",
            },
            {
              href: "/roadmap",
              icon: "map" as const,
              title: "Yo‘l xaritasi (A0–C1)",
              desc: lessonsDone > 0 ? `${lessonsDone} ta dars yakunlangan` : "Qisqa, bosqichma-bosqich interaktiv darslar.",
              color: "bg-[#ECFDF5] text-[#22A06B] dark:bg-[#052E16] dark:text-[#6EE7B7]",
            },
            {
              href: "/words",
              icon: "cards" as const,
              title: "So‘zlarim va Kartochkalar",
              desc: savedCount > 0 ? `${savedCount} ta saqlangan so‘z` : "Saqlangan so‘zlarni 3D kartochkalarda yodlang.",
              color: "bg-[#FFFBEB] text-[#D97706] dark:bg-[#3F2D16] dark:text-[#FCD34D]",
            },
            {
              href: "/tests",
              icon: "check" as const,
              title: "Daraja testi (A1–B2)",
              desc: "4 ko‘nikma testi va taxminiy darajangizni aniqlash.",
              color: "bg-[#FFF1F3] text-[#E11D48] dark:bg-[#4C0519] dark:text-[#FDA4AF]",
            },
          ].map((item) => (
            <Link key={item.href} href={item.href} className="group block">
              <LummeoCard
                variant="interactive"
                padding="md"
                className="flex items-start gap-4 h-full"
              >
                <span
                  className={`grid size-12 shrink-0 place-items-center rounded-[16px] ${item.color}`}
                >
                  <LummeoIcon name={item.icon} className="size-6" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="font-display text-base font-bold text-[var(--lm-ink)] group-hover:text-[var(--lm-primary)]">
                      {item.title}
                    </h2>
                    <LummeoIcon
                      name="arrowRight"
                      className="size-4 text-[var(--lm-ink-muted)] transition-transform group-hover:translate-x-0.5"
                    />
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                    {item.desc}
                  </p>
                </div>
              </LummeoCard>
            </Link>
          ))}
        </section>

        {/* SECONDARY PRACTICE STRIP */}
        <section aria-label="Qo‘shimcha mashqlar" className="grid gap-3 sm:grid-cols-3">
          {[
            { href: "/tutor", icon: "sparkles" as const, title: "AI Repetitor", sub: "Grammatika va rolli suhbat" },
            { href: "/ai-essay", icon: "pen" as const, title: "AI Insho", sub: "Yozma xatolarni tekshirish" },
            { href: "/speaking", icon: "mic" as const, title: "Sprechen", sub: "Talaffuz mashqi" },
          ].map((extra) => (
            <Link key={extra.href} href={extra.href} className="block">
              <LummeoCard
                variant="default"
                padding="sm"
                className="flex items-center gap-3 hover:border-[var(--lm-primary)]/40 transition-colors"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[var(--lm-surface-muted)] text-[var(--lm-primary)]">
                  <LummeoIcon name={extra.icon} className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="truncate font-display text-sm font-bold text-[var(--lm-ink)]">
                    {extra.title}
                  </p>
                  <p className="truncate text-xs text-[var(--lm-ink-muted)]">
                    {extra.sub}
                  </p>
                </div>
              </LummeoCard>
            </Link>
          ))}
        </section>
      </div>
    </Shell>
  );
}
