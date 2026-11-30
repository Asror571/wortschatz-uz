"use client";
import { GameBest } from "./record";
import { useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { Shell, LoadingOrEmpty } from "@/components/learning/shell";
import { GermanWord, WordCard } from "@/components/learning/word-card";
import { WordPicture } from "@/components/learning/word-picture";
import { Exercise } from "@/components/learning/exercise";
import { Button } from "@/components/ui/button";
import { Icon, type IconName } from "@/components/design/icon";
import {
  practiceModes,
  practiceWords,
  pictureOptions,
  pairDeck,
  isPair,
  type PracticeMode,
  type PairCard,
} from "@/lib/games/core";
import { german, shuffled } from "@/lib/learning/exercises";
import { checkTyping } from "@/lib/typing/check";
import type { Word } from "@/lib/learning/schema";
const icons: Record<PracticeMode, IconName> = {
  picture_choice: "search",
  picture_recall: "book",
  memory_pairs: "cards",
  word_builder: "grid",
  mistake_recall: "repeat",
};
export function PracticeHub() {
  const t = useTranslations("Games");
  const screen = useTranslations("Screens");
  const { catalog, status, states } = useLearning();
  const [stage, setStage] = useState("all");
  const [mode, setMode] = useState<PracticeMode | null>(null);
  const [deck, setDeck] = useState<Word[]>([]);
  const [seed, setSeed] = useState(0);
  const words = catalog?.words ?? [];
  function start(value: PracticeMode) {
    setDeck(
      shuffled(
        practiceWords(
          value,
          shuffled(words),
          states,
          value === "memory_pairs" ? 4 : 5,
        ),
      ),
    );
    setMode(value);
    setSeed((s) => s + 1);
  }
  return (
    <Shell immersive={mode !== null}>
      {mode ? (
        <div className="mx-auto max-w-2xl">
          <div className="mb-4 flex items-center gap-3">
            <button
              aria-label={t("exit")}
              className="btn-press flex size-11 items-center justify-center rounded-xl border border-border bg-[var(--ds-surface)] shadow-xs hover:border-primary transition-all"
              onClick={() => setMode(null)}
            >
              <Icon name="close" />
            </button>
            <div>
              <p className="eyebrow">{t("practiceOnly")}</p>
              <h1 className="mt-1 text-lg font-bold">{t(`names.${mode}`)}</h1>
            </div>
          </div>
          <Practice
            key={seed}
            mode={mode}
            typingMode={catalog?.settings.typing_mode ?? "lenient"}
            words={deck}
            allWords={words}
            onBack={() => setMode(null)}
          />
        </div>
      ) : (
        <>
          <p className="eyebrow">{t("eyebrow")}</p>
          <h1 className="mt-2 text-3xl font-extrabold sm:text-4xl">
            {t("title")}
          </h1>
          <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-500">
            {t("intro")}
          </p>
          {stage === "all" ? (
            <section
              className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
              aria-label={screen("gamesTitle")}
            >
              {(
                [
                  {
                    key: "article",
                    icon: "cards",
                    href: "/articles",
                    ready: words.some((w) => w.article && !w.pl_only),
                  },
                  {
                    key: "matching",
                    icon: "grid",
                    href: "/study/session?mode=matching&practice=1&start=1",
                    ready: words.length >= 6,
                  },
                  {
                    key: "listening",
                    icon: "headphones",
                    href: "/study/session?mode=listening&practice=1&start=1",
                    ready: words.some((w) => w.audio_word_url),
                  },
                  {
                    key: "typing",
                    icon: "book",
                    href: "/study/session?mode=typing&practice=1&start=1",
                    ready: words.length > 0,
                  },
                  {
                    key: "quiz",
                    icon: "spark",
                    href: "/study/session?mode=multiple_choice_de_uz&practice=1&start=1",
                    ready: words.length >= 4,
                  },
                ] as const
              ).map((game) => (
                <article
                  key={game.key}
                  className="card-3d card-3d-interactive flex flex-col gap-4 p-6"
                >
                  <span className="path-icon shadow-xs">
                    <Icon name={game.icon} />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-[var(--ds-muted)]">
                      {screen("level")}
                    </p>
                    <h2 className="mt-2 text-xl font-bold tracking-tight">
                      {screen(game.key)}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-[var(--ds-muted)]">
                      {screen(`${game.key}Detail`)}
                    </p>
                  </div>
                  <GameBest
                    mode={
                      game.key === "quiz" ? "multiple_choice_de_uz" : game.key
                    }
                  />
                  {game.ready ? (
                    <Link className="btn-3d btn-3d-primary mt-auto text-sm font-bold min-h-12 w-full" href={game.href}>
                      {screen("start")}
                      <Icon name="arrow" />
                    </Link>
                  ) : (
                    <>
                      <Button variant="outline" className="mt-auto" disabled>
                        {screen("start")}
                      </Button>
                      <p className="text-xs leading-5 text-[var(--ds-muted)]">
                        {screen(
                          game.key === "listening"
                            ? "audioPending"
                            : "needWords",
                        )}
                      </p>
                    </>
                  )}
                </article>
              ))}
            </section>
          ) : null}
          <div className="mt-6 rounded-2xl border border-[var(--border)] bg-[var(--surface-blue)] p-5">
            <p className="flex items-center gap-2 text-sm font-bold text-primary">
              <Icon name="spark" className="size-4" />
              {t("routeTitle")}
            </p>
            <p className="mt-2 text-sm leading-6 text-[var(--text-secondary)]">
              {t("routeDetail")}
            </p>
          </div>
          <div
            role="group"
            aria-label={t("filterLabel")}
            className="mt-6 flex flex-wrap gap-2"
          >
            {["all", "recognition", "recall", "repair"].map((value) => (
              <button
                key={value}
                aria-pressed={stage === value}
                className={`min-h-11 rounded-full border px-4 text-xs font-bold ${stage === value ? "border-primary bg-primary text-white" : "border-border bg-white text-slate-600"}`}
                onClick={() => setStage(value)}
              >
                {t(`stages.${value}`)}
              </button>
            ))}
          </div>
          {status !== "ready" ? (
            <div className="mt-6">
              <LoadingOrEmpty />
            </div>
          ) : (
            <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {practiceModes
                .filter(
                  (value) =>
                    stage === "all" ||
                    (stage === "recognition"
                      ? ["picture_choice", "memory_pairs"].includes(value)
                      : stage === "recall"
                        ? ["picture_recall", "word_builder"].includes(value)
                        : value === "mistake_recall"),
                )
                .map((value, index) => {
                  const count = practiceWords(value, words, states).length;
                  const available =
                    value === "picture_choice" || value === "memory_pairs"
                      ? count >= 4
                      : count > 0;
                  return (
                    <article
                      id={value}
                      key={value}
                      className="surface scroll-mt-6 flex flex-col p-5"
                    >
                      <div className="mb-5 flex items-center justify-between">
                        <span className="flex size-12 items-center justify-center rounded-2xl bg-[var(--surface-blue)] text-primary">
                          <Icon name={icons[value]} className="size-6" />
                        </span>
                        <span className="text-[10px] font-bold tracking-wider text-slate-500">
                          0{index + 1}
                        </span>
                      </div>
                      <h2 className="text-lg font-bold">
                        {t(`names.${value}`)}
                      </h2>
                      <p className="mt-2 text-xs leading-5 text-slate-500">
                        {t(`instructions.${value}`)}
                      </p>
                      <div className="mt-4 rounded-xl bg-[var(--surface-blue)] p-3">
                        <p className="text-[10px] font-bold tracking-wide text-primary">
                          {t("purpose")}
                        </p>
                        <p className="pb-3 text-xs leading-5 text-slate-600">
                          {t(`benefits.${value}`)}
                        </p>
                      </div>
                      <Button
                        className="mt-5 w-full"
                        disabled={!available}
                        onClick={() => start(value)}
                      >
                        {t("start")}
                      </Button>
                      {!available ? (
                        <p className="mt-3 text-xs leading-5 text-slate-500">
                          {t(
                            value === "mistake_recall"
                              ? "noMistakes"
                              : "needImages",
                          )}
                        </p>
                      ) : null}
                    </article>
                  );
                })}
              <Link
                href="/articles"
                className="surface flex flex-col justify-center bg-[#f4f0e8] p-6"
              >
                <div className="mb-5 flex gap-3 text-xl">
                  <span className="text-blue-800">■</span>
                  <span className="text-red-800">▲</span>
                  <span className="text-green-800">●</span>
                </div>
                <h2 className="text-lg font-bold">{t("articleTitle")}</h2>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {t("articleDetail")}
                </p>
                <span className="mt-5 flex items-center gap-3 text-sm font-bold text-primary">
                  {t("openArticles")}
                  <Icon name="arrow" className="size-4" />
                </span>
              </Link>
            </div>
          )}
          <p className="mt-6 text-xs leading-6 text-slate-500">
            {t("honestNote")}
          </p>
        </>
      )}
    </Shell>
  );
}
function Practice({
  mode,
  words,
  allWords,
  typingMode,
  onBack,
}: {
  mode: PracticeMode;
  words: Word[];
  allWords: Word[];
  typingMode: "strict" | "lenient";
  onBack: () => void;
}) {
  const t = useTranslations("Games");
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<
    { word: Word; correct: boolean; hint: boolean }[]
  >([]);
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    hint: boolean;
  } | null>(null);
  const [hint, setHint] = useState(false);
  const [readyId, setReadyId] = useState<string | null>(null);
  const [pairs] = useState(() => pairDeck(words));
  const [flipped, setFlipped] = useState<string[]>([]);
  const [solved, setSolved] = useState<string[]>([]);
  const [pairTries, setPairTries] = useState(0);
  const [mismatch, setMismatch] = useState(false);
  const word = words[index];
  const complete =
    mode === "memory_pairs"
      ? solved.length === words.length
      : index >= words.length;
  function answer(value: string) {
    if (!word || feedback) return;
    const result = checkTyping(value, word, typingMode);
    setResults((r) => [...r, { word, correct: result.correct && !hint, hint }]);
    setFeedback({ correct: result.correct, hint });
  }
  function flip(card: PairCard) {
    if (
      solved.includes(card.wordId) ||
      flipped.includes(card.id) ||
      flipped.length >= 2
    )
      return;
    const next = [...flipped, card.id];
    setFlipped(next);
    if (next.length === 2) {
      setPairTries((n) => n + 1);
      const first = pairs.find((c) => c.id === next[0])!;
      if (isPair(first, card)) {
        setSolved((s) => [...s, card.wordId]);
        setFlipped([]);
      } else setMismatch(true);
    }
  }
  if (complete)
    return (
      <section className="surface p-6 text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#e9f0d7] text-[#50682c]">
          <Icon name="check" className="size-8" />
        </div>
        <h2 className="text-2xl font-bold">{t("complete")}</h2>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {mode === "memory_pairs"
            ? t("pairsResult", { pairs: solved.length, tries: pairTries })
            : t("result", {
                correct: results.filter((r) => r.correct).length,
                total: results.length,
              })}
        </p>
        <p className="mt-4 rounded-xl bg-[var(--surface-blue)] p-4 text-xs leading-6 text-primary">
          {t("transfer")}
        </p>
        {results.some((r) => !r.correct) ? (
          <ul className="mt-5 space-y-2 text-left">
            {results
              .filter((r) => !r.correct)
              .map((r) => (
                <li
                  key={r.word.id}
                  className="rounded-xl border border-border p-3"
                >
                  <GermanWord word={r.word} />
                  <p className="mt-1 text-xs text-slate-500">
                    {r.word.translation_uz}
                  </p>
                </li>
              ))}
          </ul>
        ) : null}
        <Link href="/study" className="primary-link mt-6 w-full text-sm">
          {t("studyNext")}
          <Icon name="arrow" className="size-4" />
        </Link>
        <Button variant="outline" className="mt-4 w-full" onClick={onBack}>
          {t("back")}
        </Button>
      </section>
    );
  if (mode === "memory_pairs")
    return (
      <section>
        <p className="mb-4 text-sm leading-6 text-slate-500">
          {t("pairPrompt")}
        </p>
        <div className="mb-4 flex justify-between text-xs text-slate-600">
          <span>
            {t("pairsCount", { count: solved.length, total: words.length })}
          </span>
          <span>{t("tries", { count: pairTries })}</span>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {pairs.map((card, i) => {
            const shown =
              flipped.includes(card.id) || solved.includes(card.wordId);
            const item = words.find((w) => w.id === card.wordId)!;
            return (
              <button
                key={card.id}
                data-testid={`pair-${card.face}-${card.wordId}`}
                aria-label={
                  shown
                    ? card.face === "word"
                      ? german(item)
                      : item.translation_uz
                    : t("hiddenCard", { number: i + 1 })
                }
                disabled={solved.includes(card.wordId) || mismatch}
                onClick={() => flip(card)}
                className={`flex min-h-32 items-center justify-center overflow-hidden rounded-2xl border-2 p-3 text-sm font-bold ${shown ? "border-[var(--border)] bg-white" : "border-[var(--surface-blue)] bg-[var(--surface-blue)] text-primary"} disabled:opacity-100`}
              >
                {shown ? (
                  card.face === "picture" ? (
                    <WordPicture word={item} compact concealLabel />
                  ) : (
                    <GermanWord word={item} />
                  )
                ) : (
                  <Icon name="cards" className="size-7" />
                )}
              </button>
            );
          })}
        </div>
        {mismatch ? (
          <div role="status" className="mt-4 rounded-xl bg-[#faf0e7] p-4">
            <p className="text-sm text-[#865a33]">{t("pairMismatch")}</p>
            <Button
              className="mt-3 w-full"
              onClick={() => {
                setFlipped([]);
                setMismatch(false);
              }}
            >
              {t("tryAgain")}
            </Button>
          </div>
        ) : null}
      </section>
    );
  if (!word) return null;
  return (
    <section>
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
        <span>{t("question", { number: index + 1, total: words.length })}</span>
        <span>{t("noTimer")}</span>
      </div>
      <progress
        className="mb-5 h-2 w-full"
        max={words.length}
        value={index}
        aria-label={t("progress")}
      />
      {feedback ? (
        <div key={`${word.id}-feedback`} role="status" className="surface p-5">
          <h2
            className={`mb-4 text-xl font-bold ${feedback.correct && !feedback.hint ? "text-primary" : "text-[#865a33]"}`}
          >
            {t(
              feedback.hint
                ? "withHint"
                : feedback.correct
                  ? "correct"
                  : "repair",
            )}
          </h2>
          <WordCard word={word} />
          <p className="mt-4 text-xs leading-6 text-slate-500">
            {t(feedback.correct ? "sayTogether" : "lookTogether")}
          </p>
          <Button
            className="mt-5 w-full"
            onClick={() => {
              setIndex((i) => i + 1);
              setFeedback(null);
              setHint(false);
            }}
          >
            {t("next")}
          </Button>
        </div>
      ) : mode === "word_builder" || mode === "mistake_recall" ? (
        <Exercise
          key={word.id}
          word={word}
          pool={allWords}
          mode={mode === "word_builder" ? "scramble" : "typing"}
          busy={false}
          onAnswer={answer}
        />
      ) : (
        <div key={`${word.id}-question`} className="surface p-5">
          <h2 className="mb-4 text-center text-sm font-bold">
            {t(mode === "picture_choice" ? "chooseWord" : "writeWord")}
          </h2>
          <WordPicture
            key={`${word.id}-image`}
            word={word}
            onReady={() => setReadyId(word.id)}
          />
          {mode === "picture_choice" ? (
            <PictureChoices
              key={`${word.id}-choices`}
              word={word}
              pool={allWords}
              onAnswer={answer}
              disabled={readyId !== word.id}
            />
          ) : (
            <form
              className="mt-5"
              onSubmit={(event) => {
                event.preventDefault();
                const value = new FormData(event.currentTarget).get("answer");
                if (typeof value === "string" && value.trim()) answer(value);
              }}
            >
              <label
                htmlFor="picture-answer"
                className="mb-2 block text-sm font-semibold"
              >
                {t("answer")}
              </label>
              <input
                id="picture-answer"
                name="answer"
                disabled={readyId !== word.id}
                required
                autoComplete="off"
                autoCapitalize="off"
                spellCheck={false}
                className="min-h-13 w-full rounded-xl border border-border p-3 text-base"
              />
              <div className="mt-3 flex flex-wrap gap-2">
                {["ä", "ö", "ü", "ß"].map((char) => (
                  <button
                    key={char}
                    type="button"
                    className="min-w-11 rounded-lg border border-border p-2"
                    onClick={(event) => {
                      const form = event.currentTarget.form;
                      const input = form?.elements.namedItem("answer");
                      if (input instanceof HTMLInputElement) {
                        input.setRangeText(
                          char,
                          input.selectionStart ?? input.value.length,
                          input.selectionEnd ?? input.value.length,
                          "end",
                        );
                        input.focus();
                      }
                    }}
                  >
                    {char}
                  </button>
                ))}
              </div>
              {hint ? (
                <p className="mt-4 text-sm text-slate-600">
                  {word.translation_uz}
                </p>
              ) : (
                <button
                  type="button"
                  className="mt-3 inline-flex items-center text-xs font-semibold text-primary underline"
                  onClick={() => setHint(true)}
                >
                  {t("showHint")}
                </button>
              )}
              <Button disabled={readyId !== word.id} className="mt-4 w-full">
                {t("check")}
              </Button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
function PictureChoices({
  word,
  pool,
  onAnswer,
  disabled,
}: {
  word: Word;
  pool: Word[];
  onAnswer: (answer: string) => void;
  disabled: boolean;
}) {
  const [choices] = useState(() => pictureOptions(word, pool));
  return (
    <div className="mt-5 grid grid-cols-2 gap-3">
      {choices.map((w) => (
        <Button
          key={w.id}
          disabled={disabled}
          variant="outline"
          className="answer-choice min-h-16 h-auto break-words whitespace-normal border-2 p-3 text-left text-sm"
          onClick={() => onAnswer(german(w))}
        >
          <GermanWord word={w} />
        </Button>
      ))}
    </div>
  );
}
