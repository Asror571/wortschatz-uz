import type { RoadmapLesson } from "./curriculum";
import { A0_ALPHABET } from "@/lib/a0/phase6-curriculum";
import { A0_PHONETIC_COMBINATIONS } from "@/lib/a0/pedagogy-studio-data";
import {
  A0_KURSRAUM_TPR_COMMANDS,
  A0_SYLLABUS_MODULES,
} from "@/lib/a0/syllabus-a0-a2";
import {
  A1_SYLLABUS_DETAILS,
  A2_SYLLABUS_DETAILS,
} from "./a1-a2-syllabus-data";
import {
  A1_A2_MODULE_MINI_DRILLS,
  type ModuleMiniDrill,
} from "./a1-a2-practice-drills";
import { selectMiniDialogForTopic } from "@/lib/lesson-engine/exercise-generator";

export type LessonCardKey = "intro" | "vocab" | "grammar" | "test";

export interface LessonGrammarGuide {
  titleUz: string;
  ruleUz: string;
  l1TipUz: string;
  exampleDe: string;
  exampleUz: string;
  drill: ModuleMiniDrill;
}

export interface LessonCardBundle {
  introMode: "alphabet" | "numbers" | "kursraum" | "dialog";
  introTitleUz: string;
  introSubtitleUz: string;
  alphabetLetters: typeof A0_ALPHABET;
  phoneticCombos: typeof A0_PHONETIC_COMBINATIONS;
  tprCommands: typeof A0_KURSRAUM_TPR_COMMANDS;
  dialog: ReturnType<typeof selectMiniDialogForTopic>;
  grammar: LessonGrammarGuide;
}

const UPPER_LEVEL_GRAMMAR: Record<"B1" | "B2" | "C1", LessonGrammarGuide> = {
  B1: {
    titleUz: "B1: Nebensatz va fikr bildirish (obwohl / deshalb)",
    ruleUz:
      "«obwohl» (garchi ... bo‘lsa ham) ergash gapida tuslangan fe’l gap oxiriga tushadi; «deshalb» (shuning uchun) dan keyin esa fe’l darhol 2-o‘rinda turadi.",
    l1TipUz:
      "O‘zbekchada ham ergash gap fe’li oxirida keladi, nemischada verguldan keyingi asosiy gap fe’l bilan boshlanishini unutmang.",
    exampleDe: "Obwohl ich müde bin, lerne ich heute noch dreißig Minuten Deutsch.",
    exampleUz: "Garchi charchagan bo‘lsam ham, bugun yana 30 daqiqa nemis tili o‘rganaman.",
    drill: {
      promptUz: "«obwohl» bilan to‘g‘ri gap tuzilishini tanlang:",
      options: [
        "Obwohl es regnet, gehen wir spazieren.",
        "Obwohl es regnet, wir gehen spazieren.",
        "Obwohl regnet es, gehen wir spazieren.",
      ],
      correctIndex: 0,
      explanationUz:
        "1-qadam: «Obwohl» ergash gapida fe’l oxiriga («regnet») ketadi. 2-qadam: Verguldan keyin asosiy gap darhol fe’l («gehen») bilan boshlanadi.",
      audioDe: "Obwohl es regnet, gehen wir spazieren.",
    },
  },
  B2: {
    titleUz: "B2: Akademik uslub, Passiv va Konjunktiv II",
    ruleUz:
      "B2 darajasida faktlarni neytral bayon qilish uchun Passiv (werden + Partizip II) hamda murakkab bog‘lovchilar (je … desto, sowohl … als auch) qo‘llanadi.",
    l1TipUz:
      "O‘zbek tilidagi «-ladi / -ildi» majhul nisbatiga nemis tilida «werden + Partizip II» shakli mos keladi.",
    exampleDe: "Das neue Projekt wird nächste Woche im Seminar vorgestellt.",
    exampleUz: "Yangi loyiha kelasi hafta seminarda taqdim etiladi.",
    drill: {
      promptUz: "Majhul nisbat (Passiv Präsens) to‘g‘ri tuzilgan qator:",
      options: [
        "Der Bericht wird heute vom Team geprüft.",
        "Der Bericht hat heute vom Team geprüft.",
        "Der Bericht ist heute vom Team prüfen.",
      ],
      correctIndex: 0,
      explanationUz:
        "1-qadam: Passiv Präsens formulasi = «wird + Partizip II». 2-qadam: «prüfen» → «geprüft» gap oxirida turadi.",
      audioDe: "Der Bericht wird heute vom Team geprüft.",
    },
  },
  C1: {
    titleUz: "C1: Nominalstil va ilmiy-falsafiy bog‘lovchilar",
    ruleUz:
      "C1 darajasida ergash gaplar o‘rniga Nominalisierung (predlog + otlashgan ifoda: «aufgrund des Klimawandels», «trotz der Herausforderungen») ishlatiladi.",
    l1TipUz:
      "O‘zbekchada «... tufayli / ... ga qaramay» deb beriladigan akademik jumlalarda nemis tilida Genitiv boshqaruvchi predloglar qo‘llanadi.",
    exampleDe: "Aufgrund der steigenden Nachfrage wurden neue Kurse eröffnet.",
    exampleUz: "Talab ortib borayotgani sababli yangi kurslar ochildi.",
    drill: {
      promptUz: "«trotz» (ga qaramay) Genitiv predlogi bilan to‘g‘ri variant:",
      options: [
        "Trotz des schlechten Wetters fand das Treffen statt.",
        "Trotz dem schlechtes Wetter fand das Treffen statt.",
        "Trotz das schlechte Wetter fand das Treffen statt.",
      ],
      correctIndex: 0,
      explanationUz:
        "1-qadam: «trotz» rasmiy/C1 uslubida Genitiv boshqaradi. 2-qadam: «das Wetter» Genitivda «des schlechten Wetters» bo‘ladi.",
      audioDe: "Trotz des schlechten Wetters fand das Treffen statt.",
    },
  },
};

function resolveA0Guide(lesson: RoadmapLesson): LessonGrammarGuide {
  const modIdx =
    lesson.id === "a0-u1-l1"
      ? 0
      : lesson.id === "a0-u1-l2"
        ? 1
        : lesson.id === "a0-u1-cp"
          ? 1
          : lesson.id === "a0-u2-l1"
            ? 2
            : lesson.id === "a0-u2-l2"
              ? 3
              : lesson.id === "a0-u2-cp"
                ? 3
                : lesson.id === "a0-u3-l1"
                  ? 4
                  : lesson.id === "a0-u3-l2"
                    ? 6
                    : 7;

  const mod = A0_SYLLABUS_MODULES[modIdx] ?? A0_SYLLABUS_MODULES[0];
  const quiz = mod.amaliyQuiz[0];
  const correctIdx = Math.max(
    0,
    quiz?.options.findIndex((o) => o === quiz.correctAnswer) ?? 0,
  ) as 0 | 1 | 2;
  const opts = (quiz?.options.slice(0, 3) ?? [
    mod.leksika[0]?.exampleDe ?? "Hallo! Wie geht es dir?",
    "Ich Taschkent wohne.",
    "Guten Nacht am Morgen!",
  ]) as [string, string, string];

  return {
    titleUz: `${mod.code} · ${mod.titleUz}`,
    ruleUz: mod.grammarSummaryUz,
    l1TipUz: mod.nutqVazifalariUz,
    exampleDe: mod.leksika[0]?.exampleDe ?? "Hallo! Ich lerne Deutsch.",
    exampleUz: mod.leksika[0]?.exampleUz ?? "Salom! Men nemis tilini o‘rganyapman.",
    drill: {
      promptUz: quiz?.promptUz ?? "To‘g‘ri variantni tanlang:",
      options: opts,
      correctIndex: correctIdx,
      explanationUz:
        quiz?.explanationUz ??
        "Nemis tilida tuslangan fe’l doimo 2-o‘rinda turadi va har bir ot o‘z artikli (der/die/das) bilan yodlanadi.",
      audioDe: quiz?.audioText ?? mod.leksika[0]?.exampleDe ?? "Hallo!",
    },
  };
}

function resolveCefrGuide(
  lesson: RoadmapLesson,
  level: "A1" | "A2",
): LessonGrammarGuide {
  const details = level === "A1" ? A1_SYLLABUS_DETAILS : A2_SYLLABUS_DETAILS;
  const matched =
    details.find((d) => d.linkedLessonId === lesson.id) ??
    details[Math.max(0, lesson.number - 1) % details.length];
  const drill = A1_A2_MODULE_MINI_DRILLS[matched.code];
  return {
    titleUz: `${matched.code} · ${matched.titleUz}`,
    ruleUz: matched.grammatikaUz,
    l1TipUz: matched.culturalTipUz ?? matched.nutqVazifalariUz,
    exampleDe: matched.audioExampleDe,
    exampleUz: matched.audioExampleUz,
    drill,
  };
}

export function getLessonModuleCards(lesson: RoadmapLesson): LessonCardBundle {
  const topic = lesson.words[0]?.topic ?? "kundalik";
  const dialog = selectMiniDialogForTopic(topic);

  const introMode: LessonCardBundle["introMode"] =
    lesson.id === "a0-u1-l1"
      ? "alphabet"
      : lesson.id === "a0-u2-l1"
        ? "numbers"
        : lesson.id === "a0-u2-l2"
          ? "kursraum"
          : "dialog";

  const introTitleUz =
    introMode === "alphabet"
      ? "Alifbo va tovushlar (30 harf)"
      : introMode === "numbers"
        ? "Sonlar (0–100) va imlo"
        : introMode === "kursraum"
          ? "Im Kursraum — sinfxona buyruqlari"
          : dialog.titleUz.replace("Mini-dialog: ", "Mavzu: ");

  const introSubtitleUz =
    introMode === "alphabet"
      ? "A–Z, Ä Ö Ü ß harflari va 14 ta talaffuz qoidasi"
      : introMode === "numbers"
        ? "0–100 sonlarning teskari o‘qilishi va audio mashqi"
        : introMode === "kursraum"
          ? "O‘qituvchi ko‘rsatmalari va sinfdagi tayanch iboralar"
          : dialog.situationUz;

  const grammar: LessonGrammarGuide =
    lesson.level === "A0"
      ? resolveA0Guide(lesson)
      : lesson.level === "A1" || lesson.level === "A2"
        ? resolveCefrGuide(lesson, lesson.level)
        : UPPER_LEVEL_GRAMMAR[lesson.level];

  return {
    introMode,
    introTitleUz,
    introSubtitleUz,
    alphabetLetters: A0_ALPHABET,
    phoneticCombos: A0_PHONETIC_COMBINATIONS,
    tprCommands: A0_KURSRAUM_TPR_COMMANDS,
    dialog,
    grammar,
  };
}

const LESSON_CARDS_STORAGE_KEY = "lummeo_lesson_cards_v1";

export type LessonCardCompletionMap = Record<string, Partial<Record<LessonCardKey, boolean>>>;

export function loadLessonCardCompletionMap(): LessonCardCompletionMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(LESSON_CARDS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LessonCardCompletionMap) : {};
  } catch {
    return {};
  }
}

export function markLessonCardDone(
  lessonId: string,
  cardKey: LessonCardKey,
): LessonCardCompletionMap {
  const prev = loadLessonCardCompletionMap();
  const next: LessonCardCompletionMap = {
    ...prev,
    [lessonId]: {
      ...(prev[lessonId] ?? {}),
      [cardKey]: true,
    },
  };
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(LESSON_CARDS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  }
  return next;
}

const DE_ONES = [
  "null",
  "eins",
  "zwei",
  "drei",
  "vier",
  "fünf",
  "sechs",
  "sieben",
  "acht",
  "neun",
  "zehn",
  "elf",
  "zwölf",
  "dreizehn",
  "vierzehn",
  "fünfzehn",
  "sechzehn",
  "siebzehn",
  "achtzehn",
  "neunzehn",
];

const DE_TENS = [
  "",
  "",
  "zwanzig",
  "dreißig",
  "vierzig",
  "fünfzig",
  "sechzig",
  "siebzig",
  "achtzig",
  "neunzig",
];

/** Converts 0..100 integer into standard German number word. */
export function numberToGermanDe(n: number): string {
  const num = Math.max(0, Math.min(100, Math.round(n)));
  if (num === 100) return "hundert";
  if (num < 20) return DE_ONES[num];
  const ones = num % 10;
  const tens = Math.floor(num / 10);
  if (ones === 0) return DE_TENS[tens];
  const prefix = ones === 1 ? "ein" : DE_ONES[ones];
  return `${prefix}und${DE_TENS[tens]}`;
}
