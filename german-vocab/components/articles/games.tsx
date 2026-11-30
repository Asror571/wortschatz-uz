"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Icon } from "@/components/design/icon";
import { useTranslations } from "next-intl";
import { z } from "zod";
import { Shell } from "@/components/learning/shell";
import { Button } from "@/components/ui/button";
import { AudioPlayer } from "@/components/audio/player";
import { GermanWord } from "@/components/learning/word-card";
import { useArticles } from "./use-articles";
import { ArticleBadge, ARTICLE_STYLE, RuleCards, RuleCard } from "./rules";
import {
  articleScore,
  gameWords,
  ruleFor,
  MEMORY_MS,
  SPRINT_MS,
} from "@/lib/articles/core";
import {
  playSuccessChime,
  playErrorBoop,
  playTactileClick,
  triggerHaptic,
} from "@/lib/ui/feedback";
import { fireConfetti } from "@/lib/ui/confetti";
import {
  gameSchema,
  type GameMode,
  type ArticleGame,
  type ArticleEvent,
  type Article,
  type ArticleRule,
} from "@/lib/articles/schema";
import { readEventClock } from "@/lib/learning/clock";
import type { Word } from "@/lib/learning/schema";
type Attempt = { word: Word; correct: boolean; answer: Article };
const learningGameModes: GameMode[] = [
  "article_memory",
  "article_suffix",
  "article_baskets",
  "article_sprint",
];
export function ArticleGames() {
  const t = useTranslations("Articles");
  const { data, status, refresh, states, daily, save, now } = useArticles();
  const [game, setGame] = useState<ArticleGame | null>(null);
  const [attempts, setAttempts] = useState<Attempt[]>([]);
  const [feedback, setFeedback] = useState<{
    word: Word;
    correct: boolean;
    bonus: number;
    rule: ArticleRule | null;
  } | null>(null);
  const [clock, setClock] = useState(0);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [revealUntil, setRevealUntil] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);
  const [ended, setEnded] = useState(false);
  const pending = useRef<{ word: Word; event: ArticleEvent } | null>(null);
  const lock = useRef(false);
  const shownAt = useRef(0);
  const ticking =
    !!game &&
    !ended &&
    !game.finished_at &&
    (deadline === null || clock < deadline);
  useEffect(() => {
    if (!ticking) return;
    const timer = setInterval(() => setClock(readEventClock()), 100);
    return () => clearInterval(timer);
  }, [ticking]);
  const words = data?.words ?? [];
  const current = game
    ? words.find(
        (word) =>
          word.id === game.word_ids[game.current_index % game.word_ids.length],
      )
    : undefined;
  const expired = !!game && deadline !== null && clock >= deadline;
  const complete =
    !!game && (ended || (!!game.finished_at && !feedback) || expired);
  const revealing =
    !!game &&
    game.mode === "article_memory" &&
    !feedback &&
    clock < revealUntil;
  async function start(mode: GameMode) {
    if (!data || lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(false);
    try {
      let value: ArticleGame;
      let remaining: number | null = null;
      if (data.user_id) {
        const response = await fetch("/api/articles/start", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mode }),
        });
        if (!response.ok) throw new Error("start");
        const parsed = z
          .object({ game: gameSchema, remaining_ms: z.number().nullable() })
          .parse(await response.json());
        value = parsed.game;
        remaining = parsed.remaining_ms;
      } else {
        const pool = gameWords(
          mode,
          words,
          states,
          data.rules,
          data.links,
          new Date(now),
          Math.max(0, data.goal - daily.new_words),
          Math.max(0, 100 - (daily.reviews - daily.new_words)),
        );
        if (!pool.length) throw new Error("empty");
        const time = new Date();
        value = {
          id: crypto.randomUUID(),
          mode,
          word_ids: pool.map((w) => w.id),
          current_index: 0,
          started_at: time.toISOString(),
          ends_at:
            mode === "article_sprint"
              ? new Date(time.getTime() + SPRINT_MS).toISOString()
              : null,
          reveal_until:
            mode === "article_memory"
              ? new Date(time.getTime() + MEMORY_MS).toISOString()
              : null,
          finished_at: null,
          correct_streak: 0,
          correct_count: 0,
          answer_count: 0,
          xp: 0,
          revision: 0,
        };
        remaining = mode === "article_sprint" ? SPRINT_MS : null;
      }
      const time = readEventClock();
      setClock(time);
      setDeadline(remaining === null ? null : time + remaining);
      setRevealUntil(time + (mode === "article_memory" ? MEMORY_MS : 0));
      shownAt.current = time;
      setGame(value);
      setAttempts([]);
      setFeedback(null);
      setEnded(false);
      pending.current = null;
    } catch {
      setError(true);
    } finally {
      setBusy(false);
      lock.current = false;
    }
  }
  async function answer(article: Article, retry = false) {
    if (
      !game ||
      !current ||
      lock.current ||
      (!retry && (feedback || revealing || complete))
    )
      return;
    if (deadline !== null && readEventClock() >= deadline) {
      setEnded(true);
      return;
    }
    lock.current = true;
    setBusy(true);
    setError(false);
    const word = retry && pending.current ? pending.current.word : current;
    const event =
      retry && pending.current
        ? pending.current.event
        : {
            id: crypto.randomUUID(),
            word_id: word.id,
            mode: game.mode,
            answer: article,
            response_ms: Math.min(
              120000,
              Math.max(0, Math.round(readEventClock() - shownAt.current)),
            ),
            created_at: new Date().toISOString(),
          };
    pending.current = { word, event };
    try {
      const result = await save(word, event, game);
      if (
        result.status === "expired" ||
        result.status === "daily_limit" ||
        result.status === "unavailable" ||
        result.status === "invalid"
      ) {
        setEnded(true);
        pending.current = null;
        return;
      }
      if (result.status === "revealing") {
        setRevealUntil(readEventClock() + MEMORY_MS);
        pending.current = null;
        return;
      }
      if (result.status === "conflict") throw new Error("conflict");
      if (result.status !== "saved" && result.status !== "duplicate")
        throw new Error("save");
      const correct = result.correct ?? false;
      const score = articleScore(game.correct_streak, correct, game.mode);
      if (correct) {
        playSuccessChime();
        if (score.streak >= 2) fireConfetti(1200);
      } else {
        playErrorBoop();
      }
      const next: ArticleGame =
        "game" in result && result.game
          ? result.game
          : {
              ...game,
              current_index: game.current_index + 1,
              correct_streak: score.streak,
              correct_count: game.correct_count + (correct ? 1 : 0),
              answer_count: game.answer_count + 1,
              xp: game.xp + score.xp,
              revision: game.revision + 1,
              finished_at:
                game.mode !== "article_sprint" &&
                game.current_index + 1 >= game.word_ids.length
                  ? new Date().toISOString()
                  : null,
            };
      setGame(next);
      setAttempts((previous) => [
        ...previous,
        { word, correct, answer: event.answer },
      ]);
      setFeedback({
        word,
        correct,
        bonus: "bonus" in result ? (result.bonus ?? 0) : score.bonus,
        rule:
          "rule" in result
            ? (result.rule ?? null)
            : ruleFor(word, data?.rules ?? [], data?.links ?? []),
      });
      pending.current = null;
    } catch {
      setError(true);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  }
  function next() {
    setFeedback(null);
    const time = readEventClock();
    shownAt.current = time;
    setRevealUntil(game?.mode === "article_memory" ? time + MEMORY_MS : 0);
    setClock(time);
  }
  const wrong = [
    ...new Map(
      attempts.filter((a) => !a.correct).map((a) => [a.word.id, a.word]),
    ).values(),
  ];
  return (
    <Shell>
      {!game ? (
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="size-2 rounded-full bg-primary animate-ping" />
              <p className="text-[11px] font-black uppercase tracking-wider text-primary">
                • ARTIKLLAR MARKAZI · DER · DIE · DAS
              </p>
            </div>
            <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl text-[var(--text)]">
              Artikllar qoidalari va o‘yinlari
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--muted)]">
              Nemis tilida har bir ot o‘z artikliga ega. Ranglar va so‘z qo‘shimchalari
              yordamida artikllarni hech qachon unutmang!
            </p>
          </div>

          {/* 3 BIG COLORED 3D ARTICLE CARDS (Figma Part 3.4) */}
          <div className="grid gap-4 sm:grid-cols-3">
            {/* der card */}
            <div className="card-3d p-5 rounded-2xl border-2 border-[#93C5FD] dark:border-blue-900/60 bg-blue-50/70 dark:bg-blue-950/30 shadow-[0_4px_0_#3B82F6] flex flex-col justify-between">
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[#3B82F6] text-white font-black text-lg shadow-xs">
                  der
                </span>
                <h3 className="mt-3 text-base font-black text-blue-950 dark:text-blue-200">
                  Erkak jinsi (Maskulin)
                </h3>
                <p className="mt-1 text-xs text-blue-800 dark:text-blue-300">
                  Rang kodi: <strong className="font-black text-[#3B82F6]">Ko‘k</strong>
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-blue-200 dark:border-blue-900/50">
                <span className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                  Qo‘shimcha qoidalari:
                </span>
                <p className="text-xs font-bold text-blue-900 dark:text-blue-200 mt-1">
                  -er, -ling, -or, -ist, -ant
                </p>
              </div>
            </div>

            {/* die card */}
            <div className="card-3d p-5 rounded-2xl border-2 border-[#FDA4AF] dark:border-rose-900/60 bg-rose-50/70 dark:bg-rose-950/30 shadow-[0_4px_0_#F43F5E] flex flex-col justify-between">
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[#F43F5E] text-white font-black text-lg shadow-xs">
                  die
                </span>
                <h3 className="mt-3 text-base font-black text-rose-950 dark:text-rose-200">
                  Ayol jinsi (Feminin)
                </h3>
                <p className="mt-1 text-xs text-rose-800 dark:text-rose-300">
                  Rang kodi: <strong className="font-black text-[#F43F5E]">Marjon qizil</strong>
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-rose-200 dark:border-rose-900/50">
                <span className="text-[10px] font-black uppercase tracking-wider text-rose-600 dark:text-rose-400">
                  Qo‘shimcha qoidalari:
                </span>
                <p className="text-xs font-bold text-rose-900 dark:text-rose-200 mt-1">
                  -ung, -heit, -keit, -schaft, -ei, -tät
                </p>
              </div>
            </div>

            {/* das card */}
            <div className="card-3d p-5 rounded-2xl border-2 border-[#86EFAC] dark:border-emerald-900/60 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-[0_4px_0_#22C55E] flex flex-col justify-between">
              <div>
                <span className="inline-flex size-11 items-center justify-center rounded-xl bg-[#22C55E] text-white font-black text-lg shadow-xs">
                  das
                </span>
                <h3 className="mt-3 text-base font-black text-emerald-950 dark:text-emerald-200">
                  O‘rta jins (Neutral)
                </h3>
                <p className="mt-1 text-xs text-emerald-800 dark:text-emerald-300">
                  Rang kodi: <strong className="font-black text-[#22C55E]">Yashil</strong>
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-emerald-200 dark:border-emerald-900/50">
                <span className="text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Qo‘shimcha qoidalari:
                </span>
                <p className="text-xs font-bold text-emerald-900 dark:text-emerald-200 mt-1">
                  -chen, -lein, -ment, -tum, -um
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : null}
      {status === "loading" ? (
        <p role="status" className="mt-6">
          {t("loading")}
        </p>
      ) : status === "failed" ? (
        <div role="status" className="mt-6 rounded-xl border border-border p-5">
          <p>{t("unavailable")}</p>
          <Button className="mt-4" onClick={() => void refresh()}>
            {t("retry")}
          </Button>
        </div>
      ) : !game ? (
        <>
          <p className="mt-5 text-sm text-slate-600">
            {t("due", {
              count: Object.values(states).filter(
                (state) => Date.parse(state.due_at) <= now,
              ).length,
            })}
          </p>
          {error ? (
            <p role="alert" className="mt-5 text-red-800">
              {t("saveError")}
            </p>
          ) : null}
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-blue)] p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-primary">
              <Icon name="spark" className="size-4" />
              {t("recommended")}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              {t("recommendedDetail")}
            </p>
          </div>
          <div className="mt-6 grid gap-5 min-[560px]:grid-cols-2">
            {learningGameModes.map((mode, index) => {
              const available = data
                ? gameWords(
                    mode,
                    words,
                    states,
                    data.rules,
                    data.links,
                    new Date(now),
                    Math.max(0, data.goal - daily.new_words),
                    Math.max(0, 100 - (daily.reviews - daily.new_words)),
                  ).length
                : 0;
              return (
                <article
                  key={mode}
                  className="card-3d card-3d-interactive relative overflow-hidden p-6 rounded-2xl border border-[var(--border)] bg-[var(--card)] shadow-xs flex flex-col justify-between"
                >
                  <div>
                    <div className="mb-5 flex items-center justify-between">
                      <span
                        className={`flex size-14 items-center justify-center rounded-2xl shadow-xs ${index === 0 ? "bg-[var(--surface-blue)] text-primary" : index === 1 ? "bg-amber-500/15 text-amber-600 dark:text-amber-400" : index === 2 ? "bg-emerald-500/15 text-emerald-600" : "bg-rose-500/15 text-rose-600"}`}
                      >
                        <Icon
                          name={
                            index === 0
                              ? "cards"
                              : index === 1
                                ? "search"
                                : index === 2
                                  ? "grid"
                                  : "clock"
                          }
                          className="size-7"
                        />
                      </span>
                      <span className="rounded-full bg-[var(--surface-blue)] px-3 py-1 text-[10px] font-black uppercase text-primary">
                        {t(`skills.${mode}`)}
                      </span>
                    </div>
                    <h2 className="text-xl font-black text-[var(--text)] tracking-tight">
                      {t(`names.${mode}`)}
                    </h2>
                    <p className="mt-2 text-xs leading-5 text-[var(--muted)]">
                      {t(`descriptions.${mode}`)}
                    </p>
                    <p className="mt-3 text-[11px] font-extrabold tracking-wide text-primary">
                      {t(`pace.${mode}`)}
                    </p>
                  </div>

                  <div className="mt-6">
                    <button
                      type="button"
                      className="btn-3d btn-3d-primary w-full min-h-[46px] text-xs font-black text-white shadow-[0_3px_0_var(--primary-edge)] flex items-center justify-center gap-2"
                      disabled={!available || busy}
                      onClick={() => void start(mode)}
                    >
                      <span>{t("start")}</span>
                      <Icon name="arrow" className="size-3.5" />
                    </button>
                    {!available ? (
                      <p className="mt-2 text-xs text-[var(--muted)]">
                        {t(
                          mode === "article_baskets"
                            ? "needTen"
                            : mode === "article_suffix"
                              ? "needRules"
                              : "empty",
                        )}
                      </p>
                    ) : null}
                  </div>
                </article>
              );
            })}
          </div>
          <div id="rules" className="scroll-mt-5">
            <RuleCards rules={data?.rules ?? []} />
          </div>
        </>
      ) : complete && !busy ? (
        <section className="mt-7">
          <h2 className="text-2xl font-bold">{t("complete")}</h2>
          {error ? (
            <p role="alert" className="mt-4 text-red-800">
              {t("unsaved")}
            </p>
          ) : null}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="rounded-xl border border-border bg-white p-5">
              <p className="text-sm text-slate-600">{t("accuracy")}</p>
              <p className="mt-2 text-3xl font-bold">
                {game.answer_count
                  ? Math.round((game.correct_count / game.answer_count) * 100)
                  : 0}
                %
              </p>
            </div>
            <div className="rounded-xl bg-primary p-5 text-white">
              <p className="text-sm">{t("xp")}</p>
              <p className="mt-2 text-3xl font-bold">+{game.xp}</p>
            </div>
          </div>
          <p className="mt-4 text-sm text-slate-600">
            {t("answers", {
              correct: game.correct_count,
              total: game.answer_count,
            })}
          </p>
          {wrong.length ? (
            <>
              <h3 className="mt-7 font-bold">{t("wrongWords")}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                {t("srsNote")}
              </p>
              <ul className="mt-4 space-y-3">
                {wrong.map((word) => (
                  <li
                    key={word.id}
                    className="rounded-xl border border-border bg-white p-4"
                  >
                    <p className="font-semibold">
                      <GermanWord word={word} />
                    </p>
                    <p className="mt-2 text-sm text-slate-600">
                      {word.translation_uz}
                    </p>
                  </li>
                ))}
              </ul>
            </>
          ) : null}
          <Button
            className="mt-6 w-full"
            onClick={() => {
              setGame(null);
              setEnded(false);
              setError(false);
              void refresh();
            }}
          >
            {t("back")}
          </Button>
        </section>
      ) : game && current ? (
        <section className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center justify-between gap-3">
            <Link
              href="/articles"
              onClick={(event) => {
                event.preventDefault();
                setGame(null);
                setFeedback(null);
                setEnded(false);
                void refresh();
              }}
              aria-label={t("exit")}
              className="inline-flex size-11 items-center justify-center rounded-xl border border-border bg-[var(--ds-surface)] text-[var(--ds-muted)] shadow-xs transition-colors hover:border-primary"
            >
              <Icon name="close" />
            </Link>
            <div className="flex items-center gap-2">
              {game.correct_streak >= 2 ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-xs font-black text-amber-600 dark:text-amber-400 tabular-nums shadow-xs">
                  ⚡ {game.correct_streak}x COMBO!
                </span>
              ) : null}
              <span className="text-xs font-bold text-primary tabular-nums">
                {t("roundCorrect", { count: game.correct_count })}
              </span>
            </div>
          </div>
          <progress
            className="mb-5 h-2 w-full"
            aria-label={t("roundProgress")}
            max={
              game.mode === "article_sprint" ? SPRINT_MS : game.word_ids.length
            }
            value={
              game.mode === "article_sprint"
                ? Math.max(0, (deadline ?? clock) - clock)
                : game.current_index
            }
          />
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="font-bold">{t(`names.${game.mode}`)}</h2>
            {game.mode === "article_sprint" ? (
              <output
                aria-label={t("timeLeft")}
                className="rounded-full border border-border px-4 py-2 font-bold"
              >
                {Math.max(0, Math.ceil(((deadline ?? clock) - clock) / 1000))} s
              </output>
            ) : (
              <span className="text-sm text-slate-600">
                {Math.min(game.current_index + 1, game.word_ids.length)} /{" "}
                {game.word_ids.length}
              </span>
            )}
          </div>
          {error ? (
            <div
              role="alert"
              className="mb-5 rounded-xl border border-red-300 bg-red-50 p-4 text-red-900"
            >
              <p>{t("saveError")}</p>
              <Button
                variant="outline"
                className="mt-3"
                disabled={busy}
                onClick={() =>
                  void answer(pending.current?.event.answer ?? "der", true)
                }
              >
                {t("retry")}
              </Button>
            </div>
          ) : null}
          {feedback ? (
            <div
              role="status"
              className="rounded-xl border border-border bg-white p-5"
            >
              <h3
                className={`text-xl font-bold ${feedback.correct ? "text-primary" : "text-red-800"}`}
              >
                {t(feedback.correct ? "correct" : "incorrect")}
              </h3>
              <p className="mt-4 text-2xl font-semibold">
                <GermanWord word={feedback.word} />
              </p>
              <div className="mt-4">
                <AudioPlayer word={feedback.word} />
              </div>
              {feedback.bonus ? (
                <p className="mt-3 font-semibold text-primary">
                  {t("bonus", { xp: feedback.bonus })}
                </p>
              ) : null}
              <p className="mt-3 text-sm text-slate-500">
                {feedback.word.translation_uz}
              </p>
              <p className="mt-3 text-xs leading-5 text-slate-500">
                {t(feedback.correct ? "feedbackCorrect" : "feedbackRepair")}
              </p>
              {feedback.rule ? (
                <div className="mt-4">
                  <RuleCard rule={feedback.rule} />
                  <p className="mt-3 text-sm text-slate-600">
                    {t("ruleCaution")}
                  </p>
                </div>
              ) : null}
              <Button className="mt-5 w-full" onClick={next}>
                {t("next")}
              </Button>
            </div>
          ) : (
            <>
              <article className="word-face p-6 text-center sm:p-10">
                {game.mode === "article_memory" ? (
                  <p className="mb-4 text-sm text-slate-600">
                    {t(revealing ? "remember" : "recall")}
                  </p>
                ) : null}
                {game.mode === "article_memory" ? (
                  <div className="mx-auto mb-5 h-1.5 max-w-32 overflow-hidden rounded-full bg-[var(--surface-blue)]">
                    <div
                      className="h-full rounded-full bg-primary"
                      style={{
                        width: `${revealing ? Math.max(0, ((revealUntil - clock) / MEMORY_MS) * 100) : 0}%`,
                      }}
                    />
                  </div>
                ) : null}
                {revealing && current.article ? (
                  <p className="mb-2 text-2xl">
                    <ArticleBadge article={current.article} />
                  </p>
                ) : null}
                <p className="break-words text-3xl font-bold">
                  {game.mode === "article_suffix" ? (
                    <SuffixWord
                      word={current}
                      pattern={
                        ruleFor(
                          current,
                          data?.rules.filter((r) => r.kind === "suffix") ?? [],
                          data?.links ?? [],
                        )?.pattern ?? ""
                      }
                    />
                  ) : (
                    current.lemma
                  )}
                </p>
                <p className="mt-4 text-sm text-slate-600">
                  {current.translation_uz}
                </p>
                {game.mode === "article_suffix" ? (
                  <p className="mt-4 text-sm font-semibold text-primary">
                    {t("suffixHint", {
                      pattern:
                        ruleFor(
                          current,
                          data?.rules.filter(
                            (rule) => rule.kind === "suffix",
                          ) ?? [],
                          data?.links ?? [],
                        )?.pattern ?? "",
                    })}
                  </p>
                ) : null}
              </article>
              <p className="mt-5 text-center text-xs text-slate-500">
                {t(
                  game.mode === "article_baskets"
                    ? "basketInstruction"
                    : "chooseArticle",
                )}
              </p>
              <div className="mt-4 grid grid-cols-3 gap-3 sm:gap-4">
                {(["der", "die", "das"] as const).map((article) => (
                  <div key={article} className="min-w-0">
                    <button
                      aria-label={article}
                      className={`w-full rounded-2xl px-2 py-4 text-xl font-black ${ARTICLE_STYLE[article].button} ${game.mode === "article_baskets" ? "min-h-24" : "min-h-16"} cursor-pointer select-none`}
                      disabled={busy || revealing || error || expired}
                      onClick={() => {
                        playTactileClick();
                        triggerHaptic();
                        void answer(article);
                      }}
                    >
                      <span className="flex items-center justify-center gap-2">
                        <span aria-hidden="true">{ARTICLE_STYLE[article].symbol}</span>
                        <span>{article.toUpperCase()}</span>
                      </span>
                      {game.mode === "article_baskets" ? (
                        <Icon
                          name="grid"
                          className="mx-auto mt-2 size-5 opacity-70"
                        />
                      ) : null}
                    </button>
                    {game.mode === "article_baskets" ? (
                      <ul
                        className="mt-3 space-y-2"
                        aria-label={t("placedBasket", { article })}
                      >
                        {attempts
                          .filter((a) => a.answer === article)
                          .map((a, i) => (
                            <li
                              key={`${a.word.id}-${i}`}
                              className={`break-words rounded-lg border bg-white p-2 text-xs ${a.correct ? "border-[#cfe0d5] text-[#38624c]" : "border-[#e7c9c3] text-[#954c3d]"}`}
                            >
                              {a.correct ? "✓ " : "× "}
                              {a.word.lemma}
                            </li>
                          ))}
                      </ul>
                    ) : null}
                  </div>
                ))}
              </div>
              {revealing ? (
                <p
                  role="status"
                  className="mt-4 text-center text-sm text-slate-600"
                >
                  {t("previewTime")}
                </p>
              ) : null}
            </>
          )}
        </section>
      ) : null}
    </Shell>
  );
}

function SuffixWord({ word, pattern }: { word: Word; pattern: string }) {
  const suffix = pattern.replace(/^-+/u, "");
  if (!suffix || !word.lemma.endsWith(suffix))
    return <span lang="de">{word.lemma}</span>;
  return (
    <span lang="de">
      {word.lemma.slice(0, -suffix.length)}
      <mark className="rounded-md bg-[var(--surface-blue)] px-0.5 text-[var(--primary)]">
        {suffix}
      </mark>
    </span>
  );
}
