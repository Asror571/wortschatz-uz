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
  const [error, setError] = useState(false);
  const path = kind === "word" ? word.audio_word_url : word.audio_example_url;
  const play = useCallback(
    async (slow = false, automatic = false) => {
      if (!path) return;
      setBusy(true);
      setError(false);
      try {
        const src = await audioSource(word, kind);
        const player = audio.current;
        if (!player) return;
        player.src = src;
        player.playbackRate = slow ? 0.75 : speed;
        player.preservesPitch = true;
        await player.play();
      } catch (cause) {
        if (
          !(
            automatic &&
            cause instanceof DOMException &&
            cause.name === "NotAllowedError"
          )
        )
          setError(true);
      } finally {
        setBusy(false);
      }
    },
    [word, kind, path, speed],
  );
  useEffect(() => {
    const element = audio.current;
    return () => element?.pause();
  }, [path, word.id]);
  useEffect(() => {
    const key = `${word.id}:${kind}:${path}`;
    if (autoPlay && path && autoPlayed.current !== key) {
      autoPlayed.current = key;
      void Promise.resolve().then(() => play(false, true));
    }
  }, [autoPlay, path, play, word.id, kind]);

  if (!path) return null;
  return (
    <div
      role="group"
      aria-label={t(kind === "word" ? "wordAudio" : "exampleAudio")}
    >
      <audio ref={audio} preload="none" />
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" disabled={busy} onClick={() => void play()}>
          {t(kind === "word" ? "normal" : "example")}
        </Button>
        <Button
          variant="outline"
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
