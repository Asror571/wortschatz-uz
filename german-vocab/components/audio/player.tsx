"use client";

import type { Word } from "@/lib/learning/schema";
import type { AudioKind } from "@/lib/audio/client-cache";
import { SpeakButton } from "@/components/audio/speak-button";

export function AudioPlayer({
  word,
  kind = "word",
  autoPlay = false,
}: {
  word: Word;
  kind?: AudioKind;
  autoPlay?: boolean;
}) {
  return (
    <SpeakButton
      word={word}
      kind={kind}
      autoPlay={autoPlay}
      label="Talaffuzni eshitish"
    />
  );
}
