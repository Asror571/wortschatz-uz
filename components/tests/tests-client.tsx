"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useQueryClient } from "@tanstack/react-query";
import { Shell } from "@/components/learning/shell";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/design/icon";
import { SpeakButton } from "@/components/audio/speak-button";
import { emitXpGain } from "@/components/xp/xp-feedback";
import type { QuizQuestion, QuizTest } from "@/app/api/tests/route";

type SubmissionResult = {
  score: number;
  total: number;
  percent: number;
  duration_seconds: number;
  xpBreakdown?: {
    answersXp: number;
    completionXp: number;
    perfectBonusXp: number;
    totalAwarded: number;
    capped: boolean;
    leveledUp: boolean;
    levelInfo?: { level: number } | null;
  };
  results: Array<{
    question_id: string;
    selected_answer: string;
    correct_answer: string;
    is_correct: boolean;
  }>;
};

const LEVELS = ["Barchasi", "A1", "A2", "B1", "B2"] as const;

function extractGermanAudioText(q: QuizQuestion): string | null {
  if (q.german_hint?.trim()) return q.german_hint.trim();
  const quoted = /[“"„]([^”"“]+)[”"“]/.exec(q.prompt);
  return quoted?.[1]?.trim() || null;
}

export function TestsClient() {
  const queryClient = useQueryClient();
  const [tests, setTests] = useState<QuizTest[]>([]);
  const [loading, setLoading] = useState(true);
  const [levelFilter, setLevelFilter] = useState<string>("Barchasi");
  const [activeTest, setActiveTest] = useState<QuizTest | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, string>
  >({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmissionResult | null>(null);
  const [onlyMistakes, setOnlyMistakes] = useState(false);
  const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({});
  const selectedAnswersRef = useRef(selectedAnswers);
  useEffect(() => {
    selectedAnswersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  useEffect(() => {
    fetch("/api/tests")
      .then((r) => r.json())
      .then((d) => setTests(Array.isArray(d.tests) ? d.tests : []))
      .catch(() => setTests([]))
      .finally(() => setLoading(false));
  }, []);

  const filteredTests = useMemo(
    () =>
      levelFilter === "Barchasi"
        ? tests
        : tests.filter((t) => t.level_code === levelFilter),
    [tests, levelFilter],
  );

  const finishTest = useCallback(
    async (
      test: QuizTest,
      answersMap: Record<string, string>,
      elapsedOverride?: number,
    ) => {
      if (submitting) return;
      setSubmitting(true);
      setSubmitError(null);
      const duration =
        elapsedOverride ?? Math.max(1, test.time_limit_seconds - secondsLeft);
      try {
        const res = await fetch("/api/tests", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            test_id: test.id,
            duration_seconds: duration,
            answers: test.questions.map((q) => ({
              question_id: q.id,
              selected_answer: answersMap[q.id] || "",
              correct_answer: q.correct_answer,
              ...(q.answer_token ? { answer_token: q.answer_token } : {}),
            })),
          }),
        });
        const data = (await res
          .json()
          .catch(() => ({}))) as Partial<SubmissionResult> & {
          error?: string;
        };
        if (!res.ok || !Array.isArray(data.results)) {
          setSubmitError(
            data.error ||
              "Test natijasini saqlab bo‘lmadi. Qayta urinib ko‘ring.",
          );
          return;
        }
        const typed = data as SubmissionResult;
        setResult(typed);
        if (typed.xpBreakdown) {
          emitXpGain({
            amount: typed.xpBreakdown.totalAwarded,
            leveledUp: typed.xpBreakdown.leveledUp,
            newLevel: typed.xpBreakdown.levelInfo?.level,
            capped: typed.xpBreakdown.capped,
          });
          void queryClient.invalidateQueries({ queryKey: ["xp-summary"] });
        }
      } catch {
        setSubmitError("Tarmoq xatosi. Qayta urinib ko‘ring.");
      } finally {
        setSubmitting(false);
      }
    },
    [secondsLeft, submitting, queryClient],
  );

  useEffect(() => {
    if (!activeTest || result) return;
    const id = setTimeout(
      () => {
        if (secondsLeft <= 0) {
          void finishTest(
            activeTest,
            selectedAnswersRef.current,
            activeTest.time_limit_seconds,
          );
        } else {
          setSecondsLeft((s) => s - 1);
        }
      },
      secondsLeft <= 0 ? 0 : 1000,
    );
    return () => clearTimeout(id);
  }, [activeTest, result, secondsLeft, finishTest]);

  function startTest(test: QuizTest) {
    setActiveTest(test);
    setCurrentIndex(0);
    setSelectedAnswers({});
    setSubmitError(null);
    setCheckedIds({});
    setOnlyMistakes(false);
    setSecondsLeft(test.time_limit_seconds);
    setResult(null);
  }

  function formatTimer(sec: number): string {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  if (activeTest && result) {
    return (
      <Shell>
        <div className="mx-auto max-w-3xl space-y-6">
          <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-[var(--indigo-soft)] px-3 py-1 text-xs font-extrabold text-[var(--indigo)]">
              {activeTest.level_code} · NATIJA
            </span>
            <h1 className="mt-3 text-3xl font-black text-[var(--text)]">
              {result.percent >= 80
                ? "Ajoyib natija!"
                : result.percent >= 50
                  ? "Yaxshi harakat!"
                  : "Yana biroz mashq qiling"}
            </h1>
            <p className="mt-2 text-sm text-[var(--muted)]">
              {activeTest.title_uz} · {result.duration_seconds} soniyada
              yakunlandi
            </p>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
                <div className="text-2xl font-black text-[var(--indigo)] tabular-nums">
                  {result.score}/{result.total}
                </div>
                <div className="text-xs font-bold text-[var(--muted)]">
                  To‘g‘ri javob
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
                <div className="text-2xl font-black text-[var(--text)] tabular-nums">
                  {result.percent}%
                </div>
                <div className="text-xs font-bold text-[var(--muted)]">
                  Aniqlik
                </div>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4">
                <div className="text-2xl font-black text-[#F59E0B] tabular-nums">
                  +{result.xpBreakdown?.totalAwarded ?? 0} XP
                </div>
                <div className="text-xs font-bold text-[var(--muted)]">
                  Tajriba
                </div>
              </div>
            </div>

            {result.xpBreakdown && (
              <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 text-left text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">
                    To‘g‘ri javoblar ({result.score} × 3 XP)
                  </span>
                  <span className="font-extrabold text-[var(--text)]">
                    +{result.xpBreakdown.answersXp} XP
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--muted)]">
                    Testni tugatish bonusi
                  </span>
                  <span className="font-extrabold text-[var(--text)]">
                    +{result.xpBreakdown.completionXp} XP
                  </span>
                </div>
                {result.xpBreakdown.perfectBonusXp > 0 && (
                  <div className="flex justify-between">
                    <span className="text-[var(--muted)]">
                      100% natija bonusi
                    </span>
                    <span className="font-extrabold text-[#F59E0B]">
                      +{result.xpBreakdown.perfectBonusXp} XP
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-[var(--line)] pt-1.5 font-black text-[var(--indigo)]">
                  <span>Jami olingan XP</span>
                  <span>+{result.xpBreakdown.totalAwarded} XP</span>
                </div>
              </div>
            )}

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              {result.score < result.total && (
                <Button
                  variant="accent3d"
                  onClick={() => {
                    const wrongIds = new Set(
                      result.results
                        .filter((item) => !item.is_correct)
                        .map((item) => item.question_id),
                    );
                    const wrongQuestions = activeTest.questions.filter((q) =>
                      wrongIds.has(q.id),
                    );
                    if (wrongQuestions.length) {
                      startTest({
                        ...activeTest,
                        title_uz: `${activeTest.title_uz} (Xatolar)`,
                        questions: wrongQuestions,
                      });
                    }
                  }}
                >
                  Xato savollarni qayta yechish
                </Button>
              )}
              <Button variant="primary3d" onClick={() => startTest(activeTest)}>
                Qayta topshirish
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setActiveTest(null);
                  setResult(null);
                }}
              >
                Barcha testlar
              </Button>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black text-[var(--text)]">
                Xatolar tahlili
              </h2>
              {result.score < result.total && (
                <button
                  type="button"
                  onClick={() => setOnlyMistakes((v) => !v)}
                  className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
                    onlyMistakes
                      ? "border-[#F43F5E] bg-[#F43F5E]/10 text-[#F43F5E]"
                      : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)]"
                  }`}
                >
                  {onlyMistakes ? "Barchasini ko‘rsatish" : "Faqat xatolar"}
                </button>
              )}
            </div>
            {activeTest.questions.map((q: QuizQuestion, idx: number) => {
              const r = result.results.find(
                (item) => item.question_id === q.id,
              );
              const ok = r?.is_correct ?? false;
              if (onlyMistakes && ok) return null;
              const audioText = extractGermanAudioText(q);
              return (
                <div
                  key={q.id}
                  className={`rounded-2xl border p-4 ${
                    ok
                      ? "border-[#22C55E]/40 bg-[#22C55E]/5"
                      : "border-[#F43F5E]/40 bg-[#F43F5E]/5"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-bold text-[var(--text)]">
                      {idx + 1}. {q.prompt}
                    </p>
                    <div className="flex shrink-0 items-center gap-2">
                      {audioText && (
                        <SpeakButton
                          text={audioText}
                          label="So‘z talaffuzini tinglash"
                        />
                      )}
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${
                          ok
                            ? "bg-[#22C55E]/15 text-[#15803D] dark:text-[#4ADE80]"
                            : "bg-[#F43F5E]/15 text-[#BE123C] dark:text-[#FB7185]"
                        }`}
                      >
                        {ok ? "To‘g‘ri" : "Xato"}
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 text-xs text-[var(--muted)] space-y-1">
                    <div>
                      Sizning javobingiz:{" "}
                      <strong className="text-[var(--text)]">
                        {r?.selected_answer || "Belgilanmagan"}
                      </strong>
                    </div>
                    {!ok && (
                      <div>
                        To‘g‘ri javob:{" "}
                        <strong className="text-[#15803D] dark:text-[#4ADE80]">
                          {q.correct_answer}
                        </strong>
                      </div>
                    )}
                    {q.explanation_uz && <div>{q.explanation_uz}</div>}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </Shell>
    );
  }

  if (activeTest) {
    const question = activeTest.questions[currentIndex];
    const selected = question ? selectedAnswers[question.id] : "";
    const progress =
      activeTest.questions.length > 0
        ? Math.round(((currentIndex + 1) / activeTest.questions.length) * 100)
        : 0;

    return (
      <Shell>
        <div className="mx-auto max-w-2xl space-y-6">
          <div className="flex items-center justify-between gap-3">
            <Button
              variant="outline"
              onClick={() => setActiveTest(null)}
              className="min-h-11"
            >
              Chiqish
            </Button>
            <div className="text-sm font-extrabold text-[var(--text)]">
              {activeTest.level_code} · {currentIndex + 1}/
              {activeTest.questions.length}
            </div>
            <div
              className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-black tabular-nums ${
                secondsLeft < 30
                  ? "border-[#F43F5E] bg-[#F43F5E]/10 text-[#F43F5E]"
                  : "border-[var(--line)] bg-[var(--card)] text-[var(--text)]"
              }`}
            >
              <Icon name="clock" className="size-3.5" />
              {formatTimer(secondsLeft)}
            </div>
          </div>

          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--track)]">
            <div
              className="h-full rounded-full bg-[#4338CA] transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>

          {question &&
            (() => {
              const promptAudio = extractGermanAudioText(question);
              return (
                <div className="rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6 sm:p-8 space-y-6">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="text-xl font-black text-[var(--text)] leading-snug">
                      {question.prompt}
                    </h2>
                    {promptAudio && (
                      <SpeakButton
                        text={promptAudio}
                        label="So‘z talaffuzini tinglash"
                      />
                    )}
                  </div>

                  <div className="grid gap-3">
                    {question.options.map((opt) => {
                      const active = selected === opt;
                      const isChecked = !!checkedIds[question.id];
                      const isRight = opt === question.correct_answer;
                      const optionStyle = isChecked
                        ? isRight
                          ? "border-[#22C55E] bg-[#22C55E]/15 text-[#15803D] dark:text-[#4ADE80]"
                          : active
                            ? "border-[#F43F5E] bg-[#F43F5E]/15 text-[#BE123C] dark:text-[#FB7185]"
                            : "border-[var(--line)] bg-[var(--soft)] text-[var(--muted)] opacity-75"
                        : active
                          ? "border-[#4338CA] bg-[var(--indigo-soft)] text-[var(--indigo)]"
                          : "border-[var(--line)] bg-[var(--soft)] text-[var(--text)] hover:border-[var(--line-strong)]";
                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isChecked}
                          onClick={() =>
                            setSelectedAnswers((prev) => ({
                              ...prev,
                              [question.id]: opt,
                            }))
                          }
                          className={`min-h-12 w-full rounded-2xl border px-4 py-3 text-left text-sm font-bold transition ${optionStyle}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {checkedIds[question.id] && (
                    <div
                      className={`rounded-2xl border p-4 text-sm ${
                        selected === question.correct_answer
                          ? "border-[#22C55E]/40 bg-[#22C55E]/10 text-[#15803D] dark:text-[#4ADE80]"
                          : "border-[#F43F5E]/40 bg-[#F43F5E]/10 text-[#BE123C] dark:text-[#FB7185]"
                      }`}
                    >
                      <p className="font-extrabold">
                        {selected === question.correct_answer
                          ? "To‘g‘ri javob!"
                          : `Xato — to‘g‘ri javob: ${question.correct_answer}`}
                      </p>
                      {question.explanation_uz && (
                        <p className="mt-1 text-xs text-[var(--text)]">
                          {question.explanation_uz}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <Button
                      variant="outline"
                      disabled={currentIndex === 0}
                      onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                    >
                      Oldingi
                    </Button>

                    <div className="flex items-center gap-2">
                      {selected && !checkedIds[question.id] && (
                        <Button
                          variant="outline"
                          onClick={() =>
                            setCheckedIds((prev) => ({
                              ...prev,
                              [question.id]: true,
                            }))
                          }
                        >
                          Tekshirish
                        </Button>
                      )}

                      {currentIndex < activeTest.questions.length - 1 ? (
                        <Button
                          variant="primary3d"
                          disabled={!selected}
                          onClick={() => setCurrentIndex((i) => i + 1)}
                        >
                          Keyingi savol
                        </Button>
                      ) : (
                        <Button
                          variant="primary3d"
                          disabled={submitting || !selected}
                          onClick={() =>
                            finishTest(activeTest, selectedAnswers)
                          }
                        >
                          {submitting
                            ? "Tekshirilmoqda..."
                            : "Testni yakunlash"}
                        </Button>
                      )}
                    </div>
                  </div>
                  {submitError && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-2.5 text-xs font-bold text-rose-600 dark:text-rose-300"
                    >
                      {submitError}
                    </div>
                  )}
                </div>
              );
            })()}
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <div className="space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-[var(--indigo)]">
              BILIMNI TEKSHIRISH
            </span>
            <h1 className="mt-1 text-2xl sm:text-3xl font-black text-[var(--text)]">
              Daraja testlari (A1–B2)
            </h1>
            <p className="mt-1 text-sm text-[var(--muted)]">
              Vaqt chegarali testlar orqali so‘z boyligingiz va artikl
              bilimingizni sinang.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {LEVELS.map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`min-h-11 rounded-2xl border px-4 text-xs font-extrabold transition ${
                  levelFilter === lvl
                    ? "border-[#4338CA] bg-[#4338CA] text-white"
                    : "border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:text-[var(--text)]"
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <Link
            href="/tests/placement"
            className="flex min-h-[76px] items-center justify-between gap-3 rounded-3xl border-2 border-[#4338CA]/30 bg-[#F3F2FF] p-4 transition hover:border-[#4338CA]"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#4338CA]">
                🧭 MOSLASHUVCHAN TEST
              </p>
              <p className="mt-0.5 text-base font-black text-[#17153B]">
                Darajamni aniqlash (Lesen + Hören)
              </p>
              <p className="text-xs text-[var(--muted)]">
                10–15 daqiqa · A0–B2 aniq tavsiya
              </p>
            </div>
            <span className="shrink-0 text-sm font-extrabold text-[#4338CA]">
              Boshlash →
            </span>
          </Link>

          <Link
            href="/tests/cefr"
            className="flex min-h-[76px] items-center justify-between gap-3 rounded-3xl border border-[var(--line)] bg-[var(--card)] p-4 transition hover:border-[#4338CA]"
          >
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#F59E0B]">
                🏆 4 KO‘NIKMA (A1–B2)
              </p>
              <p className="mt-0.5 text-base font-black text-[var(--text)]">
                Lesen · Hören · Schreiben · Sprechen
              </p>
              <p className="text-xs text-[var(--muted)]">
                Har darajada 2 ta to‘plam + AI baholash
              </p>
            </div>
            <span className="shrink-0 text-sm font-extrabold text-[#4338CA]">
              Ochish →
            </span>
          </Link>
        </div>

        <Link
          href="/hoeren"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#2A2490]/35 bg-[var(--hero)] p-5 text-white shadow-sm transition hover:brightness-105"
        >
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#FDE68A]">
              🎧 YANGI · A1–C2
            </span>
            <h2 className="mt-1.5 text-lg sm:text-xl font-black">
              Hören — Tinglab tushunish (0 dan Ekspertgacha)
            </h2>
            <p className="mt-0.5 text-xs text-[#C7D2FE]">
              Audio dialoglar, kalit so‘zlar, transkript va o‘zbekcha
              tushuntirishli testlar
            </p>
          </div>
          <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#F59E0B] px-4 text-xs font-black text-[#111827]">
            Ochish →
          </span>
        </Link>

        <Link
          href="/video"
          className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#2A2490]/35 bg-[var(--hero)] p-5 text-white shadow-sm transition hover:brightness-105"
        >
          <div className="min-w-0">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-[#FDE68A]">
              🎬 YANGI · A1–C2
            </span>
            <h2 className="mt-1.5 text-lg sm:text-xl font-black">
              Video darslar — Tinglang, gapiring, ball oling
            </h2>
            <p className="mt-0.5 text-xs text-[#C7D2FE]">
              Gap-gap subtitr, kalit so‘zlar va ovoz orqali gapirish mashqi
            </p>
          </div>
          <span className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl bg-[#F59E0B] px-4 text-xs font-black text-[#111827]">
            Ochish →
          </span>
        </Link>

        {loading ? (
          <div className="grid gap-4 sm:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="h-44 animate-pulse rounded-[24px] border border-[var(--line)] bg-[var(--card)]"
              />
            ))}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {filteredTests.map((test) => (
              <div
                key={test.id}
                className="flex flex-col justify-between rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-6"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--indigo-soft)] px-3 py-1 text-xs font-black text-[var(--indigo)]">
                      {test.level_code}
                    </span>
                    <span className="text-xs font-bold text-[var(--muted)]">
                      {test.questions.length} savol ·{" "}
                      {Math.round(test.time_limit_seconds / 60)} daqiqa
                    </span>
                  </div>
                  <h2 className="mt-3 text-lg font-black text-[var(--text)]">
                    {test.title_uz}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {test.description_uz}
                  </p>
                </div>

                <div className="mt-5">
                  <Button
                    variant="primary3d"
                    className="w-full"
                    onClick={() => startTest(test)}
                  >
                    Testni boshlash
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Shell>
  );
}
