import type {
  LessonActivityConfig,
  LessonWordItem,
  ListeningBlock,
  ReadingBlock,
} from "@/lib/roadmap/curriculum";
import {
  TOPIC_MINI_DIALOGS,
  getTopicEssayPrompt,
  normalizeLessonTopic,
} from "./topic-packs";

export interface MiniDialogTurn {
  speaker: "A" | "B";
  name: string;
  textDe: string;
  textUz: string;
}

export interface MiniDialogBlock {
  id: string;
  topic: string;
  titleUz: string;
  situationUz: string;
  turnsBefore: MiniDialogTurn[];
  promptUz: string;
  options: Array<{ textDe: string; textUz: string }>;
  correctIndex: number;
  closingTurn?: MiniDialogTurn;
}

export function selectMiniDialogForTopic(topic?: string): MiniDialogBlock {
  const key = normalizeLessonTopic(topic);
  return TOPIC_MINI_DIALOGS[key] ?? TOPIC_MINI_DIALOGS.kundalik;
}

/**
 * Splits a short German example sentence into clean tokens and deterministically shuffles them.
 */
export function buildSentenceTokens(sentenceDe: string, seed = 7): {
  correctTokens: string[];
  scrambledTokens: string[];
} {
  const cleaned = sentenceDe.trim().replace(/[.!?]+$/, "");
  const correctTokens = cleaned.split(/\s+/).filter(Boolean);
  if (correctTokens.length <= 1) {
    return { correctTokens, scrambledTokens: [...correctTokens] };
  }

  const scrambled = [...correctTokens];
  // Deterministic Fisher-Yates shuffle
  let s = seed + sentenceDe.length * 13;
  for (let i = scrambled.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) % 4294967296;
    const j = s % (i + 1);
    const tmp = scrambled[i];
    scrambled[i] = scrambled[j];
    scrambled[j] = tmp;
  }

  // Guarantee scrambled order differs from original when length >= 2
  if (scrambled.every((tok, idx) => tok === correctTokens[idx])) {
    const first = scrambled.shift()!;
    scrambled.push(first);
  }

  return { correctTokens, scrambledTokens: scrambled };
}

function hashSeed(input: string): number {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (h * 31 + input.charCodeAt(i)) % 9973;
  }
  return h;
}

/**
 * Template-based exercise generator:
 * Automatically builds 6–9 varied exercises from a lesson's word list,
 * rotating the activity sequence per lessonId so lessons stay fresh and non-repetitive.
 */
export function generateVariedLessonActivities(
  lessonId: string,
  words: LessonWordItem[],
  options?: {
    includeFullSuite?: boolean;
    reading?: ReadingBlock;
    listening?: ListeningBlock;
  },
): LessonActivityConfig[] {
  const seed = hashSeed(lessonId);
  const nounCount = words.filter(
    (w) => w.article === "der" || w.article === "die" || w.article === "das",
  ).length;
  const topic = words[0]?.topic ?? "kundalik";

  const activities: LessonActivityConfig[] = [
    {
      id: `${lessonId}-intro`,
      type: "intro_cards",
      titleUz: "Yangi so‘zlar",
      required: true,
    },
  ];

  // Varied middle exercises rotated deterministically by lessonId
  const middlePool: LessonActivityConfig[] = [
    {
      id: `${lessonId}-match`,
      type: "matching",
      titleUz: "Juftlarni top",
      required: true,
      config: { pairCount: Math.min(6, words.length) },
    },
    seed % 2 === 0
      ? {
          id: `${lessonId}-q-de-uz`,
          type: "quiz_de_uz",
          titleUz: "Tarjimani tanla",
          required: true,
          config: { questionCount: Math.min(4, words.length) },
        }
      : {
          id: `${lessonId}-q-listen`,
          type: "quiz_listening",
          titleUz: "Tinglab tanla",
          required: true,
          config: { questionCount: Math.min(4, words.length) },
        },
    {
      id: `${lessonId}-sentence`,
      type: "sentence_builder",
      titleUz: "Gap tuzish",
      required: true,
      config: { questionCount: Math.min(3, words.length) },
    },
    {
      id: `${lessonId}-gap`,
      type: "quiz_gap_fill",
      titleUz: "Bo‘sh joyni to‘ldir",
      required: true,
      config: { questionCount: Math.min(3, words.length) },
    },
  ];

  if (nounCount >= 3) {
    middlePool.push({
      id: `${lessonId}-article`,
      type: "article_game",
      titleUz: "Artikl tanlash (der / die / das)",
      required: true,
    });
  }

  // Rotate middlePool order based on lessonId seed so consecutive lessons vary naturally
  const offset = seed % middlePool.length;
  const rotatedMiddle = [
    ...middlePool.slice(offset),
    ...middlePool.slice(0, offset),
  ];

  activities.push(...rotatedMiddle);

  // Add realistic mini-dialog for everyday communication
  activities.push({
    id: `${lessonId}-dialog`,
    type: "mini_dialog",
    titleUz: selectMiniDialogForTopic(topic).titleUz,
    required: true,
    config: { miniDialog: selectMiniDialogForTopic(topic) },
  });

  // Always include smart typing practice (context-aware German umlaut bar)
  activities.push({
    id: `${lessonId}-typing`,
    type: "quiz_typing",
    titleUz: "Yozib javob ber",
    required: true,
    config: { questionCount: Math.min(3, words.length) },
  });

  if (options?.includeFullSuite) {
    if (options.reading) {
      activities.push({
        id: `${lessonId}-reading`,
        type: "reading",
        titleUz: "O‘qish (Lesen)",
        required: true,
        config: { reading: options.reading },
      });
    }
    if (options.listening) {
      activities.push({
        id: `${lessonId}-listening`,
        type: "listening",
        titleUz: "Tinglash (Hören)",
        required: true,
        config: { listening: options.listening, testMode: false },
      });
    }
    const essayPrompt = getTopicEssayPrompt(topic);
    activities.push({
      id: `${lessonId}-essay`,
      type: "essay",
      titleUz: "Insho mashqi (ixtiyoriy)",
      required: false,
      config: {
        essayPromptDe: essayPrompt.de,
        essayPromptUz: essayPrompt.uz,
      },
    });
  }

  return activities;
}
