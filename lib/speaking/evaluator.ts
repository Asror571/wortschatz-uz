import { detectDeterministicGrammarCorrections } from "@/lib/essay/evaluator";

export type SpeakingResponseMode = "free" | "repeat";
export type SpeakingInputChannel = "text" | "stt" | "audio";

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
  responseMode: SpeakingResponseMode;
  inputChannel: SpeakingInputChannel;
  pronunciationMeasured: boolean;
  evaluationLabelUz: string;
  criteria?: {
    task: number;
    clarity: number;
    grammar: number;
  };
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
    promptUz:
      "Ismingiz, qayerdan ekanligingiz va qayerda yashashingizni ayting.",
    targetSentenceDe:
      "Hallo, ich heiße Timur. Ich komme aus Usbekistan und wohne in Taschkent.",
  },
  {
    id: "sp-bitten-1",
    category: "Bitten",
    level: "A1",
    titleUz: "Muloyim iltimos qilish",
    promptDe: "Bitten Sie jemanden höflich um Hilfe am Bahnhof.",
    promptUz: "Vokzalda biror kishidan muloyimlik bilan yordam so‘rang.",
    targetSentenceDe:
      "Entschuldigung, können Sie mir bitte helfen? Wo fährt der Zug nach Berlin ab?",
  },
  {
    id: "sp-planen-1",
    category: "Planen",
    level: "A2",
    titleUz: "Dam olish kunini rejalashtirish",
    promptDe: "Machen Sie einen Vorschlag für das Wochenende.",
    promptUz: "Do‘stingizga dam olish kuni uchun reja taklif qiling.",
    targetSentenceDe:
      "Hast du am Samstag Zeit? Wir könnten zusammen ins Kino gehen oder Kaffee trinken.",
  },
  {
    id: "sp-bitten-2",
    category: "Bitten",
    level: "A2",
    titleUz: "Restoranda buyurtma berish",
    promptDe:
      "Bitten Sie höflich um die Speisekarte und bestellen Sie ein Getränk.",
    promptUz:
      "Ofitsiantdan muloyimlik bilan menyu so‘rang va ichimlik buyurtma qiling.",
    targetSentenceDe:
      "Entschuldigung, können Sie mir bitte die Speisekarte bringen? Ich möchte gern einen Tee bestellen.",
  },
  {
    id: "sp-planen-2",
    category: "Planen",
    level: "B1",
    titleUz: "Sayohatni birgalikda rejalashtirish",
    promptDe:
      "Schlagen Sie einem Freund eine gemeinsame Reise vor und begründen Sie Ihre Wahl.",
    promptUz:
      "Do‘stingizga birgalikdagi sayohat taklif qiling va nega aynan shu joyni tanlaganingizni tushuntiring.",
    targetSentenceDe:
      "Ich schlage vor, dass wir nächsten Monat nach München fahren, weil ich schon lange das Oktoberfest sehen möchte. Was denkst du?",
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
export interface SpeakingEvalOptions {
  mode?: SpeakingResponseMode;
  inputChannel?: SpeakingInputChannel;
  taskCategory?: SpeakingTask["category"];
}

function evaluateFreeSpeakingResponse(
  transcriptDe: string,
  category: SpeakingTask["category"],
  inputChannel: SpeakingInputChannel,
): SpeakingCheckResult {
  const lower = transcriptDe.toLowerCase();
  const grammarIssues = detectDeterministicGrammarCorrections(transcriptDe);
  const errorCount = grammarIssues.filter((g) => g.type === "error").length;

  let taskChecksTotal = 3;
  let taskChecksPassed = 0;
  const missingHints: string[] = [];

  if (category === "Vorstellen") {
    const hasName =
      /\b(ich heiße|ich heisse|mein name ist|ich bin)\s+[a-zäöüß-]+/i.test(
        transcriptDe,
      );
    const hasOrigin = /\b(aus|komme aus|bin aus)\s+[a-zäöüß-]+/i.test(
      transcriptDe,
    );
    const hasResidence =
      /\b(wohne in|lebe in|wohne bei|in)\s+[a-zäöüß-]+/i.test(transcriptDe);

    if (hasName) taskChecksPassed++;
    else missingHints.push("Ismingizni qo‘shing (masalan: Ich heiße ...).");
    if (hasOrigin) taskChecksPassed++;
    else
      missingHints.push("Qayerdan ekanligingizni ayting (Ich komme aus ...).");
    if (hasResidence) taskChecksPassed++;
    else missingHints.push("Yashash joyingizni ayting (Ich wohne in ...).");
  } else if (category === "Bitten") {
    const hasPolite =
      /\b(bitte|entschuldigung|verzeihung|danke|können|könnten|darf)\b/i.test(
        lower,
      );
    const hasRequest =
      /\b(helfen|hilfe|wo|wann|wie|zug|bahnhof|gleis)\b/i.test(lower) ||
      transcriptDe.includes("?");
    const hasVerbSubject = /\b(ich|sie|wir|der|die|das)\b/i.test(lower);
    if (hasPolite) taskChecksPassed++;
    else
      missingHints.push(
        "Muloyim so‘z (‘bitte’, ‘Entschuldigung’, ‘können Sie’) qo‘shing.",
      );
    if (hasRequest) taskChecksPassed++;
    else missingHints.push("Yordam yoki yo‘l so‘rovini aniq ifodalang.");
    if (hasVerbSubject) taskChecksPassed++;
  } else {
    taskChecksTotal = 2;
    const hasTime =
      /\b(samstag|sonntag|wochenende|morgen|abend|zeit|heute|uhr|monat|woche|nächste[rsn]?)\b/i.test(
        lower,
      );
    const hasProposal =
      /\b(könnten|wollen|gehen|trinken|kino|kaffee|park|lust|treffen|fahren|reise|schlage vor|vorschlagen)\b/i.test(
        lower,
      );
    if (hasTime) taskChecksPassed++;
    else missingHints.push("Vaqt yoki kunni ayting (masalan: am Samstag).");
    if (hasProposal) taskChecksPassed++;
    else missingHints.push("Aniq taklif bildiring (masalan: ins Kino gehen).");
  }

  const taskScore = Math.round((taskChecksPassed / taskChecksTotal) * 100);
  const tokenList = transcriptDe.trim().split(/\s+/).filter(Boolean);
  const clarityScore =
    tokenList.length >= 6 ? 100 : Math.max(40, tokenList.length * 16);
  const grammarScore = Math.max(40, 100 - errorCount * 15);
  const overallScore = Math.round(
    taskScore * 0.45 + clarityScore * 0.2 + grammarScore * 0.35,
  );

  const errorWords = new Set(
    grammarIssues.map((g) => cleanToken(g.original.split(/\s+/)[0] ?? "")),
  );
  const words: WordConfidenceItem[] = tokenList.map((tok) => {
    const norm = cleanToken(tok);
    const flagged = errorWords.has(norm);
    return {
      word: tok,
      confidence: flagged ? 65 : 100,
      status: flagged ? "amber" : "green",
    };
  });

  const tipsUz: string[] = [];
  if (taskChecksPassed === taskChecksTotal && errorCount === 0) {
    tipsUz.push(
      "Vazifa shartlari to‘liq bajarildi va gap tuzilishi ravon! Shahar va mamlakat nomlarini erkin tanlashingiz mumkin.",
    );
  } else {
    tipsUz.push(...missingHints);
    for (const issue of grammarIssues.slice(0, 2)) {
      tipsUz.push(
        `${issue.original} → ${issue.suggestion}: ${issue.explanation_uz}`,
      );
    }
  }

  if (inputChannel === "text") {
    tipsUz.push(
      "Eslatma: bu matn orqali tahlil — talaffuz aniqligini tekshirish uchun ovoz yozishdan foydalaning.",
    );
  } else if (inputChannel === "stt") {
    tipsUz.push(
      "Eslatma: ovozli transkript (STT) matn mazmunini tekshiradi, akustik fonetik talaffuzni emas.",
    );
  } else {
    tipsUz.push(
      "Audio yozuv muvaffaqiyatli qabul qilindi va eshitib tekshirish uchun tayyor.",
    );
  }

  const pronunciationMeasured = inputChannel === "audio";
  const evaluationLabelUz =
    inputChannel === "audio"
      ? "Erkin gapirish · Audio + matn tahlili"
      : inputChannel === "stt"
        ? "Erkin gapirish · STT matn tahlili (fonetik o‘lchovsiz)"
        : "Erkin javob · Faqat matn tahlili (talaffuz o‘lchanmadi)";

  return {
    overallScore,
    transcriptDe,
    responseMode: "free",
    inputChannel,
    pronunciationMeasured,
    evaluationLabelUz,
    criteria: {
      task: taskScore,
      clarity: clarityScore,
      grammar: grammarScore,
    },
    words,
    tipsUz,
  };
}

/**
 * Evaluates German speaking responses cleanly by mode & input channel:
 * - "repeat" mode: word-by-word comparison against target sentence (with audio pronunciation tips only when inputChannel === "audio")
 * - "free" mode: task fulfillment + clarity + German grammar regardless of specific city/country/name choices
 */
export function evaluateSpeakingTranscript(
  transcriptDe: string,
  targetSentenceDe: string,
  options?: SpeakingEvalOptions,
): SpeakingCheckResult {
  const mode: SpeakingResponseMode = options?.mode ?? "repeat";
  const inputChannel: SpeakingInputChannel =
    options?.inputChannel ?? (options?.mode ? "text" : "audio");

  if (mode === "free") {
    return evaluateFreeSpeakingResponse(
      transcriptDe,
      options?.taskCategory ?? "Vorstellen",
      inputChannel,
    );
  }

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
      ? Math.round(
          words.reduce((acc, w) => acc + w.confidence, 0) / words.length,
        )
      : 0;

  const redWords = words.filter((w) => w.status === "red").map((w) => w.word);
  const tipsUz: string[] = [];
  const pronunciationMeasured = inputChannel === "audio";

  if (pronunciationMeasured) {
    if (overallScore >= 85) {
      tipsUz.push("Talaffuzingiz juda aniq va ravon! Ajoyib natija.");
    } else if (overallScore >= 60) {
      tipsUz.push(
        "Yaxshi urinish! Sariq va qizil so‘zlarni sekinroq qayta talaffuz qiling.",
      );
    } else {
      tipsUz.push(
        "Jumla qismlarini sekinroq (0.75x) eshitib, qayta takrorlab ko‘ring.",
      );
    }

    if (redWords.length > 0) {
      tipsUz.push(
        `E’tibor bering: ${redWords.slice(0, 3).join(", ")} so‘zlarini aniqroq ayting.`,
      );
    }
    if (/[äöü]/i.test(targetSentenceDe)) {
      tipsUz.push(
        "Umlautlarni (ä, ö, ü) yumshoq va lablarni oldinga cho‘zib talaffuz qiling.",
      );
    }
  } else {
    if (overallScore >= 85) {
      tipsUz.push("Namuna matniga moslik juda yuqori!");
    } else if (overallScore >= 60) {
      tipsUz.push(
        "Namuna gapidagi asosiy so‘zlar bor, qolgan qismlarni to‘ldiring.",
      );
    } else {
      tipsUz.push("Namuna gapini to‘liqroq yozib yoki ovozda aytib ko‘ring.");
    }
    if (redWords.length > 0) {
      tipsUz.push(
        `Yetishmayotgan yoki farqli so‘zlar: ${redWords.slice(0, 3).join(", ")}.`,
      );
    }
    if (inputChannel === "text") {
      tipsUz.push(
        "Matn rejimida fonetik talaffuz o‘lchanmaydi — talaffuz uchun mikrofon orqali yozing.",
      );
    } else {
      tipsUz.push(
        "STT transkripti faqat tanilgan matnni tekshiradi, akustik talaffuzni emas.",
      );
    }
  }

  const evaluationLabelUz =
    inputChannel === "audio"
      ? "Namunani takrorlash · Audio talaffuz tahlili"
      : inputChannel === "stt"
        ? "Namunani takrorlash · STT matn tahlili"
        : "Namunani takrorlash · Faqat matn tahlili (talaffuz o‘lchanmadi)";

  return {
    overallScore,
    transcriptDe,
    responseMode: "repeat",
    inputChannel,
    pronunciationMeasured,
    evaluationLabelUz,
    words,
    tipsUz,
  };
}
