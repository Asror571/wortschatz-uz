"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Shell } from "@/components/learning/shell";
import { Icon } from "@/components/design/icon";
import { BrandMark } from "@/components/design/brand";
import { LumiMascot, LummeoIcon } from "@/components/lummeo";
import { playGermanAudio } from "@/components/a0/exercises";
import {
  CEFR_SKILL_META,
  getCefrTestSetBySlug,
  type CefrTestSet,
} from "@/lib/cefr-tests/bank";
import {
  AI_DISCLAIMER_UZ,
  bandForScore,
  evaluateOverallTest,
  scoreObjectiveModule,
  type CefrSkill,
  type SpeakingRubric,
  type WritingRubric,
} from "@/lib/cefr-tests/scoring";
import { saveAttemptHistory } from "@/components/tests/cefr-hub";
import {
  enqueueReviewItems,
  loadA0Progress,
  saveA0Progress,
} from "@/lib/a0/srs-queue";
import { trackEvent } from "@/lib/analytics/events";
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";

const SKILL_ORDER: CefrSkill[] = ["lesen", "hoeren", "schreiben", "sprechen"];

const SKILL_ICON: Record<CefrSkill, "book" | "headphones" | "pen" | "mic"> = {
  lesen: "book",
  hoeren: "headphones",
  schreiben: "pen",
  sprechen: "mic",
};

function draftKey(slug: string): string {
  return `lummeo_cefr_draft_${slug}`;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function CefrTestRunner({ setSlug }: { setSlug: string }) {
  const searchParams = useSearchParams();
  const singleModule = searchParams.get("module") as CefrSkill | null;
  const testSet = getCefrTestSetBySlug(setSlug);

  if (!testSet) {
    return (
      <Shell immersive>
        <div className="mx-auto max-w-lg rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center">
          <h1 className="text-xl font-black text-[var(--text)]">
            Test to‘plami topilmadi
          </h1>
          <Link
            href="/tests/cefr"
            className="mt-5 inline-flex min-h-12 items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white"
          >
            Daraja testlariga qaytish
          </Link>
        </div>
      </Shell>
    );
  }

  return (
    <CefrTestRunnerInner
      testSet={testSet}
      activeModules={
        singleModule && SKILL_ORDER.includes(singleModule)
          ? [singleModule]
          : SKILL_ORDER
      }
    />
  );
}

function CefrTestRunnerInner({
  testSet,
  activeModules,
}: {
  testSet: CefrTestSet;
  activeModules: CefrSkill[];
}) {
  const [moduleIdx, setModuleIdx] = useState(0);
  const [itemIdx, setItemIdx] = useState(0);
  const [finished, setFinished] = useState(false);
  const [showExitConfirm, setShowExitConfirm] = useState(false);

  // Answers & state
  const [lesenAnswers, setLesenAnswers] = useState<Record<string, string>>({});
  const [hoerenAnswers, setHoerenAnswers] = useState<Record<string, string>>(
    {},
  );
  const [hoerenPlays, setHoerenPlays] = useState<Record<string, number>>({});
  const [writingTexts, setWritingTexts] = useState<Record<string, string>>({});
  const [writingRubrics, setWritingRubrics] = useState<
    Record<string, WritingRubric>
  >({});
  const [speakingTranscripts, setSpeakingTranscripts] = useState<
    Record<string, string>
  >({});
  const [speakingRubrics, setSpeakingRubrics] = useState<
    Record<string, SpeakingRubric>
  >({});
  const [speakingTakes, setSpeakingTakes] = useState<Record<string, number>>(
    {},
  );
  const [speakingAudioUrl, setSpeakingAudioUrl] = useState<string | null>(null);
  const [speakingBlob, setSpeakingBlob] = useState<Blob | null>(null);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Gentle timer for Lesen
  const [remainingSeconds, setRemainingSeconds] = useState(
    testSet.lesenTimeSeconds,
  );
  const [gradingBusy, setGradingBusy] = useState(false);
  const [gradingError, setGradingError] = useState<string | null>(null);
  const [copiedShare, setCopiedShare] = useState(false);
  const [addedWeakWords, setAddedWeakWords] = useState(false);
  const attemptIdRef = useRef<string>(createAttemptId("cefr"));

  const currentSkill = activeModules[moduleIdx] ?? "lesen";

  useEffect(() => {
    const attemptId = attemptIdRef.current;
    trackLummeoEvent(
      {
        name: "mock_started",
        props: {
          kind: "mock",
          test_id: testSet.slug,
          level: testSet.level,
          skill: activeModules.length === 1 ? activeModules[0] : "full",
          attempt_id: attemptId,
        },
      },
      { idempotencyKey: `mock_start:${testSet.slug}:${attemptId}` },
    );
  }, [testSet.slug, testSet.level, activeModules]);

  // Restore autosaved draft on mount
  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = window.localStorage.getItem(draftKey(testSet.slug));
        if (!raw) return;
        const d = JSON.parse(raw) as {
          lesenAnswers?: Record<string, string>;
          hoerenAnswers?: Record<string, string>;
          writingTexts?: Record<string, string>;
          speakingTranscripts?: Record<string, string>;
        };
        if (d.lesenAnswers) setLesenAnswers(d.lesenAnswers);
        if (d.hoerenAnswers) setHoerenAnswers(d.hoerenAnswers);
        if (d.writingTexts) setWritingTexts(d.writingTexts);
        if (d.speakingTranscripts)
          setSpeakingTranscripts(d.speakingTranscripts);
      } catch {
        // ignore
      }
    });
  }, [testSet.slug]);

  // Autosave draft on changes
  useEffect(() => {
    if (finished) return;
    try {
      window.localStorage.setItem(
        draftKey(testSet.slug),
        JSON.stringify({
          lesenAnswers,
          hoerenAnswers,
          writingTexts,
          speakingTranscripts,
        }),
      );
    } catch {
      // ignore
    }
  }, [
    finished,
    testSet.slug,
    lesenAnswers,
    hoerenAnswers,
    writingTexts,
    speakingTranscripts,
  ]);

  // Track module start
  useEffect(() => {
    if (finished) return;
    trackEvent("test_module_started", {
      level: testSet.level,
      set_slug: testSet.slug,
      skill: currentSkill,
    });
  }, [currentSkill, finished, testSet.level, testSet.slug]);

  // Gentle Lesen countdown
  useEffect(() => {
    if (finished || currentSkill !== "lesen") return;
    const id = window.setInterval(() => {
      setRemainingSeconds((s) => Math.max(0, s - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [currentSkill, finished]);

  // Speaking recording seconds counter
  useEffect(() => {
    if (!recording) return;
    const id = window.setInterval(() => {
      setRecordSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(id);
  }, [recording]);

  const currentItemsCount =
    currentSkill === "lesen"
      ? testSet.lesen.length
      : currentSkill === "hoeren"
        ? testSet.hoeren.length
        : currentSkill === "schreiben"
          ? testSet.schreiben.length
          : testSet.sprechen.length;

  const progressPct = finished
    ? 100
    : Math.round(((itemIdx + 1) / Math.max(1, currentItemsCount)) * 100);

  // Compute scores by skill
  const scoresBySkill = useMemo(() => {
    const out: Partial<Record<CefrSkill, number>> = {};
    if (activeModules.includes("lesen")) {
      out.lesen = scoreObjectiveModule(
        testSet.lesen.map((q) => ({
          userAnswer: lesenAnswers[q.id] ?? "",
          correctAnswer: q.correctAnswer,
        })),
        testSet.passThresholdPct,
      ).scorePct;
    }
    if (activeModules.includes("hoeren")) {
      out.hoeren = scoreObjectiveModule(
        testSet.hoeren.map((q) => ({
          userAnswer: hoerenAnswers[q.id] ?? "",
          correctAnswer: q.correctAnswer,
        })),
        testSet.passThresholdPct,
      ).scorePct;
    }
    if (activeModules.includes("schreiben")) {
      const rubrics = testSet.schreiben
        .map((t) => writingRubrics[t.id]?.scorePct)
        .filter((v): v is number => typeof v === "number");
      if (rubrics.length > 0) {
        out.schreiben = Math.round(
          rubrics.reduce((a, b) => a + b, 0) / rubrics.length,
        );
      }
    }
    if (activeModules.includes("sprechen")) {
      const rubrics = testSet.sprechen
        .map((t) => speakingRubrics[t.id]?.scorePct)
        .filter((v): v is number => typeof v === "number");
      if (rubrics.length > 0) {
        out.sprechen = Math.round(
          rubrics.reduce((a, b) => a + b, 0) / rubrics.length,
        );
      }
    }
    return out;
  }, [
    activeModules,
    testSet,
    lesenAnswers,
    hoerenAnswers,
    writingRubrics,
    speakingRubrics,
  ]);

  const verdict = useMemo(
    () =>
      evaluateOverallTest(
        testSet.level,
        scoresBySkill,
        testSet.passThresholdPct,
      ),
    [testSet.level, testSet.passThresholdPct, scoresBySkill],
  );

  function goNextItemOrModule() {
    setGradingError(null);
    setSpeakingAudioUrl(null);
    setSpeakingBlob(null);
    setRecordSeconds(0);

    if (itemIdx + 1 < currentItemsCount) {
      setItemIdx((i) => i + 1);
      return;
    }

    trackEvent("test_module_completed", {
      level: testSet.level,
      set_slug: testSet.slug,
      skill: currentSkill,
      score: scoresBySkill[currentSkill] ?? 0,
    });

    if (moduleIdx + 1 < activeModules.length) {
      setModuleIdx((m) => m + 1);
      setItemIdx(0);
    } else {
      setFinished(true);
      try {
        window.localStorage.removeItem(draftKey(testSet.slug));
      } catch {
        // ignore
      }
      const savedOk =
        activeModules.length > 1
          ? saveAttemptHistory({
              id: `${Date.now()}`,
              setSlug: testSet.slug,
              level: testSet.level,
              completedAt: new Date().toISOString(),
              overallPct: verdict.overallPct,
              passed: verdict.passed,
              scores: scoresBySkill,
            })
          : true;
      if (savedOk) {
        const attemptId = attemptIdRef.current;
        trackLummeoEvent(
          {
            name: "mock_completed",
            props: {
              kind: "mock",
              test_id: testSet.slug,
              level: testSet.level,
              skill: activeModules.length === 1 ? activeModules[0] : "full",
              score: verdict.overallPct,
              passed: verdict.passed,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `mock_done:${testSet.slug}:${attemptId}` },
        );
        trackEvent("test_completed", {
          level: testSet.level,
          set_slug: testSet.slug,
          score: verdict.overallPct,
          passed: verdict.passed,
        });
      } else {
        trackAnalyticsFailure("mock", "mock_save_failed", {
          level: testSet.level,
          test_id: testSet.slug,
          kind: "mock",
        });
      }
    }
  }

  async function submitWritingTask() {
    const task = testSet.schreiben[itemIdx];
    if (!task) return;
    const text = (writingTexts[task.id] ?? "").trim();
    if (text.length < 5) {
      setGradingError("Iltimos, kamida bir nechta so‘z yozing.");
      return;
    }
    setGradingBusy(true);
    setGradingError(null);
    try {
      const res = await fetch("/api/tests/grade-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          level: testSet.level,
          promptUz: task.promptUz,
          situationDe: task.situationDe,
          text,
          targetWordsMin: task.targetWordsMin,
        }),
      });
      const data = (await res.json()) as {
        rubric?: WritingRubric;
        error?: string;
      };
      if (!res.ok || !data.rubric) {
        setGradingError(data.error ?? "Baholashda xatolik yuz berdi.");
        trackAnalyticsFailure("mock", "writing_grade_failed", {
          level: testSet.level,
          test_id: testSet.slug,
          kind: "mock",
        });
        return;
      }
      setWritingRubrics((prev) => ({ ...prev, [task.id]: data.rubric! }));
      trackEvent("writing_submitted", {
        level: testSet.level,
        score: data.rubric.scorePct,
      });
    } catch {
      setGradingError("Tarmoq xatoligi — qayta urinib ko‘ring.");
      trackAnalyticsFailure("mock", "writing_grade_network_failed", {
        level: testSet.level,
        test_id: testSet.slug,
        kind: "mock",
      });
    } finally {
      setGradingBusy(false);
    }
  }

  async function toggleSpeakRecord(taskId: string, maxSeconds: number) {
    setGradingError(null);
    if (recording && recorderRef.current) {
      recorderRef.current.stop();
      setRecording(false);
      return;
    }
    const takes = speakingTakes[taskId] ?? 0;
    if (takes >= 2) {
      setGradingError("Har bir topshiriqda faqat 1 marta qayta yozish mumkin.");
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      chunksRef.current = [];
      mr.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      mr.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        setSpeakingBlob(blob);
        setSpeakingAudioUrl(URL.createObjectURL(blob));
        setSpeakingTakes((prev) => ({ ...prev, [taskId]: takes + 1 }));
        stream.getTracks().forEach((t) => t.stop());
      };
      recorderRef.current = mr;
      setRecordSeconds(0);
      mr.start();
      setRecording(true);
      window.setTimeout(() => {
        if (mr.state === "recording") {
          mr.stop();
          setRecording(false);
        }
      }, maxSeconds * 1000);
    } catch {
      setGradingError(
        "Mikrofon ruxsati berilmadi — quyidagi matn maydoniga javobingizni yozib ham AI baholashdan o‘tkazishingiz mumkin.",
      );
    }
  }

  async function submitSpeakingTask() {
    const task = testSet.sprechen[itemIdx];
    if (!task) return;
    const transcript = (speakingTranscripts[task.id] ?? "").trim();
    if (!speakingBlob && transcript.length < 5) {
      setGradingError(
        "Avval ovozingizni yozib oling yoki javob matnini kiriting.",
      );
      return;
    }
    setGradingBusy(true);
    setGradingError(null);
    try {
      const form = new FormData();
      form.append("level", testSet.level);
      form.append("promptDe", task.promptDe);
      form.append("transcript", transcript);
      form.append("durationSeconds", String(Math.max(10, recordSeconds)));
      if (speakingBlob) {
        form.append("audio", speakingBlob, "speaking.webm");
      }
      const res = await fetch("/api/tests/grade-speaking", {
        method: "POST",
        body: form,
      });
      const data = (await res.json()) as {
        rubric?: SpeakingRubric;
        error?: string;
      };
      if (!res.ok || !data.rubric) {
        setGradingError(data.error ?? "Baholashda xatolik yuz berdi.");
        trackAnalyticsFailure("mock", "speaking_grade_failed", {
          level: testSet.level,
          test_id: testSet.slug,
          kind: "mock",
        });
        return;
      }
      setSpeakingRubrics((prev) => ({ ...prev, [task.id]: data.rubric! }));
      trackEvent("speaking_submitted", {
        level: testSet.level,
        score: data.rubric.scorePct,
      });
    } catch {
      setGradingError("Tarmoq xatoligi — qayta urinib ko‘ring.");
      trackAnalyticsFailure("mock", "speaking_grade_network_failed", {
        level: testSet.level,
        test_id: testSet.slug,
        kind: "mock",
      });
    } finally {
      setGradingBusy(false);
    }
  }

  const missedVocab = [...testSet.lesen, ...testSet.hoeren]
    .filter((item) => {
      const ans =
        item.skill === "lesen"
          ? lesenAnswers[item.id]
          : hoerenAnswers[item.id];
      return (
        item.keyVocab &&
        (ans ?? "").trim().toLowerCase() !==
          item.correctAnswer.trim().toLowerCase()
      );
    })
    .map((item) => ({
      itemKey: `cefr-${item.id}`,
      german: item.keyVocab!.german,
      uzbek: item.keyVocab!.uzbek,
      sourceUnit: testSet.slug,
    }));

  function addMissedWordsToQueue() {
    if (missedVocab.length > 0) {
      const prev = loadA0Progress();
      saveA0Progress(enqueueReviewItems(prev, missedVocab));
    }
    setAddedWeakWords(true);
  }

  function copyShareCard() {
    const lines = [
      `Lummeo ${testSet.level} Daraja Testi natijasi: ${verdict.overallPct}%`,
      ...SKILL_ORDER.filter((s) => typeof scoresBySkill[s] === "number").map(
        (s) => `${CEFR_SKILL_META[s].labelDe}: ${scoresBySkill[s]}%`,
      ),
    ];
    void navigator.clipboard?.writeText(lines.join(" | "));
    setCopiedShare(true);
  }

  return (
    <Shell immersive>
      <div className="mx-auto max-w-[760px] space-y-5 pb-14">
        {/* Top Lummeo Brand Bar */}
        <div className="flex items-center gap-3 rounded-2xl border border-[#4338CA]/30 bg-gradient-to-r from-[#171449] via-[#2A2490] to-[#4338CA] px-4 py-3 text-white shadow-md">
          <button
            type="button"
            onClick={() =>
              finished ? window.history.back() : setShowExitConfirm(true)
            }
            aria-label="Testdan chiqish"
            className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-white/10 text-white hover:bg-white/20 transition-colors cursor-pointer"
          >
            <Icon name="close" className="size-5" />
          </button>
          <BrandMark className="hidden size-7 shrink-0 sm:block" />

          <div className="flex-1 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span className="inline-flex items-center gap-1.5 text-[#FFE29A]">
                <LummeoIcon name={SKILL_ICON[currentSkill]} className="size-3.5" />
                {testSet.level} · {CEFR_SKILL_META[currentSkill].labelDe}
              </span>
              {!finished && (
                <div className="flex items-center gap-1.5">
                  {currentSkill === "lesen" && (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#0F0D30]/80 px-2 py-0.5 font-mono text-[11px] text-[#FFE29A] tabular-nums">
                      <LummeoIcon name="clock" className="size-3" />
                      {formatTimer(remainingSeconds)}
                    </span>
                  )}
                  <span className="rounded-lg bg-[#0F0D30]/80 px-2 py-0.5 font-mono text-[11px] text-[#FFE29A] tabular-nums">
                    {itemIdx + 1} / {currentItemsCount}
                  </span>
                </div>
              )}
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/15">
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#F59E0B] via-[#FFE29A] to-white transition-all duration-200"
                style={{ width: `${Math.max(5, progressPct)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Exit confirmation card */}
        {showExitConfirm && (
          <div
            role="region"
            aria-label="Testdan chiqishni tasdiqlash"
            className="rounded-3xl border-2 border-[#4338CA] bg-[var(--card)] p-5 shadow-lg"
          >
            <h2 className="font-display text-lg font-black text-[var(--lm-ink)]">
              Testdan chiqmoqchimisiz?
            </h2>
            <p className="mt-1 text-sm text-[var(--lm-ink-secondary)]">
              Javoblaringiz avtomatik saqlandi — istalgan payt qaytib davom
              ettirishingiz mumkin.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => setShowExitConfirm(false)}
                className="min-h-11 flex-1 rounded-2xl bg-[#4338CA] px-4 text-sm font-extrabold text-white dark:bg-[#5B52EE] cursor-pointer"
              >
                Davom etish
              </button>
              <Link
                href="/tests/cefr"
                className="inline-flex min-h-11 flex-1 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 text-sm font-bold text-[var(--lm-ink)]"
              >
                Saqlab chiqish
              </Link>
              <Link
                href="/mock"
                className="inline-flex min-h-11 items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-4 text-sm font-bold text-[var(--lm-primary)]"
              >
                MOCK bo‘limiga
              </Link>
            </div>
          </div>
        )}

        {/* Main Screen */}
        <section className="rounded-3xl border border-[var(--line)] bg-[var(--card)] p-5 shadow-sm sm:p-7">
          {!finished ? (
            <>
              {/* LESEN */}
              {currentSkill === "lesen" && testSet.lesen[itemIdx] && (
                <div className="space-y-5">
                  <p className="text-base font-extrabold text-[var(--lm-ink)]">
                    {testSet.lesen[itemIdx].promptUz}
                  </p>
                  {testSet.lesen[itemIdx].passageDe && (
                    <div className="whitespace-pre-line rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 text-base leading-relaxed text-[var(--lm-ink)]">
                      {testSet.lesen[itemIdx].passageDe}
                    </div>
                  )}
                  <div className="space-y-2.5">
                    {(testSet.lesen[itemIdx].options ?? []).map((opt) => {
                      const picked =
                        lesenAnswers[testSet.lesen[itemIdx].id] === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setLesenAnswers((prev) => ({
                              ...prev,
                              [testSet.lesen[itemIdx].id]: opt,
                            }))
                          }
                          className={`min-h-[52px] w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition cursor-pointer ${
                            picked
                              ? "border-[#4338CA] bg-[var(--lm-primary-soft)] text-[var(--lm-ink)] ring-2 ring-[#4338CA]/15 dark:border-[#7C76F0] dark:bg-[#5B52EE]/25 dark:text-white"
                              : "border-[var(--line)] bg-[var(--bg)] text-[var(--lm-ink)] hover:border-[#7C76F0]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    type="button"
                    disabled={!lesenAnswers[testSet.lesen[itemIdx].id]}
                    onClick={goNextItemOrModule}
                    className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] disabled:opacity-45"
                  >
                    Davom etish →
                  </button>
                </div>
              )}

              {/* HÖREN (max 2 plays, transcript hidden until finished) */}
              {currentSkill === "hoeren" &&
                testSet.hoeren[itemIdx] &&
                (() => {
                  const item = testSet.hoeren[itemIdx];
                  const plays = hoerenPlays[item.id] ?? 0;
                  const remainingPlays = Math.max(
                    0,
                    testSet.hoerenMaxPlays - plays,
                  );
                  return (
                    <div className="space-y-5">
                      <p className="text-base font-extrabold text-[var(--text)]">
                        {item.promptUz}
                      </p>
                      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4">
                        <button
                          type="button"
                          disabled={remainingPlays <= 0}
                          onClick={() => {
                            if (!item.audioText) return;
                            playGermanAudio(item.audioText);
                            setHoerenPlays((prev) => ({
                              ...prev,
                              [item.id]: plays + 1,
                            }));
                          }}
                          className="inline-flex min-h-12 items-center gap-2 rounded-2xl bg-[#4338CA] px-5 text-sm font-extrabold text-white disabled:opacity-45"
                        >
                          <Icon name="sound" className="size-5" />
                          Audioni tinglash
                        </button>
                        <span className="text-xs font-extrabold text-[var(--muted)]">
                          Qolgan urinish: {remainingPlays}/
                          {testSet.hoerenMaxPlays}
                        </span>
                      </div>
                      <p className="text-xs text-[var(--muted)]">
                        Transkript faqat test yakunlangandan so‘ng ko‘rsatiladi.
                      </p>

                      {item.itemType === "number_input" ? (
                        <input
                          type="text"
                          inputMode="numeric"
                          value={hoerenAnswers[item.id] ?? ""}
                          onChange={(e) =>
                            setHoerenAnswers((prev) => ({
                              ...prev,
                              [item.id]: e.target.value,
                            }))
                          }
                          placeholder="Raqamni kiriting (masalan: 24)"
                          className="min-h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] px-4 text-base font-bold text-[var(--text)] focus:border-[#4338CA] focus:outline-none"
                        />
                      ) : (
                        <div className="space-y-2.5">
                          {(item.options ?? []).map((opt) => {
                            const picked = hoerenAnswers[item.id] === opt;
                            return (
                              <button
                                key={opt}
                                type="button"
                                onClick={() =>
                                  setHoerenAnswers((prev) => ({
                                    ...prev,
                                    [item.id]: opt,
                                  }))
                                }
                                className={`min-h-[52px] w-full rounded-2xl border-2 px-4 py-3 text-left text-sm font-bold transition cursor-pointer ${
                                  picked
                                    ? "border-[#4338CA] bg-[var(--lm-primary-soft)] text-[var(--lm-ink)] ring-2 ring-[#4338CA]/15 dark:border-[#7C76F0] dark:bg-[#5B52EE]/25 dark:text-white"
                                    : "border-[var(--line)] bg-[var(--bg)] text-[var(--lm-ink)] hover:border-[#7C76F0]"
                                }`}
                              >
                                {opt}
                              </button>
                            );
                          })}
                        </div>
                      )}

                      <button
                        type="button"
                        disabled={!(hoerenAnswers[item.id] ?? "").trim()}
                        onClick={goNextItemOrModule}
                        className="min-h-[54px] w-full rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] disabled:opacity-45"
                      >
                        Davom etish →
                      </button>
                    </div>
                  );
                })()}

              {/* SCHREIBEN */}
              {currentSkill === "schreiben" &&
                testSet.schreiben[itemIdx] &&
                (() => {
                  const task = testSet.schreiben[itemIdx];
                  const text = writingTexts[task.id] ?? "";
                  const wordCount = text
                    .trim()
                    .split(/\s+/)
                    .filter(Boolean).length;
                  const rubric = writingRubrics[task.id];
                  return (
                    <div className="space-y-5">
                      <div>
                        <h1 className="text-lg font-black text-[var(--text)]">
                          {task.titleUz}
                        </h1>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {task.promptUz}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4 text-sm">
                        <p className="font-bold text-[var(--text)]">
                          {task.situationDe}
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[var(--muted)]">
                          {task.bulletPointsUz.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div>
                        <div className="mb-1.5 flex items-center justify-between text-xs font-bold">
                          <span className="text-[var(--muted)]">
                            Maqsad: {task.targetWordsMin}–{task.targetWordsMax}{" "}
                            so‘z
                          </span>
                          <span
                            className={
                              wordCount >= task.targetWordsMin
                                ? "text-emerald-700"
                                : "text-[#4338CA]"
                            }
                          >
                            {wordCount} so‘z (avtomatik saqlanadi)
                          </span>
                        </div>
                        <textarea
                          rows={7}
                          value={text}
                          onChange={(e) =>
                            setWritingTexts((prev) => ({
                              ...prev,
                              [task.id]: e.target.value,
                            }))
                          }
                          placeholder="Nemis tilida javobingizni shu yerga yozing..."
                          className="w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--surface)] p-4 text-base text-[var(--text)] focus:border-[#4338CA] focus:outline-none"
                        />
                      </div>

                      {gradingError && (
                        <p className="rounded-xl border border-amber-500/30 bg-[var(--amber-soft)] p-3 text-xs font-bold text-[var(--amber-text)]">
                          {gradingError}
                        </p>
                      )}

                      {rubric && (
                        <div className="space-y-3 rounded-2xl border border-[#4338CA]/35 bg-[var(--lm-primary-soft)] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-base font-black text-[var(--lm-ink)]">
                              Schreiben natijasi: {rubric.scorePct}%
                            </span>
                            <span className="rounded-full border border-[var(--line)] bg-[var(--card)] px-3 py-1 text-xs font-bold text-[var(--lm-primary)]">
                              {AI_DISCLAIMER_UZ}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[var(--lm-ink)]">
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2.5">
                              Aufgabenerfüllung:{" "}
                              {rubric.criteria.aufgabenerfuellung}/5
                            </div>
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2.5">
                              Kohärenz: {rubric.criteria.kohaerenz}/5
                            </div>
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2.5">
                              Wortschatz: {rubric.criteria.wortschatz}/5
                            </div>
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2.5">
                              Strukturen: {rubric.criteria.strukturen}/5
                            </div>
                          </div>
                          <p className="text-sm text-[var(--lm-ink)]">
                            {rubric.summaryUz}
                          </p>
                          <div className="space-y-1.5 text-xs">
                            <p className="font-extrabold text-[var(--lm-ink)]">
                              3 ta aniq tuzatish:
                            </p>
                            {rubric.corrections.map((c, i) => (
                              <div
                                key={i}
                                className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2.5"
                              >
                                <p className="line-through text-[var(--lm-ink-muted)]">
                                  {c.original}
                                </p>
                                <p className="font-bold text-emerald-600 dark:text-emerald-400">
                                  {c.fixed}
                                </p>
                                <p className="mt-0.5 text-[var(--lm-ink-secondary)]">
                                  {c.noteUz}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <button
                          type="button"
                          disabled={gradingBusy}
                          onClick={() => void submitWritingTask()}
                          className="min-h-[54px] flex-1 rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white hover:bg-[#2A2490] disabled:opacity-50"
                        >
                          {gradingBusy
                            ? "AI tekshirmoqda..."
                            : rubric
                              ? "Qayta tekshirish"
                              : "AI baholashga yuborish"}
                        </button>
                        {rubric && (
                          <button
                            type="button"
                            onClick={goNextItemOrModule}
                            className="min-h-[54px] rounded-2xl bg-emerald-600 px-6 text-base font-extrabold text-white"
                          >
                            Davom etish →
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}

              {/* SPRECHEN */}
              {currentSkill === "sprechen" &&
                testSet.sprechen[itemIdx] &&
                (() => {
                  const task = testSet.sprechen[itemIdx];
                  const rubric = speakingRubrics[task.id];
                  const takes = speakingTakes[task.id] ?? 0;
                  return (
                    <div className="space-y-5">
                      <div>
                        <h1 className="text-lg font-black text-[var(--text)]">
                          {task.titleUz}
                        </h1>
                        <p className="mt-1 text-sm text-[var(--muted)]">
                          {task.promptUz}
                        </p>
                      </div>
                      <div className="rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4 text-sm">
                        <p className="font-bold text-[var(--text)]">
                          {task.promptDe}
                        </p>
                        <ul className="mt-2 list-disc space-y-1 pl-5 text-xs text-[var(--muted)]">
                          {task.bulletPointsUz.map((b) => (
                            <li key={b}>{b}</li>
                          ))}
                        </ul>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--soft)] p-4">
                        <button
                          type="button"
                          onClick={() =>
                            void toggleSpeakRecord(task.id, task.maxSeconds)
                          }
                          className={`inline-flex min-h-12 items-center gap-2 rounded-2xl px-5 text-sm font-extrabold text-white cursor-pointer ${
                            recording ? "bg-amber-600" : "bg-[#4338CA] dark:bg-[#5B52EE]"
                          }`}
                        >
                          {recording ? (
                            <>
                              <LummeoIcon name="clock" className="size-4" />
                              To‘xtatish ({recordSeconds}s / {task.maxSeconds}s)
                            </>
                          ) : takes === 0 ? (
                            <>
                              <LummeoIcon name="mic" className="size-4" />
                              Yozishni boshlash
                            </>
                          ) : (
                            <>
                              <LummeoIcon name="refresh" className="size-4" />
                              Qayta yozish (1 marta)
                            </>
                          )}
                        </button>
                        {speakingAudioUrl && (
                          <audio
                            controls
                            src={speakingAudioUrl}
                            className="h-12"
                          />
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="speak-transcript-opt"
                          className="mb-1 block text-xs font-bold text-[var(--lm-ink-muted)]"
                        >
                          Ixtiyoriy: nima deganingizni yozib qo‘yishingiz mumkin
                          (mikrofon ishlamasa ham baholanadi)
                        </label>
                        <textarea
                          id="speak-transcript-opt"
                          rows={3}
                          value={speakingTranscripts[task.id] ?? ""}
                          onChange={(e) =>
                            setSpeakingTranscripts((prev) => ({
                              ...prev,
                              [task.id]: e.target.value,
                            }))
                          }
                          placeholder="Masalan: Hallo, ich heiße..."
                          className="w-full rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-3 text-sm text-[var(--lm-ink)]"
                        />
                      </div>

                      {gradingError && (
                        <p className="rounded-xl border border-amber-500/30 bg-[var(--amber-soft)] p-3 text-xs font-bold text-[var(--amber-text)]">
                          {gradingError}
                        </p>
                      )}

                      {rubric && (
                        <div className="space-y-3 rounded-2xl border border-[#4338CA]/35 bg-[var(--lm-primary-soft)] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-base font-black text-[var(--lm-ink)]">
                              Sprechen natijasi: {rubric.scorePct}%
                            </span>
                            <span className="rounded-full border border-[var(--line)] bg-[var(--card)] px-3 py-1 text-xs font-bold text-[var(--lm-primary)]">
                              {AI_DISCLAIMER_UZ}
                            </span>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs font-bold text-[var(--lm-ink)] sm:grid-cols-3">
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2">
                              Aufgabe: {rubric.criteria.aufgabenerfuellung}/5
                            </div>
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2">
                              Flüssigkeit: {rubric.criteria.fluessigkeit}/5
                            </div>
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2">
                              Wortschatz: {rubric.criteria.wortschatz}/5
                            </div>
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2">
                              Strukturen: {rubric.criteria.strukturen}/5
                            </div>
                            <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-2">
                              Aussprache: {rubric.criteria.aussprache}/5
                            </div>
                          </div>
                          <p className="text-sm text-[var(--lm-ink)]">
                            {rubric.summaryUz}
                          </p>
                        </div>
                      )}

                      <div className="flex flex-col gap-2.5 sm:flex-row">
                        <button
                          type="button"
                          disabled={gradingBusy}
                          onClick={() => void submitSpeakingTask()}
                          className="min-h-[54px] flex-1 rounded-2xl bg-[#4338CA] px-6 text-base font-extrabold text-white disabled:opacity-50"
                        >
                          {gradingBusy
                            ? "AI baholamoqda..."
                            : rubric
                              ? "Qayta baholash"
                              : "AI baholashga yuborish"}
                        </button>
                        {rubric && (
                          <button
                            type="button"
                            onClick={goNextItemOrModule}
                            className="min-h-[54px] rounded-2xl bg-emerald-600 px-6 text-base font-extrabold text-white"
                          >
                            {moduleIdx + 1 < activeModules.length ||
                            itemIdx + 1 < currentItemsCount
                              ? "Davom etish →"
                              : "Natijalarni ko‘rish →"}
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })()}
            </>
          ) : (
            /* ================= RESULTS SCREEN ================= */
            <div className="space-y-6">
              <div className="rounded-3xl border border-[#7C76F0]/35 bg-gradient-to-br from-[#171449] via-[#2A2490] to-[#4338CA] p-6 text-center text-white shadow-md">
                <div className="mx-auto flex justify-center">
                  <LumiMascot
                    pose={verdict.passed ? "trophy" : "cheer"}
                    size={76}
                  />
                </div>
                <span className="mt-2 inline-flex rounded-full bg-[#F59E0B] px-3.5 py-1 text-xs font-extrabold text-[#171449]">
                  Umumiy natija: {verdict.overallPct}% · {testSet.level}
                </span>
                <h1 className="mt-3 font-display text-2xl font-black text-white">
                  {verdict.headlineUz}
                </h1>
                <p className="mt-1 text-xs text-white/75">
                  {AI_DISCLAIMER_UZ}
                </p>
              </div>

              {/* 4-Skill Bar Chart */}
              <div className="space-y-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                {SKILL_ORDER.map((skill) => {
                  const score = scoresBySkill[skill];
                  if (typeof score !== "number") return null;
                  const isWeakest = verdict.weakestSkill === skill;
                  return (
                    <div key={skill} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-extrabold">
                        <span className="inline-flex items-center gap-1.5 text-[var(--lm-ink)]">
                          <LummeoIcon
                            name={SKILL_ICON[skill]}
                            className="size-3.5 text-[var(--lm-primary)]"
                          />
                          {CEFR_SKILL_META[skill].labelDe}
                          {isWeakest && " · (Eng ko‘p e’tibor kerak)"}
                        </span>
                        <span className="text-[var(--lm-primary)] tabular-nums">
                          {score}% · {bandForScore(testSet.level, score)}
                        </span>
                      </div>
                      <div className="h-3 overflow-hidden rounded-full bg-[var(--card)]">
                        <div
                          className={`h-full rounded-full ${
                            score >= testSet.passThresholdPct
                              ? "bg-emerald-500"
                              : "bg-[#F59E0B]"
                          }`}
                          style={{ width: `${score}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Personalized Next Steps */}
              <div className="space-y-2.5">
                <h2 className="font-display text-base font-black text-[var(--lm-ink)]">
                  Shaxsiy keyingi qadamlar
                </h2>
                {verdict.recommendations.map((rec) => (
                  <Link
                    key={rec.skill}
                    href={rec.href}
                    className="flex min-h-[56px] items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4 transition hover:border-[#4338CA]"
                  >
                    <div>
                      <p className="text-sm font-extrabold text-[var(--lm-ink)]">
                        {rec.titleUz}
                      </p>
                      <p className="text-xs text-[var(--lm-ink-muted)]">
                        {rec.reasonUz}
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 text-xs font-extrabold text-[var(--lm-primary)]">
                      Boshlash
                      <LummeoIcon name="arrowRight" className="size-3.5" />
                    </span>
                  </Link>
                ))}
              </div>

              {/* Post-test Hören Transcripts */}
              {activeModules.includes("hoeren") && (
                <details className="rounded-2xl border border-[var(--line)] bg-[var(--bg)] p-4">
                  <summary className="inline-flex cursor-pointer items-center gap-2 text-sm font-extrabold text-[var(--lm-ink)]">
                    <LummeoIcon name="headphones" className="size-4 text-[var(--lm-primary)]" />
                    Hören transkriptlarini ko‘rish (testdan keyin ochildi)
                  </summary>
                  <div className="mt-3 space-y-2 text-xs text-[var(--lm-ink-muted)]">
                    {testSet.hoeren.map((h, i) => (
                      <div key={h.id} className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-3">
                        <p className="font-bold text-[var(--lm-ink)]">
                          {i + 1}. {h.transcriptDe}
                        </p>
                        <p className="mt-1 text-emerald-600 dark:text-emerald-400">
                          To‘g‘ri javob: {h.correctAnswer} — {h.explanationUz}
                        </p>
                      </div>
                    ))}
                  </div>
                </details>
              )}

              {/* Actions */}
              <div className="flex flex-col gap-2.5 sm:flex-row">
                {missedVocab.length > 0 && (
                  <button
                    type="button"
                    onClick={addMissedWordsToQueue}
                    disabled={addedWeakWords}
                    className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-2xl border-2 border-[#4338CA]/30 bg-[var(--lm-primary-soft)] px-4 text-sm font-extrabold text-[var(--lm-primary)] disabled:opacity-60 cursor-pointer"
                  >
                    <LummeoIcon name={addedWeakWords ? "check" : "plus"} className="size-4" />
                    {addedWeakWords
                      ? "So‘zlar Takrorlashga qo‘shildi"
                      : `Xato so‘zlarni Takrorlashga qo‘shish (${missedVocab.length})`}
                  </button>
                )}
                <button
                  type="button"
                  onClick={copyShareCard}
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-5 text-sm font-bold text-[var(--lm-ink)] cursor-pointer"
                >
                  <LummeoIcon name={copiedShare ? "check" : "upload"} className="size-4" />
                  {copiedShare ? "Nusxalandi" : "Natijani ulashish"}
                </button>
              </div>

              <div className="grid gap-2.5 sm:grid-cols-2">
                <Link
                  href="/tests/cefr"
                  className="inline-flex min-h-[50px] items-center justify-center rounded-2xl bg-[#4338CA] px-6 text-sm font-extrabold text-white hover:bg-[#2A2490] dark:bg-[#5B52EE]"
                >
                  Barcha CEFR testlariga qaytish
                </Link>
                <Link
                  href="/mock"
                  className="inline-flex min-h-[50px] items-center justify-center gap-1.5 rounded-2xl border border-[var(--line)] bg-[var(--bg)] px-6 text-sm font-extrabold text-[var(--lm-ink)] hover:border-[#4338CA]"
                >
                  <LummeoIcon name="arrowLeft" className="size-4" />
                  MOCK bo‘limiga o‘tish
                </Link>
              </div>
            </div>
          )}
        </section>
      </div>
    </Shell>
  );
}
