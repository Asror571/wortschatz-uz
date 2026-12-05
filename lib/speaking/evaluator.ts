export interface SpeakingTask {
  id: string;
  category: "Vorstellen" | "Bitten" | "Planen";
  level: "A1" | "A2" | "B1";
  titleUz: string;
  promptDe: string;
  promptUz: string;
  targetSentenceDe: string;
}

export interface WordConfidenceItem {
  word: string;
  confidence: number; // 0..100
  status: "green" | "amber" | "red";
}

export interface SpeakingCheckResult {
  overallScore: number;
  transcriptDe: string;
  words: WordConfidenceItem[];
  tipsUz: string[];
}

export const SPEAKING_TASKS: SpeakingTask[] = [
  {
    id: "sp-vorstellen-1",
    category: "Vorstellen",
    level: "A1",
    titleUz: "O‘zingizni tanishtiring",
    promptDe: "Stellen Sie sich kurz vor: Name, Herkunft und Wohnort.",
    promptUz: "Ismingiz, qayerdan ekanligingiz va qayerda yashashingizni ayting.",
    targetSentenceDe: "Hallo, ich heiße Timur. Ich komme aus Usbekistan und wohne in Taschkent.",
  },
  {
    id: "sp-bitten-1",
    category: "Bitten",
    level: "A1",
    titleUz: "Muloyim iltimos qilish",
    promptDe: "Bitten Sie jemanden höflich um Hilfe am Bahnhof.",
    promptUz: "Vokzalda biror kishidan muloyimlik bilan yordam so‘rang.",
    targetSentenceDe: "Entschuldigung, können Sie mir bitte helfen? Wo fährt der Zug nach Berlin ab?",
  },
  {
    id: "sp-planen-1",
    category: "Planen",
    level: "A2",
    titleUz: "Dam olish kunini rejalashtirish",
    promptDe: "Machen Sie einen Vorschlag für das Wochenende.",
    promptUz: "Do‘stingizga dam olish kuni uchun reja taklif qiling.",
    targetSentenceDe: "Hast du am Samstag Zeit? Wir könnten zusammen ins Kino gehen oder Kaffee trinken.",
  },
];

function cleanToken(w: string): string {
  return w
    .toLowerCase()
    .replace(/[.,!?;:„“"()]/g, "")
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ß/g, "ss");
}

function similarityScore(a: string, b: string): number {
  if (a === b) return 100;
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  let matches = 0;
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] === b[i]) matches += 1;
  }
  return Math.round((matches / maxLen) * 100);
}

/**
 * Compares spoken German transcript against target sentence and assigns
 * per-word pronunciation confidence (green >= 85, amber 60-84, red < 60).
 */
export function evaluateSpeakingTranscript(
  transcriptDe: string,
  targetSentenceDe: string,
): SpeakingCheckResult {
  const targetTokens = targetSentenceDe.trim().split(/\s+/).filter(Boolean);
  const spokenTokens = transcriptDe
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .map(cleanToken);

  const words: WordConfidenceItem[] = targetTokens.map((orig) => {
    const normTarget = cleanToken(orig);
    let best = 0;
    for (const sp of spokenTokens) {
      const sim = similarityScore(normTarget, sp);
      if (sim > best) best = sim;
    }
    const status: WordConfidenceItem["status"] =
      best >= 85 ? "green" : best >= 60 ? "amber" : "red";
    return { word: orig, confidence: best, status };
  });

  const overallScore =
    words.length > 0
      ? Math.round(words.reduce((acc, w) => acc + w.confidence, 0) / words.length)
      : 0;

  const redWords = words.filter((w) => w.status === "red").map((w) => w.word);
  const tipsUz: string[] = [];

  if (overallScore >= 85) {
    tipsUz.push("Talaffuzingiz juda aniq va ravon! Ajoyib natija.");
  } else if (overallScore >= 60) {
    tipsUz.push("Yaxshi urinish! Sariq va qizil so‘zlarni sekinroq qayta talaffuz qiling.");
  } else {
    tipsUz.push("Jumla qismlarini sekinroq (0.75x) eshitib, qayta takrorlab ko‘ring.");
  }

  if (redWords.length > 0) {
    tipsUz.push(`E’tibor bering: ${redWords.slice(0, 3).join(", ")} so‘zlarini aniqroq ayting.`);
  }
  if (/[äöü]/i.test(targetSentenceDe)) {
    tipsUz.push("Umlautlarni (ä, ö, ü) yumshoq va lablarni oldinga cho‘zib talaffuz qiling.");
  }

  return {
    overallScore,
    transcriptDe,
    words,
    tipsUz,
  };
}
