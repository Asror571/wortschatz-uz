import { Platform } from "react-native";
import * as Speech from "expo-speech";
import type { Word } from "../shared/learning/schema";
import { mobileEnv } from "./env";

let activeAudio: HTMLAudioElement | null = null;

export function germanPronunciationText(
  word: Pick<Word, "lemma" | "article" | "example_de">,
  kind: "word" | "example" = "word",
): string {
  if (kind === "example") return word.example_de ?? "";
  return word.article ? `${word.article} ${word.lemma}` : word.lemma;
}

export async function speakGermanText(
  text: string,
  options?: { slow?: boolean; onDone?: () => void },
): Promise<void> {
  const clean = text.trim();
  if (!clean) {
    options?.onDone?.();
    return;
  }

  const rate = options?.slow ? 0.72 : 0.92;

  if (Platform.OS === "web" && typeof window !== "undefined") {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(clean);
      utterance.lang = "de-DE";
      utterance.rate = rate;
      utterance.onend = () => options?.onDone?.();
      utterance.onerror = () => options?.onDone?.();
      window.speechSynthesis.speak(utterance);
      return;
    }
  }

  try {
    await Speech.stop();
    Speech.speak(clean, {
      language: "de-DE",
      rate,
      onDone: options?.onDone,
      onError: options?.onDone,
      onStopped: options?.onDone,
    });
  } catch {
    options?.onDone?.();
  }
}

export async function playWordAudio(
  word: Word,
  options?: { kind?: "word" | "example"; slow?: boolean; onDone?: () => void },
): Promise<void> {
  const kind = options?.kind ?? "word";
  const path = kind === "word" ? word.audio_word_url : word.audio_example_url;

  // Try signed backend audio on web when available
  if (
    Platform.OS === "web" &&
    path &&
    mobileEnv?.api &&
    typeof Audio !== "undefined"
  ) {
    try {
      const res = await fetch(
        `${mobileEnv.api}/api/learn/audio?word=${encodeURIComponent(word.id)}&kind=${kind}`,
      );
      if (res.ok) {
        const json = (await res.json()) as { url?: string };
        if (json.url) {
          if (activeAudio) {
            activeAudio.pause();
            activeAudio = null;
          }
          const player = new Audio(json.url);
          activeAudio = player;
          player.playbackRate = options?.slow ? 0.75 : 1;
          player.onended = () => options?.onDone?.();
          player.onerror = () => {
            void speakGermanText(germanPronunciationText(word, kind), {
              slow: options?.slow,
              onDone: options?.onDone,
            });
          };
          await player.play();
          return;
        }
      }
    } catch {
      // Fall back to TTS
    }
  }

  await speakGermanText(germanPronunciationText(word, kind), {
    slow: options?.slow,
    onDone: options?.onDone,
  });
}
