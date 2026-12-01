"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useLearning } from "@/components/learning/provider";
import { useTranslations } from "next-intl";
import type { Word } from "@/lib/learning/schema";
import { audioSource, type AudioKind } from "@/lib/audio/client-cache";
import { Button } from "@/components/ui/button";
export function AudioPlayer({
  word,
  kind = "word",
  autoPlay = false,
}: {
  word: Word;
  kind?: AudioKind;
  autoPlay?: boolean;
}) {
  const t = useTranslations("Audio");
  const speed = useLearning().catalog?.settings.audio_speed ?? 1;
  const audio = useRef<HTMLAudioElement>(null);
  const autoPlayed = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);
  const path = kind === "word" ? word.audio_word_url : word.audio_example_url;
  const fallbackText =
    kind === "word"
      ? `${word.article ? `${word.article} ` : ""}${word.lemma}`
      : word.example_de;

  const speakFallback = useCallback(
    (slow = false) => {
      if (
        !fallbackText ||
        typeof window === "undefined" ||
        !("speechSynthesis" in window)
      ) {
        return false;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(fallbackText);
      utterance.lang = "de-DE";
      utterance.rate = slow ? 0.72 : speed;
      utterance.onstart = () => setPlaying(true);
      utterance.onend = () => setPlaying(false);
      utterance.onerror = () => setPlaying(false);
      window.speechSynthesis.speak(utterance);
      return true;
    },
    [fallbackText, speed],
  );

  const play = useCallback(
    async (slow = false, automatic = false) => {
      if (!path) {
        if (!automatic) {
          const ok = speakFallback(slow);
          if (!ok) setError(true);
        }
        return;
      }
      setBusy(true);
      setError(false);
      try {
        const src = await audioSource(word, kind);
        const player = audio.current;
        if (!player) return;
        player.src = src;
        player.playbackRate = slow ? 0.75 : speed;
        player.preservesPitch = true;
        player.onplay = () => setPlaying(true);
        player.onended = () => setPlaying(false);
        player.onpause = () => setPlaying(false);
        player.onerror = () => {
          setPlaying(false);
          if (!speakFallback(slow)) setError(true);
        };
        await player.play();
      } catch (cause) {
        if (
          !(
            automatic &&
            cause instanceof DOMException &&
            cause.name === "NotAllowedError"
          )
        ) {
          if (!speakFallback(slow)) setError(true);
        }
      } finally {
        setBusy(false);
      }
    },
    [word, kind, path, speed, speakFallback],
  );
  useEffect(() => {
    const element = audio.current;
    return () => {
      element?.pause();
      setPlaying(false);
    };
  }, [path, word.id]);
  useEffect(() => {
    const key = `${word.id}:${kind}:${path}`;
    if (autoPlay && path && autoPlayed.current !== key) {
      autoPlayed.current = key;
      void Promise.resolve().then(() => play(false, true));
    }
  }, [autoPlay, path, play, word.id, kind]);

  if (!path && !fallbackText) return null;
  return (
    <div
      role="group"
      aria-label={t(kind === "word" ? "wordAudio" : "exampleAudio")}
    >
      <audio ref={audio} preload="none" />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" className="btn-press" disabled={busy} onClick={() => void play()}>
          {playing ? (
            <span className="flex items-center gap-1.5" aria-hidden="true">
              <span className="wave-anim-1 inline-block w-1 rounded-full bg-primary" />
              <span className="wave-anim-2 inline-block w-1 rounded-full bg-primary" />
              <span className="wave-anim-3 inline-block w-1 rounded-full bg-primary" />
            </span>
          ) : null}
          <span>{t(kind === "word" ? "normal" : "example")}</span>
        </Button>
        <Button
          variant="outline"
          className="btn-press"
          disabled={busy}
          onClick={() => void play(true)}
        >
          {t("slow")}
        </Button>
      </div>
      {error ? (
        <p role="alert" className="mt-2 text-sm text-red-800">
          {t("error")}
        </p>
      ) : null}
    </div>
  );
}
