"use client";
import { track } from "@/lib/observability/client";
import {
  createAttemptId,
  trackAnalyticsFailure,
  trackLummeoEvent,
} from "@/lib/analytics/lummeo-analytics";
import { readRecords, recordKey, saveBest } from "@/lib/games/records";
import { useEffect, useRef, useState } from "react";
import { preloadNextAudio } from "@/lib/audio/client-cache";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "./provider";
import { LoadingOrEmpty, Shell } from "./shell";
import { Exercise, Matching } from "./exercise";
import { WordCard, GermanWord } from "./word-card";
import { SpeakButton } from "@/components/audio/speak-button";
import { Button } from "@/components/ui/button";
import { tashkentDay } from "@/lib/srs";
import { useJourney, resumable } from "@/lib/navigation/store";
import {
  selectWords,
  emptySelection,
  collectionHref,
} from "@/lib/navigation/core";
import { useSaved, ExitPrompt } from "@/components/study/shared";
import { buildQueue, isLeech } from "@/lib/srs";
import { matchingSet, supportsMode } from "@/lib/learning/exercises";
import {
  modes,
  type ExerciseMode,
  type ReviewEvent,
  type Word,
} from "@/lib/learning/schema";
import { readEventClock } from "@/lib/learning/clock";
import type { AnswerResult } from "@/lib/typing/check";
import { evaluate } from "@/lib/learning/exercises";
import {
  guidedMode,
  firstAttempts,
  spacedRepair,
} from "@/lib/learning/session";
import { useOnboarding } from "@/lib/onboarding/store";
import { Icon } from "@/components/design/icon";
import { playSuccessChime } from "@/lib/ui/feedback";
import { fireConfetti } from "@/lib/ui/confetti";
type Attempt = { word: Word; result: AnswerResult };
export function Study({
  category,
  initialMode,
  introductory = false,
  practiceOnly = false,
  categoryIds = [],
  article = null,
  reviewOnly = false,
  personal = null,
  startImmediately = false,
  initialCount,
  resume = false,
  sessionPath = "/study/session",
  returnTo,
  wordId,
}: {
  category: string | null;
  initialMode?: ExerciseMode;
  introductory?: boolean;
  practiceOnly?: boolean;
  categoryIds?: string[];
  article?: "der" | "die" | "das" | null;
  reviewOnly?: boolean;
  personal?: "saved" | "difficult" | "new" | null;
  startImmediately?: boolean;
  initialCount?: 5 | 10 | 20;
  resume?: boolean;
  sessionPath?: string;
  returnTo?: string;
  wordId?: string;
}) {
  const [repairSession, setRepairSession] = useState(false);
  const ungraded = practiceOnly || repairSession;
  const t = useTranslations("Study");
  const nav = useTranslations("Nav");
  const { ids: savedIds } = useSaved();
  const hydrated = useOnboarding((state) => state.hydrated);
  const [exitOpen, setExitOpen] = useState(false);
  const restored = useRef(false);
  const { now, catalog, status, states, daily, save } = useLearning();
  const [chosenSize, setSessionSize] = useState<number | null>(null);
  const sessionSize =
    chosenSize ??
    (introductory
      ? 5
      : (initialCount ?? catalog?.settings.session_length ?? 10));
  const [initialSize, setInitialSize] = useState(0);
  const [introTotal, setIntroTotal] = useState(0);
  const [activeMode, setActiveMode] = useState<ExerciseMode>("flashcard");
  const [stage, setStage] = useState<
    "setup" | "intro" | "exercise" | "feedback" | "done"
  >("setup");
  const [introductions, setIntroductions] = useState<Word[]>([]);
  const [remaining, setRemaining] = useState<Word[]>([]);
  const [selectedMode, setSelectedMode] = useState<ExerciseMode | "auto">(
    initialMode ?? "auto",
  );
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [feedback, setFeedback] = useState<AnswerResult | null>(null);
  const [assistedFeedback, setAssistedFeedback] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retry, setRetry] = useState<{ word: Word; event: ReviewEvent } | null>(
    null,
  );
  const lock = useRef(false);
  const introductoryStarted = useRef(false);
  const practiceAttemptIdRef = useRef<string>("");
  const startedAt = useRef(0);
  const shown = useRef(new Set<string>());
  const retries = useRef<Record<string, number>>({});
  const reinforced = useRef(new Set<string>());
  const lastEvent = useRef<ReviewEvent | null>(null);
  useEffect(() => {
    void preloadNextAudio(remaining.slice(1, 6));
  }, [remaining]);
  useEffect(() => {
    if (stage === "done") {
      playSuccessChime();
      fireConfetti(2500);
    }
  }, [stage]);
  const chosen = category
    ? catalog?.categories.find((c) => c.id === category)
    : null;
  const selection = {
    ...emptySelection,
    categoryIds: categoryIds.length ? categoryIds : category ? [category] : [],
    article,
    reviewOnly,
    personal,
  };
  const hasSelection =
    selection.categoryIds.length > 0 || !!article || !!personal || !!wordId;
  const pool = catalog
    ? selectWords(
        catalog,
        personal === "new" ? { ...selection, personal: null } : selection,
        states,
        savedIds,
      ).filter((w) => !wordId || w.id === wordId)
    : [];
  const queuePool =
    personal === "new" ? pool.filter((w) => !states[w.id]) : pool;
  const returnHref =
    returnTo ??
    (chosen
      ? collectionHref(chosen)
      : article
        ? `/study/articles/${article}`
        : reviewOnly
          ? "/study/review"
          : personal === "new"
            ? "/study/new"
            : personal
              ? "/study/my-words"
              : "/study");
  const queue = ungraded
    ? reviewOnly
      ? queuePool.filter(
          (w) => states[w.id] && Date.parse(states[w.id].due_at) <= now,
        )
      : queuePool
    : buildQueue(
        queuePool,
        states,
        new Date(now),
        reviewOnly
          ? 0
          : Math.max(0, (catalog?.settings.daily_goal ?? 10) - daily.new_words),
        Math.max(0, 100 - (daily.reviews - daily.new_words)),
      );
  const planned = queue.slice(
    0,
    selectedMode === "matching" ? Math.max(6, sessionSize) : sessionSize,
  );
  const word = remaining[0];
  const categoryPool = word
    ? hasSelection
      ? pool
      : pool.filter((w) => w.lektion === word.lektion)
    : pool;
  const matchPool = word
    ? remaining.filter((w) => categoryPool.some((p) => p.id === w.id))
    : [];
  const mode = activeMode;
  const matches =
    word && mode === "matching" ? matchingSet(word, matchPool) : [];
  function begin(queue: Word[], initial = false, forcedMode?: ExerciseMode) {
    if (initial) {
      setInitialSize(queue.length);
      track("study_start");
      if (queue.length > 0) {
        const attemptId = createAttemptId("vocab");
        practiceAttemptIdRef.current = attemptId;
        const lessonScope =
          chosen?.slug ?? (reviewOnly ? "review" : personal ?? "study");
        trackLummeoEvent(
          {
            name: "vocabulary_practice_started",
            props: {
              lesson_id: lessonScope,
              level: queue[0]?.level ?? "A1",
              mode: selectedMode,
              total: queue.length,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `vocab_start:${attemptId}` },
        );
      }
    }
    setRemaining(queue);
    setFeedback(null);
    setError(null);
    lastEvent.current = null;
    startedAt.current = readEventClock();
    if (!queue.length) {
      setStage("done");
      return;
    }
    const target = queue[0];
    const nextPool = hasSelection
      ? pool
      : pool.filter((w) => w.lektion === target.lektion);
    const groupPool = queue.filter((w) => nextPool.some((p) => p.id === w.id));
    const requested =
      forcedMode ??
      (selectedMode === "auto"
        ? guidedMode(
            target,
            nextPool,
            states[target.id]?.box ?? 1,
            (retries.current[target.id] ?? 0) > 0,
            firstAttempts(attempts).length,
          )
        : selectedMode);
    const chosenMode = supportsMode(
      target,
      requested === "matching" ? groupPool : nextPool,
      requested,
    )
      ? requested
      : "typing";
    setActiveMode(chosenMode);
    const candidates =
      chosenMode === "matching" ? matchingSet(target, groupPool) : [target];
    const newCards = (
      initial && selectedMode === "auto" ? queue : candidates
    ).filter((w) => !states[w.id] && !shown.current.has(w.id));
    setIntroductions(newCards);
    setIntroTotal(newCards.length);
    setStage(newCards.length ? "intro" : "exercise");
  }
  useEffect(() => {
    if (
      (!resume &&
        (
          performance.getEntriesByType("navigation")[0] as
            PerformanceNavigationTiming | undefined
        )?.type !== "reload") ||
      restored.current ||
      !catalog ||
      status !== "ready" ||
      !hydrated
    )
      return;
    restored.current = true;
    const draft = useJourney.getState().draft;
    if (
      !resumable(draft, catalog.user?.id ?? "guest", new Date(now)) ||
      !draft ||
      draft.href !== sessionPath
    )
      return;
    const byId = new Map(pool.map((w) => [w.id, w]));
    if (
      [
        ...draft.remaining,
        ...draft.introductions,
        ...draft.attempts.map((a) => a.id),
      ].some((id) => !byId.has(id))
    )
      return;
    introductoryStarted.current = true;
    void Promise.resolve().then(() => {
      setRepairSession(draft.repair);
      setInitialSize(draft.initialSize);
      setIntroTotal(draft.introTotal);
      setRemaining(draft.remaining.map((id) => byId.get(id)!));
      setIntroductions(draft.introductions.map((id) => byId.get(id)!));
      setActiveMode(draft.activeMode);
      setSelectedMode(draft.selectedMode);
      setAttempts(
        draft.attempts.map((a) => ({
          word: byId.get(a.id)!,
          result: a.result,
        })),
      );
      setFeedback(draft.feedback);
      setAssistedFeedback(draft.assisted_feedback ?? false);
      shown.current = new Set(draft.shown);
      retries.current = draft.retries;
      reinforced.current = new Set(draft.reinforced);
      startedAt.current = readEventClock();
      setStage(draft.pending ? "exercise" : draft.stage);
      if (draft.pending && byId.has(draft.pending.word_id)) {
        setRetry({
          word: byId.get(draft.pending.word_id)!,
          event: draft.pending,
        });
        setError("saveError");
      }
    });
  });
  useEffect(() => {
    if (!catalog || !hydrated || stage === "setup") return;
    try {
      if (stage === "done") {
        const current = useJourney.getState().draft;
        if (current?.scope === (catalog.user?.id ?? "guest"))
          useJourney.getState().setDraft(null);
        return;
      }
      useJourney.getState().setDraft({
        scope: catalog.user?.id ?? "guest",
        day: tashkentDay(new Date(now)),
        href: sessionPath,
        stage,
        practice: ungraded,
        repair: repairSession,
        remaining: remaining.map((w) => w.id),
        introductions: introductions.map((w) => w.id),
        initialSize,
        introTotal,
        activeMode,
        selectedMode,
        attempts: attempts.map((a) => ({ id: a.word.id, result: a.result })),
        feedback,
        assisted_feedback: assistedFeedback,
        shown: [...shown.current],
        retries: { ...retries.current },
        reinforced: [...reinforced.current],
        pending: retry?.event ?? (busy ? lastEvent.current : null),
      });
    } catch {
      /* Completed answer persistence is independent from optional resume storage. */
    }
  }, [
    catalog,
    hydrated,
    stage,
    now,
    sessionPath,
    remaining,
    introductions,
    initialSize,
    introTotal,
    activeMode,
    selectedMode,
    attempts,
    feedback,
    assistedFeedback,
    retry,
    busy,
    ungraded,
    repairSession,
  ]);
  useEffect(() => {
    if (
      (introductory || startImmediately) &&
      !resume &&
      hydrated &&
      status === "ready" &&
      catalog &&
      !introductoryStarted.current
    ) {
      introductoryStarted.current = true;
      const next = planned.slice(0, introductory ? 5 : sessionSize);
      if (next.length) void Promise.resolve().then(() => begin(next, true));
    }
  });
  const gradedAttempts = firstAttempts(attempts);
  const success = gradedAttempts.filter((a) => a.result.correct).length;
  useEffect(() => {
    if (stage === "done" && attempts.length) {
      track("study_complete");
      if (!error && !retry && !busy) {
        const attemptId =
          practiceAttemptIdRef.current || createAttemptId("vocab");
        practiceAttemptIdRef.current = attemptId;
        const lessonScope =
          chosen?.slug ?? (reviewOnly ? "review" : personal ?? "study");
        const score = gradedAttempts.length
          ? Math.round((success / gradedAttempts.length) * 100)
          : 100;
        trackLummeoEvent(
          {
            name: "vocabulary_practice_completed",
            props: {
              lesson_id: lessonScope,
              level: attempts[0]?.word.level ?? "A1",
              mode: selectedMode,
              score,
              correct: success,
              total: gradedAttempts.length,
              attempt_id: attemptId,
            },
          },
          { idempotencyKey: `vocab_done:${attemptId}` },
        );
      }
    }
    if (introductory && stage === "done" && attempts.length) {
      try {
        useOnboarding.getState().completeLesson();
      } catch {
        /* Account reviews remain persisted if browser preferences are unavailable. */
      }
    }
  }, [
    introductory,
    stage,
    attempts,
    error,
    retry,
    busy,
    chosen?.slug,
    reviewOnly,
    personal,
    selectedMode,
    gradedAttempts.length,
    success,
  ]);
  useEffect(() => {
    if (stage !== "done" || selectedMode === "auto" || !gradedAttempts.length)
      return;
    try {
      const key = recordKey(catalog?.user?.id ?? "guest");
      const records = readRecords(localStorage.getItem(key));
      localStorage.setItem(
        key,
        JSON.stringify(
          saveBest(records, selectedMode, {
            correct: success,
            total: gradedAttempts.length,
          }),
        ),
      );
      window.dispatchEvent(new Event("game-record"));
    } catch {
      /* A record is optional; restricted storage never blocks study. */
    }
  }, [stage, selectedMode, success, gradedAttempts.length, catalog?.user?.id]);
  if (!catalog || status !== "ready")
    return (
      <Shell>
        <LoadingOrEmpty />
      </Shell>
    );
  async function record(
    target: Word,
    answer: string,
    exerciseMode: ExerciseMode,
    existing?: ReviewEvent,
    assisted = false,
  ): Promise<AnswerResult | null> {
    if (lock.current || !catalog) return null;
    lock.current = true;
    setBusy(true);
    setError(null);
    const event = existing ??
      lastEvent.current ?? {
        id: crypto.randomUUID(),
        word_id: target.id,
        mode: exerciseMode,
        answer,
        response_ms: Math.min(
          120000,
          Math.max(0, Math.round(readEventClock() - startedAt.current)),
        ),
        created_at: new Date().toISOString(),
        typing_mode: catalog.settings.typing_mode,
        scheduler_version: "sm2-v1" as const,
        assisted,
      };
    lastEvent.current = event;
    try {
      const alreadyGraded = attempts.some(
        (attempt) => attempt.word.id === target.id,
      );
      const result =
        alreadyGraded || ungraded
          ? evaluate(
              target,
              exerciseMode,
              event.answer,
              catalog.settings.typing_mode,
            )
          : await save(target, event);
      track("answer_submitted");
      setAttempts((previous) => [...previous, { word: target, result }]);
      setRetry(null);
      if (exerciseMode === "matching" && result.correct) {
        const solved = new Set([
          ...attempts.filter((a) => a.result.correct).map((a) => a.word.id),
          target.id,
        ]);
        if (matches.length === 6 && matches.every((w) => solved.has(w.id)))
          begin(
            remaining.filter(
              (w) => !matches.some((match) => match.id === w.id),
            ),
          );
      }
      lastEvent.current = null;
      return result;
    } catch (cause) {
      const code =
        cause instanceof Error && cause.message === "dailyLimit"
          ? "dailyLimit"
          : "saveError";
      setError(code);
      trackAnalyticsFailure(
        "vocabulary_practice",
        code === "dailyLimit" ? "review_daily_limit" : "review_save_failed",
        {
          lesson_id:
            chosen?.slug ?? (reviewOnly ? "review" : personal ?? "study"),
        },
      );
      setRetry({ word: target, event });
      return null;
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  async function answer(value: string, assisted = false) {
    if (!word || retry) return;
    const result = await record(word, value, mode, undefined, assisted);
    setAssistedFeedback(assisted);
    if (result) {
      setFeedback(result);
      setStage("feedback");
    }
  }
  async function retrySave() {
    if (!retry) return;
    const result = await record(
      retry.word,
      retry.event.answer,
      retry.event.mode,
      retry.event,
    );
    if (result) {
      // A matching retry also re-renders the group so it can be completed using the stored state.
      if (retry.event.mode !== "matching") {
        setFeedback(result);
        setStage("feedback");
      }
    }
  }
  function next() {
    if (!word) return;
    let rest = remaining.slice(1);
    if (feedback && !feedback.correct && (retries.current[word.id] ?? 0) < 2) {
      retries.current[word.id] = (retries.current[word.id] ?? 0) + 1;
      rest = spacedRepair(rest, word);
    }
    if (
      feedback?.correct &&
      states[word.id] &&
      isLeech(states[word.id]) &&
      !reinforced.current.has(word.id) &&
      daily.reviews - daily.new_words < 100
    ) {
      reinforced.current.add(word.id);
      rest.push(word);
    }
    begin(rest);
  }
  const difficult = [
    ...new Map(
      attempts.filter((a) => !a.result.correct).map((a) => [a.word.id, a.word]),
    ).values(),
  ];
  const activeBusy = busy || !!retry;
  if (introductory && stage === "setup" && planned.length)
    return (
      <Shell immersive>
        <section
          role="status"
          aria-label={t("previewHint")}
          className="surface p-6"
        >
          <div
            aria-hidden="true"
            className="h-64 rounded-2xl bg-[var(--surface-blue)]"
          />
        </section>
      </Shell>
    );
  return (
    <Shell immersive={stage !== "setup" && stage !== "done"}>
      {stage === "setup" ? (
        <section className="card-3d p-6 sm:p-8 max-w-2xl mx-auto">
          <p className="text-xs font-bold tracking-widest text-primary uppercase">
            {t("eyebrow")}
          </p>
          <h1 className="mt-3 text-3xl font-extrabold">
            {chosen?.title_uz ??
              (selection.categoryIds.length > 1
                ? nav("combinedTitle", { count: selection.categoryIds.length })
                : article
                  ? article.toUpperCase()
                  : reviewOnly
                    ? nav("review")
                    : t("title"))}
          </h1>
          <p className="mt-3 leading-7 text-[var(--ds-muted)]">
            {t(ungraded ? "practiceOnlyNote" : "sessionIntro")}
          </p>
          <div className="my-6 grid grid-cols-3 gap-3">
            {(["meet", "recall", "strengthen"] as const).map((step, i) => (
              <div
                key={step}
                className="rounded-2xl border border-[var(--border)] bg-[var(--surface-blue)]/60 p-3 sm:p-4 text-center sm:text-left"
              >
                <span className="mb-2 inline-flex size-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-white shadow-xs">
                  {i + 1}
                </span>
                <p className="text-xs font-bold sm:text-sm">
                  {t(`steps.${step}`)}
                </p>
              </div>
            ))}
          </div>
          {pool.length ? (
            <>
              <fieldset className="mb-6">
                <legend className="mb-3 text-sm font-extrabold">
                  {t("sessionSize")}
                </legend>
                <div className="grid grid-cols-3 gap-3">
                  {[5, 10, 20].map((count) => (
                    <button
                      key={count}
                      type="button"
                      aria-pressed={sessionSize === count}
                      onClick={() => setSessionSize(count)}
                      className={`btn-3d ${sessionSize === count ? "btn-3d-primary" : "btn-3d-secondary"} min-h-12 text-sm font-bold tabular-nums`}
                    >
                      {t("sizeWords", { count })}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label
                htmlFor="mode"
                className="mt-6 mb-2 block text-sm font-extrabold"
              >
                {t("mode")}
              </label>
              <select
                id="mode"
                value={selectedMode}
                onChange={(event) =>
                  setSelectedMode(event.target.value as ExerciseMode | "auto")
                }
                className="min-h-12 w-full rounded-2xl border-2 border-[var(--border)] bg-[var(--card)] p-3 text-sm font-medium focus:border-primary focus:outline-none"
              >
                <option value="auto">{t("auto")}</option>
                {modes.map((value) => (
                  <option
                    key={value}
                    value={value}
                    disabled={
                      !queue.some((w) =>
                        supportsMode(
                          w,
                          value === "matching"
                            ? queue
                            : category
                              ? pool
                              : pool.filter((p) => p.lektion === w.lektion),
                          value,
                        ),
                      )
                    }
                  >
                    {t(`modes.${value}`)}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs leading-5 text-[var(--ds-muted)]">
                {t(selectedMode === "auto" ? "guidedHint" : "manualHint")}
              </p>
              <p className="mt-4 text-xs font-bold text-[var(--ds-muted)] tabular-nums">
                {t("planned", { count: planned.length })}
              </p>
              <Button
                className="btn-3d btn-3d-primary mt-5 w-full min-h-12 text-base font-extrabold"
                disabled={!planned.length}
                onClick={() => begin(planned, true)}
              >
                {t("start")}
              </Button>
              {!planned.length ? (
                <p role="status" className="mt-4 leading-6 text-slate-600">
                  {t("nothingDue")}
                </p>
              ) : null}
            </>
          ) : (
            <div className="mt-7">
              <LoadingOrEmpty empty />
            </div>
          )}
        </section>
      ) : stage === "done" ? (
        <section className="mx-auto max-w-md py-2">
          <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-[#22C55E]/15 text-[#22C55E]">
            <Icon name="check" className="size-8" />
          </div>
          <h1 className="text-center text-2xl sm:text-3xl font-black text-[var(--text)]">
            {t("complete")}
          </h1>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4 text-center">
              <p className="text-xs font-bold text-[var(--muted)]">
                {t("accuracy")}
              </p>
              <p className="mt-1 text-3xl font-black tabular-nums text-[var(--indigo)]">
                {gradedAttempts.length
                  ? Math.round((success / gradedAttempts.length) * 100)
                  : 0}
                %
              </p>
            </div>
            <div className="rounded-2xl bg-[#4F46E5] p-4 text-center text-white">
              <p className="text-xs font-bold opacity-90">{t("xp")}</p>
              <p className="mt-1 text-3xl font-black tabular-nums">
                +{ungraded ? 0 : success * 10}
              </p>
            </div>
          </div>
          <p className="mt-3 text-center text-xs font-bold text-[var(--muted)] tabular-nums">
            {t("answers", { correct: success, total: gradedAttempts.length })}
          </p>

          {introductory && (!catalog.user || catalog.internal_pilot) ? (
            <div className="mt-4 rounded-2xl border border-[var(--line)] bg-[var(--indigo-soft)] p-4 text-center">
              <p className="text-sm font-bold text-[var(--text)]">
                {t("firstLessonTitle")}
              </p>
              <Link
                href="/login"
                className="mt-3 inline-flex min-h-11 w-full items-center justify-center rounded-xl bg-[#4F46E5] px-4 text-sm font-extrabold text-white"
              >
                {t("saveProgress")}
              </Link>
            </div>
          ) : null}

          {difficult.length ? (
            <div className="mt-5 space-y-2.5">
              <h2 className="text-sm font-extrabold text-[var(--text)]">
                {t("difficult")}
              </h2>
              <ul className="space-y-2">
                {difficult.map((w) => (
                  <li
                    key={w.id}
                    className="flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] px-4 py-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[var(--text)]">
                        <GermanWord word={w} />
                      </p>
                      <p className="text-xs text-[var(--muted)]">
                        {w.translation_uz}
                      </p>
                    </div>
                    <SpeakButton
                      text={`${w.article ? `${w.article} ` : ""}${w.lemma}`}
                      label={`${w.lemma} talaffuzini tinglash`}
                    />
                  </li>
                ))}
              </ul>
              <Button
                variant="primary3d"
                size="lg"
                className="mt-2 w-full"
                onClick={() => {
                  setRepairSession(true);
                  setAttempts([]);
                  shown.current = new Set(difficult.map((w) => w.id));
                  retries.current = {};
                  reinforced.current.clear();
                  setSelectedMode("typing");
                  begin(difficult, true, "typing");
                }}
              >
                {t("retrySet", { count: difficult.length })}
              </Button>
            </div>
          ) : null}

          <div className="mt-5 space-y-2.5">
            {!ungraded &&
            gradedAttempts.length &&
            !difficult.length &&
            !repairSession ? (
              <Button
                variant="outline"
                size="md"
                className="w-full"
                onClick={() => {
                  const words = gradedAttempts.map((a) => a.word);
                  setRepairSession(true);
                  setAttempts([]);
                  shown.current = new Set(words.map((w) => w.id));
                  retries.current = {};
                  reinforced.current.clear();
                  setSelectedMode("typing");
                  begin(words, true, "typing");
                }}
              >
                {t("recallRoundStart")}
              </Button>
            ) : null}
            {!repairSession &&
            !difficult.length &&
            (ungraded
              ? pool
              : buildQueue(
                  pool,
                  states,
                  new Date(now),
                  reviewOnly
                    ? 0
                    : Math.max(
                        0,
                        catalog.settings.daily_goal - daily.new_words,
                      ),
                  Math.max(0, 100 - (daily.reviews - daily.new_words)),
                )
            ).some((w) => !attempts.some((a) => a.word.id === w.id)) ? (
              <Button
                variant="accent3d"
                size="lg"
                className="w-full"
                onClick={() => {
                  const rest = (
                    ungraded
                      ? pool
                      : buildQueue(
                          pool,
                          states,
                          new Date(now),
                          reviewOnly
                            ? 0
                            : Math.max(
                                0,
                                catalog.settings.daily_goal - daily.new_words,
                              ),
                          Math.max(0, 100 - (daily.reviews - daily.new_words)),
                        )
                  )
                    .filter((w) => !attempts.some((a) => a.word.id === w.id))
                    .slice(0, 5);
                  if (rest.length) {
                    setAttempts([]);
                    shown.current.clear();
                    retries.current = {};
                    reinforced.current.clear();
                    begin(rest, true);
                  }
                }}
              >
                {nav("nextFive")}
              </Button>
            ) : null}
            <Link
              className="flex min-h-12 w-full items-center justify-center rounded-2xl border border-[var(--line)] bg-[var(--card)] text-sm font-extrabold text-[var(--text)] hover:border-[#4F46E5] transition-colors"
              href={returnHref}
            >
              {nav("exit")}
            </Link>
          </div>
        </section>
      ) : word ? (
        <section className="mx-auto max-w-xl">
          {ungraded ? (
            <p className="mb-3 rounded-xl border border-[var(--line)] bg-[var(--indigo-soft)] px-4 py-2.5 text-xs font-semibold text-[var(--indigo)]">
              {t("practiceOnlyNote")}
            </p>
          ) : null}
          <div className="mb-5 flex items-center gap-3">
            <button
              onClick={() => setExitOpen(true)}
              aria-label={t("exit")}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--line)] bg-[var(--card)] text-[var(--muted)] hover:border-[#4F46E5] hover:text-[var(--text)] transition-colors"
            >
              <Icon name="close" className="size-4" />
            </button>
            <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-[var(--track)]">
              <div
                role="progressbar"
                aria-label={t("sessionProgress")}
                aria-valuemin={0}
                aria-valuemax={Math.max(
                  1,
                  stage === "intro" ? introTotal : initialSize,
                )}
                aria-valuenow={
                  stage === "intro"
                    ? introTotal - introductions.length + 1
                    : gradedAttempts.length
                }
                style={{
                  width: `${Math.min(
                    100,
                    Math.round(
                      ((stage === "intro"
                        ? introTotal - introductions.length + 1
                        : gradedAttempts.length) /
                        Math.max(
                          1,
                          stage === "intro" ? introTotal : initialSize,
                        )) *
                        100,
                    ),
                  )}%`,
                }}
                className="h-full rounded-full bg-[#4F46E5] transition-all duration-300"
              />
            </div>
            <span className="shrink-0 text-xs font-black tabular-nums text-[var(--muted)]">
              {stage === "intro"
                ? `${introTotal - introductions.length + 1} / ${introTotal}`
                : `${gradedAttempts.length} / ${initialSize}`}
            </span>
          </div>
          {attempts.filter((a) => a.word.id === word.id).length >
          (stage === "feedback" ? 1 : 0) ? (
            <p className="mb-4 rounded-xl bg-[var(--surface-blue)] p-4 text-xs leading-5 text-primary">
              {t("repairNote")}
            </p>
          ) : null}
          {states[word.id] && isLeech(states[word.id]) ? (
            <p className="mb-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-950">
              {t("leech")}
            </p>
          ) : null}
          {error ? (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900"
            >
              <p>{t(error === "dailyLimit" ? "dailyLimit" : "saveError")}</p>
              {error !== "dailyLimit" ? (
                <Button
                  variant="outline"
                  className="mt-3"
                  disabled={busy}
                  onClick={() => void retrySave()}
                >
                  {t("retry")}
                </Button>
              ) : (
                <Link
                  href="/"
                  className="mt-3 inline-flex items-center underline"
                >
                  {t("home")}
                </Link>
              )}
            </div>
          ) : null}
          {stage === "intro" ? (
            <>
              <WordCard
                word={introductions[0] ?? word}
                autoPlay={catalog.settings.autoplay}
              />
              <Button
                variant="primary3d"
                size="lg"
                className="mt-4 w-full"
                data-testid="preview-next"
                onClick={() => {
                  startedAt.current = readEventClock();
                  if (introductions[0]) shown.current.add(introductions[0].id);
                  const rest = introductions.slice(1);
                  setIntroductions(rest);
                  if (!rest.length) setStage("exercise");
                }}
              >
                {t(
                  selectedMode === "auto"
                    ? introductions.length > 1
                      ? "previewNext"
                      : "previewDone"
                    : "practice",
                )}
              </Button>
            </>
          ) : stage === "feedback" && feedback ? (
            <div
              role="status"
              className={`rounded-[24px] border-2 p-6 sm:p-8 shadow-sm ${
                feedback.correct
                  ? "border-[#22C55E]/40 bg-[#22C55E]/10"
                  : feedback.score === 0.5
                    ? "border-[#F59E0B]/40 bg-[#F59E0B]/10"
                    : "border-[#F43F5E]/40 bg-[#F43F5E]/10"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className={`grid size-10 shrink-0 place-items-center rounded-full text-lg font-black text-white ${
                    feedback.correct
                      ? "bg-[#22C55E]"
                      : feedback.score === 0.5
                        ? "bg-[#F59E0B]"
                        : "bg-[#F43F5E]"
                  }`}
                >
                  {feedback.correct ? "✓" : feedback.score === 0.5 ? "~" : "✕"}
                </span>
                <div>
                  <h2
                    className={`text-2xl font-black ${
                      feedback.correct
                        ? "text-[#15803D] dark:text-[#4ADE80]"
                        : feedback.score === 0.5
                          ? "text-[#B45309] dark:text-[#FBBF24]"
                          : "text-[#BE123C] dark:text-[#FB7185]"
                    }`}
                  >
                    {t(
                      feedback.correct
                        ? "correct"
                        : feedback.score === 0.5
                          ? "almost"
                          : "incorrect",
                    )}
                  </h2>
                  <p className="text-xs font-semibold text-[var(--muted)]">
                    {t(
                      feedback.correct
                        ? ungraded
                          ? "practiceCorrectReason"
                          : "correctReason"
                        : "repairReason",
                    )}
                  </p>
                </div>
              </div>

              {assistedFeedback ? (
                <p className="mt-3 text-sm font-medium text-[var(--muted)]">
                  {t("assistedNote")}
                </p>
              ) : null}
              {feedback.issues.map((issue) => (
                <p
                  key={issue}
                  className="mt-3 text-sm leading-6 text-[var(--text)]"
                >
                  {t(`issues.${issue}`)}
                </p>
              ))}

              <div className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--card)] p-4">
                <div className="min-w-0">
                  <p className="text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
                    {t("correctAnswer")}
                  </p>
                  <p className="mt-1 break-words text-xl font-black text-[var(--text)]">
                    {feedback.expected}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[var(--muted)]">
                    {word.translation_uz}
                  </p>
                </div>
                <SpeakButton
                  text={feedback.expected}
                  label="To‘g‘ri talaffuzni tinglash"
                />
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={next}
                className={`mt-6 flex min-h-14 w-full items-center justify-center rounded-2xl px-5 text-base font-black text-white shadow-sm transition active:translate-y-0.5 disabled:opacity-50 ${
                  feedback.correct
                    ? "bg-[#22C55E] hover:bg-[#16A34A]"
                    : feedback.score === 0.5
                      ? "bg-[#F59E0B] hover:bg-[#D97706] text-[#111827]"
                      : "bg-[#F43F5E] hover:bg-[#E11D48]"
                }`}
              >
                {t("next")}
              </button>
            </div>
          ) : mode === "matching" ? (
            <Matching
              key={`${word.id}-matching`}
              words={matches}
              busy={activeBusy}
              onAttempt={async (target, value) => {
                const result = await record(target, value, "matching");
                return result?.correct ?? false;
              }}
              matched={attempts
                .filter((a) => a.result.correct)
                .map((a) => a.word.id)
                .filter((id) => matches.some((w) => w.id === id))}
            />
          ) : (
            <Exercise
              key={`${word.id}-${mode}`}
              word={word}
              pool={categoryPool}
              mode={mode}
              busy={activeBusy}
              onAnswer={(value, assisted) => void answer(value, assisted)}
            />
          )}
        </section>
      ) : null}
      {exitOpen ? (
        <ExitPrompt
          practiceOnly={ungraded}
          href={returnHref}
          pending={busy || !!retry}
          onClose={() => setExitOpen(false)}
        />
      ) : null}
    </Shell>
  );
}
