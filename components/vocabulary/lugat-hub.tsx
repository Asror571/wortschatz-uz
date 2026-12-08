"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Shell } from "@/components/learning/shell";
import { REDEMITTEL_SECTIONS } from "@/lib/vocabulary/redemittel";
import { ARTICLE_SUFFIX_RULES } from "@/packages/gamification";
import { LESSON_1_WORDS } from "@/lib/roadmap/curriculum";
import {
  ArticleChip,
  Badge,
  Chip,
  LockedItem,
  LummeoCard,
  ProgressBar,
  SearchField,
  SegmentedControl,
} from "@/components/lummeo";
import { playGermanAudio } from "@/components/search/word-detail-sheet";

type LugatTab = "mavzular" | "kategoriyalar" | "top3000" | "artikllar" | "imtihon";

const NUMBERED_TOPICS = [
  {
    num: 1,
    title: "Salomlashish va tanishuv",
    level: "A0–A1",
    subtopics: [
      { id: "t1-1", title: "Kundalik salomlashish", unlocked: true, count: 24 },
      { id: "t1-2", title: "O‘zini tanishtirish", unlocked: true, count: 18 },
      { id: "t1-3", title: "Rasmiy murojaat (Sie)", unlocked: false, count: 15 },
    ],
  },
  {
    num: 2,
    title: "Oila, uy va kundalik hayot",
    level: "A1",
    subtopics: [
      { id: "t2-1", title: "Oila a’zolari", unlocked: true, count: 22 },
      { id: "t2-2", title: "Uy va xonalar", unlocked: true, count: 26 },
      { id: "t2-3", title: "Kundalik tartib", unlocked: false, count: 20 },
    ],
  },
  {
    num: 3,
    title: "Shahar, transport va sayohat",
    level: "A1–A2",
    subtopics: [
      { id: "t3-1", title: "Vokzal va jamoat transporti", unlocked: true, count: 30 },
      { id: "t3-2", title: "Yo‘l so‘rash", unlocked: false, count: 18 },
    ],
  },
];

const VISUAL_CATEGORIES = [
  { slug: "ovqat", emoji: "🍎", title: "Ovqat va ichimlik", count: 85, level: "A1" },
  { slug: "transport", emoji: "🚆", title: "Transport va shahar", count: 64, level: "A1" },
  { slug: "oila", emoji: "👨‍👩‍👧", title: "Oila va do‘stlar", count: 52, level: "A1" },
  { slug: "kasblar", emoji: "💼", title: "Ish va kasblar", count: 78, level: "A2" },
  { slug: "sogliq", emoji: "🩺", title: "Sog‘liq va shifokor", count: 60, level: "A2" },
  { slug: "tabiat", emoji: "🌿", title: "Tabiat va ob-havo", count: 54, level: "B1" },
];

const TOP_RANGES = [
  { id: "1-500", label: "Top 1–500 (Eng muhim asos)", progress: 42, level: "A0–A1" },
  { id: "501-1500", label: "Top 501–1500 (Kundalik muloqot)", progress: 18, level: "A1–A2" },
  { id: "1501-3000", label: "Top 1501–3000 (Erkin suhbat va B1)", progress: 6, level: "B1–B2" },
];

export function LugatHub() {
  const [tab, setTab] = useState<LugatTab>("mavzular");
  const [expandedTopic, setExpandedTopic] = useState<number>(1);
  const [articleFilter, setArticleFilter] = useState<"der" | "die" | "das">("der");
  const [articleQuery, setArticleQuery] = useState("");
  const [revealedUz, setRevealedUz] = useState<Record<string, boolean>>({});

  const filteredArticleWords = useMemo(() => {
    const q = articleQuery.trim().toLowerCase();
    return LESSON_1_WORDS.filter(
      (w) =>
        w.article === articleFilter &&
        (!q ||
          w.lemma.toLowerCase().includes(q) ||
          w.translationUz.toLowerCase().includes(q)),
    );
  }, [articleFilter, articleQuery]);

  return (
    <Shell>
      <div className="space-y-6 pb-10">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
            Lug‘at kutubxonasi
          </h1>
          <p className="text-sm text-[var(--lm-ink-secondary)]">
            Mavzular, kategoriyalar, Top 3000, artikllar va Goethe/ÖSD/telc
            Redemittel to‘plamlari
          </p>
        </div>

        <div className="overflow-x-auto pb-1">
          <SegmentedControl<LugatTab>
            ariaLabel="Lug‘at bo‘limlari"
            value={tab}
            onChange={setTab}
            options={[
              { value: "mavzular", label: "Mavzular" },
              { value: "kategoriyalar", label: "Kategoriyalar" },
              { value: "top3000", label: "Top 3000" },
              { value: "artikllar", label: "Artikllar" },
              { value: "imtihon", label: "Imtihon (Redemittel)" },
            ]}
          />
        </div>

        {/* 1. MAVZULAR (numbered expandable + lockable subtopics) */}
        {tab === "mavzular" && (
          <div className="space-y-3">
            {NUMBERED_TOPICS.map((topic) => {
              const open = expandedTopic === topic.num;
              return (
                <LummeoCard key={topic.num} padding="none" className="overflow-hidden">
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setExpandedTopic(open ? -1 : topic.num)}
                    className="flex min-h-[64px] w-full items-center justify-between gap-3 px-5 py-4 text-left hover:bg-[var(--lm-surface-muted)] cursor-pointer"
                  >
                    <div className="flex items-center gap-3">
                      <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-[var(--lm-primary-soft)] font-mono text-sm font-bold text-[var(--lm-primary)]">
                        {topic.num}
                      </span>
                      <div>
                        <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                          {topic.title}
                        </p>
                        <p className="text-xs text-[var(--lm-ink-muted)]">
                          {topic.level} · {topic.subtopics.length} ta kichik mavzu
                        </p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[var(--lm-ink-muted)]">
                      {open ? "▲" : "▼"}
                    </span>
                  </button>

                  {open && (
                    <div className="space-y-2 border-t border-[var(--lm-border)] p-4">
                      {topic.subtopics.map((sub) =>
                        sub.unlocked ? (
                          <Link
                            key={sub.id}
                            href="/lesson/a1-u1-l1"
                            className="flex min-h-[52px] items-center justify-between gap-3 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-4 py-3 hover:border-[var(--lm-primary)]"
                          >
                            <span className="text-sm font-bold text-[var(--lm-ink)]">
                              {sub.title}
                            </span>
                            <Badge tone="indigo">{sub.count} so‘z →</Badge>
                          </Link>
                        ) : (
                          <LockedItem
                            key={sub.id}
                            title={sub.title}
                            reason="Oldingi kichik mavzuni tugating"
                          />
                        ),
                      )}
                    </div>
                  )}
                </LummeoCard>
              );
            })}
          </div>
        )}

        {/* 2. KATEGORIYALAR (illustrated grid) */}
        {tab === "kategoriyalar" && (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {VISUAL_CATEGORIES.map((cat) => (
              <Link
                key={cat.slug}
                href={`/search?q=${encodeURIComponent(cat.title.split(" ")[0])}`}
              >
                <LummeoCard
                  variant="interactive"
                  padding="md"
                  className="flex flex-col gap-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-3xl" aria-hidden="true">
                      {cat.emoji}
                    </span>
                    <Badge tone="neutral">{cat.level}</Badge>
                  </div>
                  <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                    {cat.title}
                  </p>
                  <p className="text-xs text-[var(--lm-ink-muted)]">
                    {cat.count} ta so‘z va misollar
                  </p>
                </LummeoCard>
              </Link>
            ))}
          </div>
        )}

        {/* 3. TOP 3000 (frequency ranges + progress) */}
        {tab === "top3000" && (
          <div className="space-y-3">
            {TOP_RANGES.map((rng) => (
              <LummeoCard key={rng.id} padding="md" className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                      {rng.label}
                    </p>
                    <p className="text-xs text-[var(--lm-ink-muted)]">
                      Daraja: {rng.level}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge tone="indigo">{rng.progress}%</Badge>
                    <Link
                      href="/top-words"
                      className="text-xs font-bold text-[var(--lm-primary)] hover:underline"
                    >
                      Ochish →
                    </Link>
                  </div>
                </div>
                <ProgressBar value={rng.progress} tone="primary" />
              </LummeoCard>
            ))}
          </div>
        )}

        {/* 4. ARTIKLLAR (der/die/das tabs, rule cards, searchable list) */}
        {tab === "artikllar" && (
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {(["der", "die", "das"] as const).map((art) => (
                <Chip
                  key={art}
                  selected={articleFilter === art}
                  onClick={() => setArticleFilter(art)}
                >
                  <ArticleChip article={art} size="sm" />
                </Chip>
              ))}
            </div>

            {ARTICLE_SUFFIX_RULES.filter((r) => r.article === articleFilter).map(
              (rule) => (
                <LummeoCard key={rule.article} variant="tinted" padding="md">
                  <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-primary)]">
                    Qo‘shimcha qoidasi ({rule.article})
                  </p>
                  <p className="mt-1 text-sm font-semibold text-[var(--lm-ink)]">
                    {rule.hintUz}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {rule.suffixes.map((s) => (
                      <Badge key={s} tone="neutral">
                        -{s}
                      </Badge>
                    ))}
                  </div>
                </LummeoCard>
              ),
            )}

            <SearchField
              value={articleQuery}
              onChange={setArticleQuery}
              placeholder={`${articleFilter} otlari ichidan qidiring...`}
            />

            <div className="grid gap-2.5 sm:grid-cols-2">
              {filteredArticleWords.map((w) => (
                <LummeoCard
                  key={w.id}
                  padding="sm"
                  className="flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-2">
                    <ArticleChip article={articleFilter} size="sm" />
                    <div>
                      <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
                        {w.lemma}
                      </p>
                      <p className="text-xs text-[var(--lm-ink-secondary)]">
                        {w.translationUz}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={`${w.lemma} talaffuzi`}
                    onClick={() =>
                      playGermanAudio(`${articleFilter} ${w.lemma}`, "normal")
                    }
                    className="grid size-10 min-h-[44px] min-w-[44px] place-items-center rounded-xl bg-[var(--lm-surface-muted)] cursor-pointer"
                  >
                    🔊
                  </button>
                </LummeoCard>
              ))}
            </div>
          </div>
        )}

        {/* 5. IMTIHON SO'ZLARI (Redemittel: Goethe/ÖSD/telc) */}
        {tab === "imtihon" && (
          <div className="space-y-4">
            {REDEMITTEL_SECTIONS.map((sec) => (
              <LummeoCard key={sec.id} padding="md" className="space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <h2 className="font-display text-lg font-bold text-[var(--lm-ink)]">
                      {sec.titleDe} — {sec.titleUz}
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                      {sec.theoryUz}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {sec.examTags.map((tag) => (
                      <Badge key={tag} tone="amber">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="space-y-2.5">
                  {sec.phrases.map((p, idx) => {
                    const key = `${sec.id}-${idx}`;
                    const shown = Boolean(revealedUz[key]);
                    return (
                      <div
                        key={key}
                        className="rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5 space-y-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-display text-sm font-bold text-[var(--lm-primary)]">
                                {p.de}
                              </span>
                              <Badge tone="neutral">{p.level}</Badge>
                            </div>
                            <p className="mt-1 text-sm font-semibold text-[var(--lm-ink)]">
                              “{p.exampleDe}”
                            </p>
                          </div>
                          <button
                            type="button"
                            aria-label="Misolni eshitish"
                            onClick={() => playGermanAudio(p.exampleDe, "normal")}
                            className="grid size-10 min-h-[44px] min-w-[44px] shrink-0 place-items-center rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] cursor-pointer"
                          >
                            🔊
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            setRevealedUz((prev) => ({
                              ...prev,
                              [key]: !prev[key],
                            }))
                          }
                          className="text-xs font-bold text-[var(--lm-primary)] hover:underline cursor-pointer"
                        >
                          {shown ? "Tarjimani yashirish ▲" : "O‘zbekcha tarjimani ko‘rish ▼"}
                        </button>

                        {shown && (
                          <div className="rounded-xl bg-[var(--lm-surface)] p-2.5 text-xs text-[var(--lm-ink-secondary)]">
                            <p className="font-bold text-[var(--lm-ink)]">{p.uz}</p>
                            <p className="mt-0.5 italic">{p.exampleUz}</p>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </LummeoCard>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
