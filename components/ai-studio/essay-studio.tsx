"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Shell } from "@/components/learning/shell";
import { ESSAY_TOPICS, type EssayTopic } from "@/lib/essay/topics";
import type { EssayCheckOutput, EssayCorrection } from "@/lib/essay/evaluator";
import { evaluateEssayHeuristic } from "@/lib/essay/evaluator";
import { saveSearchWord } from "@/lib/search/saved-words-store";
import {
  Badge,
  Chip,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  SegmentedControl,
  Textarea,
  Toast,
} from "@/components/lummeo";
import { GermanKeyboardBar } from "@/components/search/german-keyboard-bar";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";

interface EssayHistoryEntry {
  id: string;
  topicId: string;
  topicTitle: string;
  level: string;
  text: string;
  result: EssayCheckOutput;
  createdAt: string;
}

const HISTORY_KEY = "lummeo_essay_history_v1";

function loadHistory(): EssayHistoryEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_KEY);
    return raw ? (JSON.parse(raw) as EssayHistoryEntry[]) : [];
  } catch {
    return [];
  }
}

function saveHistory(items: EssayHistoryEntry[]) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HISTORY_KEY, JSON.stringify(items.slice(0, 20)));
  } catch {
    // ignore
  }
}

function InlineHighlightedEssay({
  text,
  corrections,
  onSelectCorrection,
}: {
  text: string;
  corrections: EssayCorrection[];
  onSelectCorrection: (c: EssayCorrection) => void;
}) {
  if (corrections.length === 0) {
    return (
      <p className="rounded-[16px] border border-[var(--lm-success)]/35 bg-[var(--lm-success-soft)] p-4 text-[15px] leading-7 text-[var(--lm-ink)]">
        {text}
      </p>
    );
  }

  const segments: React.ReactNode[] = [];
  let cursor = 0;

  corrections.forEach((c, idx) => {
    if (c.start > cursor) {
      segments.push(
        <span key={`plain-${idx}`}>{text.slice(cursor, c.start)}</span>,
      );
    }
    segments.push(
      <button
        key={`corr-${idx}`}
        type="button"
        onClick={() => onSelectCorrection(c)}
        className={`inline min-h-0 rounded-md px-1 font-bold underline decoration-2 cursor-pointer ${
          c.type === "error"
            ? "bg-[#FFF1F3] text-[#BE123C] decoration-[#F4607A] dark:bg-[#4C0519] dark:text-[#FDA4AF]"
            : "bg-[#FFFBEB] text-[#B45309] decoration-[#F59E0B] dark:bg-[#3F2D16] dark:text-[#FCD34D]"
        }`}
      >
        {text.slice(c.start, c.end)}
      </button>,
    );
    cursor = c.end;
  });

  if (cursor < text.length) {
    segments.push(<span key="tail">{text.slice(cursor)}</span>);
  }

  return (
    <div className="rounded-[16px] border border-[var(--lm-border)] bg-[var(--lm-surface-muted)] p-4 text-[15px] leading-8 text-[var(--lm-ink)]">
      {segments}
    </div>
  );
}

export function EssayStudio() {
  const [levelFilter, setLevelFilter] = useState<"ALL" | "A1" | "A2" | "B1" | "B2">("ALL");
  const [taskFilter, setTaskFilter] = useState<"ALL" | "Task 1" | "Task 2">("ALL");
  const [selectedTopic, setSelectedTopic] = useState<EssayTopic | null>(null);
  const [text, setText] = useState("");
  const [showSample, setShowSample] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [limitReached, setLimitReached] = useState(false);
  const [result, setResult] = useState<EssayCheckOutput | null>(null);
  const [resultTab, setResultTab] = useState<"highlights" | "corrected">("highlights");
  const [activeBubble, setActiveBubble] = useState<EssayCorrection | null>(null);
  const [history, setHistory] = useState<EssayHistoryEntry[]>([]);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const awardedKeysRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    queueMicrotask(() => setHistory(loadHistory()));
  }, []);

  const filteredTopics = useMemo(
    () =>
      ESSAY_TOPICS.filter(
        (t) =>
          (levelFilter === "ALL" || t.level === levelFilter) &&
          (taskFilter === "ALL" || t.taskType === taskFilter),
      ),
    [levelFilter, taskFilter],
  );

  const wordCount = useMemo(
    () => text.trim().split(/\s+/).filter(Boolean).length,
    [text],
  );

  async function submitEssay() {
    if (!selectedTopic) return;
    const trimmed = text.trim();
    if (trimmed.length < selectedTopic.minChars || trimmed.length > 3000) return;
    setBusy(true);
    setError(null);
    setLimitReached(false);
    setActiveBubble(null);

    const applyEvaluatedResult = (normalizedResult: EssayCheckOutput, notice?: string) => {
      setResult(normalizedResult);
      if (notice) setToastMsg(notice);
      const awardKey = `${selectedTopic.id}::${trimmed}`;
      if (!awardedKeysRef.current.has(awardKey)) {
        awardedKeysRef.current.add(awardKey);
        recordLearningActivity({
          xpEarned: 15,
          lessonIncrement: 1,
          type: "test_complete",
          sourceType: "essay_check",
        });
      }
      const entry: EssayHistoryEntry = {
        id: `eh_${Date.now()}`,
        topicId: selectedTopic.id,
        topicTitle: selectedTopic.titleUz,
        level: selectedTopic.level,
        text: trimmed,
        result: normalizedResult,
        createdAt: new Date().toISOString(),
      };
      const nextHist = [entry, ...history];
      setHistory(nextHist);
      saveHistory(nextHist);
    };

    try {
      const res = await fetch("/api/essay/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topic_id: selectedTopic.id,
          text: trimmed,
        }),
      });
      const data = await res.json();
      if (res.status === 429 && data.limitReached) {
        setLimitReached(true);
        return;
      }
      if ((res.status === 503 || data?.unavailable) && selectedTopic) {
        applyEvaluatedResult(
          evaluateEssayHeuristic(trimmed, selectedTopic),
          "AI bandligi sababli oflayn taxminiy tahlil ko‘rsatildi.",
        );
        return;
      }
      if (!res.ok || !data || typeof data.overall_score !== "number" || !Array.isArray(data.corrections)) {
        setError(data?.error ?? "Hozir tekshirib bo‘lmadi. Qayta urinib ko‘ring.");
        return;
      }
      applyEvaluatedResult(data as EssayCheckOutput);
    } catch {
      applyEvaluatedResult(
        evaluateEssayHeuristic(trimmed, selectedTopic),
        "Internet uzilgani sababli oflayn taxminiy tahlil ko‘rsatildi.",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <div className="mx-auto max-w-4xl space-y-6 pb-12">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="inline-flex items-center gap-2.5 font-display text-2xl font-bold tracking-tight text-[var(--lm-ink)] sm:text-3xl">
              <span className="grid size-9 place-items-center rounded-xl bg-[var(--lm-primary-soft)] text-[var(--lm-primary)]">
                <LummeoIcon name="pen" className="size-5" />
              </span>
              Insho tekshiruvi (Schreiben)
            </h1>
            <p className="text-sm text-[var(--lm-ink-secondary)]">
              Darajangizga mos tekshiruv, xatolarni ajratib ko‘rsatish va o‘zbekcha
              tushuntirish (kuniga 25 ta bepul)
            </p>
          </div>
          {selectedTopic && (
            <LummeoButton
              size="sm"
              variant="secondary"
              onClick={() => {
                setSelectedTopic(null);
                setResult(null);
                setActiveBubble(null);
                setLimitReached(false);
                setError(null);
              }}
            >
              ← Mavzularga qaytish
            </LummeoButton>
          )}
        </div>

        {toastMsg && (
          <Toast
            tone="success"
            title={toastMsg}
            onDismiss={() => setToastMsg(null)}
          />
        )}

        {/* FRIENDLY LIMIT SCREEN */}
        {limitReached && (
          <LummeoCard padding="lg" className="flex flex-col items-center text-center space-y-3">
            <LumiMascot pose="sleep" size={100} />
            <h2 className="font-display text-xl font-bold text-[var(--lm-ink)]">
              Bugungi AI tekshiruv limiti tugadi
            </h2>
            <p className="max-w-md text-sm text-[var(--lm-ink-secondary)]">
              Ertaga yana bepul insho tekshiruvi ochiladi. Ungacha eski
              insholaringizdagi xatolarni takrorlashingiz mumkin.
            </p>
            <LummeoButton
              variant="secondary"
              onClick={() => setLimitReached(false)}
            >
              Tushunarli
            </LummeoButton>
          </LummeoCard>
        )}

        {/* 1. TOPIC LIST */}
        {!selectedTopic && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(["ALL", "A1", "A2", "B1", "B2"] as const).map((lv) => (
                  <Chip
                    key={lv}
                    selected={levelFilter === lv}
                    onClick={() => setLevelFilter(lv)}
                  >
                    {lv === "ALL" ? "Barcha darajalar" : lv}
                  </Chip>
                ))}
              </div>
              <SegmentedControl
                value={taskFilter}
                onChange={setTaskFilter}
                options={[
                  { value: "ALL", label: "Barchasi" },
                  { value: "Task 1", label: "Task 1" },
                  { value: "Task 2", label: "Task 2" },
                ]}
              />
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              {filteredTopics.map((topic) => (
                <LummeoCard
                  key={topic.id}
                  variant="interactive"
                  padding="md"
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    setSelectedTopic(topic);
                    setText("");
                    setResult(null);
                    setShowSample(false);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedTopic(topic);
                      setText("");
                      setResult(null);
                      setShowSample(false);
                    }
                  }}
                  className="flex flex-col justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge tone="indigo">{topic.level}</Badge>
                      <Badge tone="amber">{topic.taskType}</Badge>
                      <Badge tone="neutral">
                        {topic.targetMinWords}–{topic.targetMaxWords} so‘z
                      </Badge>
                    </div>
                    <h2 className="mt-2 font-display text-lg font-bold text-[var(--lm-ink)]">
                      {topic.titleUz}
                    </h2>
                    <p className="mt-1 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                      {topic.promptUz}
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[var(--lm-primary)]">
                    Yozishni boshlash →
                  </span>
                </LummeoCard>
              ))}
            </div>

            {/* History */}
            {history.length > 0 && (
              <div className="space-y-3 pt-2">
                <h2 className="inline-flex items-center gap-2 font-display text-lg font-bold text-[var(--lm-ink)]">
                  <LummeoIcon name="clock" className="size-4 text-[var(--lm-primary)]" />
                  Avvalgi insholarim ({history.length})
                </h2>
                <div className="grid gap-2.5">
                  {history.slice(0, 5).map((h) => (
                    <LummeoCard
                      key={h.id}
                      padding="sm"
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <Badge tone="indigo">{h.level}</Badge>
                          <span className="truncate text-sm font-bold text-[var(--lm-ink)]">
                            {h.topicTitle}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[var(--lm-ink-muted)]">
                          {h.text}
                        </p>
                      </div>
                      <Badge tone="success">{h.result.overall_score}/100</Badge>
                    </LummeoCard>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 2. WRITING SCREEN */}
        {selectedTopic && !result && (
          <div className="space-y-4">
            <LummeoCard padding="md" className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="indigo">{selectedTopic.level}</Badge>
                <Badge tone="amber">{selectedTopic.taskType}</Badge>
                <Badge tone="neutral">
                  Maqsad: {selectedTopic.targetMinWords}–{selectedTopic.targetMaxWords} so‘z
                </Badge>
              </div>
              <p className="font-display text-base font-bold text-[var(--lm-ink)]">
                {selectedTopic.promptDe}
              </p>
              <p className="text-xs text-[var(--lm-ink-secondary)]">
                {selectedTopic.promptUz}
              </p>

              {/* Hint Words */}
              <div className="space-y-1.5 pt-1">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                  Yordamchi iboralar (bosib qo‘shing):
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedTopic.hintWords.map((hw) => (
                    <Chip
                      key={hw}
                      onClick={() =>
                        setText((prev) => (prev ? `${prev} ${hw}` : hw))
                      }
                    >
                      + {hw}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* Collapsible Sample Answer */}
              <button
                type="button"
                onClick={() => setShowSample((s) => !s)}
                className="text-xs font-bold text-[var(--lm-primary)] hover:underline cursor-pointer"
              >
                {showSample ? "Namuna javobni yashirish ▲" : "Namuna javobni ko‘rish ▼"}
              </button>
              {showSample && (
                <p className="rounded-[14px] bg-[var(--lm-surface-muted)] p-3 text-xs italic leading-6 text-[var(--lm-ink-secondary)]">
                  {selectedTopic.sampleAnswerDe}
                </p>
              )}
            </LummeoCard>

            <Textarea
              label={`Nemischa inshoingiz (${wordCount} so‘z · kamida ${selectedTopic.minChars} belgi)`}
              value={text}
              onChange={(e) => setText(e.target.value)}
              maxChars={3000}
              placeholder="Hallo! Ich heiße..."
              className="min-h-[180px]"
            />

            <GermanKeyboardBar onInsert={(ch) => setText((t) => t + ch)} />

            {error && <Toast tone="error" title={error} />}

            <LummeoButton
              size="lg"
              fullWidth
              loading={busy}
              disabled={text.trim().length < selectedTopic.minChars || text.trim().length > 3000}
              onClick={() => void submitEssay()}
            >
              <LummeoIcon name="sparkles" className="size-4" />
              AI bilan tekshirish
            </LummeoButton>
          </div>
        )}

        {/* 3. FEEDBACK SCREEN */}
        {selectedTopic && result && (
          <div className="space-y-5">
            <LummeoCard padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="grid size-20 place-items-center rounded-full border-4 border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] font-mono text-2xl font-bold text-[var(--lm-primary)]">
                    {result.overall_score}
                  </div>
                  <div>
                    <Badge tone="indigo">
                      Taxminiy daraja: {result.estimated_cefr}
                    </Badge>
                    <h2 className="mt-1 font-display text-xl font-bold text-[var(--lm-ink)]">
                      {selectedTopic.titleUz}
                    </h2>
                    <p className="text-xs text-[var(--lm-ink-muted)]">
                      Bu AI baholash, rasmiy imtihon natijasi emas.
                    </p>
                  </div>
                </div>
                <LummeoButton
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setResult(null);
                    setActiveBubble(null);
                  }}
                >
                  <LummeoIcon name="edit" className="size-4" />
                  Qayta yozish
                </LummeoButton>
              </div>

              {/* 4-Rubric Bars */}
              <div className="grid gap-3 sm:grid-cols-2">
                {(
                  [
                    ["Topshiriq (Task)", result.rubric.task],
                    ["Mantiq (Coherence)", result.rubric.coherence],
                    ["Lug‘at (Vocabulary)", result.rubric.vocabulary],
                    ["Grammatika (Grammar)", result.rubric.grammar],
                  ] as const
                ).map(([label, val]) => (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold">
                      <span className="text-[var(--lm-ink-secondary)]">{label}</span>
                      <span className="font-mono text-[var(--lm-ink)]">{val}%</span>
                    </div>
                    <ProgressBar value={val} tone={val >= 75 ? "success" : "primary"} />
                  </div>
                ))}
              </div>
            </LummeoCard>

            {/* Highlights vs Tuzatilgan variant tabs */}
            <SegmentedControl
              value={resultTab}
              onChange={setResultTab}
              options={[
                { value: "highlights", label: `Xatolar va izoh (${result.corrections.length})` },
                { value: "corrected", label: "Tuzatilgan variant" },
              ]}
            />

            {resultTab === "highlights" ? (
              <div className="space-y-3">
                <p className="text-xs text-[var(--lm-ink-muted)]">
                  Tushuntirishni ko‘rish uchun ajratilgan so‘zga bosing (qizil = xato, sariq = uslub):
                </p>
                <InlineHighlightedEssay
                  text={text.trim()}
                  corrections={result.corrections}
                  onSelectCorrection={setActiveBubble}
                />
                {activeBubble && (
                  <LummeoCard padding="sm" variant="tinted" className="space-y-1.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-sm font-bold text-[var(--lm-ink)]">
                        <span className="line-through opacity-70">{activeBubble.original}</span>{" "}
                        → <span className="text-[var(--lm-success)]">{activeBubble.suggestion}</span>
                      </span>
                      <div className="flex items-center gap-1.5">
                        {activeBubble.category && (
                          <Badge tone="indigo">{activeBubble.category}</Badge>
                        )}
                        <Badge tone={activeBubble.type === "error" ? "danger" : "amber"}>
                          {activeBubble.type === "error" ? "Xato" : "Yaxshilash"}
                        </Badge>
                      </div>
                    </div>
                    <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
                      {activeBubble.explanation_uz}
                    </p>
                  </LummeoCard>
                )}
                {result.corrections.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {result.corrections.map((corr, i) => (
                      <div
                        key={`${corr.start}-${corr.end}-${i}`}
                        className="rounded-[14px] border border-[var(--lm-border)] bg-[var(--lm-surface)] p-3 text-xs space-y-1"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-[var(--lm-ink)]">
                            <span className="line-through opacity-65">{corr.original}</span>{" "}
                            → <span className="text-[var(--lm-success)]">{corr.suggestion}</span>
                          </span>
                          <Badge tone={corr.type === "error" ? "danger" : "amber"}>
                            {corr.category ?? (corr.type === "error" ? "Grammatika" : "Uslub")}
                          </Badge>
                        </div>
                        <p className="text-[var(--lm-ink-secondary)]">
                          {corr.explanation_uz}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <LummeoCard padding="md" className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-[var(--lm-success)]">
                  ✓ Tuzatilgan nemischa matn
                </p>
                <p className="text-[15px] leading-7 text-[var(--lm-ink)]">
                  {result.corrected_text}
                </p>
              </LummeoCard>
            )}

            {/* Save new words + Grammar tips */}
            {result.new_words.length > 0 && (
              <LummeoCard padding="md" className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-bold text-[var(--lm-ink)]">
                    Yangi foydali iboralar
                  </p>
                  <LummeoButton
                    size="sm"
                    variant="amber"
                    onClick={() => {
                      for (const nw of result.new_words) {
                        saveSearchWord({
                          id: `essay-${nw.toLowerCase().replace(/[^a-z0-9äöüß]+/gi, "-")}`,
                          lemma: nw,
                          pos: "Ibora",
                          cefr: selectedTopic.level,
                          translationUz: `${selectedTopic.titleUz} iborasi`,
                        });
                      }
                      setToastMsg("Yangi so‘zlar “So‘zlarim”ga saqlandi ✓");
                    }}
                  >
                    So‘zlarimga saqlash
                  </LummeoButton>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {result.new_words.map((w) => (
                    <Badge key={w} tone="indigo">
                      {w}
                    </Badge>
                  ))}
                </div>
              </LummeoCard>
            )}

            {result.grammar_tips_uz.length > 0 && (
              <LummeoCard padding="md" className="space-y-2">
                <p className="inline-flex items-center gap-1.5 text-sm font-bold text-[var(--lm-ink)]">
                  <LummeoIcon name="lightbulb" className="size-4 text-[var(--lm-amber)]" />
                  Grammatik tavsiyalar
                </p>
                <ul className="list-disc space-y-1 pl-5 text-xs leading-5 text-[var(--lm-ink-secondary)]">
                  {result.grammar_tips_uz.map((tip, i) => (
                    <li key={i}>{tip}</li>
                  ))}
                </ul>
              </LummeoCard>
            )}
          </div>
        )}
      </div>
    </Shell>
  );
}
