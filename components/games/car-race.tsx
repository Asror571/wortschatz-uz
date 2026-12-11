"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useLearning } from "@/components/learning/provider";
import { GermanWord, WordCard } from "@/components/learning/word-card";
import { Button } from "@/components/ui/button";
import { Icon } from "@/components/design/icon";
import { recordBest } from "./record";
import { wordOptions } from "@/lib/games/core";
import type { Word } from "@/lib/learning/schema";

const ROUND_MS = 7000;

export function CarRace({
  words,
  allWords,
  onBack,
}: {
  words: Word[];
  allWords: Word[];
  onBack: () => void;
}) {
  const t = useTranslations("Games");
  const { catalog } = useLearning();
  const [playable] = useState(() =>
    words.filter((w) => wordOptions(w, allWords).length === 4),
  );
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<{ word: Word; correct: boolean }[]>(
    [],
  );
  const [feedback, setFeedback] = useState<{
    correct: boolean;
    timedOut: boolean;
  } | null>(null);
  const word = playable[index];
  const complete = index >= playable.length;
  const recorded = useRef(false);
  useEffect(() => {
    if (!complete || recorded.current || playable.length === 0) return;
    recorded.current = true;
    recordBest(
      catalog?.user?.id ?? "guest",
      "car_race",
      results.filter((r) => r.correct).length,
      results.length,
    );
  }, [complete, catalog?.user?.id, results, playable.length]);

  if (playable.length === 0)
    return (
      <section className="surface p-6 text-center">
        <p className="text-sm leading-6 text-slate-600">{t("carNoWords")}</p>
        <Button variant="outline" className="mt-4 w-full" onClick={onBack}>
          {t("back")}
        </Button>
      </section>
    );

  if (complete) {
    const correct = results.filter((r) => r.correct).length;
    return (
      <section className="surface p-6 text-center">
        <div className="mx-auto mb-5 flex size-16 items-center justify-center rounded-2xl bg-[#e9f0d7] text-[#50682c]">
          <span className="text-3xl" aria-hidden="true">
            🏁
          </span>
        </div>
        <h2 className="text-2xl font-bold">{t("complete")}</h2>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          {t("result", { correct, total: results.length })}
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
  }

  return (
    <section>
      <div className="mb-4 flex items-center justify-between text-xs text-slate-500">
        <span>
          {t("question", { number: index + 1, total: playable.length })}
        </span>
        <span aria-hidden="true">🚗💨</span>
      </div>
      {feedback ? (
        <div key={`${word.id}-feedback`} role="status" className="surface p-5">
          <h2
            className={`mb-4 text-xl font-bold ${feedback.correct ? "text-primary" : "text-[#865a33]"}`}
          >
            {feedback.correct ? t("correct") : t("repair")}
          </h2>
          <WordCard word={word} />
          <Button
            className="mt-5 w-full"
            onClick={() => {
              setIndex((i) => i + 1);
              setFeedback(null);
            }}
          >
            {t("next")}
          </Button>
        </div>
      ) : (
        <CarQuestion
          key={word.id}
          word={word}
          pool={allWords}
          onAnswer={(correct, timedOut) => {
            setResults((r) => [...r, { word, correct }]);
            setFeedback({ correct, timedOut });
          }}
        />
      )}
    </section>
  );
}

function CarQuestion({
  word,
  pool,
  onAnswer,
}: {
  word: Word;
  pool: Word[];
  onAnswer: (correct: boolean, timedOut: boolean) => void;
}) {
  const t = useTranslations("Games");
  const [choices] = useState(() => wordOptions(word, pool));
  const answered = useRef(false);
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    timeout.current = setTimeout(() => {
      if (answered.current) return;
      answered.current = true;
      onAnswer(false, true);
    }, ROUND_MS);
    return () => {
      if (timeout.current) clearTimeout(timeout.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [word.id]);
  function choose(choice: Word) {
    if (answered.current) return;
    answered.current = true;
    if (timeout.current) clearTimeout(timeout.current);
    onAnswer(choice.id === word.id, false);
  }
  return (
    <div className="surface p-5">
      <div
        className="mb-4 h-2 w-full overflow-hidden rounded-full bg-[var(--surface-blue)]"
        role="img"
        aria-label={t("carTimeLabel")}
      >
        <div
          className="car-timer-fill h-full rounded-full bg-sky-500"
          style={{ animationDuration: `${ROUND_MS}ms` }}
        />
      </div>
      <h2 className="mb-4 text-center text-sm font-bold">{t("carChoose")}</h2>
      <p className="mb-4 text-center text-2xl font-black text-[var(--text)]">
        {word.translation_uz}
      </p>
      <div className="grid grid-cols-2 gap-3">
        {choices.map((choice) => (
          <Button
            key={choice.id}
            variant="outline"
            className="answer-choice min-h-16 h-auto break-words whitespace-normal border-2 p-3 text-left text-sm"
            onClick={() => choose(choice)}
          >
            <GermanWord word={choice} />
          </Button>
        ))}
      </div>
    </div>
  );
}
