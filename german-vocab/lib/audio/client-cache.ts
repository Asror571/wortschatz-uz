"use client";
import { z } from "zod";
import type { Word } from "../learning/schema";
export type AudioKind = "word" | "example";
type Entry = { url: string; used: number };
const cache = new Map<string, Entry>();
const pending = new Map<string, Promise<string>>();
const MAX_AUDIO = 12;
function keyFor(word: Word, kind: AudioKind) {
  return `${word.id}:${kind}:${kind === "word" ? word.audio_word_url : word.audio_example_url}`;
}
export async function audioSource(
  word: Word,
  kind: AudioKind = "word",
): Promise<string> {
  const key = keyFor(word, kind);
  const known = cache.get(key);
  if (known) {
    known.used = Date.now();
    return known.url;
  }
  const waiting = pending.get(key);
  if (waiting) return waiting;
  const job = (async () => {
    const response = await fetch(
      `/api/learn/audio?word=${word.id}&kind=${kind}`,
      { cache: "no-store" },
    );
    if (!response.ok) throw new Error("Audio unavailable");
    const { url } = z.object({ url: z.url() }).parse(await response.json());
    const audio = await fetch(url, { cache: "force-cache" });
    if (!audio.ok) throw new Error("Audio unavailable");
    const blob = await audio.blob();
    if (!blob.size) throw new Error("Empty audio");
    const source = URL.createObjectURL(blob);
    cache.set(key, { url: source, used: Date.now() });
    while (cache.size > MAX_AUDIO) {
      const oldest = [...cache.entries()].sort(
        (a, b) => a[1].used - b[1].used,
      )[0];
      URL.revokeObjectURL(oldest[1].url);
      cache.delete(oldest[0]);
    }
    return source;
  })();
  pending.set(key, job);
  try {
    return await job;
  } finally {
    pending.delete(key);
  }
}
export async function preloadNextAudio(words: readonly Word[]): Promise<void> {
  await Promise.allSettled(
    words
      .slice(0, 5)
      .filter((word) => !!word.audio_word_url)
      .map((word) => audioSource(word)),
  );
}
export function clearAudioCache() {
  for (const value of cache.values()) URL.revokeObjectURL(value.url);
  cache.clear();
}
