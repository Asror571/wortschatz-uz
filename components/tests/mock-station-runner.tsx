"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Badge,
  LumiMascot,
  LummeoButton,
  LummeoCard,
  LummeoIcon,
  ProgressBar,
  Textarea,
} from "@/components/lummeo";
import { BrandMark } from "@/components/design/brand";
import { VoiceInputButton } from "@/components/search/voice-input";
import { playGermanAudio } from "@/components/search/word-detail-sheet";
import {
  analyzeMockWeakTopics,
  DIAGNOSTIC_TOPICS,
  type MockDiagnosticSummary,
} from "@/lib/tests/mock-exam-bank";
import {
  recordMockStationAttempt,
  type ObjectiveStationSet,
  type SpeakingStationCard,
  type StationMode,
  type WritingStationCard,
} from "@/lib/tests/mock-station-store";
import {
  evaluateEssayHeuristic,
  type EssayCheckOutput,
} from "@/lib/essay/evaluator";
import {
  evaluateSpeakingTranscript,
  type SpeakingCheckResult,
} from "@/lib/speaking/evaluator";
import { recordLearningActivity } from "@/lib/retention/streak-xp-srs";
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";

export type StationRunnerTarget =
  | { kind: "objective"; set: ObjectiveStationSet; mode: StationMode }
  | { kind: "writing"; card: WritingStationCard; mode: StationMode }
  | { kind: "speaking"; card: SpeakingStationCard; mode: StationMode };

const AUTOSAVE_KEY = "lummeo_mock_station_draft_v1";

function formatClock(totalSeconds: number): string {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

function countWords(text: string): number {
  return text.trim() ? text.trim().split(/\s+/).length : 0;
}

export function MockStationRunner({
  target,
  onExit,
  onCompleted,
}: {
  target: StationRunnerTarget;
  onExit: () => void;
  onCompleted?: () => void;
}) {
  const initialSeconds =
    target.kind === "objective"
      ? target.set.durationMinutes * 60
      : target.kind === "writing"
        ? target.card.durationMinutes * 60
        : target.card.durationMinutes * 60;

  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [flagged, setFlagged] = useState<string[]>([]);
  const [audioPlays, setAudioPlays] = useState<Record<string, number>>({});
  const [revealedIds, setRevealedIds] = useState<string[]>([]);

  // Writing state
  const [essayText, setEssayText] = useState("");
  const [writingRubric, setWritingRubric] = useState<{
    scorePct: number;
    summaryUz: string;
    rubric?: EssayCheckOutput["rubric"];
  } | null>(null);

  // Speaking state
  const [spokenText, setSpokenText] = useState("");
  const [speakingEval, setSpeakingEval] = useState<SpeakingCheckResult | null>(
    null,
  );

  // Completion state
  const [submitting, setSubmitting] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [finishedObj, setFinishedObj] = useState<{
    scorePct: number;
    correct: number;
    total: number;
    diagnostics: MockDiagnosticSummary;
  } | null>(null);

  const targetId =
    target.kind === "objective"
      ? target.set.id
      : target.kind === "writing"
        ? target.card.id
        : target.card.id;
  const targetLevel =
    target.kind === "objective"
      ? target.set.level
      : target.kind === "writing"
        ? target.card.level
        : target.card.level;
  const targetSkill =
    target.kind === "objective"
      ? target.set.skill
      : target.kind === "writing"
        ? "schreiben"
        : "sprechen";
  const attemptIdRef = useRef<string>(createAttemptId("mock"));

  const restoredTargetRef = useRef<string | null>(null);
  useEffect(() => {
    if (restoredTargetRef.current === targetId) return;
    restoredTargetRef.current = targetId;
    try {
      const raw = window.localStorage.getItem(AUTOSAVE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as {
        targetId?: string;
        answers?: Record<string, number>;
        essayText?: string;
      };
      if (parsed.targetId === targetId) {
        if (parsed.answers && Object.keys(parsed.answers).length > 0) {
          queueMicrotask(() => setAnswers(parsed.answers!));
        }
        if (parsed.essayText) {
          queueMicrotask(() => setEssayText(parsed.essayText!));
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [targetId]);

  useEffect(() => {
    const attemptId = attemptIdRef.current;
    trackLummeoEvent(
      {
        name: "mock_started",
        props: {
          kind: "mock",
          test_id: targetId,
          level: targetLevel,
          skill: targetSkill,
          mode: target.mode,
          attempt_id: attemptId,
        },
      },
      { idempotencyKey: `mock_start:${targetId}:${attemptId}` },
    );
  }, [targetId, targetLevel, targetSkill, target.mode]);

  const isDone =
    Boolean(finishedObj) || Boolean(writingRubric) || Boolean(speakingEval);

  useEffect(() => {
    if (isDone) {
      try {
        window.localStorage.removeItem(AUTOSAVE_KEY);
      } catch {
        // ignore
      }
      return;
    }
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isDone]);

  const autoSubmittedRef = useRef(false);
  useEffect(() => {
    if (
      isDone ||
      target.mode !== "EXAM" ||
      secondsLeft > 0 ||
      autoSubmittedRef.current
    ) {
      return;
    }
    autoSubmittedRef.current = true;
    if (target.kind === "objective") {
      submitObjectiveSet();
    } else if (target.kind === "writing") {
      void submitWritingSet();
    } else if (target.kind === "speaking") {
      submitSpeakingSet();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDone, secondsLeft, target.mode, target.kind]);

  // Auto-save objective & writing drafts
  useEffect(() => {
    if (isDone) return;
    try {
      window.localStorage.setItem(
        AUTOSAVE_KEY,
        JSON.stringify({ targetId, answers, essayText, updatedAt: Date.now() }),
      );
    } catch {
      // ignore storage errors
    }
  }, [isDone, targetId, answers, essayText]);

  const currentObjQ = useMemo(() => {
    if (target.kind !== "objective") return null;
    return target.set.questions[idx] ?? target.set.questions[0] ?? null;
  }, [target, idx]);

  function handlePlayAudio(qId: string, textDe: string) {
    const played = audioPlays[qId] ?? 0;
    if (target.mode === "EXAM" && played >= 2) return;
    setAudioPlays((prev) => ({ ...prev, [qId]: played + 1 }));
    playGermanAudio(textDe, "normal");
  }

  function toggleFlag(qId: string) {
    setFlagged((prev) =>
      prev.includes(qId) ? prev.filter((x) => x !== qId) : [...prev, qId],
    );
  }

  function selectOption(qId: string, optIdx: number) {
    setAnswers((prev) => ({ ...prev, [qId]: optIdx }));
    if (target.mode === "PRACTICE" && !revealedIds.includes(qId)) {
      setRevealedIds((prev) => [...prev, qId]);
    }
  }

  function submitObjectiveSet() {
    if (target.kind !== "objective" || submitting) return;
    setSubmitting(true);
    try {
      const qs = target.set.questions;
      const correct = qs.filter((q) => answers[q.id] === q.correctIndex).length;
      const scorePct =
        qs.length > 0 ? Math.round((correct / qs.length) * 100) : 0;
      const diagnostics = analyzeMockWeakTopics({
        questions: qs,
        answers,
        activeSkills: [target.set.skill],
      });

      const topicBreakdown: Record<string, number> = {};
      for (const item of [
        ...diagnostics.weakTopics,
        ...diagnostics.strongTopics,
      ]) {
        topicBreakdown[item.topicId] = item.accuracyPct;
      }

      const saveRes = recordMockStationAttempt({
        setId: target.set.id,
        titleUz: target.set.titleUz,
        skill: target.set.skill,
        level: target.set.level,
        mode: target.mode,
        scorePct,
        correctCount: correct,
        totalCount: qs.length,
        topicBreakdown,
      });
      setSaveFailed(!saveRes.savedOk);
      if (saveRes.savedOk) {
        const attemptId = attemptIdRef.current;
        trackLummeoEvent(
          {
            name: "mock_completed",
            props: {
              kind: "mock",
              test_id: target.set.id,
              level: target.set.level,
              skill: target.set.skill,
              mode: target.mode,
              score: scorePct,
              correct,
              total: qs.length,
              passed: scorePct >= 60,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `mock_done:${target.set.id}:${attemptId}` },
        );
      } else {
        trackAnalyticsFailure("mock", "mock_save_failed", {
          level: target.set.level,
          test_id: target.set.id,
          kind: "mock",
        });
      }

      recordLearningActivity({
        xpEarned: Math.max(15, qs.length * 4),
        lessonIncrement: 1,
        type: scorePct === 100 ? "test_perfect" : "test_complete",
        sourceType: `mock_station_${target.set.skill}`,
      });

      setFinishedObj({ scorePct, correct, total: qs.length, diagnostics });
      onCompleted?.();
    } finally {
      setSubmitting(false);
    }
  }

  async function submitWritingSet() {
    if (target.kind !== "writing" || submitting) return;
    setSubmitting(true);
    try {
      const topic = target.card.topic;
      const trimmed = essayText.trim();
      let scorePct = 25;
      let summaryUz =
        "Matn juda qisqa. Kamida maqsadli so‘z soniga yaqinroq yozing.";
      let rubric: EssayCheckOutput["rubric"] | undefined;

      if (trimmed.length >= topic.minChars) {
        const localEval = evaluateEssayHeuristic(trimmed, topic);
        scorePct = localEval.overall_score;
        summaryUz =
          localEval.grammar_tips_uz[0] ??
          `Taxminiy daraja: ${localEval.estimated_cefr} · Vazifa: ${localEval.rubric.task}%`;
        rubric = localEval.rubric;

        try {
          const res = await fetch("/api/tests/grade-writing", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              level: target.card.level,
              promptUz: topic.promptUz,
              situationDe: topic.promptDe,
              text: trimmed,
              targetWordsMin: topic.targetMinWords,
            }),
          });
          if (res.ok) {
            const data = (await res.json()) as {
              rubric?: {
                scorePct?: number;
                summaryUz?: string;
                criteria?: {
                  aufgabenerfuellung?: number;
                  kohaerenz?: number;
                  wortschatz?: number;
                  strukturen?: number;
                };
                taskAchievementUz?: string;
                grammarNoteUz?: string;
              };
            };
            if (typeof data.rubric?.scorePct === "number") {
              scorePct = Math.round(data.rubric.scorePct);
              summaryUz =
                data.rubric.summaryUz ??
                data.rubric.taskAchievementUz ??
                data.rubric.grammarNoteUz ??
                summaryUz;
              if (data.rubric.criteria) {
                rubric = {
                  task: Math.round(
                    (data.rubric.criteria.aufgabenerfuellung ?? 3) * 20,
                  ),
                  coherence: Math.round(
                    (data.rubric.criteria.kohaerenz ?? 3) * 20,
                  ),
                  vocabulary: Math.round(
                    (data.rubric.criteria.wortschatz ?? 3) * 20,
                  ),
                  grammar: Math.round(
                    (data.rubric.criteria.strukturen ?? 3) * 20,
                  ),
                };
              }
            }
          }
        } catch {
          // fallback to heuristic rubric above
        }
      }

      const saveW = recordMockStationAttempt({
        setId: target.card.id,
        titleUz: topic.titleUz,
        skill: "schreiben",
        level: target.card.level,
        mode: target.mode,
        scorePct,
        correctCount: scorePct >= 60 ? 1 : 0,
        totalCount: 1,
      });
      setSaveFailed(!saveW.savedOk);
      if (saveW.savedOk) {
        const attemptId = attemptIdRef.current;
        trackLummeoEvent(
          {
            name: "mock_completed",
            props: {
              kind: "mock",
              test_id: target.card.id,
              level: target.card.level,
              skill: "schreiben",
              mode: target.mode,
              score: scorePct,
              correct: scorePct >= 60 ? 1 : 0,
              total: 1,
              passed: scorePct >= 60,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `mock_done:${target.card.id}:${attemptId}` },
        );
      } else {
        trackAnalyticsFailure("mock", "mock_save_failed", {
          level: target.card.level,
          test_id: target.card.id,
          kind: "mock",
        });
      }

      recordLearningActivity({
        xpEarned: 25,
        lessonIncrement: 1,
        type: "test_complete",
        sourceType: "mock_station_schreiben",
      });

      setWritingRubric({ scorePct, summaryUz, rubric });
      onCompleted?.();
    } finally {
      setSubmitting(false);
    }
  }

  function submitSpeakingSet() {
    if (target.kind !== "speaking" || submitting) return;
    setSubmitting(true);
    try {
      const evalRes = evaluateSpeakingTranscript(
        spokenText.trim() || "—",
        target.card.targetDe,
      );

      const saveS = recordMockStationAttempt({
        setId: target.card.id,
        titleUz: target.card.titleUz,
        skill: "sprechen",
        level: target.card.level,
        mode: target.mode,
        scorePct: evalRes.overallScore,
        correctCount: evalRes.overallScore >= 60 ? 1 : 0,
        totalCount: 1,
      });
      setSaveFailed(!saveS.savedOk);
      if (saveS.savedOk) {
        const attemptId = attemptIdRef.current;
        trackLummeoEvent(
          {
            name: "mock_completed",
            props: {
              kind: "mock",
              test_id: target.card.id,
              level: target.card.level,
              skill: "sprechen",
              mode: target.mode,
              score: evalRes.overallScore,
              correct: evalRes.overallScore >= 60 ? 1 : 0,
              total: 1,
              passed: evalRes.overallScore >= 60,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `mock_done:${target.card.id}:${attemptId}` },
        );
      } else {
        trackAnalyticsFailure("mock", "mock_save_failed", {
          level: target.card.level,
          test_id: target.card.id,
          kind: "mock",
        });
      }

      recordLearningActivity({
        xpEarned: 20,
        lessonIncrement: 1,
        type: "test_complete",
        sourceType: "mock_station_sprechen",
      });

      setSpeakingEval(evalRes);
      onCompleted?.();
    } finally {
      setSubmitting(false);
    }
  }

  const headerTitle =
    target.kind === "objective"
      ? `${target.set.level} · ${target.set.skill.toUpperCase()} · ${target.set.partsLabel}`
      : target.kind === "writing"
        ? `${target.card.level} · SCHREIBEN · ${target.card.taskType}`
        : `${target.card.level} · SPRECHEN · ${target.card.partLabel}`;

  return (
    <div className="space-y-5 pb-16">
      {/* Lummeo Brand Top Exam Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#4338CA]/30 bg-gradient-to-r from-[#171449] via-[#2A2490] to-[#4338CA] px-4 py-3 text-white shadow-md">
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 text-xs font-bold text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <LummeoIcon name="arrowLeft" className="size-3.5" />
            Orqaga
          </button>
          <BrandMark className="size-7 shrink-0 hidden sm:block" />
          <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-white/85">
            {headerTitle}
          </span>
          <span
            title={
              target.mode === "EXAM"
                ? "Qat’iy imtihon rejimi: javoblar yakunda ko‘rsatiladi"
                : "Mashq rejimi: har savoldan keyin izoh ochiladi"
            }
            className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
              target.mode === "EXAM"
                ? "bg-[#F59E0B] text-[#171449]"
                : "bg-[#5B52EE] text-white border border-white/20"
            }`}
          >
            {target.mode === "EXAM"
              ? "EXAM (Qat’iy imtihon)"
              : "PRACTICE (Izohli mashq)"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span
            title="Javoblaringiz qurilmada avtomatik saqlab boriladi"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-bold text-[#FFE29A]"
          >
            <span className="size-2 rounded-full bg-emerald-400" />
            Avto-saqlandi (Auto-saved)
          </span>
          <span
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 font-mono text-xs font-extrabold tabular-nums ${
              secondsLeft < 120
                ? "bg-rose-500 text-white"
                : "border border-white/20 bg-[#0F0D30]/80 text-[#FFE29A]"
            }`}
          >
            <LummeoIcon name="clock" className="size-3.5" />
            {formatClock(secondsLeft)}
          </span>
        </div>
      </div>

      {saveFailed && (
        <div
          role="status"
          className="rounded-2xl border border-amber-500/40 bg-[var(--amber-soft)] px-4 py-2.5 text-xs font-bold text-[var(--amber-text)]"
        >
          Diqqat: natijani qurilma xotirasiga saqlashda xatolik yuz berdi.
        </div>
      )}

      {/* ========================= 1. OBJECTIVE RUNNER ========================= */}
      {target.kind === "objective" && !finishedObj && currentObjQ && (
        <div className="space-y-4">
          <ProgressBar
            value={((idx + 1) / Math.max(1, target.set.questions.length)) * 100}
          />

          {/* Split Screen: Passage/Audio Left, Question Right */}
          <div className="grid gap-5 lg:grid-cols-12">
            {/* LEFT PANE: PASSAGE OR AUDIO */}
            <LummeoCard
              padding="lg"
              className="flex flex-col justify-between gap-4 lg:col-span-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-[var(--lm-ink-muted)]">
                    {currentObjQ.skill === "lesen"
                      ? "MATN (PASSAGE)"
                      : "AUDIO ESHITISH (HÖREN)"}
                  </span>
                  <span className="rounded-lg bg-[var(--bg)] px-2.5 py-1 text-[11px] font-bold text-[var(--lm-primary)]">
                    {DIAGNOSTIC_TOPICS[currentObjQ.topicId].titleUz}
                  </span>
                </div>

                {currentObjQ.skill === "lesen" && currentObjQ.passageDe ? (
                  <div className="space-y-3">
                    <p className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-sm leading-7 text-[var(--lm-ink)] sm:text-[15px]">
                      {currentObjQ.passageDe}
                    </p>
                    <button
                      type="button"
                      onClick={() =>
                        playGermanAudio(currentObjQ.passageDe!, "normal")
                      }
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--lm-primary)] hover:underline cursor-pointer"
                    >
                      <LummeoIcon name="volume" className="size-3.5" />
                      Matnni talaffuzda tinglash
                    </button>
                  </div>
                ) : null}

                {currentObjQ.skill === "hoeren" && currentObjQ.audioTextDe ? (
                  <div className="space-y-4 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <LummeoButton
                        variant="primary"
                        size="sm"
                        disabled={
                          target.mode === "EXAM" &&
                          (audioPlays[currentObjQ.id] ?? 0) >= 2
                        }
                        onClick={() =>
                          handlePlayAudio(
                            currentObjQ.id,
                            currentObjQ.audioTextDe!,
                          )
                        }
                      >
                        <LummeoIcon name="volume" className="size-4" />
                        Audioni tinglash
                      </LummeoButton>

                      <span className="font-mono text-xs font-bold text-[var(--lm-ink-muted)]">
                        {target.mode === "EXAM"
                          ? `${Math.max(0, 2 - (audioPlays[currentObjQ.id] ?? 0))} / 2 eshitish qoldi`
                          : `Eshitildi: ${audioPlays[currentObjQ.id] ?? 0}x (cheklanmagan)`}
                      </span>
                    </div>

                    {target.mode === "PRACTICE" ? (
                      <details className="text-xs text-[var(--lm-ink-secondary)]">
                        <summary className="cursor-pointer font-bold text-[var(--lm-primary)]">
                          Mashq rejimi: Transkriptni ko‘rish
                        </summary>
                        <p className="mt-2 rounded-xl border border-[var(--line)] bg-[var(--card)] p-3 leading-6">
                          {currentObjQ.audioTextDe}
                        </p>
                      </details>
                    ) : (
                      <p className="text-xs text-[var(--lm-ink-muted)]">
                        Imtihon rejimi: audioni pauzasiz va ko‘pi bilan 2 marta
                        tinglash mumkin.
                      </p>
                    )}
                  </div>
                ) : null}
              </div>

              <div className="flex items-center justify-between border-t border-[var(--line)] pt-3 text-xs text-[var(--lm-ink-muted)]">
                <span>{target.set.level} · Rasmiy format ritmi</span>
                <span>
                  {idx + 1} / {target.set.questions.length}
                </span>
              </div>
            </LummeoCard>

            {/* RIGHT PANE: QUESTION & OPTIONS */}
            <LummeoCard
              padding="lg"
              className="flex flex-col justify-between gap-5 lg:col-span-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                    SAVOL {idx + 1} / {target.set.questions.length}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleFlag(currentObjQ.id)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold cursor-pointer ${
                      flagged.includes(currentObjQ.id)
                        ? "bg-[var(--amber-soft)] text-[var(--amber-text)]"
                        : "border border-[var(--line)] text-[var(--lm-ink-muted)]"
                    }`}
                  >
                    <LummeoIcon name="flag" className="size-3.5" />
                    {flagged.includes(currentObjQ.id)
                      ? "Belgilangan"
                      : "Keyinga qoldirish"}
                  </button>
                </div>

                <h2 className="font-display text-lg font-extrabold text-[var(--lm-ink)]">
                  {currentObjQ.promptDe ?? currentObjQ.promptUz}
                </h2>

                <div className="grid gap-2.5">
                  {(currentObjQ.optionsDe ?? currentObjQ.options).map(
                    (opt, optIdx) => {
                      const selected = answers[currentObjQ.id] === optIdx;
                      const showPracticeFeedback =
                        target.mode === "PRACTICE" &&
                        revealedIds.includes(currentObjQ.id);
                      const isCorrect = optIdx === currentObjQ.correctIndex;

                      let ringStyle =
                        "border-[var(--line)] bg-[var(--bg)] hover:border-[var(--lm-primary)]/40";
                      if (showPracticeFeedback && isCorrect) {
                        ringStyle =
                          "border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300";
                      } else if (
                        showPracticeFeedback &&
                        selected &&
                        !isCorrect
                      ) {
                        ringStyle =
                          "border-rose-500 bg-rose-500/10 text-rose-600 dark:text-rose-300";
                      } else if (selected) {
                        ringStyle =
                          "border-[var(--lm-primary)] bg-[var(--lm-primary-soft)] text-[var(--lm-ink)]";
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => selectOption(currentObjQ.id, optIdx)}
                          className={`flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left text-sm font-semibold transition-all cursor-pointer ${ringStyle}`}
                        >
                          <span
                            className={`grid size-7 shrink-0 place-items-center rounded-lg text-xs font-extrabold ${
                              selected
                                ? "bg-[var(--lm-primary)] text-white"
                                : "bg-[var(--card)] text-[var(--lm-ink-muted)]"
                            }`}
                          >
                            {String.fromCharCode(65 + optIdx)}
                          </span>
                          <span>{opt}</span>
                        </button>
                      );
                    },
                  )}
                </div>

                {target.mode === "PRACTICE" && currentObjQ.promptDe ? (
                  <details className="text-xs text-[var(--lm-ink-secondary)]">
                    <summary className="cursor-pointer font-bold text-[var(--lm-primary)]">
                      Mashq rejimi: O‘zbekcha yordam
                    </summary>
                    <div className="mt-2 space-y-2 rounded-xl border border-[var(--line)] bg-[var(--card)] p-3 leading-6">
                      <p className="font-semibold">{currentObjQ.promptUz}</p>
                      <ul className="list-inside list-disc space-y-1">
                        {currentObjQ.options.map((opt) => (
                          <li key={opt}>{opt}</li>
                        ))}
                      </ul>
                    </div>
                  </details>
                ) : null}

                {target.mode === "PRACTICE" &&
                  revealedIds.includes(currentObjQ.id) && (
                    <div className="rounded-2xl border border-indigo-500/25 bg-[var(--lm-primary-soft)]/50 p-3.5 text-xs leading-5">
                      <span className="font-extrabold text-[var(--lm-primary)]">
                        Izoh:{" "}
                      </span>
                      {currentObjQ.explanationUz}
                    </div>
                  )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--line)] pt-4">
                <LummeoButton
                  variant="ghost"
                  size="sm"
                  disabled={idx === 0}
                  onClick={() => setIdx((p) => Math.max(0, p - 1))}
                >
                  ← Oldingi
                </LummeoButton>

                {idx < target.set.questions.length - 1 ? (
                  <LummeoButton
                    variant="primary"
                    size="sm"
                    onClick={() => setIdx((p) => p + 1)}
                  >
                    Keyingi →
                  </LummeoButton>
                ) : (
                  <LummeoButton
                    variant="primary"
                    size="sm"
                    disabled={submitting}
                    onClick={submitObjectiveSet}
                  >
                    Testni yakunlash
                  </LummeoButton>
                )}
              </div>
            </LummeoCard>
          </div>

          {/* Bottom Navigator Grid (1..N) */}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3">
            <div className="flex flex-wrap gap-1.5">
              {target.set.questions.map((q, qIdx) => {
                const answered = typeof answers[q.id] === "number";
                const isFlag = flagged.includes(q.id);
                const isCur = qIdx === idx;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setIdx(qIdx)}
                    className={`grid size-8 place-items-center rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
                      isCur
                        ? "bg-[var(--lm-primary)] text-white ring-2 ring-[var(--lm-primary)]/30"
                        : isFlag
                          ? "bg-[var(--amber-soft)] text-[var(--amber-text)]"
                          : answered
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-[var(--bg)] text-[var(--lm-ink-muted)]"
                    }`}
                  >
                    {qIdx + 1}
                  </button>
                );
              })}
            </div>

            <LummeoButton
              variant="secondary"
              size="sm"
              onClick={submitObjectiveSet}
            >
              Natijani ko‘rish
            </LummeoButton>
          </div>
        </div>
      )}

      {/* ====================== 1B. OBJECTIVE RESULTS + SKILL MAP ===================== */}
      {target.kind === "objective" && finishedObj && (
        <div className="space-y-5">
          <div className="rounded-3xl border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-6 text-white shadow-lg">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <LumiMascot
                  pose={finishedObj.scorePct >= 60 ? "trophy" : "cheer"}
                  size={84}
                />
                <div>
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-extrabold ${
                      finishedObj.scorePct >= 60
                        ? "bg-[#F59E0B] text-[#171449]"
                        : "bg-white/15 text-[#FFE29A] border border-white/20"
                    }`}
                  >
                    {target.set.level} · {finishedObj.scorePct}% (
                    {finishedObj.correct} / {finishedObj.total})
                  </span>
                  <h2 className="mt-2 font-display text-2xl font-extrabold text-white">
                    {finishedObj.total < 10
                      ? `${target.set.level} ${
                          target.set.skill === "lesen" ? "o‘qish" : "tinglash"
                        } mashqi yakunlandi · ${finishedObj.correct}/${finishedObj.total}`
                      : finishedObj.scorePct >= 60
                        ? "Barakalla! Imtihon to‘plamidan o‘tdingiz"
                        : "Yaxshi urinish! Endi xato nuqtalarni tuzatamiz"}
                  </h2>
                  <p className="mt-1 text-xs text-white/80">
                    {saveFailed
                      ? "Diqqat: brauzer xotirasiga natijani saqlashda xatolik yuz berdi."
                      : finishedObj.total < 10
                        ? "Bu qisqa ko‘nikma mashqi natijasi (to‘liq rasmiy imtihon emas)."
                        : "Natijangiz Mock Tarixga va Maqsad Daraja kartangizga saqlandi."}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[40px] items-center justify-center rounded-xl bg-[#F59E0B] px-4 text-xs font-extrabold text-[#171449] hover:bg-[#FFE29A] transition-colors cursor-pointer"
                >
                  Mock ro‘yxatiga qaytish
                </button>
              </div>
            </div>
          </div>

          <LummeoCard padding="lg" className="space-y-5">
            {/* Skill Map & Targeted Next Step ("Mock, map, train") */}
            <div className="grid gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-rose-500">
                  Zaif mavzular xaritasi (&lt;70%)
                </h3>
                {finishedObj.diagnostics.weakTopics.length === 0 ? (
                  <p className="text-xs font-semibold text-emerald-500">
                    Ajoyib! Barcha bo‘limlarda natija 70% dan yuqori.
                  </p>
                ) : (
                  finishedObj.diagnostics.weakTopics.map((wt) => (
                    <div
                      key={wt.topicId}
                      className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-3 space-y-1.5"
                    >
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span>{wt.titleUz}</span>
                        <span className="text-rose-500">{wt.accuracyPct}%</span>
                      </div>
                      <p className="text-[11px] text-[var(--lm-ink-secondary)]">
                        {wt.adviceUz}
                      </p>
                      <Link
                        href={wt.reviewHref}
                        className="inline-flex items-center gap-1 text-xs font-extrabold text-[var(--lm-primary)] hover:underline"
                      >
                        Keyingi maqsadli mashq: {wt.reviewCtaUz} →
                      </Link>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 space-y-2.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-emerald-500">
                  Kuchli tomonlar (70%+)
                </h3>
                {finishedObj.diagnostics.strongTopics.length === 0 ? (
                  <p className="text-xs text-[var(--lm-ink-muted)]">
                    Hozircha 70%+ bo‘lim yo‘q — pastdagi tahlilni ko‘rib
                    chiqing.
                  </p>
                ) : (
                  finishedObj.diagnostics.strongTopics.map((st) => (
                    <div
                      key={st.topicId}
                      className="flex items-center justify-between rounded-xl border border-[var(--line)] bg-[var(--card)] px-3 py-2 text-xs font-bold"
                    >
                      <span>{st.titleUz}</span>
                      <span className="text-emerald-500">
                        {st.accuracyPct}%
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Detailed Review List */}
            <div className="space-y-2.5 pt-2">
              <h3 className="font-display text-sm font-extrabold">
                Barcha savollar tahlili
              </h3>
              {target.set.questions.map((q, qIdx) => {
                const picked = answers[q.id];
                const ok = picked === q.correctIndex;
                return (
                  <div
                    key={q.id}
                    className={`rounded-2xl border p-4 text-xs space-y-1.5 ${
                      ok
                        ? "border-emerald-500/30 bg-emerald-500/5"
                        : "border-rose-500/30 bg-rose-500/5"
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span>
                        {qIdx + 1}. {q.promptUz}
                      </span>
                      <span
                        className={ok ? "text-emerald-500" : "text-rose-500"}
                      >
                        {ok ? "To‘g‘ri" : "Xato"}
                      </span>
                    </div>
                    <p className="text-[var(--lm-ink-secondary)]">
                      To‘g‘ri javob:{" "}
                      <strong>{q.options[q.correctIndex]}</strong>
                      {typeof picked === "number" && !ok
                        ? ` · Sizning javobingiz: ${q.options[picked]}`
                        : ""}
                    </p>
                    <p className="text-[var(--lm-ink-muted)]">
                      {q.explanationUz}
                    </p>
                  </div>
                );
              })}
            </div>
          </LummeoCard>
        </div>
      )}

      {/* ========================= 2. WRITING RUNNER ========================= */}
      {target.kind === "writing" && (
        <div className="grid gap-5 lg:grid-cols-12">
          <LummeoCard padding="lg" className="space-y-4 lg:col-span-5">
            <div className="flex items-center justify-between">
              <Badge tone="indigo">
                {target.card.level} · {target.card.taskType}
              </Badge>
              <span className="text-xs font-bold text-[var(--lm-ink-muted)]">
                {target.card.topic.targetMinWords}–
                {target.card.topic.targetMaxWords} so‘z
              </span>
            </div>
            <h2 className="font-display text-xl font-extrabold text-[var(--lm-ink)]">
              {target.card.topic.titleUz}
            </h2>
            <p className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3.5 text-sm leading-6">
              {target.card.topic.promptDe}
            </p>
            <p className="text-xs leading-5 text-[var(--lm-ink-secondary)]">
              {target.card.topic.promptUz}
            </p>
            <div>
              <p className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                Foydali iboralar (Rubric kalit so‘zlar)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {target.card.topic.hintWords.map((hw) => (
                  <button
                    key={hw}
                    type="button"
                    onClick={() =>
                      setEssayText((prev) => (prev ? `${prev} ${hw}` : hw))
                    }
                    className="rounded-lg border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-xs font-semibold hover:border-[var(--lm-primary)]/40 cursor-pointer"
                  >
                    + {hw}
                  </button>
                ))}
              </div>
            </div>
          </LummeoCard>

          <LummeoCard padding="lg" className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--lm-ink-muted)]">
                Sizning xatingiz (Schreiben)
              </span>
              <span className="font-mono text-xs font-bold text-[var(--lm-primary)]">
                {countWords(essayText)} / {target.card.topic.targetMinWords}–
                {target.card.topic.targetMaxWords} so‘z
              </span>
            </div>

            <Textarea
              rows={9}
              value={essayText}
              onChange={(e) => setEssayText(e.target.value)}
              placeholder="Nemis tilida xat yoki insho yozing..."
            />

            <div className="flex flex-wrap items-center justify-between gap-3">
              <LummeoButton
                variant="primary"
                disabled={
                  submitting ||
                  essayText.trim().length < target.card.topic.minChars
                }
                onClick={() => void submitWritingSet()}
              >
                {submitting ? "AI baholamoqda..." : "AI Rubric bilan baholash"}
              </LummeoButton>

              {writingRubric ? (
                <Badge tone={writingRubric.scorePct >= 60 ? "indigo" : "amber"}>
                  Natija: {writingRubric.scorePct}%
                </Badge>
              ) : null}
            </div>

            {writingRubric ? (
              <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                <p className="text-sm font-bold text-[var(--lm-ink)]">
                  {writingRubric.summaryUz}
                </p>
                {writingRubric.rubric ? (
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 text-center text-xs">
                    {[
                      {
                        label: "Vazifa",
                        val: writingRubric.rubric.task,
                      },
                      {
                        label: "Bog‘liqlik",
                        val: writingRubric.rubric.coherence,
                      },
                      {
                        label: "Grammatika",
                        val: writingRubric.rubric.grammar,
                      },
                      {
                        label: "Leksika",
                        val: writingRubric.rubric.vocabulary,
                      },
                    ].map((r) => (
                      <div
                        key={r.label}
                        className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2"
                      >
                        <div className="text-[10px] text-[var(--lm-ink-muted)]">
                          {r.label}
                        </div>
                        <div className="font-extrabold">{r.val}%</div>
                      </div>
                    ))}
                  </div>
                ) : null}
                <details className="text-xs">
                  <summary className="cursor-pointer font-bold text-[var(--lm-primary)]">
                    Namunaviy javobni ko‘rish
                  </summary>
                  <p className="mt-2 rounded-xl bg-[var(--card)] p-3 leading-6 text-[var(--lm-ink-secondary)]">
                    {target.card.topic.sampleAnswerDe}
                  </p>
                </details>
              </div>
            ) : null}
          </LummeoCard>
        </div>
      )}

      {/* ========================= 3. SPEAKING RUNNER ========================= */}
      {target.kind === "speaking" && (
        <LummeoCard padding="lg" className="mx-auto max-w-3xl space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <Badge tone="indigo">
              {target.card.level} · {target.card.partLabel}
            </Badge>
            <button
              type="button"
              onClick={() => playGermanAudio(target.card.targetDe, "normal")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--line)] bg-[var(--bg)] px-3 py-1.5 text-xs font-bold text-[var(--lm-primary)] cursor-pointer"
            >
              <LummeoIcon name="volume" className="size-3.5" />
              Namuna talaffuzni tinglash
            </button>
          </div>

          <div className="space-y-2">
            <h2 className="font-display text-xl font-extrabold text-[var(--lm-ink)]">
              {target.card.titleUz}
            </h2>
            <p className="text-sm text-[var(--lm-ink-secondary)]">
              {target.card.situationUz}
            </p>
            <p className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 font-display text-base font-bold text-[var(--lm-ink)]">
              “{target.card.targetDe}”
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <VoiceInputButton onTranscript={(t) => setSpokenText(t)} />
            <span className="text-xs text-[var(--lm-ink-muted)]">
              Mikrofon tugmasini bosib gapiring yoki pastga matn kiriting
            </span>
          </div>

          <Textarea
            rows={3}
            value={spokenText}
            onChange={(e) => setSpokenText(e.target.value)}
            placeholder="Talaffuzingiz shu yerda matnga aylanadi..."
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <LummeoButton
              variant="primary"
              disabled={!spokenText.trim()}
              onClick={submitSpeakingSet}
            >
              Talaffuzni tekshirish
            </LummeoButton>

            {speakingEval ? (
              <Badge
                tone={speakingEval.overallScore >= 60 ? "indigo" : "amber"}
              >
                Aniqlik: {speakingEval.overallScore}%
              </Badge>
            ) : null}
          </div>

          {speakingEval ? (
            <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
              <div className="flex flex-wrap gap-1.5">
                {speakingEval.words.map((w, wIdx) => (
                  <span
                    key={`${w.word}-${wIdx}`}
                    className={`rounded-lg px-2 py-1 text-xs font-bold ${
                      w.status === "green"
                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                        : w.status === "amber"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : "bg-rose-500/15 text-rose-600 dark:text-rose-400"
                    }`}
                  >
                    {w.word} ({w.confidence}%)
                  </span>
                ))}
              </div>
              <ul className="space-y-1 text-xs text-[var(--lm-ink-secondary)]">
                {speakingEval.tipsUz.map((tip) => (
                  <li key={tip}>• {tip}</li>
                ))}
              </ul>
            </div>
          ) : null}
        </LummeoCard>
      )}
    </div>
  );
}
