import type {
  LessonActivityConfig,
  LessonWordItem,
  ListeningBlock,
  ReadingBlock,
} from "@/lib/roadmap/curriculum";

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

const MINI_DIALOGS: Record<string, MiniDialogBlock> = {
  ovqat: {
    id: "dlg-shop",
    topic: "ovqat",
    titleUz: "Mini-dialog: Nonvoyxonada",
    situationUz: "Siz nonvoyxonada yangi non sotib olyapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Sotuvchi",
        textDe: "Guten Morgen! Was darf es heute sein?",
        textUz: "Xayrli tong! Bugun sizga nima beray?",
      },
    ],
    promptUz: "Qanday muloyim javob berasiz?",
    options: [
      { textDe: "Ich möchte bitte ein frisches Brot.", textUz: "Iltimos, bitta yangi non bering." },
      { textDe: "Der Zug fährt um acht Uhr ab.", textUz: "Poyezd soat sakkizda jo‘naydi." },
      { textDe: "Mein Kopf tut heute weh.", textUz: "Bugun boshim og‘riyapti." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Sotuvchi",
      textDe: "Sehr gerne! Das macht 2 Euro 50.",
      textUz: "Marhamat! Hammasi 2 yevro 50 sent.",
    },
  },
  sogliq: {
    id: "dlg-doctor",
    topic: "sogliq",
    titleUz: "Mini-dialog: Shifokor qabulida",
    situationUz: "Shifokor sizdan nima bezovta qilayotganini so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Shifokor",
        textDe: "Guten Tag! Was fehlt Ihnen heute?",
        textUz: "Xayrli kun! Bugun sizni nima bezovta qilyapti?",
      },
    ],
    promptUz: "Holatingizni to‘g‘ri tushuntiring:",
    options: [
      { textDe: "Ich habe Fieber und Husten.", textUz: "Menda isitma va yo‘tal bor." },
      { textDe: "Die Rechnung, bitte!", textUz: "Hisobni keltiring, iltimos!" },
      { textDe: "Ich möchte ein Doppelzimmer buchen.", textUz: "Ikki kishilik xona band qilmoqchiman." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Shifokor",
      textDe: "Alles klar, ich untersuche Sie gleich und schreibe ein Rezept.",
      textUz: "Tushunarli, hozir tekshiraman va retsept yozib beraman.",
    },
  },
  ish: {
    id: "dlg-job",
    topic: "ish",
    titleUz: "Mini-dialog: Ish suhbatida",
    situationUz: "Ish beruvchi sizning tajribangiz haqida so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "HR menejer",
        textDe: "Willkommen! Erzählen Sie bitte kurz über Ihre Erfahrung.",
        textUz: "Xush kelibsiz! Tajribangiz haqida qisqacha aytib bering.",
      },
    ],
    promptUz: "Mos javobni tanlang:",
    options: [
      { textDe: "Ich arbeite seit zwei Jahren im Team und lerne schnell.", textUz: "Ikki yildan beri jamoada ishlayman va tez o‘rganaman." },
      { textDe: "Das Wetter ist heute sehr sonnig.", textUz: "Bugun ob-havo juda quyoshli." },
      { textDe: "Wo ist die Umkleidekabine?", textUz: "Kiyib ko‘rish xonasi qayerda?" },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "HR menejer",
      textDe: "Das klingt sehr gut! Vielen Dank.",
      textUz: "Juda yaxshi eshitiladi! Katta rahmat.",
    },
  },
  shahar: {
    id: "dlg-city",
    topic: "shahar",
    titleUz: "Mini-dialog: Yo‘l so‘rash",
    situationUz: "Siz shaharda vokzalni qidiryapsiz.",
    turnsBefore: [
      {
        speaker: "B",
        name: "Siz",
        textDe: "Entschuldigung, wie komme ich zum Bahnhof?",
        textUz: "Kechirasiz, vokzalga qanday borsam bo‘ladi?",
      },
      {
        speaker: "A",
        name: "Yo‘lovchi",
        textDe: "Gehen Sie geradeaus und an der Ampel links.",
        textUz: "To‘g‘riga yuring va svetofordan chapga buriling.",
      },
    ],
    promptUz: "Qanday minnatdorchilik bildirasiz?",
    options: [
      { textDe: "Vielen Dank für Ihre Hilfe!", textUz: "Yordamingiz uchun katta rahmat!" },
      { textDe: "Ich habe großen Hunger.", textUz: "Qornim juda ochdi." },
      { textDe: "Die Jacke ist mir zu eng.", textUz: "Kurtka menga tor." },
    ],
    correctIndex: 0,
  },
  sayohat: {
    id: "dlg-hotel",
    topic: "sayohat",
    titleUz: "Mini-dialog: Mehmonxonada",
    situationUz: "Siz mehmonxona qabulxonasida xona so‘rayapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Qabulxona",
        textDe: "Guten Abend! Haben Sie eine Reservierung?",
        textUz: "Xayrli kech! Oldindan band qilganmisiz?",
      },
    ],
    promptUz: "To‘g‘ri javobni tanlang:",
    options: [
      { textDe: "Ja, ich habe ein Einzelzimmer für zwei Nächte gebucht.", textUz: "Ha, ikki kechaga bir kishilik xona band qilganman." },
      { textDe: "Ich putze morgens meine Zähne.", textUz: "Ertalab tishlarimni yuvaman." },
      { textDe: "Der Apfel ist rot.", textUz: "Olma qizil." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Qabulxona",
      textDe: "Perfekt! Hier ist Ihr Schlüssel für Zimmer 204.",
      textUz: "Ajoyib! Mana 204-xonaning kaliti.",
    },
  },
  kundalik: {
    id: "dlg-intro",
    topic: "kundalik",
    titleUz: "Mini-dialog: Yangi tanishuv",
    situationUz: "Nemis tili kursida yangi do‘st bilan tanishyapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Anna",
        textDe: "Hallo! Ich heiße Anna. Woher kommst du?",
        textUz: "Salom! Mening ismim Anna. Qayerdansan?",
      },
    ],
    promptUz: "O‘zingizni tanishtiring:",
    options: [
      { textDe: "Hallo Anna! Ich komme aus Usbekistan und lerne Deutsch.", textUz: "Salom Anna! Men O‘zbekistondanman va nemis tilini o‘rganyapman." },
      { textDe: "Die Suppe ist sehr heiß.", textUz: "Sho‘rva juda issiq." },
      { textDe: "Das Paket kommt morgen an.", textUz: "Posilka ertaga yetib keladi." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Anna",
      textDe: "Schön dich kennenzulernen!",
      textUz: "Tanishganimdan xursandman!",
    },
  },
};

export function selectMiniDialogForTopic(topic?: string): MiniDialogBlock {
  if (topic && MINI_DIALOGS[topic]) {
    return MINI_DIALOGS[topic];
  }
  return MINI_DIALOGS.kundalik;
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
    activities.push({
      id: `${lessonId}-essay`,
      type: "essay",
      titleUz: "Insho mashqi (ixtiyoriy)",
      required: false,
      config: {
        essayPromptDe: "Schreiben Sie 3–4 kurze Sätze zu diesem Thema.",
        essayPromptUz: "Ushbu mavzuda nemis tilida 3–4 ta qisqa gap yozing.",
      },
    });
  }

  return activities;
}
