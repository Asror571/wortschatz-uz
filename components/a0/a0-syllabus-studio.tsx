"use client";

import React, { useEffect, useState } from "react";
import {
  A0_SYLLABUS_MODULES,
  A1_MODULE_OVERVIEW,
  A2_MODULE_OVERVIEW,
  GRAMMAR_MAP_A0_TO_A2,
  LESSON_FIVE_STAGE_BLUEPRINT,
  type A0SyllabusModule,
} from "@/lib/a0/syllabus-a0-a2";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  AnswerOption,
  ArticleChip,
  Badge,
  Input,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  Toast,
} from "@/components/lummeo";

const LATIN_EXT_FONT: React.CSSProperties = {
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", "Inter", "Helvetica Neue", Arial, sans-serif',
};

const SYLLABUS_CANDO_KEY = "lummeo_a0_syllabus_cando_v1";

type CanDoStore = Record<string, boolean[]>;

function loadCanDoStore(): CanDoStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(SYLLABUS_CANDO_KEY);
    return raw ? (JSON.parse(raw) as CanDoStore) : {};
  } catch {
    return {};
  }
}

function saveCanDoStore(store: CanDoStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SYLLABUS_CANDO_KEY, JSON.stringify(store));
  } catch {
    // ignore storage errors
  }
}

const GERMAN_NUMBER_WORDS_0_19 = [
  "null",
  "eins",
  "zwei",
  "drei",
  "vier",
  "fünf",
  "sechs",
  "sieben",
  "acht",
  "neun",
  "zehn",
  "elf",
  "zwölf",
  "dreizehn",
  "vierzehn",
  "fünfzehn",
  "sechzehn",
  "siebzehn",
  "achtzehn",
  "neunzehn",
];
const GERMAN_TENS = [
  "",
  "",
  "zwanzig",
  "dreißig",
  "vierzig",
  "fünfzig",
  "sechzig",
  "siebzig",
  "achtzig",
  "neunzig",
];

function numberToGerman(n: number): string {
  if (!Number.isFinite(n) || n < 0 || n > 100) return "null";
  if (n === 100) return "hundert";
  if (n < 20) return GERMAN_NUMBER_WORDS_0_19[n];
  const unit = n % 10;
  const ten = Math.floor(n / 10);
  if (unit === 0) return GERMAN_TENS[ten];
  const unitWord = unit === 1 ? "ein" : GERMAN_NUMBER_WORDS_0_19[unit];
  return `${unitWord}und${GERMAN_TENS[ten]}`;
}

export function A0SyllabusStudio({
  onLaunchSection,
}: {
  onLaunchSection?: (sectionId: string) => void;
}) {
  const [activeModIdx, setActiveModIdx] = useState(0);
  const [canDoStore, setCanDoStore] = useState<CanDoStore>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({});
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  // Interactive Practice Widgets state
  const [spellName, setSpellName] = useState("JASUR");
  const [practiceNum, setPracticeNum] = useState("25");
  const [bagItems, setBagItems] = useState<string[]>([
    "das Handy (schwarz)",
    "das Buch (rot)",
    "der Schlüssel (grau)",
  ]);
  const [cardName, setCardName] = useState("Azizbek");
  const [cardCity, setCardCity] = useState("Taschkent");
  const [cardAge, setCardAge] = useState("22");
  const [cardLangs, setCardLangs] = useState("Usbekisch und Deutsch");
  const [cardPhone, setCardPhone] = useState("0176 42 85");

  useEffect(() => {
    queueMicrotask(() => setCanDoStore(loadCanDoStore()));
  }, []);

  const mod: A0SyllabusModule =
    A0_SYLLABUS_MODULES[activeModIdx] ?? A0_SYLLABUS_MODULES[0];

  const modChecks = canDoStore[mod.id] ?? mod.canDoChecksUz.map(() => false);
  const checkedCount = modChecks.filter(Boolean).length;
  const modReadyPct = Math.round(
    (checkedCount / Math.max(1, mod.canDoChecksUz.length)) * 100,
  );

  function toggleCanDo(idx: number) {
    const current = canDoStore[mod.id] ?? mod.canDoChecksUz.map(() => false);
    const nextArr = current.map((v, i) => (i === idx ? !v : v));
    const updated = { ...canDoStore, [mod.id]: nextArr };
    setCanDoStore(updated);
    saveCanDoStore(updated);
  }

  const parsedNum = Math.max(
    0,
    Math.min(100, Number.parseInt(practiceNum || "0", 10) || 0),
  );
  const germanNumWord = numberToGerman(parsedNum);

  const visitenkarteText = `Hallo! Ich heiße ${cardName || "Azizbek"}. Ich komme aus Usbekistan, aus ${cardCity || "Taschkent"}. Ich bin ${cardAge || "22"} Jahre alt. Ich spreche ${cardLangs || "Usbekisch und Deutsch"}. Meine Telefonnummer ist ${cardPhone || "0176 42 85"}.`;

  const bagText = `In meiner Tasche habe ich: ${bagItems.join(", ")}.`;

  return (
    <div className="space-y-4">
      {/* Horizontal 8-Module Selector Bar */}
      <LummeoCard padding="md" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <Badge tone="indigo">Darslik dasturi · 8 modul (~26 soat)</Badge>
            <h2 className="mt-1 font-display text-lg font-bold text-[var(--lm-ink)]">
              Deutsch von Null bis A2 — A0 Start modullari
            </h2>
          </div>
          <span className="text-xs font-bold text-[var(--lm-primary)]">
            Modullararo o‘tish mezoni: 80% Can-Do
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {A0_SYLLABUS_MODULES.map((m, idx) => {
            const active = idx === activeModIdx;
            const checks = canDoStore[m.id] ?? [];
            const doneMod =
              checks.length > 0 &&
              checks.filter(Boolean).length >=
                Math.ceil(m.canDoChecksUz.length * 0.8);
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setActiveModIdx(idx)}
                className={`flex min-h-[54px] flex-col justify-center rounded-xl border px-3 py-2 text-left transition-all cursor-pointer touch-manipulation ${
                  active
                    ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white shadow-xs"
                    : doneMod
                      ? "border-[var(--lm-success)]/45 bg-[var(--lm-success-soft)]/50 text-[var(--lm-ink)]"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)] hover:text-[var(--lm-ink)]"
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span
                    className={`text-[11px] font-extrabold uppercase tracking-wider ${
                      active ? "text-[#FFE29A]" : "text-[var(--lm-primary)]"
                    }`}
                  >
                    {m.code}
                  </span>
                  <span
                    className={`text-[10px] font-semibold ${
                      active ? "text-white/80" : "text-[var(--lm-ink-muted)]"
                    }`}
                  >
                    {doneMod ? "✓ Tayyor" : m.hoursLabel}
                  </span>
                </div>
                <p className="mt-0.5 truncate text-xs font-bold">
                  {m.titleUz}
                </p>
              </button>
            );
          })}
        </div>
      </LummeoCard>

      {/* ACTIVE MODULE FULL WORKBENCH */}
      <LummeoCard padding="lg" className="space-y-5">
        {/* Module Header + Nutq Vazifalari */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="amber">
                  {mod.code} · {mod.hoursLabel}
                </Badge>
                <span className="font-mono text-xs font-bold text-[var(--lm-ink-muted)]">
                  {mod.titleDe}
                </span>
              </div>
              <h3 className="font-display text-xl font-bold text-[var(--lm-ink)] sm:text-2xl">
                {mod.titleUz}
              </h3>
              <p className="text-xs leading-relaxed text-[var(--lm-ink-secondary)]">
                {mod.summaryUz}
              </p>
            </div>

            {onLaunchSection && mod.linkedSectionIds[0] && (
              <LummeoButton
                size="md"
                variant="primary"
                onClick={() => onLaunchSection(mod.linkedSectionIds[0])}
              >
                <LummeoIcon name="play" className="size-4" />
                Mashq darsini ochish
              </LummeoButton>
            )}
          </div>

          <div className="rounded-[16px] border border-[var(--lm-primary)]/25 bg-[var(--lm-primary-soft)]/60 p-3.5">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
              Nutq vazifalari (Kommunikativ maqsad)
            </p>
            <p className="mt-1 text-sm font-semibold text-[var(--lm-ink)]">
              {mod.nutqVazifalariUz}
            </p>
          </div>
        </div>

        {/* 1. LEKSIKA CARDS WITH AUDIO & COLOR CODING */}
        <div className="space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="font-display text-base font-bold text-[var(--lm-ink)]">
              1. Leksika va jonli misollar ({mod.leksika.length} ta)
            </h4>
            <span className="text-[11px] font-semibold text-[var(--lm-ink-muted)]">
              der — ko‘k ■ · die — qizil ▲ · das — yashil ●
            </span>
          </div>

          <div className="grid gap-2.5 sm:grid-cols-2">
            {mod.leksika.map((w) => (
              <div
                key={w.de}
                className="flex flex-col justify-between gap-2 rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0 space-y-1">
                    {w.article && <ArticleChip article={w.article} size="sm" />}
                    <p
                      style={LATIN_EXT_FONT}
                      className="text-base font-extrabold text-[var(--lm-ink)]"
                    >
                      {w.de}
                    </p>
                    <p className="text-xs font-bold text-[var(--lm-primary)]">
                      {w.uz}
                    </p>
                    <p className="font-mono text-[11px] text-[var(--lm-ink-muted)]">
                      {w.pronunciationUz}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col gap-1">
                    <button
                      type="button"
                      aria-label={`${w.de} audiosi`}
                      onClick={() => playGermanAudio(w.de, "normal")}
                      className="grid size-10 min-h-[44px] min-w-[44px] place-items-center rounded-xl border border-[var(--lm-border-strong)] bg-[var(--lm-surface)] text-[var(--lm-primary)] hover:bg-[var(--lm-primary-soft)] cursor-pointer touch-manipulation"
                    >
                      <LummeoIcon name="volume" className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => playGermanAudio(w.de, "slow")}
                      className="grid h-7 min-w-[44px] place-items-center rounded-lg border border-[var(--lm-border)] bg-[var(--lm-surface)] text-[10px] font-bold text-[var(--lm-ink-secondary)] cursor-pointer"
                    >
                      0.75x
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => playGermanAudio(w.exampleDe, "normal")}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface)] px-2.5 py-2 text-left hover:border-[var(--lm-primary)] cursor-pointer"
                >
                  <div className="min-w-0">
                    <p
                      style={LATIN_EXT_FONT}
                      className="text-xs font-bold text-[var(--lm-ink)]"
                    >
                      {w.exampleDe}
                    </p>
                    <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                      {w.exampleUz}
                    </p>
                  </div>
                  <LummeoIcon
                    name="volume"
                    className="size-3.5 shrink-0 text-[var(--lm-primary)]"
                  />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* 2. GRAMMATIKA & ONA TILI BILAN SOLISHTIRISH */}
        <div className="space-y-2.5">
          <h4 className="font-display text-base font-bold text-[var(--lm-ink)]">
            2. Grammatika va o‘zbek tili bilan qiyosiy izoh
          </h4>
          <p className="text-xs text-[var(--lm-ink-secondary)]">
            {mod.grammarSummaryUz}
          </p>
          <div className="overflow-hidden rounded-[16px] border border-[var(--lm-border)]">
            <div className="divide-y divide-[var(--lm-border)] bg-[var(--lm-surface)]">
              {mod.grammarRows.map((row, idx) => (
                <div
                  key={`${mod.id}-gr-${idx}`}
                  className="grid gap-1.5 px-3.5 py-3 text-xs sm:grid-cols-3 sm:items-center"
                >
                  <span
                    style={LATIN_EXT_FONT}
                    className="font-extrabold text-[var(--lm-primary)]"
                  >
                    {row.patternDe}
                  </span>
                  <span className="font-bold text-[var(--lm-ink)]">
                    {row.uzbekMeaning}
                  </span>
                  <span className="text-[var(--lm-ink-secondary)]">
                    {row.tipUz}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 3. INTERACTIVE AMALIY ISH WORKBENCH (PDF TASK + QUIZ) */}
        <div className="space-y-4 rounded-[18px] border border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)]/60 p-4">
          <div>
            <Badge tone="amber">3. Amaliy ish (PDF topshirig‘i)</Badge>
            <h4 className="mt-1 font-display text-base font-bold text-[var(--lm-ink)]">
              {mod.amaliyIshTitleUz}
            </h4>
            <p className="text-xs text-[var(--lm-ink-secondary)]">
              {mod.amaliyIshDescUz}
            </p>
          </div>

          {/* MODULE-SPECIFIC INTERACTIVE TOOLS */}
          {mod.amaliyMode === "buchstabieren" && (
            <div className="space-y-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Input
                    label="Ismingizni kiriting (harflab aytish — Buchstabieren)"
                    value={spellName}
                    onChange={(e) => setSpellName(e.target.value.toUpperCase())}
                    placeholder="Masalan: JASUR"
                  />
                </div>
                <LummeoButton
                  size="md"
                  onClick={() =>
                    playGermanAudio(
                      spellName
                        .replace(/[^A-ZÄÖÜß]/gi, "")
                        .split("")
                        .join(", "),
                      "slow",
                    )
                  }
                >
                  <LummeoIcon name="volume" className="size-4" />
                  Harflab eshitish
                </LummeoButton>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {spellName
                  .replace(/[^A-ZÄÖÜß]/gi, "")
                  .split("")
                  .map((ch, idx) => (
                    <button
                      key={`${ch}-${idx}`}
                      type="button"
                      onClick={() => playGermanAudio(ch, "slow")}
                      className="grid min-h-[40px] min-w-[40px] place-items-center rounded-xl border border-[var(--lm-primary)]/40 bg-[var(--lm-primary-soft)] px-2 text-sm font-extrabold text-[var(--lm-primary)] cursor-pointer"
                    >
                      {ch}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {mod.amaliyMode === "numbers_phone" && (
            <div className="space-y-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div className="flex-1">
                  <Input
                    label="0 dan 100 gacha son kiriting"
                    type="number"
                    min={0}
                    max={100}
                    value={practiceNum}
                    onChange={(e) => setPracticeNum(e.target.value)}
                  />
                </div>
                <LummeoButton
                  size="md"
                  onClick={() => playGermanAudio(germanNumWord, "slow")}
                >
                  <LummeoIcon name="volume" className="size-4" />
                  {parsedNum} = {germanNumWord}
                </LummeoButton>
              </div>
            </div>
          )}

          {mod.amaliyMode === "bag_items" && (
            <div className="space-y-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5">
              <p className="text-xs font-bold text-[var(--lm-ink)]">
                Sumkangizdagi narsalarni tanlang:
              </p>
              <div className="flex flex-wrap gap-2">
                {[
                  "das Handy (schwarz)",
                  "das Buch (rot)",
                  "der Schlüssel (grau)",
                  "die Brille (braun)",
                  "der Stift (blau)",
                  "die Tasche (grün)",
                ].map((item) => {
                  const picked = bagItems.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setBagItems((prev) =>
                          prev.includes(item)
                            ? prev.length > 1
                              ? prev.filter((x) => x !== item)
                              : prev
                            : [...prev, item],
                        )
                      }
                      className={`min-h-[40px] rounded-xl border px-3 text-xs font-bold cursor-pointer ${
                        picked
                          ? "border-[var(--lm-primary)] bg-[var(--lm-primary)] text-white"
                          : "border-[var(--lm-border)] bg-[var(--lm-surface-muted)] text-[var(--lm-ink-secondary)]"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-3">
                <p
                  style={LATIN_EXT_FONT}
                  className="text-xs font-bold text-[var(--lm-ink)]"
                >
                  {bagText}
                </p>
                <LummeoButton
                  size="sm"
                  onClick={() => playGermanAudio(bagText, "slow")}
                >
                  <LummeoIcon name="volume" className="size-4" />
                  Eshitish
                </LummeoButton>
              </div>
            </div>
          )}

          {mod.amaliyMode === "visitenkarte" && (
            <div className="space-y-3 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                Meine Visitenkarte (A0 yakuniy loyiha)
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                <Input
                  label="Ism (Name)"
                  value={cardName}
                  onChange={(e) => setCardName(e.target.value)}
                />
                <Input
                  label="Shahar (Stadt)"
                  value={cardCity}
                  onChange={(e) => setCardCity(e.target.value)}
                />
                <Input
                  label="Yosh (Alter)"
                  value={cardAge}
                  onChange={(e) => setCardAge(e.target.value)}
                />
                <Input
                  label="Tillar (Sprachen)"
                  value={cardLangs}
                  onChange={(e) => setCardLangs(e.target.value)}
                />
                <Input
                  label="Telefon raqami (Nummer)"
                  value={cardPhone}
                  onChange={(e) => setCardPhone(e.target.value)}
                />
              </div>
              <div className="space-y-2 rounded-xl border border-[var(--lm-primary)]/30 bg-[var(--lm-primary-soft)]/50 p-3.5">
                <p
                  style={LATIN_EXT_FONT}
                  className="text-sm font-bold leading-relaxed text-[var(--lm-ink)]"
                >
                  {visitenkarteText}
                </p>
                <div className="flex flex-wrap gap-2">
                  <LummeoButton
                    size="sm"
                    onClick={() => playGermanAudio(visitenkarteText, "normal")}
                  >
                    <LummeoIcon name="volume" className="size-4" />
                    Taqdimotni eshitish (1x)
                  </LummeoButton>
                  <LummeoButton
                    size="sm"
                    variant="amber"
                    onClick={() => playGermanAudio(visitenkarteText, "slow")}
                  >
                    <LummeoIcon name="slow" className="size-4" />
                    Sekin (0.75x)
                  </LummeoButton>
                </div>
              </div>
            </div>
          )}

          {/* AMALIY QUIZ QUESTIONS (FOR EVERY MODULE) */}
          <div className="space-y-3">
            {mod.amaliyQuiz.map((q, qIdx) => {
              const picked = quizAnswers[q.id];
              const isAnswered = Boolean(picked);
              const isCorrect = picked === q.correctAnswer;
              return (
                <div
                  key={q.id}
                  className="space-y-2.5 rounded-2xl border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-bold text-[var(--lm-ink)]">
                      {qIdx + 1}. {q.promptUz}
                    </p>
                    {q.audioText && (
                      <LummeoButton
                        size="sm"
                        variant="secondary"
                        onClick={() => playGermanAudio(q.audioText!, "slow")}
                      >
                        <LummeoIcon name="volume" className="size-3.5" />
                        Eshitish
                      </LummeoButton>
                    )}
                  </div>

                  <div className="grid gap-2">
                    {q.options.map((opt, oIdx) => {
                      const state =
                        isAnswered && opt === q.correctAnswer
                          ? "correct"
                          : isAnswered && picked === opt && !isCorrect
                            ? "wrong"
                            : "default";
                      return (
                        <AnswerOption
                          key={opt}
                          title={opt}
                          indexLabel={String.fromCharCode(65 + oIdx)}
                          state={state}
                          onClick={() => {
                            setQuizAnswers((prev) => ({
                              ...prev,
                              [q.id]: opt,
                            }));
                            playGermanAudio(opt, "normal");
                          }}
                        />
                      );
                    })}
                  </div>

                  {isAnswered && (
                    <Toast
                      tone={isCorrect ? "success" : "warning"}
                      title={
                        isCorrect
                          ? "To‘g‘ri!"
                          : `To‘g‘ri javob: ${q.correctAnswer}`
                      }
                      description={q.explanationUz}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. ABSCHLUSS — "ICH KANN ..." CAN-DO CHECKLIST */}
        <div className="space-y-3 rounded-[18px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)]/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <Badge tone={modReadyPct >= 80 ? "success" : "indigo"}>
                4. Abschluss · “Ich kann …” ({modReadyPct}%)
              </Badge>
              <p className="mt-1 text-xs text-[var(--lm-ink-secondary)]">
                Keyingi modulga o‘tish uchun kamida 80% vazifani mustaqil bajara
                olishingizni belgilang:
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {mod.canDoChecksUz.map((txt, idx) => {
              const checked = Boolean(modChecks[idx]);
              return (
                <button
                  key={`${mod.id}-cd-${idx}`}
                  type="button"
                  onClick={() => toggleCanDo(idx)}
                  className={`flex min-h-[44px] w-full items-center gap-3 rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition-colors cursor-pointer touch-manipulation ${
                    checked
                      ? "border-[var(--lm-success)] bg-[var(--lm-success-soft)] text-[var(--lm-ink)]"
                      : "border-[var(--lm-border)] bg-[var(--lm-surface)] text-[var(--lm-ink-secondary)] hover:border-[var(--lm-primary)]"
                  }`}
                >
                  <span
                    className={`grid size-6 shrink-0 place-items-center rounded-lg border text-xs font-extrabold ${
                      checked
                        ? "border-[var(--lm-success)] bg-[var(--lm-success)] text-white"
                        : "border-[var(--lm-border-strong)] bg-[var(--lm-surface-muted)]"
                    }`}
                  >
                    {checked ? "✓" : ""}
                  </span>
                  <span>{txt}</span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap justify-between gap-2 pt-1">
            {activeModIdx > 0 && (
              <LummeoButton
                size="sm"
                variant="secondary"
                onClick={() => setActiveModIdx((i) => Math.max(0, i - 1))}
              >
                ← {A0_SYLLABUS_MODULES[activeModIdx - 1].code}
              </LummeoButton>
            )}
            {activeModIdx + 1 < A0_SYLLABUS_MODULES.length && (
              <LummeoButton
                size="sm"
                onClick={() =>
                  setActiveModIdx((i) =>
                    Math.min(A0_SYLLABUS_MODULES.length - 1, i + 1),
                  )
                }
              >
                Keyingi modul: {A0_SYLLABUS_MODULES[activeModIdx + 1].code} →
              </LummeoButton>
            )}
          </div>
        </div>
      </LummeoCard>

      {/* PDF BLUEPRINT + A0->A2 FULL GRAMMAR & MODULE OVERVIEW */}
      <LummeoCard padding="none" className="overflow-hidden">
        <button
          type="button"
          aria-expanded={roadmapOpen}
          onClick={() => setRoadmapOpen((o) => !o)}
          className="flex min-h-[64px] w-full items-center justify-between gap-3 px-4 py-3.5 text-left hover:bg-[var(--lm-surface-muted)]/60 transition-colors cursor-pointer touch-manipulation"
        >
          <div className="min-w-0">
            <p className="font-display text-sm font-bold text-[var(--lm-ink)]">
              To‘liq darslik xaritasi: A0 → A1 (13 modul) → A2 (13 modul) · 5
              bosqichli dars modeli
            </p>
            <p className="text-xs text-[var(--lm-ink-muted)]">
              Jami 34 modul (~252 soat) hamda Grammatika xaritasi (A0 → A2)
            </p>
          </div>
          <LummeoIcon
            name={roadmapOpen ? "chevronUp" : "chevronDown"}
            className="size-5 shrink-0 text-[var(--lm-ink-muted)]"
          />
        </button>

        {roadmapOpen && (
          <div className="space-y-5 border-t border-[var(--lm-border)] p-4">
            {/* 5-Step Lesson Model */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                Har bir modulning 5 bosqichli dars tuzilmasi (90 daqiqa)
              </p>
              <div className="grid gap-2 sm:grid-cols-5">
                {LESSON_FIVE_STAGE_BLUEPRINT.map((st) => (
                  <div
                    key={st.num}
                    className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-2.5"
                  >
                    <p className="text-xs font-extrabold text-[var(--lm-primary)]">
                      {st.num}. {st.nameDe}
                    </p>
                    <p className="mt-0.5 text-[11px] text-[var(--lm-ink-secondary)]">
                      {st.uz}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Grammar Map Table A0 -> A2 */}
            <div className="space-y-2">
              <p className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-primary)]">
                Grammatika xaritasi: A0 → A1 → A2
              </p>
              <div className="overflow-x-auto rounded-xl border border-[var(--lm-border)]">
                <table className="w-full min-w-[600px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--lm-border)] bg-[var(--lm-surface-muted)] font-bold text-[var(--lm-ink)]">
                      <th className="p-2.5">Soha</th>
                      <th className="p-2.5">A0</th>
                      <th className="p-2.5">A1</th>
                      <th className="p-2.5">A2</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--lm-border)] bg-[var(--lm-surface)]">
                    {GRAMMAR_MAP_A0_TO_A2.map((r) => (
                      <tr key={r.areaUz}>
                        <td className="p-2.5 font-bold text-[var(--lm-primary)]">
                          {r.areaUz}
                        </td>
                        <td className="p-2.5 text-[var(--lm-ink-secondary)]">
                          {r.a0Uz}
                        </td>
                        <td className="p-2.5 text-[var(--lm-ink-secondary)]">
                          {r.a1Uz}
                        </td>
                        <td className="p-2.5 text-[var(--lm-ink-secondary)]">
                          {r.a2Uz}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* A1 & A2 Module Grids */}
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Badge tone="success">A1 — Breakthrough (12 + 1 modul · 106 soat)</Badge>
                <div className="space-y-1.5">
                  {A1_MODULE_OVERVIEW.map((m) => (
                    <div
                      key={m.code}
                      className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 py-2 text-xs"
                    >
                      <span className="font-extrabold text-[var(--lm-success)]">
                        {m.code}
                      </span>{" "}
                      <span className="font-bold text-[var(--lm-ink)]">
                        {m.titleUz}
                      </span>{" "}
                      <span className="text-[var(--lm-ink-muted)]">
                        ({m.hours}) — {m.goalUz}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <Badge tone="indigo">A2 — Waystage (12 + 1 modul · 120 soat)</Badge>
                <div className="space-y-1.5">
                  {A2_MODULE_OVERVIEW.map((m) => (
                    <div
                      key={m.code}
                      className="rounded-xl border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] px-3 py-2 text-xs"
                    >
                      <span className="font-extrabold text-[var(--lm-primary)]">
                        {m.code}
                      </span>{" "}
                      <span className="font-bold text-[var(--lm-ink)]">
                        {m.titleUz}
                      </span>{" "}
                      <span className="text-[var(--lm-ink-muted)]">
                        ({m.hours}) — {m.goalUz}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </LummeoCard>
    </div>
  );
}
