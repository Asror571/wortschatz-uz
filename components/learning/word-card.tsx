"use client";
import { useTranslations } from "next-intl";
import type { Word } from "@/lib/learning/schema";
import { WordPicture } from "./word-picture";
import { AudioPlayer } from "@/components/audio/player";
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
    <article className="word-face relative overflow-hidden p-6 text-center sm:p-10">
      <p className="text-xs font-bold tracking-wider text-slate-500">
        {t("word")}
      </p>
      <h2 className="mt-5 break-words text-4xl leading-snug font-bold">
        <GermanWord word={word} />
      </h2>
      {word.plural ? (
        <p className="mt-3 text-sm text-slate-600">
          {t(word.plural_notation ? "pluralNotation" : "plural")}: {word.plural}
        </p>
      ) : null}
      {word.sg_only ? (
        <p className="mt-2 text-sm text-slate-600">{t("singularOnly")}</p>
      ) : null}
      {word.pl_only ? (
        <p className="mt-2 text-sm text-slate-600">{t("pluralOnly")}</p>
      ) : null}
      {word.verb_forms ? (
        <p className="mt-3 text-sm text-slate-600">{word.verb_forms}</p>
      ) : null}
      {word.pos !== "other" ? (
        <p className="mt-3 inline-flex rounded-lg bg-[var(--surface-blue)] px-3 py-1 text-xs font-semibold text-[var(--ink-blue)]">
          {t(`partsOfSpeech.${word.pos}`)}
        </p>
      ) : null}
      {translation ? (
        <div className="mt-4">
          <WordPicture word={word} />
        </div>
      ) : null}
      {translation ? (
        <>
          <p className="mt-6 rounded-xl border border-border bg-[var(--surface-blue)] p-4 text-xl font-medium text-foreground">
            {word.translation_uz}
          </p>
          {word.example_de ? (
            <blockquote className="mt-6 border-l-2 border-border pl-4 leading-7">
              <p>{word.example_de}</p>
              {word.example_uz ? (
                <p className="mt-2 text-sm text-slate-600">{word.example_uz}</p>
              ) : null}
            </blockquote>
          ) : null}
        </>
      ) : null}
      {word.plural_notation ? (
        <details className="mt-4 rounded-xl border border-border bg-[var(--surface-blue)] px-4 text-left">
          <summary className="text-sm font-semibold text-primary">
            {t("pluralNotationHelp")}
          </summary>
          <p className="pb-4 text-sm leading-6 text-slate-700">
            {t("pluralNotationDetail")}
          </p>
        </details>
      ) : null}
      {word.source === "owner_provided_topics_v1" ? (
        <p className="mt-4 text-xs leading-5 text-slate-500">
          {t("ownerSource")}
        </p>
      ) : null}
      {word.source_url?.startsWith("https://de.wiktionary.org/") ? (
        <p className="mt-4 text-[11px] leading-5 text-slate-500">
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
