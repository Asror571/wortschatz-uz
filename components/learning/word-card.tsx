"use client";
import { useTranslations } from "next-intl";
import type { Word } from "@/lib/learning/schema";
import { WordPicture } from "./word-picture";
import { AudioPlayer } from "@/components/audio/player";
import { SpeakButton } from "@/components/audio/speak-button";
import { PronounceCheck } from "@/components/audio/pronounce-check";
const articles = {
  der: { symbol: "■", className: "text-[var(--ds-der)]" },
  die: { symbol: "▲", className: "text-[var(--ds-die)]" },
  das: { symbol: "●", className: "text-[var(--ds-das)]" },
} as const;
export function GermanWord({ word }: { word: Word }) {
  const article = word.article ? articles[word.article] : null;
  return (
    <span lang="de">
      {article ? (
        <span className={article.className}>
          <span aria-hidden="true">{article.symbol} </span>
          {word.article}{" "}
        </span>
      ) : null}
      {word.lemma}
    </span>
  );
}
export function AudioButton({
  word,
  autoPlay = false,
}: {
  word: Word;
  autoPlay?: boolean;
}) {
  return <AudioPlayer word={word} autoPlay={autoPlay} />;
}
export function WordCard({
  word,
  translation = true,
  autoPlay = false,
}: {
  word: Word;
  translation?: boolean;
  autoPlay?: boolean;
}) {
  const t = useTranslations("Study");
  return (
    <article className="word-face relative overflow-hidden rounded-[24px] border border-[var(--line)] bg-[var(--card)] p-5 text-center sm:p-8 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex rounded-full bg-[var(--soft)] px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider text-[var(--muted)]">
          {t("word")}
        </span>
        <div className="flex items-center gap-2">
          {word.article ? (
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-black uppercase text-white ${
                word.article === "der"
                  ? "bg-[var(--der)]"
                  : word.article === "die"
                    ? "bg-[var(--die)]"
                    : "bg-[var(--das)]"
              }`}
            >
              {word.article}
            </span>
          ) : null}
          <AudioButton word={word} autoPlay={autoPlay} />
        </div>
      </div>

      <h2 className="mt-5 break-words text-3xl sm:text-4xl leading-snug font-black tracking-tight text-[var(--text)]">
        <GermanWord word={word} />
      </h2>
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {word.plural ? (
          <span className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            {t(word.plural_notation ? "pluralNotation" : "plural")}:{" "}
            {word.plural}
          </span>
        ) : null}
        {word.sg_only ? (
          <span className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            {t("singularOnly")}
          </span>
        ) : null}
        {word.pl_only ? (
          <span className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            {t("pluralOnly")}
          </span>
        ) : null}
        {word.verb_forms ? (
          <span className="inline-flex rounded-xl border border-[var(--line)] bg-[var(--soft)] px-3 py-1 text-xs font-bold text-[var(--muted)]">
            {word.verb_forms}
          </span>
        ) : null}
        {word.pos !== "other" ? (
          <span className="inline-flex rounded-xl bg-[var(--indigo-soft)] px-3 py-1 text-xs font-extrabold text-[var(--indigo)]">
            {t(`partsOfSpeech.${word.pos}`)}
          </span>
        ) : null}
      </div>
      {translation ? (
        <div className="mt-5">
          <WordPicture word={word} />
        </div>
      ) : null}
      {translation ? (
        <>
          <p className="mt-5 rounded-2xl border border-[#4F46E5]/20 bg-[var(--indigo-soft)] p-4 text-xl sm:text-2xl font-black text-[var(--indigo)]">
            {word.translation_uz}
          </p>
          {word.example_de ? (
            <blockquote className="mt-4 flex items-start justify-between gap-3 rounded-2xl border border-[var(--line)] bg-[var(--soft)] p-4 text-left leading-7">
              <div className="min-w-0">
                <p className="font-bold text-[var(--text)]">
                  {word.example_de}
                </p>
                {word.example_uz ? (
                  <p className="mt-1 text-sm text-[var(--muted)]">
                    {word.example_uz}
                  </p>
                ) : null}
              </div>
              <SpeakButton
                word={word}
                kind="example"
                label="Misol gapni tinglash"
              />
            </blockquote>
          ) : null}
          <div className="mt-5 border-t border-[var(--line)] pt-4">
            <PronounceCheck
              expected={
                word.article ? `${word.article} ${word.lemma}` : word.lemma
              }
            />
          </div>
        </>
      ) : null}
      {word.plural_notation ? (
        <details className="mt-4 rounded-xl border border-border bg-[var(--surface-blue)] px-4 text-left">
          <summary className="text-sm font-semibold text-primary">
            {t("pluralNotationHelp")}
          </summary>
          <p className="pb-4 text-sm leading-6 text-[var(--ds-muted)]">
            {t("pluralNotationDetail")}
          </p>
        </details>
      ) : null}
      {word.source === "owner_provided_topics_v1" ? (
        <p className="mt-4 text-xs leading-5 text-[var(--ds-muted)]">
          {t("ownerSource")}
        </p>
      ) : null}
      {word.source_url?.startsWith("https://de.wiktionary.org/") ? (
        <p className="mt-4 text-[11px] leading-5 text-[var(--ds-muted)]">
          <a
            href={word.source_url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center underline"
          >
            Wiktionary contributors
          </a>{" "}
          ·{" "}
          <a
            href="https://creativecommons.org/licenses/by-sa/4.0/"
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center underline"
          >
            {word.source_license}
          </a>
        </p>
      ) : null}
      <div
        className={word.audio_word_url ? "mt-6 flex justify-center" : "hidden"}
      >
        <AudioButton word={word} autoPlay={autoPlay} />
        {translation && word.example_de && word.audio_example_url ? (
          <div className="mt-3">
            <AudioPlayer word={word} kind="example" />
          </div>
        ) : null}
      </div>
    </article>
  );
}
