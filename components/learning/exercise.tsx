"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import type { Word, ExerciseMode } from "@/lib/learning/schema";
import { cloze, german, options, shuffled } from "@/lib/learning/exercises";
import { Button } from "@/components/ui/button";
import { AudioButton, GermanWord, WordCard } from "./word-card";
export function Exercise({
  word,
  pool,
  mode,
  busy,
  onAnswer,
}: {
  word: Word;
  pool: Word[];
  mode: ExerciseMode;
  busy: boolean;
  onAnswer: (answer: string, assisted?: boolean) => void;
}) {
  const t = useTranslations("Study");
  const answerInput = useRef<HTMLInputElement>(null);
  const gesture = useRef<{ x: number; y: number } | null>(null);
  const [input, setInput] = useState("");
  const [assisted, setAssisted] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [choices] = useState(() => shuffled(options(word, pool, mode)));
  const [letters] = useState(() => shuffled(Array.from(german(word))));
  const [picked, setPicked] = useState<number[]>([]);
  const gap = mode === "cloze" ? cloze(word) : null;
  function insertCharacter(char: string) {
    if (mode === "typing") setAssisted(true);
    const field = answerInput.current;
    const start = field?.selectionStart ?? input.length;
    const end = field?.selectionEnd ?? start;
    setInput(input.slice(0, start) + char + input.slice(end));
    requestAnimationFrame(() => {
      field?.focus();
      field?.setSelectionRange(start + char.length, start + char.length);
    });
  }

  if (mode === "flashcard")
    return (
      <div
        data-testid="flashcard"
        style={{ touchAction: "pan-y" }}
        onPointerDown={(event) => {
          if (event.pointerType !== "mouse")
            gesture.current = { x: event.clientX, y: event.clientY };
        }}
        onPointerCancel={() => {
          gesture.current = null;
        }}
        onPointerUp={(event) => {
          const start = gesture.current;
          gesture.current = null;
          if (!start || busy) return;
          const dx = event.clientX - start.x,
            dy = event.clientY - start.y;
          if (Math.abs(dx) < 64 || Math.abs(dx) < Math.abs(dy) * 2) return;
          if (!flipped) {
            setFlipped(true);
            return;
          }
          onAnswer(dx > 0 ? "known" : "unknown");
        }}
      >
        <p className="mb-4 text-center text-sm leading-6 text-slate-500">
          {t("flashcardHint")}
        </p>
        <div key={flipped ? "back" : "front"} className="flash-reveal">
          <WordCard word={word} translation={flipped} />
        </div>
        <p className="mt-4 text-center text-xs leading-5 text-slate-600">
          {t("swipeHint")}
        </p>
        {!flipped ? (
          <Button className="mt-5 w-full" onClick={() => setFlipped(true)}>
            {t("flip")}
          </Button>
        ) : (
          <div
            className="session-actions mt-5 grid grid-cols-2 gap-3"
            aria-label={t("ratingTitle")}
          >
            {(["again", "hard", "good", "easy"] as const).map((rating) => (
              <Button
                key={rating}
                disabled={busy}
                variant={rating === "good" ? "default" : "outline"}
                onClick={() => onAnswer(rating)}
              >
                {t(`ratings.${rating}`)}
              </Button>
            ))}
          </div>
        )}
      </div>
    );
  return (
    <section
      data-testid="exercise"
      data-mode={mode}
      className="surface p-5 sm:p-8"
    >
      <h2 className="text-sm font-semibold text-slate-600">
        {t(`prompt.${mode}`)}
      </h2>
      {mode === "listening" ? (
        <div className="mt-7">
          <AudioButton word={word} />
        </div>
      ) : gap ? (
        <p className="mt-6 break-words text-2xl leading-relaxed">
          {gap.before}
          <span
            className="mx-1 border-b-2 border-primary px-5"
            aria-label={t("gap")}
          >
            …
          </span>
          {gap.after}
        </p>
      ) : (
        <p className="mt-6 break-words text-2xl leading-snug font-bold">
          {mode === "multiple_choice_de_uz" ? (
            <GermanWord word={word} />
          ) : (
            word.translation_uz
          )}
        </p>
      )}
      {mode === "multiple_choice_de_uz" || mode === "multiple_choice_uz_de" ? (
        <div className="mt-7 grid gap-3">
          {choices.map((choice) => (
            <Button
              key={choice}
              variant="outline"
              className="answer-choice h-auto min-h-16 justify-start rounded-2xl whitespace-normal border-2 py-4 text-left text-base"
              disabled={busy}
              onClick={() => onAnswer(choice)}
            >
              {mode === "multiple_choice_uz_de" &&
              pool.some((w) => german(w) === choice) ? (
                <GermanWord word={pool.find((w) => german(w) === choice)!} />
              ) : (
                choice
              )}
            </Button>
          ))}
        </div>
      ) : mode === "scramble" ? (
        <div className="mt-7">
          <output
            className="flex min-h-14 items-center rounded-xl border border-border p-3 text-xl"
            aria-live="polite"
          >
            {picked.map((index) => letters[index]).join("") || "…"}
          </output>
          <div className="mt-4 flex flex-wrap gap-2">
            {letters.map((letter, index) => (
              <button
                key={index}
                className="min-w-11 rounded-lg border border-border px-3 py-2 font-semibold disabled:opacity-30"
                disabled={busy || picked.includes(index)}
                aria-label={letter === " " ? t("space") : letter}
                onClick={() => setPicked([...picked, index])}
              >
                {letter === " " ? "␣" : letter}
              </button>
            ))}
          </div>
          <div className="mt-5 grid grid-cols-2 gap-3">
            <Button
              variant="outline"
              disabled={busy}
              onClick={() => setPicked([])}
            >
              {t("clear")}
            </Button>
            <Button
              disabled={busy || picked.length === 0}
              onClick={() =>
                onAnswer(picked.map((index) => letters[index]).join(""))
              }
            >
              {t("check")}
            </Button>
          </div>
        </div>
      ) : (
        <form
          className="mt-7"
          onSubmit={(event) => {
            event.preventDefault();
            if (input.trim()) onAnswer(input, assisted);
          }}
        >
          <label className="mb-2 block text-sm font-semibold" htmlFor="answer">
            {t("answer")}
          </label>
          <input
            autoFocus
            ref={answerInput}
            id="answer"
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            className="min-h-12 w-full rounded-xl border border-border p-3 text-lg"
            value={input}
            onChange={(event) => setInput(event.target.value)}
            disabled={busy}
          />
          {mode === "typing" ? (
            <p className="mt-3 text-sm text-slate-600">
              {t("answerLettersHint")}
            </p>
          ) : null}
          {mode === "typing" && !assisted ? (
            <Button
              type="button"
              variant="outline"
              className="mt-3"
              disabled={busy}
              onClick={() => setAssisted(true)}
            >
              {t("letterHelp")}
            </Button>
          ) : null}
          {mode !== "typing" || assisted ? (
            <div
              role="group"
              className="mt-3 flex flex-wrap gap-2"
              aria-label={t(
                mode === "typing" ? "answerLetters" : "germanCharacters",
              )}
            >
              {(mode === "typing" ? letters : ["ä", "ö", "ü", "ß"]).map(
                (char, index) => (
                  <button
                    type="button"
                    key={`${char}-${index}`}
                    className="min-w-11 rounded-lg border border-border bg-white p-2 text-lg"
                    disabled={busy}
                    aria-label={char === " " ? t("space") : char}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => insertCharacter(char)}
                  >
                    {char === " " ? "␣" : char}
                  </button>
                ),
              )}
            </div>
          ) : null}
          <Button className="mt-5 w-full" disabled={busy || !input.trim()}>
            {t("check")}
          </Button>
        </form>
      )}
    </section>
  );
}
export function Matching({
  words,
  busy,
  onAttempt,
  matched,
}: {
  words: Word[];
  busy: boolean;
  onAttempt: (word: Word, answer: string) => Promise<boolean>;
  matched: string[];
}) {
  const t = useTranslations("Study");
  const [right] = useState(() => shuffled(words));
  const [selected, setSelected] = useState<string | null>(null);
  const [wrong, setWrong] = useState(false);
  async function choose(id: string) {
    if (!selected || busy) return;
    const word = words.find((w) => w.id === selected);
    if (!word) return;
    const correct = await onAttempt(word, id);
    setWrong(!correct);
    setSelected(null);
  }
  return (
    <section className="rounded-2xl border border-border bg-white p-4">
      <h2 className="mb-5 font-semibold">{t("prompt.matching")}</h2>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-3">
          {words.map((word) => (
            <button
              key={word.id}
              disabled={busy || matched.includes(word.id)}
              aria-pressed={selected === word.id}
              className={`min-h-14 w-full break-words rounded-xl border p-3 text-sm font-semibold disabled:opacity-35 ${selected === word.id ? "border-primary bg-emerald-50" : "border-border"}`}
              onClick={() => {
                setSelected(word.id);
                setWrong(false);
              }}
            >
              <GermanWord word={word} />
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {right.map((word) => (
            <button
              key={word.id}
              disabled={busy || !selected || matched.includes(word.id)}
              className="min-h-14 w-full break-words rounded-xl border border-border p-3 text-sm disabled:opacity-35"
              onClick={() => void choose(word.id)}
            >
              {word.translation_uz}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-4 text-sm text-slate-600" aria-live="polite">
        {wrong ? t("matchRetry") : t("matched", { count: matched.length })}
      </p>
    </section>
  );
}
