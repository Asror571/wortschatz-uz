import a0CurriculumRaw from "@/data/a0_curriculum.json";
import a1CurriculumRaw from "@/data/a1_curriculum.json";
import {
  generateVariedLessonActivities,
  type MiniDialogBlock,
} from "@/lib/lesson-engine/exercise-generator";
import {
  A1_UNIT_SUITES,
  A2_LESSON_SUITES,
} from "@/lib/lesson-engine/topic-packs";
import {
  A0_FAMILY_HOME_WORDS,
  A0_GREETINGS_WORDS,
  A2_DAILY_HOUSEHOLD_WORDS,
  A2_HEALTH_TRAVEL_WORDS,
  A2_HOBBIES_FREETIME_WORDS,
  A2_WORK_CAREER_WORDS,
  A2_WORK_LISTENING,
  A2_WORK_READING,
  B1_ENVIRONMENT_WORDS,
  B1_HEALTH_WORDS,
  B1_MEDIA_DIGITAL_WORDS,
  B1_OPINION_EXAM_WORDS,
  B1_OPINION_READING,
  B1_TRAVEL_WORDS,
  B1_WORK_CAREER_WORDS,
  B1_WORK_INTERVIEW_READING,
  B2_ACADEMIC_PRO_WORDS,
  B2_SOCIETY_POLITICS_WORDS,
  B2_ECONOMY_WORDS,
  B2_TECHNOLOGY_WORDS,
  B2_HOUSING_WORDS,
  B2_BUREAUCRACY_WORDS,
  C1_CULTURE_ARTS_WORDS,
  C1_GLOBAL_ISSUES_WORDS,
  C1_ACADEMIC_STYLE_WORDS,
  C1_PHILOSOPHY_SCIENCE_WORDS,
  C1_IDIOMS_WORDS,
  C1_NUANCE_CONNECTORS_WORDS,
  B2_MEDIA_WORDS,
  B2_EDUCATION_SYSTEM_WORDS,
  C1_NEGOTIATION_WORDS,
  C1_ARGUMENTATION_WORDS,
  C1_ACADEMIC_WORDS,
  C1_STUDIENKOLLEG_WORDS,
  C1_LEGAL_LANGUAGE_WORDS,
  C1_LEADERSHIP_PROJECT_WORDS,
  C1_ECONOMICS_WORDS,
  C1_SUSTAINABILITY_POLICY_WORDS,
  B2_AUSBILDUNG_CONTRACT_WORDS,
  B2_WORKPLACE_RIGHTS_WORDS,
  B1_HOUSING_WORDS,
  B1_BUREAUCRACY_BASICS_WORDS,
  B1_FINANCE_WORDS,
  B1_HEALTHCARE_SYSTEM_WORDS,
  B1_FAMILY_RELATIONS_WORDS,
  B1_TRAFFIC_DRIVING_WORDS,
  B2_WORKPLACE_SAFETY_WORDS,
  B2_INTERCULTURAL_WORDS,
  B2_INSURANCE_TYPES_WORDS,
  B2_DIGITAL_SECURITY_WORDS,
  B1_CONSUMER_RIGHTS_WORDS,
  B1_SCHOOL_SYSTEM_WORDS,
} from "./word-banks";
import {
  A2_APPEARANCE_MODE_WORDS,
  A2_BEHOERDE_LISTENING,
  A2_DIGITAL_READING,
  A2_EDUCATION_CAREER_WORDS,
  A2_ENVIRONMENT_WORDS,
  A2_FESTIVALS_CULTURE_WORDS,
  A2_FUTURE_DREAMS_WORDS,
  A2_MEDIA_TECH_WORDS,
  A2_PAST_BIO_WORDS,
  A2_SERVICES_OFFICES_WORDS,
  A2_TRADITION_READING,
} from "./a2-syllabus-words";

export type CefrLevelCode = "A0" | "A1" | "A2" | "B1" | "B2" | "C1";

export type ActivityType =
  | "intro_cards"
  | "matching"
  | "quiz_de_uz"
  | "quiz_uz_de"
  | "quiz_listening"
  | "quiz_typing"
  | "quiz_gap_fill"
  | "article_game"
  | "sentence_builder"
  | "mini_dialog"
  | "reading"
  | "listening"
  | "essay";

export interface LessonWordItem {
  id: string;
  lemma: string;
  article?: "der" | "die" | "das" | null;
  pos: "noun" | "verb" | "adj" | "phrase";
  level: CefrLevelCode;
  topic: string;
  translationUz: string;
  ipa?: string;
  exampleDe: string;
  exampleUz: string;
  gapSentenceDe?: string; // uses ___ for lemma
}

export interface ReadingBlock {
  titleDe: string;
  titleUz: string;
  textDe: string;
  glossary: Record<string, string>;
  questions: Array<{
    id: string;
    promptUz: string;
    options: string[];
    correctIndex: number;
  }>;
}

export interface ListeningBlock {
  titleUz: string;
  transcriptDe: string;
  transcriptUz: string;
  maxPlaysInTestMode: number;
  questions: Array<{
    id: string;
    promptUz: string;
    options: string[];
    correctIndex: number;
  }>;
}

export interface LessonActivityConfig {
  id: string;
  type: ActivityType;
  titleUz: string;
  required: boolean;
  config?: {
    pairCount?: number;
    questionCount?: number;
    testMode?: boolean;
    reading?: ReadingBlock;
    listening?: ListeningBlock;
    miniDialog?: MiniDialogBlock;
    essayPromptDe?: string;
    essayPromptUz?: string;
  };
}

export interface RoadmapLesson {
  id: string;
  number: number;
  unitId: string;
  level: CefrLevelCode;
  titleUz: string;
  titleDe: string;
  kind: "lesson" | "chest" | "checkpoint";
  wordCount: number;
  estimatedMinutes: number;
  words: LessonWordItem[];
  activities: LessonActivityConfig[];
}

export interface RoadmapUnit {
  id: string;
  level: CefrLevelCode;
  order: number;
  titleUz: string;
  titleDe: string;
  descriptionUz: string;
  lessons: RoadmapLesson[];
}

export const LESSON_1_WORDS: LessonWordItem[] = [
  {
    id: "l1-w1",
    lemma: "Hallo",
    pos: "phrase",
    level: "A1",
    topic: "salomlashish",
    translationUz: "salom",
    ipa: "/haˈloː/",
    exampleDe: "Hallo! Wie geht es dir?",
    exampleUz: "Salom! Ishlaring qalay?",
    gapSentenceDe: "___! Wie geht es dir heute?",
  },
  {
    id: "l1-w2",
    lemma: "Apfel",
    article: "der",
    pos: "noun",
    level: "A1",
    topic: "kundalik",
    translationUz: "olma",
    ipa: "/ˈap͡fl̩/",
    exampleDe: "Der Apfel ist rot und süß.",
    exampleUz: "Olma qizil va shirin.",
    gapSentenceDe: "Ich esse jeden Morgen einen ___.",
  },
  {
    id: "l1-w3",
    lemma: "Haus",
    article: "das",
    pos: "noun",
    level: "A1",
    topic: "kundalik",
    translationUz: "uy",
    ipa: "/haʊ̯s/",
    exampleDe: "Das Haus ist sehr groß.",
    exampleUz: "Uy juda katta.",
    gapSentenceDe: "Wir wohnen in einem kleinen ___.",
  },
  {
    id: "l1-w4",
    lemma: "Familie",
    article: "die",
    pos: "noun",
    level: "A1",
    topic: "oila",
    translationUz: "oila",
    ipa: "/faˈmiːli̯ə/",
    exampleDe: "Meine Familie wohnt in Taschkent.",
    exampleUz: "Mening oilam Toshkentda yashaydi.",
    gapSentenceDe: "Meine ___ ist sehr freundlich.",
  },
  {
    id: "l1-w5",
    lemma: "Buch",
    article: "das",
    pos: "noun",
    level: "A1",
    topic: "oqish",
    translationUz: "kitob",
    ipa: "/buːx/",
    exampleDe: "Ich lese ein interessantes Buch.",
    exampleUz: "Men qiziqarli kitob o‘qiyapman.",
    gapSentenceDe: "Das ___ liegt auf dem Tisch.",
  },
  {
    id: "l1-w6",
    lemma: "Straße",
    article: "die",
    pos: "noun",
    level: "A1",
    topic: "shahar",
    translationUz: "ko‘cha",
    ipa: "/ˈʃtʁaːsə/",
    exampleDe: "Die Straße ist ruhig.",
    exampleUz: "Ko‘cha tinch.",
    gapSentenceDe: "In welcher ___ wohnst du?",
  },
  {
    id: "l1-w7",
    lemma: "Bahnhof",
    article: "der",
    pos: "noun",
    level: "A1",
    topic: "shahar",
    translationUz: "vokzal",
    ipa: "/ˈbaːnhoːf/",
    exampleDe: "Der Bahnhof ist im Zentrum.",
    exampleUz: "Vokzal markazda joylashgan.",
    gapSentenceDe: "Der Zug fährt vom ___ ab.",
  },
  {
    id: "l1-w8",
    lemma: "Zeitung",
    article: "die",
    pos: "noun",
    level: "A1",
    topic: "kundalik",
    translationUz: "gazeta",
    ipa: "/ˈt͡saɪ̯tʊŋ/",
    exampleDe: "Er liest morgens die Zeitung.",
    exampleUz: "U ertalab gazeta o‘qiydi.",
    gapSentenceDe: "Morgens lese ich eine ___.",
  },
  {
    id: "l1-w9",
    lemma: "Mädchen",
    article: "das",
    pos: "noun",
    level: "A1",
    topic: "oila",
    translationUz: "qiz bola",
    ipa: "/ˈmɛːtçən/",
    exampleDe: "Das Mädchen lernt Deutsch.",
    exampleUz: "Qiz bola nemis tilini o‘rganyapti.",
    gapSentenceDe: "Das ___ geht in die Schule.",
  },
  {
    id: "l1-w10",
    lemma: "lernen",
    pos: "verb",
    level: "A1",
    topic: "oqish",
    translationUz: "o‘rganmoq",
    ipa: "/ˈlɛʁnən/",
    exampleDe: "Wir lernen zusammen Deutsch.",
    exampleUz: "Biz birga nemis tilini o‘rganyapmiz.",
    gapSentenceDe: "Ich möchte schnell Deutsch ___.",
  },
];

const LESSON_1_READING: ReadingBlock = {
  titleDe: "Ein Morgen in Berlin",
  titleUz: "Berlinda bir tong",
  textDe:
    "Hallo! Ich bin Timur. Morgens esse ich einen Apfel und lese ein Buch. Meine Familie wohnt in einem kleinen Haus. Dann gehe ich über die Straße zum Bahnhof.",
  glossary: {
    Hallo: "salom",
    Morgens: "ertalab",
    Apfel: "olma (der Apfel)",
    Buch: "kitob (das Buch)",
    Familie: "oila (die Familie)",
    Haus: "uy (das Haus)",
    Straße: "ko‘cha (die Straße)",
    Bahnhof: "vokzal (der Bahnhof)",
  },
  questions: [
    {
      id: "r1",
      promptUz: "Timur ertalab nima yeydi?",
      options: ["Olma", "Non", "Pishloq", "Sho‘rva"],
      correctIndex: 0,
    },
    {
      id: "r2",
      promptUz: "Timur keyin qayerga boradi?",
      options: ["Maktabga", "Vokzalga", "Bozorga", "Parkka"],
      correctIndex: 1,
    },
  ],
};

const LESSON_1_LISTENING: ListeningBlock = {
  titleUz: "Audio dialog: Tanishuv",
  transcriptDe:
    "Hallo! Ich heiße Anna. Ich lerne jeden Tag Deutsch und lese gern Bücher.",
  transcriptUz:
    "Salom! Mening ismim Anna. Men har kuni nemis tilini o‘rganaman va kitob o‘qishni yaxshi ko‘raman.",
  maxPlaysInTestMode: 2,
  questions: [
    {
      id: "ls1",
      promptUz: "Anna har kuni nima qiladi?",
      options: [
        "Nemis tilini o‘rganadi",
        "Futbol o‘ynaydi",
        "Sayohat qiladi",
        "Ovqat pishiradi",
      ],
      correctIndex: 0,
    },
  ],
};

function makeStandardActivities(
  lessonId: string,
  includeFullSuite = false,
  customReading: ReadingBlock = LESSON_1_READING,
  customListening: ListeningBlock = LESSON_1_LISTENING,
): LessonActivityConfig[] {
  const base: LessonActivityConfig[] = [
    {
      id: `${lessonId}-intro`,
      type: "intro_cards",
      titleUz: "Yangi so‘zlar",
      required: true,
    },
    {
      id: `${lessonId}-match`,
      type: "matching",
      titleUz: "Juftlashtirish",
      required: true,
      config: { pairCount: includeFullSuite ? 8 : 6 },
    },
    {
      id: `${lessonId}-q-de-uz`,
      type: "quiz_de_uz",
      titleUz: "Tarjima testi (DE → UZ)",
      required: true,
      config: { questionCount: 4 },
    },
    {
      id: `${lessonId}-article`,
      type: "article_game",
      titleUz: "Artikl o‘yini (der / die / das)",
      required: true,
    },
    {
      id: `${lessonId}-typing`,
      type: "quiz_typing",
      titleUz: "Yozish mashqi",
      required: true,
      config: { questionCount: 3 },
    },
  ];

  if (includeFullSuite) {
    base.push(
      {
        id: `${lessonId}-reading`,
        type: "reading",
        titleUz: "O‘qish (Lesen)",
        required: true,
        config: { reading: customReading },
      },
      {
        id: `${lessonId}-listening`,
        type: "listening",
        titleUz: "Tinglash (Hören)",
        required: true,
        config: { listening: customListening, testMode: false },
      },
      {
        id: `${lessonId}-essay`,
        type: "essay",
        titleUz: "Insho mashqi (ixtiyoriy)",
        required: false,
        config: {
          essayPromptDe: "Stellen Sie sich kurz vor (3–4 Sätze).",
          essayPromptUz: "O‘zingiz haqingizda nemis tilida 3–4 gap yozing.",
        },
      },
    );
  }
  return base;
}

interface RawA1Unit {
  id: string;
  level: "A1";
  order: number;
  titleUz: string;
  titleDe: string;
  descriptionUz: string;
  lessons: Array<{
    id: string;
    number: number;
    unitId: string;
    level: "A1";
    titleUz: string;
    titleDe: string;
    kind: "lesson" | "chest" | "checkpoint";
    wordCount: number;
    estimatedMinutes: number;
    words: LessonWordItem[];
  }>;
}

const A1_JSON_UNITS: RoadmapUnit[] = (
  (a1CurriculumRaw as { units: RawA1Unit[] }).units ?? []
).map((u) => {
  const unitSuite = A1_UNIT_SUITES[u.id];
  return {
    ...u,
    lessons: u.lessons.map((l) => ({
      ...l,
      activities: generateVariedLessonActivities(l.id, l.words, {
        includeFullSuite: l.number === 1,
        reading: unitSuite?.reading ?? LESSON_1_READING,
        listening: unitSuite?.listening ?? LESSON_1_LISTENING,
      }),
    })),
  };
});

interface RawA0Word {
  id: string;
  lemma: string;
  article?: "der" | "die" | "das" | null;
  translationUz: string;
  pronunciationUz?: string;
  exampleDe: string;
  exampleUz: string;
}

interface RawA0Section {
  id: string;
  lessons: Array<{ words: RawA0Word[] }>;
}

function mapA0SectionWords(
  sectionId: string,
  topic: string,
  limit = 8,
): LessonWordItem[] {
  const sections =
    (a0CurriculumRaw as { sections: RawA0Section[] }).sections ?? [];
  const sec = sections.find((s) => s.id === sectionId);
  if (!sec) return [];
  const rawWords = sec.lessons.flatMap((l) => l.words).slice(0, limit);
  return rawWords.map((w) => ({
    id: w.id,
    lemma: w.lemma,
    article: w.article ?? null,
    pos: w.article ? "noun" : "phrase",
    level: "A0",
    topic,
    translationUz: w.translationUz,
    ipa: w.pronunciationUz,
    exampleDe: w.exampleDe,
    exampleUz: w.exampleUz,
    gapSentenceDe: w.exampleDe.includes(w.lemma)
      ? w.exampleDe.replace(w.lemma, "___")
      : `___ (${w.translationUz})`,
  }));
}

const A0_ALPHABET_WORDS = [
  ...mapA0SectionWords("a0-s01-alifbo", "salomlashish", 5),
  ...A0_GREETINGS_WORDS.slice(0, 4),
];
const A0_NUMBERS_WORDS = [
  ...mapA0SectionWords("a0-s04-sonlar-20", "kundalik", 4),
  ...mapA0SectionWords("a0-s05-sonlar-100", "kundalik", 4),
];
const A0_KURSRAUM_WORDS = mapA0SectionWords("a0-s09-kundalik", "uy", 8);
const A0_ARTICLE_FOUNDATION_WORDS = mapA0SectionWords(
  "a0-s06-artikllar",
  "kundalik",
  8,
);
const A0_COLORS_VERBS_WORDS = [
  ...mapA0SectionWords("a0-s08-ranglar", "kiyim", 4),
  ...mapA0SectionWords("a0-s13-fellar", "kundalik", 2),
  ...mapA0SectionWords("a0-s15-savollar", "tanishuv", 2),
];

export const ROADMAP_UNITS: RoadmapUnit[] = [
  {
    id: "a0-u1",
    level: "A0",
    order: 1,
    titleUz: "1-bo‘lim: Alifbo, tovushlar va salomlashish",
    titleDe: "A0.1–A0.2 · Alphabet & Begrüßung",
    descriptionUz:
      "Nemis alifbosi (30 harf), IPA tovushlar, salomlashish va ilk tanishuv.",
    lessons: [
      {
        id: "a0-u1-l1",
        number: 1,
        unitId: "a0-u1",
        level: "A0",
        titleUz: "1-dars: Alifbo (30 harf) va talaffuz",
        titleDe: "A0.1 · Das Alphabet und die Laute",
        kind: "lesson",
        wordCount: A0_ALPHABET_WORDS.length,
        estimatedMinutes: 6,
        words: A0_ALPHABET_WORDS,
        activities: makeStandardActivities("a0-u1-l1", true),
      },
      {
        id: "a0-u1-l2",
        number: 2,
        unitId: "a0-u1",
        level: "A0",
        titleUz: "2-dars: Salomlashish, tanishuv va oila",
        titleDe: "A0.2 · Begrüßen, Familie & Haus",
        kind: "lesson",
        wordCount: A0_FAMILY_HOME_WORDS.length,
        estimatedMinutes: 6,
        words: A0_FAMILY_HOME_WORDS,
        activities: makeStandardActivities("a0-u1-l2"),
      },
      {
        id: "a0-u1-cp",
        number: 3,
        unitId: "a0-u1",
        level: "A0",
        titleUz: "A0 Bo‘lim nazorati 1",
        titleDe: "A0 Checkpoint 1",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 8,
        words: [
          ...A0_ALPHABET_WORDS.slice(0, 5),
          ...A0_FAMILY_HOME_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("a0-u1-cp"),
      },
    ],
  },
  {
    id: "a0-u2",
    level: "A0",
    order: 2,
    titleUz: "2-bo‘lim: Sonlar (0–100) va Im Kursraum",
    titleDe: "A0.3–A0.4 · Zahlen & Im Kursraum",
    descriptionUz:
      "0 dan 100 gacha sonlar, telefon raqami va sinfxonada ko‘p ishlatiladigan iboralar.",
    lessons: [
      {
        id: "a0-u2-l1",
        number: 4,
        unitId: "a0-u2",
        level: "A0",
        titleUz: "4-dars: Sonlar 0–100 va telefon raqami",
        titleDe: "A0.3 · Zahlen von 0 bis 100",
        kind: "lesson",
        wordCount: A0_NUMBERS_WORDS.length,
        estimatedMinutes: 6,
        words: A0_NUMBERS_WORDS,
        activities: makeStandardActivities("a0-u2-l1"),
      },
      {
        id: "a0-u2-l2",
        number: 5,
        unitId: "a0-u2",
        level: "A0",
        titleUz: "5-dars: Im Kursraum — sinfxona va buyumlar",
        titleDe: "A0.4 · Im Kursraum (TPR)",
        kind: "lesson",
        wordCount: A0_KURSRAUM_WORDS.length,
        estimatedMinutes: 6,
        words: A0_KURSRAUM_WORDS,
        activities: makeStandardActivities("a0-u2-l2"),
      },
      {
        id: "a0-u2-cp",
        number: 6,
        unitId: "a0-u2",
        level: "A0",
        titleUz: "A0 Bo‘lim nazorati 2",
        titleDe: "A0 Checkpoint 2",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 8,
        words: [
          ...A0_NUMBERS_WORDS.slice(0, 5),
          ...A0_KURSRAUM_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("a0-u2-cp"),
      },
    ],
  },
  {
    id: "a0-u3",
    level: "A0",
    order: 3,
    titleUz: "3-bo‘lim: Artikl (der/die/das), ranglar va ilk suhbat",
    titleDe: "A0.5–A0.8 · Artikel, Farben & Erstes Gespräch",
    descriptionUz:
      "Otlar jinsini rang bilan yodlash, sein/haben fe’llari va W-savollar.",
    lessons: [
      {
        id: "a0-u3-l1",
        number: 7,
        unitId: "a0-u3",
        level: "A0",
        titleUz: "7-dars: Der, die, das — artikllar asoslari",
        titleDe: "A0.5 · Artikel und Genus",
        kind: "lesson",
        wordCount: A0_ARTICLE_FOUNDATION_WORDS.length,
        estimatedMinutes: 6,
        words: A0_ARTICLE_FOUNDATION_WORDS,
        activities: makeStandardActivities("a0-u3-l1"),
      },
      {
        id: "a0-u3-l2",
        number: 8,
        unitId: "a0-u3",
        level: "A0",
        titleUz: "8-dars: Ranglar, fe’llar va savol so‘zlari",
        titleDe: "A0.6–A0.8 · Farben, Verben & W-Fragen",
        kind: "lesson",
        wordCount: A0_COLORS_VERBS_WORDS.length,
        estimatedMinutes: 6,
        words: A0_COLORS_VERBS_WORDS,
        activities: makeStandardActivities("a0-u3-l2"),
      },
      {
        id: "a0-u3-cp",
        number: 9,
        unitId: "a0-u3",
        level: "A0",
        titleUz: "A0 Yakuniy nazorat (A1 ga o‘tish)",
        titleDe: "A0 Abschlussprüfung",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 8,
        words: [
          ...A0_ARTICLE_FOUNDATION_WORDS.slice(0, 5),
          ...A0_COLORS_VERBS_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("a0-u3-cp"),
      },
    ],
  },
  ...A1_JSON_UNITS,
  {
    id: "a2-u1",
    level: "A2",
    order: 1,
    titleUz: "A2: Ish, sayohat va sog‘liq",
    titleDe: "Beruf, Reisen & Gesundheit",
    descriptionUz: "Kasblar, ishga ariza, shifokor qabuli va sayohat so‘zlari.",
    lessons: [
      {
        id: "a2-u1-l1",
        number: 1,
        unitId: "a2-u1",
        level: "A2",
        titleUz: "Dars 1: Ish joyi va kasblar",
        titleDe: "Lektion 1: Beruf & Alltag",
        kind: "lesson",
        wordCount: A2_WORK_CAREER_WORDS.length,
        estimatedMinutes: 7,
        words: A2_WORK_CAREER_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u1-l1",
          A2_WORK_CAREER_WORDS,
          {
            includeFullSuite: true,
            reading: A2_WORK_READING,
            listening: A2_WORK_LISTENING,
          },
        ),
      },
      {
        id: "a2-u1-l2",
        number: 2,
        unitId: "a2-u1",
        level: "A2",
        titleUz: "Dars 2: Sog‘liq va sayohat",
        titleDe: "Lektion 2: Gesundheit & Reisen",
        kind: "lesson",
        wordCount: A2_HEALTH_TRAVEL_WORDS.length,
        estimatedMinutes: 7,
        words: A2_HEALTH_TRAVEL_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u1-l2",
          A2_HEALTH_TRAVEL_WORDS,
          {},
        ),
      },
      {
        id: "a2-u1-cp",
        number: 3,
        unitId: "a2-u1",
        level: "A2",
        titleUz: "A2 Bo‘lim nazorati",
        titleDe: "A2 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 8,
        words: [
          ...A2_WORK_CAREER_WORDS.slice(0, 5),
          ...A2_HEALTH_TRAVEL_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "a2-u1-cp",
          [
            ...A2_WORK_CAREER_WORDS.slice(0, 5),
            ...A2_HEALTH_TRAVEL_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "a2-u2",
    level: "A2",
    order: 2,
    titleUz: "A2: Kundalik turmush va bo‘sh vaqt",
    titleDe: "Alltag & Freizeit",
    descriptionUz:
      "Uy-ro‘zg‘or ishlari, qo‘shnilar va hobbi/sport bilan bog‘liq so‘zlar.",
    lessons: [
      {
        id: "a2-u2-l1",
        number: 1,
        unitId: "a2-u2",
        level: "A2",
        titleUz: "Dars 1: Uy-ro‘zg‘or ishlari",
        titleDe: "Lektion 1: Haushalt",
        kind: "lesson",
        wordCount: A2_DAILY_HOUSEHOLD_WORDS.length,
        estimatedMinutes: 7,
        words: A2_DAILY_HOUSEHOLD_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u2-l1",
          A2_DAILY_HOUSEHOLD_WORDS,
          {
            includeFullSuite: true,
            reading: A2_LESSON_SUITES["a2-u2-l1"].reading,
            listening: A2_WORK_LISTENING,
          },
        ),
      },
      {
        id: "a2-u2-l2",
        number: 2,
        unitId: "a2-u2",
        level: "A2",
        titleUz: "Dars 2: Hobbi va bo‘sh vaqt",
        titleDe: "Lektion 2: Hobbys & Freizeit",
        kind: "lesson",
        wordCount: A2_HOBBIES_FREETIME_WORDS.length,
        estimatedMinutes: 7,
        words: A2_HOBBIES_FREETIME_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u2-l2",
          A2_HOBBIES_FREETIME_WORDS,
          {},
        ),
      },
      {
        id: "a2-u2-cp",
        number: 3,
        unitId: "a2-u2",
        level: "A2",
        titleUz: "A2 Bo‘lim nazorati 2",
        titleDe: "A2 Checkpoint 2",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 8,
        words: [
          ...A2_DAILY_HOUSEHOLD_WORDS.slice(0, 5),
          ...A2_HOBBIES_FREETIME_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "a2-u2-cp",
          [
            ...A2_DAILY_HOUSEHOLD_WORDS.slice(0, 5),
            ...A2_HOBBIES_FREETIME_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "a2-u3",
    level: "A2",
    order: 3,
    titleUz: "A2: O‘tmish, tashqi ko‘rinish va moda",
    titleDe: "Vergangenes, Aussehen & Mode",
    descriptionUz:
      "Perfekt va Präteritumda hayotiy voqealarni hikoya qilish, shaxsni tasvirlash va onlayn xarid.",
    lessons: [
      {
        id: "a2-u3-l1",
        number: 1,
        unitId: "a2-u3",
        level: "A2",
        titleUz: "Dars 1: O‘tmishni hikoya qilish (Perfekt)",
        titleDe: "Lektion 1: Vergangenes erzählen",
        kind: "lesson",
        wordCount: A2_PAST_BIO_WORDS.length,
        estimatedMinutes: 8,
        words: A2_PAST_BIO_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u3-l1",
          A2_PAST_BIO_WORDS,
          {
            includeFullSuite: true,
            reading: A2_LESSON_SUITES["a2-u3-l1"].reading,
            listening: A2_WORK_LISTENING,
          },
        ),
      },
      {
        id: "a2-u3-l2",
        number: 2,
        unitId: "a2-u3",
        level: "A2",
        titleUz: "Dars 2: Tashqi ko‘rinish va moda",
        titleDe: "Lektion 2: Aussehen, Kleidung & Mode",
        kind: "lesson",
        wordCount: A2_APPEARANCE_MODE_WORDS.length,
        estimatedMinutes: 8,
        words: A2_APPEARANCE_MODE_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u3-l2",
          A2_APPEARANCE_MODE_WORDS,
          {},
        ),
      },
      {
        id: "a2-u3-cp",
        number: 3,
        unitId: "a2-u3",
        level: "A2",
        titleUz: "A2 Bo‘lim nazorati 3",
        titleDe: "A2 Checkpoint 3",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...A2_PAST_BIO_WORDS.slice(0, 5),
          ...A2_APPEARANCE_MODE_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "a2-u3-cp",
          [
            ...A2_PAST_BIO_WORDS.slice(0, 5),
            ...A2_APPEARANCE_MODE_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "a2-u4",
    level: "A2",
    order: 4,
    titleUz: "A2: Ekologiya va bayramlar (Navro‘z)",
    titleDe: "Umwelt, Feste & Traditionen",
    descriptionUz:
      "Shahar va qishloq hayoti, iqlim muhofazasi, Navro‘z va nemis an’analarini taqqoslash.",
    lessons: [
      {
        id: "a2-u4-l1",
        number: 1,
        unitId: "a2-u4",
        level: "A2",
        titleUz: "Dars 1: Shahar, qishloq va ekologiya",
        titleDe: "Lektion 1: Stadt, Land & Umwelt",
        kind: "lesson",
        wordCount: A2_ENVIRONMENT_WORDS.length,
        estimatedMinutes: 8,
        words: A2_ENVIRONMENT_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u4-l1",
          A2_ENVIRONMENT_WORDS,
          {},
        ),
      },
      {
        id: "a2-u4-l2",
        number: 2,
        unitId: "a2-u4",
        level: "A2",
        titleUz: "Dars 2: Bayramlar va Navro‘z an’analari",
        titleDe: "Lektion 2: Feste, Nawruz & Einladungen",
        kind: "lesson",
        wordCount: A2_FESTIVALS_CULTURE_WORDS.length,
        estimatedMinutes: 8,
        words: A2_FESTIVALS_CULTURE_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u4-l2",
          A2_FESTIVALS_CULTURE_WORDS,
          {
            includeFullSuite: true,
            reading: A2_TRADITION_READING,
            listening: A2_WORK_LISTENING,
          },
        ),
      },
      {
        id: "a2-u4-cp",
        number: 3,
        unitId: "a2-u4",
        level: "A2",
        titleUz: "A2 Bo‘lim nazorati 4",
        titleDe: "A2 Checkpoint 4",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...A2_ENVIRONMENT_WORDS.slice(0, 5),
          ...A2_FESTIVALS_CULTURE_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "a2-u4-cp",
          [
            ...A2_ENVIRONMENT_WORDS.slice(0, 5),
            ...A2_FESTIVALS_CULTURE_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "a2-u5",
    level: "A2",
    order: 5,
    titleUz: "A2: Media, texnologiya va ta’lim",
    titleDe: "Medien, Studium & Weiterbildung",
    descriptionUz:
      "Smartfon va internetdan foydalanish, ma’lumot xavfsizligi, imtihon va stipendiya rejalari.",
    lessons: [
      {
        id: "a2-u5-l1",
        number: 1,
        unitId: "a2-u5",
        level: "A2",
        titleUz: "Dars 1: Raqamli media va texnologiya",
        titleDe: "Lektion 1: Medien & Technik",
        kind: "lesson",
        wordCount: A2_MEDIA_TECH_WORDS.length,
        estimatedMinutes: 8,
        words: A2_MEDIA_TECH_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u5-l1",
          A2_MEDIA_TECH_WORDS,
          {
            includeFullSuite: true,
            reading: A2_DIGITAL_READING,
            listening: A2_BEHOERDE_LISTENING,
          },
        ),
      },
      {
        id: "a2-u5-l2",
        number: 2,
        unitId: "a2-u5",
        level: "A2",
        titleUz: "Dars 2: Maktab, universitet va malaka",
        titleDe: "Lektion 2: Schule, Studium & Weiterbildung",
        kind: "lesson",
        wordCount: A2_EDUCATION_CAREER_WORDS.length,
        estimatedMinutes: 8,
        words: A2_EDUCATION_CAREER_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u5-l2",
          A2_EDUCATION_CAREER_WORDS,
          {},
        ),
      },
      {
        id: "a2-u5-cp",
        number: 3,
        unitId: "a2-u5",
        level: "A2",
        titleUz: "A2 Bo‘lim nazorati 5",
        titleDe: "A2 Checkpoint 5",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...A2_MEDIA_TECH_WORDS.slice(0, 5),
          ...A2_EDUCATION_CAREER_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "a2-u5-cp",
          [
            ...A2_MEDIA_TECH_WORDS.slice(0, 5),
            ...A2_EDUCATION_CAREER_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "a2-u6",
    level: "A2",
    order: 6,
    titleUz: "A2: Rasmiy idoralar, kelajak va imtihon",
    titleDe: "Behörden, Zukunft & Goethe A2",
    descriptionUz:
      "Bank, pochta va idoralarda murojaat, kelajak rejalari (Futur I / Konjunktiv II) va Goethe A2 tayyorgarligi.",
    lessons: [
      {
        id: "a2-u6-l1",
        number: 1,
        unitId: "a2-u6",
        level: "A2",
        titleUz: "Dars 1: Xizmatlar va rasmiy idoralar",
        titleDe: "Lektion 1: Dienstleistungen & Behörden",
        kind: "lesson",
        wordCount: A2_SERVICES_OFFICES_WORDS.length,
        estimatedMinutes: 8,
        words: A2_SERVICES_OFFICES_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u6-l1",
          A2_SERVICES_OFFICES_WORDS,
          {
            includeFullSuite: true,
            reading: A2_DIGITAL_READING,
            listening: A2_BEHOERDE_LISTENING,
          },
        ),
      },
      {
        id: "a2-u6-l2",
        number: 2,
        unitId: "a2-u6",
        level: "A2",
        titleUz: "Dars 2: Kelajak, rejalar va orzular",
        titleDe: "Lektion 2: Zukunft, Pläne & Träume",
        kind: "lesson",
        wordCount: A2_FUTURE_DREAMS_WORDS.length,
        estimatedMinutes: 8,
        words: A2_FUTURE_DREAMS_WORDS,
        activities: generateVariedLessonActivities(
          "a2-u6-l2",
          A2_FUTURE_DREAMS_WORDS,
          {
            includeFullSuite: true,
            reading: A2_LESSON_SUITES["a2-u6-l2"].reading,
            listening: A2_BEHOERDE_LISTENING,
          },
        ),
      },
      {
        id: "a2-u6-cp",
        number: 3,
        unitId: "a2-u6",
        level: "A2",
        titleUz: "Goethe-Zertifikat A2 Yakuniy nazorat",
        titleDe: "A2 Final Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...A2_SERVICES_OFFICES_WORDS.slice(0, 5),
          ...A2_FUTURE_DREAMS_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "a2-u6-cp",
          [
            ...A2_SERVICES_OFFICES_WORDS.slice(0, 5),
            ...A2_FUTURE_DREAMS_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "b1-u1",
    level: "B1",
    order: 1,
    titleUz: "B1: Fikr bildirish va raqamli dunyo",
    titleDe: "Meinung, Medien & Goethe B1",
    descriptionUz:
      "Nebensatz bog‘lovchilari, dalil keltirish va zamonaviy texnologiyalar.",
    lessons: [
      {
        id: "b1-u1-l1",
        number: 1,
        unitId: "b1-u1",
        level: "B1",
        titleUz: "Dars 1: Fikr bildirish (obwohl / deshalb)",
        titleDe: "Lektion 1: Argumentieren",
        kind: "lesson",
        wordCount: B1_OPINION_EXAM_WORDS.length,
        estimatedMinutes: 8,
        words: B1_OPINION_EXAM_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u1-l1",
          B1_OPINION_EXAM_WORDS,
          {
            includeFullSuite: true,
            reading: B1_OPINION_READING,
            listening: A2_WORK_LISTENING,
          },
        ),
      },
      {
        id: "b1-u1-l2",
        number: 2,
        unitId: "b1-u1",
        level: "B1",
        titleUz: "Dars 2: Media va texnologiya",
        titleDe: "Lektion 2: Medien & Technik",
        kind: "lesson",
        wordCount: B1_MEDIA_DIGITAL_WORDS.length,
        estimatedMinutes: 8,
        words: B1_MEDIA_DIGITAL_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u1-l2",
          B1_MEDIA_DIGITAL_WORDS,
          {},
        ),
      },
      {
        id: "b1-u1-cp",
        number: 3,
        unitId: "b1-u1",
        level: "B1",
        titleUz: "B1 Nazorat testi",
        titleDe: "B1 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B1_OPINION_EXAM_WORDS.slice(0, 5),
          ...B1_MEDIA_DIGITAL_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "b1-u1-cp",
          [
            ...B1_OPINION_EXAM_WORDS.slice(0, 5),
            ...B1_MEDIA_DIGITAL_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "b1-u2",
    level: "B1",
    order: 2,
    titleUz: "B1: Sayohat va atrof-muhit",
    titleDe: "Reisen & Umwelt",
    descriptionUz:
      "Sayohat tashkil qilish, hujjatlar va ekologiya mavzusidagi so‘z boyligi.",
    lessons: [
      {
        id: "b1-u2-l1",
        number: 1,
        unitId: "b1-u2",
        level: "B1",
        titleUz: "Dars 1: Sayohat tashkil qilish",
        titleDe: "Lektion 1: Reisen organisieren",
        kind: "lesson",
        wordCount: B1_TRAVEL_WORDS.length,
        estimatedMinutes: 8,
        words: B1_TRAVEL_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u2-l1",
          B1_TRAVEL_WORDS,
          {},
        ),
      },
      {
        id: "b1-u2-l2",
        number: 2,
        unitId: "b1-u2",
        level: "B1",
        titleUz: "Dars 2: Atrof-muhit va ekologiya",
        titleDe: "Lektion 2: Umwelt & Ökologie",
        kind: "lesson",
        wordCount: B1_ENVIRONMENT_WORDS.length,
        estimatedMinutes: 8,
        words: B1_ENVIRONMENT_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u2-l2",
          B1_ENVIRONMENT_WORDS,
          {},
        ),
      },
      {
        id: "b1-u2-cp",
        number: 3,
        unitId: "b1-u2",
        level: "B1",
        titleUz: "B1 Nazorat testi 2",
        titleDe: "B1 Checkpoint 2",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B1_TRAVEL_WORDS.slice(0, 5),
          ...B1_ENVIRONMENT_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "b1-u2-cp",
          [...B1_TRAVEL_WORDS.slice(0, 5), ...B1_ENVIRONMENT_WORDS.slice(0, 5)],
          {},
        ),
      },
    ],
  },
  {
    id: "b1-u3",
    level: "B1",
    order: 3,
    titleUz: "B1: Ish va sog‘liq",
    titleDe: "Beruf & Gesundheit",
    descriptionUz:
      "Ariza topshirish, ish suhbati, mehnat shartnomasi va shifokorga borish uchun kerakli so‘zlar.",
    lessons: [
      {
        id: "b1-u3-l1",
        number: 1,
        unitId: "b1-u3",
        level: "B1",
        titleUz: "Dars 1: Ishga ariza va suhbat",
        titleDe: "Lektion 1: Bewerbung & Vorstellungsgespräch",
        kind: "lesson",
        wordCount: B1_WORK_CAREER_WORDS.length,
        estimatedMinutes: 9,
        words: B1_WORK_CAREER_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u3-l1",
          B1_WORK_CAREER_WORDS,
          {
            includeFullSuite: true,
            reading: B1_WORK_INTERVIEW_READING,
            listening: A2_WORK_LISTENING,
          },
        ),
      },
      {
        id: "b1-u3-l2",
        number: 2,
        unitId: "b1-u3",
        level: "B1",
        titleUz: "Dars 2: Shifokorda va dorixonada",
        titleDe: "Lektion 2: Beim Arzt & in der Apotheke",
        kind: "lesson",
        wordCount: B1_HEALTH_WORDS.length,
        estimatedMinutes: 8,
        words: B1_HEALTH_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u3-l2",
          B1_HEALTH_WORDS,
          {},
        ),
      },
      {
        id: "b1-u3-cp",
        number: 3,
        unitId: "b1-u3",
        level: "B1",
        titleUz: "B1 Nazorat testi 3",
        titleDe: "B1 Checkpoint 3",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B1_WORK_CAREER_WORDS.slice(0, 5),
          ...B1_HEALTH_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "b1-u3-cp",
          [...B1_WORK_CAREER_WORDS.slice(0, 5), ...B1_HEALTH_WORDS.slice(0, 5)],
          {},
        ),
      },
    ],
  },
  {
    id: "b1-u4",
    level: "B1",
    order: 4,
    titleUz: "B1: Uy-joy va rasmiy ishlar",
    titleDe: "Wohnen & erste Behördengänge",
    descriptionUz:
      "Kvartira ijaraga olish, ro‘yxatdan o‘tish va bank hisobi ochish uchun kerakli so‘zlar.",
    lessons: [
      {
        id: "b1-u4-l1",
        number: 1,
        unitId: "b1-u4",
        level: "B1",
        titleUz: "Dars 1: Kvartira ijaraga olish",
        titleDe: "Lektion 1: Eine Wohnung mieten",
        kind: "lesson",
        wordCount: B1_HOUSING_WORDS.length,
        estimatedMinutes: 8,
        words: B1_HOUSING_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u4-l1",
          B1_HOUSING_WORDS,
          {},
        ),
      },
      {
        id: "b1-u4-l2",
        number: 2,
        unitId: "b1-u4",
        level: "B1",
        titleUz: "Dars 2: Ro‘yxatdan o‘tish va bank hisobi",
        titleDe: "Lektion 2: Anmeldung & Bankkonto",
        kind: "lesson",
        wordCount: B1_BUREAUCRACY_BASICS_WORDS.length,
        estimatedMinutes: 8,
        words: B1_BUREAUCRACY_BASICS_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u4-l2",
          B1_BUREAUCRACY_BASICS_WORDS,
          {},
        ),
      },
      {
        id: "b1-u4-cp",
        number: 3,
        unitId: "b1-u4",
        level: "B1",
        titleUz: "B1 Nazorat testi 4",
        titleDe: "B1 Checkpoint 4",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B1_HOUSING_WORDS.slice(0, 5),
          ...B1_BUREAUCRACY_BASICS_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "b1-u4-cp",
          [
            ...B1_HOUSING_WORDS.slice(0, 5),
            ...B1_BUREAUCRACY_BASICS_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "b1-u5",
    level: "B1",
    order: 5,
    titleUz: "B1: Bank va moliya",
    titleDe: "Bank & Finanzen",
    descriptionUz:
      "Hisob ochish, pul o‘tkazish, kredit va jamg‘arma bilan bog‘liq so‘zlar.",
    lessons: [
      {
        id: "b1-u5-l1",
        number: 1,
        unitId: "b1-u5",
        level: "B1",
        titleUz: "Dars 1: Bank hisobi va to‘lovlar",
        titleDe: "Lektion 1: Bankkonto & Zahlungen",
        kind: "lesson",
        wordCount: B1_FINANCE_WORDS.length,
        estimatedMinutes: 8,
        words: B1_FINANCE_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u5-l1",
          B1_FINANCE_WORDS,
          {},
        ),
      },
      {
        id: "b1-u5-l2",
        number: 2,
        unitId: "b1-u5",
        level: "B1",
        titleUz: "Dars 2: Sog‘liq sug‘urtasi tizimi",
        titleDe: "Lektion 2: Das Krankenversicherungssystem",
        kind: "lesson",
        wordCount: B1_HEALTHCARE_SYSTEM_WORDS.length,
        estimatedMinutes: 8,
        words: B1_HEALTHCARE_SYSTEM_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u5-l2",
          B1_HEALTHCARE_SYSTEM_WORDS,
          {},
        ),
      },
      {
        id: "b1-u5-cp",
        number: 3,
        unitId: "b1-u5",
        level: "B1",
        titleUz: "B1 Nazorat testi 5",
        titleDe: "B1 Checkpoint 5",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B1_FINANCE_WORDS.slice(0, 5),
          ...B1_HEALTHCARE_SYSTEM_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "b1-u5-cp",
          [
            ...B1_FINANCE_WORDS.slice(0, 5),
            ...B1_HEALTHCARE_SYSTEM_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "b1-u6",
    level: "B1",
    order: 6,
    titleUz: "B1: Oila va ko‘chmas munosabatlar",
    titleDe: "Familie & Beziehungen",
    descriptionUz:
      "Oila a’zolari, oilani birlashtirish va munosabatlar bilan bog‘liq so‘zlar.",
    lessons: [
      {
        id: "b1-u6-l1",
        number: 1,
        unitId: "b1-u6",
        level: "B1",
        titleUz: "Dars 1: Oila va hujjatlar",
        titleDe: "Lektion 1: Familie & Dokumente",
        kind: "lesson",
        wordCount: B1_FAMILY_RELATIONS_WORDS.length,
        estimatedMinutes: 8,
        words: B1_FAMILY_RELATIONS_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u6-l1",
          B1_FAMILY_RELATIONS_WORDS,
          {},
        ),
      },
      {
        id: "b1-u6-l2",
        number: 2,
        unitId: "b1-u6",
        level: "B1",
        titleUz: "Dars 2: Yo‘l harakati va haydovchilik",
        titleDe: "Lektion 2: Verkehr & Autofahren",
        kind: "lesson",
        wordCount: B1_TRAFFIC_DRIVING_WORDS.length,
        estimatedMinutes: 8,
        words: B1_TRAFFIC_DRIVING_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u6-l2",
          B1_TRAFFIC_DRIVING_WORDS,
          {},
        ),
      },
      {
        id: "b1-u6-cp",
        number: 3,
        unitId: "b1-u6",
        level: "B1",
        titleUz: "B1 Nazorat testi 6",
        titleDe: "B1 Checkpoint 6",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B1_FAMILY_RELATIONS_WORDS.slice(0, 5),
          ...B1_TRAFFIC_DRIVING_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "b1-u6-cp",
          [
            ...B1_FAMILY_RELATIONS_WORDS.slice(0, 5),
            ...B1_TRAFFIC_DRIVING_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "b1-u7",
    level: "B1",
    order: 7,
    titleUz: "B1: Xaridor huquqlari va maktab tizimi",
    titleDe: "Verbraucherrechte & Schulsystem",
    descriptionUz:
      "Tovar qaytarish, kafolat va bolalar uchun Germaniya maktab tizimi bo‘yicha so‘zlar.",
    lessons: [
      {
        id: "b1-u7-l1",
        number: 1,
        unitId: "b1-u7",
        level: "B1",
        titleUz: "Dars 1: Xaridor huquqlari",
        titleDe: "Lektion 1: Verbraucherrechte",
        kind: "lesson",
        wordCount: B1_CONSUMER_RIGHTS_WORDS.length,
        estimatedMinutes: 8,
        words: B1_CONSUMER_RIGHTS_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u7-l1",
          B1_CONSUMER_RIGHTS_WORDS,
          {},
        ),
      },
      {
        id: "b1-u7-l2",
        number: 2,
        unitId: "b1-u7",
        level: "B1",
        titleUz: "Dars 2: Maktab tizimi",
        titleDe: "Lektion 2: Das Schulsystem",
        kind: "lesson",
        wordCount: B1_SCHOOL_SYSTEM_WORDS.length,
        estimatedMinutes: 8,
        words: B1_SCHOOL_SYSTEM_WORDS,
        activities: generateVariedLessonActivities(
          "b1-u7-l2",
          B1_SCHOOL_SYSTEM_WORDS,
          {},
        ),
      },
      {
        id: "b1-u7-cp",
        number: 3,
        unitId: "b1-u7",
        level: "B1",
        titleUz: "B1 Nazorat testi 7",
        titleDe: "B1 Checkpoint 7",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B1_CONSUMER_RIGHTS_WORDS.slice(0, 5),
          ...B1_SCHOOL_SYSTEM_WORDS.slice(0, 5),
        ],
        activities: generateVariedLessonActivities(
          "b1-u7-cp",
          [
            ...B1_CONSUMER_RIGHTS_WORDS.slice(0, 5),
            ...B1_SCHOOL_SYSTEM_WORDS.slice(0, 5),
          ],
          {},
        ),
      },
    ],
  },
  {
    id: "b2-u1",
    level: "B2",
    order: 1,
    titleUz: "B2: Akademik va kasbiy nemis tili",
    titleDe: "Beruf & Studium B2",
    descriptionUz: "Murakkab matnlar, tadqiqot, barqarorlik va rasmiy muloqot.",
    lessons: [
      {
        id: "b2-u1-l1",
        number: 1,
        unitId: "b2-u1",
        level: "B2",
        titleUz: "Dars 1: Kasbiy va akademik nutq",
        titleDe: "Lektion 1: Fachsprache",
        kind: "lesson",
        wordCount: B2_ACADEMIC_PRO_WORDS.length,
        estimatedMinutes: 9,
        words: B2_ACADEMIC_PRO_WORDS,
        activities: makeStandardActivities(
          "b2-u1-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
        ),
      },
      {
        id: "b2-u1-l2",
        number: 2,
        unitId: "b2-u1",
        level: "B2",
        titleUz: "Dars 2: Jamiyat va fuqarolik",
        titleDe: "Lektion 2: Gesellschaft & Politik",
        kind: "lesson",
        wordCount: B2_SOCIETY_POLITICS_WORDS.length,
        estimatedMinutes: 9,
        words: B2_SOCIETY_POLITICS_WORDS,
        activities: makeStandardActivities("b2-u1-l2"),
      },
      {
        id: "b2-u1-cp",
        number: 3,
        unitId: "b2-u1",
        level: "B2",
        titleUz: "B2 Nazorat testi",
        titleDe: "B2 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B2_ACADEMIC_PRO_WORDS.slice(0, 5),
          ...B2_SOCIETY_POLITICS_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("b2-u1-cp"),
      },
    ],
  },
  {
    id: "b2-u2",
    level: "B2",
    order: 2,
    titleUz: "B2: Iqtisodiyot va texnologiya",
    titleDe: "Wirtschaft & Technologie B2",
    descriptionUz:
      "Iqtisodiy jarayonlar, raqamli texnologiyalar va innovatsiya.",
    lessons: [
      {
        id: "b2-u2-l1",
        number: 1,
        unitId: "b2-u2",
        level: "B2",
        titleUz: "Dars 1: Iqtisodiyot",
        titleDe: "Lektion 1: Wirtschaft",
        kind: "lesson",
        wordCount: B2_ECONOMY_WORDS.length,
        estimatedMinutes: 9,
        words: B2_ECONOMY_WORDS,
        activities: makeStandardActivities("b2-u2-l1"),
      },
      {
        id: "b2-u2-l2",
        number: 2,
        unitId: "b2-u2",
        level: "B2",
        titleUz: "Dars 2: Texnologiya",
        titleDe: "Lektion 2: Technologie",
        kind: "lesson",
        wordCount: B2_TECHNOLOGY_WORDS.length,
        estimatedMinutes: 9,
        words: B2_TECHNOLOGY_WORDS,
        activities: makeStandardActivities("b2-u2-l2"),
      },
      {
        id: "b2-u2-cp",
        number: 3,
        unitId: "b2-u2",
        level: "B2",
        titleUz: "B2 Nazorat testi",
        titleDe: "B2 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B2_ECONOMY_WORDS.slice(0, 5),
          ...B2_TECHNOLOGY_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("b2-u2-cp"),
      },
    ],
  },
  {
    id: "b2-u3",
    level: "B2",
    order: 3,
    titleUz: "B2: Uy-joy va rasmiyatchiliklar",
    titleDe: "Wohnen & Behördengänge",
    descriptionUz:
      "Uy-joy ijarasi, ko'chish va Germaniyadagi davlat idoralari bilan ishlash uchun so'z boyligi.",
    lessons: [
      {
        id: "b2-u3-l1",
        number: 1,
        unitId: "b2-u3",
        level: "B2",
        titleUz: "Dars 1: Uy-joy ijarasi",
        titleDe: "Lektion 1: Wohnungssuche & Mietvertrag",
        kind: "lesson",
        wordCount: B2_HOUSING_WORDS.length,
        estimatedMinutes: 9,
        words: B2_HOUSING_WORDS,
        activities: makeStandardActivities("b2-u3-l1"),
      },
      {
        id: "b2-u3-l2",
        number: 2,
        unitId: "b2-u3",
        level: "B2",
        titleUz: "Dars 2: Davlat idoralari",
        titleDe: "Lektion 2: Behörden & Anträge",
        kind: "lesson",
        wordCount: B2_BUREAUCRACY_WORDS.length,
        estimatedMinutes: 9,
        words: B2_BUREAUCRACY_WORDS,
        activities: makeStandardActivities("b2-u3-l2"),
      },
      {
        id: "b2-u3-cp",
        number: 3,
        unitId: "b2-u3",
        level: "B2",
        titleUz: "B2 Nazorat testi 3",
        titleDe: "B2 Checkpoint 3",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B2_HOUSING_WORDS.slice(0, 5),
          ...B2_BUREAUCRACY_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("b2-u3-cp"),
      },
    ],
  },
  {
    id: "b2-u4",
    level: "B2",
    order: 4,
    titleUz: "B2: Media va ta'lim tizimi",
    titleDe: "Medien & Bildungssystem",
    descriptionUz:
      "Ommaviy axborot vositalari haqida fikr yuritish va Germaniya ta'lim tizimida chet el hujjatlarini tan oldirish.",
    lessons: [
      {
        id: "b2-u4-l1",
        number: 1,
        unitId: "b2-u4",
        level: "B2",
        titleUz: "Dars 1: Ommaviy axborot vositalari",
        titleDe: "Lektion 1: Medien & Nachrichten",
        kind: "lesson",
        wordCount: B2_MEDIA_WORDS.length,
        estimatedMinutes: 9,
        words: B2_MEDIA_WORDS,
        activities: makeStandardActivities(
          "b2-u4-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
        ),
      },
      {
        id: "b2-u4-l2",
        number: 2,
        unitId: "b2-u4",
        level: "B2",
        titleUz: "Dars 2: Ta'lim tizimi va hujjatlarni tan oldirish",
        titleDe: "Lektion 2: Bildungssystem & Anerkennung",
        kind: "lesson",
        wordCount: B2_EDUCATION_SYSTEM_WORDS.length,
        estimatedMinutes: 9,
        words: B2_EDUCATION_SYSTEM_WORDS,
        activities: makeStandardActivities("b2-u4-l2"),
      },
      {
        id: "b2-u4-cp",
        number: 3,
        unitId: "b2-u4",
        level: "B2",
        titleUz: "B2 Nazorat testi 4",
        titleDe: "B2 Checkpoint 4",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B2_MEDIA_WORDS.slice(0, 5),
          ...B2_EDUCATION_SYSTEM_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("b2-u4-cp"),
      },
    ],
  },
  {
    id: "b2-u5",
    level: "B2",
    order: 5,
    titleUz: "B2: Ausbildung shartnomasi va mehnat huquqlari",
    titleDe: "Ausbildungsvertrag & Arbeitsrecht",
    descriptionUz:
      "Hunar-ta'lim (Ausbildung) shartnomasining shartlari va ish joyidagi mehnat huquqlari bilan bog'liq amaliy lug'at.",
    lessons: [
      {
        id: "b2-u5-l1",
        number: 1,
        unitId: "b2-u5",
        level: "B2",
        titleUz: "Dars 1: Ausbildung shartnomasi",
        titleDe: "Lektion 1: Der Ausbildungsvertrag",
        kind: "lesson",
        wordCount: B2_AUSBILDUNG_CONTRACT_WORDS.length,
        estimatedMinutes: 9,
        words: B2_AUSBILDUNG_CONTRACT_WORDS,
        activities: makeStandardActivities(
          "b2-u5-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
        ),
      },
      {
        id: "b2-u5-l2",
        number: 2,
        unitId: "b2-u5",
        level: "B2",
        titleUz: "Dars 2: Ish joyida huquqlar",
        titleDe: "Lektion 2: Rechte am Arbeitsplatz",
        kind: "lesson",
        wordCount: B2_WORKPLACE_RIGHTS_WORDS.length,
        estimatedMinutes: 9,
        words: B2_WORKPLACE_RIGHTS_WORDS,
        activities: makeStandardActivities("b2-u5-l2"),
      },
      {
        id: "b2-u5-cp",
        number: 3,
        unitId: "b2-u5",
        level: "B2",
        titleUz: "B2 Nazorat testi 5",
        titleDe: "B2 Checkpoint 5",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B2_AUSBILDUNG_CONTRACT_WORDS.slice(0, 5),
          ...B2_WORKPLACE_RIGHTS_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("b2-u5-cp"),
      },
    ],
  },
  {
    id: "b2-u6",
    level: "B2",
    order: 6,
    titleUz: "B2: Mehnat xavfsizligi va madaniyatlararo muloqot",
    titleDe: "Arbeitsschutz & interkulturelle Kommunikation",
    descriptionUz:
      "Ish joyidagi xavfsizlik qoidalari va turli madaniyatlar bilan ishlash uchun so‘zlar.",
    lessons: [
      {
        id: "b2-u6-l1",
        number: 1,
        unitId: "b2-u6",
        level: "B2",
        titleUz: "Dars 1: Mehnat xavfsizligi",
        titleDe: "Lektion 1: Arbeitsschutz",
        kind: "lesson",
        wordCount: B2_WORKPLACE_SAFETY_WORDS.length,
        estimatedMinutes: 8,
        words: B2_WORKPLACE_SAFETY_WORDS,
        activities: makeStandardActivities("b2-u6-l1"),
      },
      {
        id: "b2-u6-l2",
        number: 2,
        unitId: "b2-u6",
        level: "B2",
        titleUz: "Dars 2: Madaniyatlararo muloqot",
        titleDe: "Lektion 2: Interkulturelle Kommunikation",
        kind: "lesson",
        wordCount: B2_INTERCULTURAL_WORDS.length,
        estimatedMinutes: 8,
        words: B2_INTERCULTURAL_WORDS,
        activities: makeStandardActivities("b2-u6-l2"),
      },
      {
        id: "b2-u6-cp",
        number: 3,
        unitId: "b2-u6",
        level: "B2",
        titleUz: "B2 Nazorat testi 6",
        titleDe: "B2 Checkpoint 6",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B2_WORKPLACE_SAFETY_WORDS.slice(0, 5),
          ...B2_INTERCULTURAL_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("b2-u6-cp"),
      },
    ],
  },
  {
    id: "b2-u7",
    level: "B2",
    order: 7,
    titleUz: "B2: Sug‘urta turlari va raqamli xavfsizlik",
    titleDe: "Versicherungsarten & digitale Sicherheit",
    descriptionUz:
      "Sug‘urta turlari, shartnoma shartlari va onlayn xavfsizlik bo‘yicha so‘zlar.",
    lessons: [
      {
        id: "b2-u7-l1",
        number: 1,
        unitId: "b2-u7",
        level: "B2",
        titleUz: "Dars 1: Sug‘urta turlari",
        titleDe: "Lektion 1: Versicherungsarten",
        kind: "lesson",
        wordCount: B2_INSURANCE_TYPES_WORDS.length,
        estimatedMinutes: 8,
        words: B2_INSURANCE_TYPES_WORDS,
        activities: makeStandardActivities("b2-u7-l1"),
      },
      {
        id: "b2-u7-l2",
        number: 2,
        unitId: "b2-u7",
        level: "B2",
        titleUz: "Dars 2: Raqamli xavfsizlik",
        titleDe: "Lektion 2: Digitale Sicherheit",
        kind: "lesson",
        wordCount: B2_DIGITAL_SECURITY_WORDS.length,
        estimatedMinutes: 8,
        words: B2_DIGITAL_SECURITY_WORDS,
        activities: makeStandardActivities("b2-u7-l2"),
      },
      {
        id: "b2-u7-cp",
        number: 3,
        unitId: "b2-u7",
        level: "B2",
        titleUz: "B2 Nazorat testi 7",
        titleDe: "B2 Checkpoint 7",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 9,
        words: [
          ...B2_INSURANCE_TYPES_WORDS.slice(0, 5),
          ...B2_DIGITAL_SECURITY_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("b2-u7-cp"),
      },
    ],
  },
  {
    id: "c1-u1",
    level: "C1",
    order: 1,
    titleUz: "C1: Erkin va ilmiy nutq",
    titleDe: "Wissenschaft & Kultur C1",
    descriptionUz: "Nozik ma’no farqlari, tahlil va ilmiy uslub.",
    lessons: [
      {
        id: "c1-u1-l1",
        number: 1,
        unitId: "c1-u1",
        level: "C1",
        titleUz: "Dars 1: Ilmiy uslub va tahlil",
        titleDe: "Lektion 1: Stilistik & Analyse",
        kind: "lesson",
        wordCount: C1_ACADEMIC_STYLE_WORDS.length,
        estimatedMinutes: 10,
        words: C1_ACADEMIC_STYLE_WORDS,
        activities: makeStandardActivities(
          "c1-u1-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
        ),
      },
      {
        id: "c1-u1-l2",
        number: 2,
        unitId: "c1-u1",
        level: "C1",
        titleUz: "Dars 2: Falsafa va fan uslubi",
        titleDe: "Lektion 2: Philosophie & Wissenschaft",
        kind: "lesson",
        wordCount: C1_PHILOSOPHY_SCIENCE_WORDS.length,
        estimatedMinutes: 10,
        words: C1_PHILOSOPHY_SCIENCE_WORDS,
        activities: makeStandardActivities("c1-u1-l2"),
      },
      {
        id: "c1-u1-cp",
        number: 3,
        unitId: "c1-u1",
        level: "C1",
        titleUz: "C1 Nazorat testi",
        titleDe: "C1 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...C1_ACADEMIC_STYLE_WORDS.slice(0, 5),
          ...C1_PHILOSOPHY_SCIENCE_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("c1-u1-cp"),
      },
    ],
  },
  {
    id: "c1-u2",
    level: "C1",
    order: 2,
    titleUz: "C1: Madaniyat va global muammolar",
    titleDe: "Kultur & Globale Themen C1",
    descriptionUz:
      "San'at, zamonaviy madaniyat va dunyo miqyosidagi masalalar.",
    lessons: [
      {
        id: "c1-u2-l1",
        number: 1,
        unitId: "c1-u2",
        level: "C1",
        titleUz: "Dars 1: San'at va madaniyat",
        titleDe: "Lektion 1: Kunst & Kultur",
        kind: "lesson",
        wordCount: C1_CULTURE_ARTS_WORDS.length,
        estimatedMinutes: 10,
        words: C1_CULTURE_ARTS_WORDS,
        activities: makeStandardActivities("c1-u2-l1"),
      },
      {
        id: "c1-u2-l2",
        number: 2,
        unitId: "c1-u2",
        level: "C1",
        titleUz: "Dars 2: Global muammolar",
        titleDe: "Lektion 2: Globale Themen",
        kind: "lesson",
        wordCount: C1_GLOBAL_ISSUES_WORDS.length,
        estimatedMinutes: 10,
        words: C1_GLOBAL_ISSUES_WORDS,
        activities: makeStandardActivities("c1-u2-l2"),
      },
      {
        id: "c1-u2-cp",
        number: 3,
        unitId: "c1-u2",
        level: "C1",
        titleUz: "C1 Nazorat testi",
        titleDe: "C1 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...C1_CULTURE_ARTS_WORDS.slice(0, 5),
          ...C1_GLOBAL_ISSUES_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("c1-u2-cp"),
      },
    ],
  },
  {
    id: "c1-u3",
    level: "C1",
    order: 3,
    titleUz: "C1: Idiomalar va nozik uslub",
    titleDe: "Idiome & Stilnuancen",
    descriptionUz:
      "Nemis tilidagi idiomalar va rasmiy nutqda qo'llaniladigan nozik ma'noli bog'lovchilar.",
    lessons: [
      {
        id: "c1-u3-l1",
        number: 1,
        unitId: "c1-u3",
        level: "C1",
        titleUz: "Dars 1: Keng tarqalgan idiomalar",
        titleDe: "Lektion 1: Gängige Redewendungen",
        kind: "lesson",
        wordCount: C1_IDIOMS_WORDS.length,
        estimatedMinutes: 10,
        words: C1_IDIOMS_WORDS,
        activities: makeStandardActivities("c1-u3-l1"),
      },
      {
        id: "c1-u3-l2",
        number: 2,
        unitId: "c1-u3",
        level: "C1",
        titleUz: "Dars 2: Nozik ma'noli bog'lovchilar",
        titleDe: "Lektion 2: Nuancierte Konnektoren",
        kind: "lesson",
        wordCount: C1_NUANCE_CONNECTORS_WORDS.length,
        estimatedMinutes: 10,
        words: C1_NUANCE_CONNECTORS_WORDS,
        activities: makeStandardActivities("c1-u3-l2"),
      },
      {
        id: "c1-u3-cp",
        number: 3,
        unitId: "c1-u3",
        level: "C1",
        titleUz: "C1 Nazorat testi 3",
        titleDe: "C1 Checkpoint 3",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...C1_IDIOMS_WORDS.slice(0, 5),
          ...C1_NUANCE_CONNECTORS_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("c1-u3-cp"),
      },
    ],
  },
  {
    id: "c1-u4",
    level: "C1",
    order: 4,
    titleUz: "C1: Muzokara va argumentatsiya",
    titleDe: "Verhandlung & Argumentation",
    descriptionUz:
      "Rasmiy muzokaralar, shartnoma tili va ilmiy/professional bahslarda dalillarni nozik tarzda ifodalash.",
    lessons: [
      {
        id: "c1-u4-l1",
        number: 1,
        unitId: "c1-u4",
        level: "C1",
        titleUz: "Dars 1: Muzokara va shartnoma tili",
        titleDe: "Lektion 1: Verhandlung & Vertragssprache",
        kind: "lesson",
        wordCount: C1_NEGOTIATION_WORDS.length,
        estimatedMinutes: 10,
        words: C1_NEGOTIATION_WORDS,
        activities: makeStandardActivities(
          "c1-u4-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
        ),
      },
      {
        id: "c1-u4-l2",
        number: 2,
        unitId: "c1-u4",
        level: "C1",
        titleUz: "Dars 2: Argumentatsiya va dalillash",
        titleDe: "Lektion 2: Argumentation & Rhetorik",
        kind: "lesson",
        wordCount: C1_ARGUMENTATION_WORDS.length,
        estimatedMinutes: 10,
        words: C1_ARGUMENTATION_WORDS,
        activities: makeStandardActivities("c1-u4-l2"),
      },
      {
        id: "c1-u4-cp",
        number: 3,
        unitId: "c1-u4",
        level: "C1",
        titleUz: "C1 Nazorat testi 4",
        titleDe: "C1 Checkpoint 4",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...C1_NEGOTIATION_WORDS.slice(0, 5),
          ...C1_ARGUMENTATION_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("c1-u4-cp"),
      },
    ],
  },
  {
    id: "c1-u5",
    level: "C1",
    order: 5,
    titleUz: "C1: Ilmiy til va oliy ta'lim",
    titleDe: "Wissenschaftssprache & Hochschule",
    descriptionUz:
      "Ilmiy-akademik registr (gipoteza, empirik dalillar, xulosa chiqarish) va Germaniyada universitetga kirish/o'qish bilan bog'liq amaliy lug'at.",
    lessons: [
      {
        id: "c1-u5-l1",
        number: 1,
        unitId: "c1-u5",
        level: "C1",
        titleUz: "Dars 1: Ilmiy-akademik til",
        titleDe: "Lektion 1: Wissenschaftssprache",
        kind: "lesson",
        wordCount: C1_ACADEMIC_WORDS.length,
        estimatedMinutes: 10,
        words: C1_ACADEMIC_WORDS,
        activities: makeStandardActivities("c1-u5-l1"),
      },
      {
        id: "c1-u5-l2",
        number: 2,
        unitId: "c1-u5",
        level: "C1",
        titleUz: "Dars 2: Universitet va Studienkolleg",
        titleDe: "Lektion 2: Studium & Studienkolleg",
        kind: "lesson",
        wordCount: C1_STUDIENKOLLEG_WORDS.length,
        estimatedMinutes: 10,
        words: C1_STUDIENKOLLEG_WORDS,
        activities: makeStandardActivities("c1-u5-l2"),
      },
      {
        id: "c1-u5-cp",
        number: 3,
        unitId: "c1-u5",
        level: "C1",
        titleUz: "C1 Nazorat testi 5",
        titleDe: "C1 Checkpoint 5",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...C1_ACADEMIC_WORDS.slice(0, 5),
          ...C1_STUDIENKOLLEG_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("c1-u5-cp"),
      },
    ],
  },
  {
    id: "c1-u6",
    level: "C1",
    order: 6,
    titleUz: "C1: Huquqiy va rasmiy til",
    titleDe: "Rechts- & Amtssprache C1",
    descriptionUz:
      "Sud, shikoyat va shartnomalar bilan bog'liq rasmiy-huquqiy lug'at.",
    lessons: [
      {
        id: "c1-u6-l1",
        number: 1,
        unitId: "c1-u6",
        level: "C1",
        titleUz: "Dars 1: Sud va shikoyat tili",
        titleDe: "Lektion 1: Gericht & Widerspruch",
        kind: "lesson",
        wordCount: C1_LEGAL_LANGUAGE_WORDS.length,
        estimatedMinutes: 10,
        words: C1_LEGAL_LANGUAGE_WORDS,
        activities: makeStandardActivities(
          "c1-u6-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
        ),
      },
      {
        id: "c1-u6-l2",
        number: 2,
        unitId: "c1-u6",
        level: "C1",
        titleUz: "Dars 2: Rahbarlik va loyiha boshqaruvi",
        titleDe: "Lektion 2: Führung & Projektmanagement",
        kind: "lesson",
        wordCount: C1_LEADERSHIP_PROJECT_WORDS.length,
        estimatedMinutes: 10,
        words: C1_LEADERSHIP_PROJECT_WORDS,
        activities: makeStandardActivities("c1-u6-l2"),
      },
      {
        id: "c1-u6-cp",
        number: 3,
        unitId: "c1-u6",
        level: "C1",
        titleUz: "C1 Nazorat testi 6",
        titleDe: "C1 Checkpoint 6",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...C1_LEGAL_LANGUAGE_WORDS.slice(0, 5),
          ...C1_LEADERSHIP_PROJECT_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("c1-u6-cp"),
      },
    ],
  },
  {
    id: "c1-u7",
    level: "C1",
    order: 7,
    titleUz: "C1: Iqtisodiyot va barqarorlik siyosati",
    titleDe: "Wirtschaft & Nachhaltigkeitspolitik",
    descriptionUz:
      "Makroiqtisodiy tahlil tili va ekologik barqarorlik siyosatiga oid ilg'or lug'at.",
    lessons: [
      {
        id: "c1-u7-l1",
        number: 1,
        unitId: "c1-u7",
        level: "C1",
        titleUz: "Dars 1: Iqtisodiyot va bozor tahlili",
        titleDe: "Lektion 1: Wirtschaft & Marktanalyse",
        kind: "lesson",
        wordCount: C1_ECONOMICS_WORDS.length,
        estimatedMinutes: 10,
        words: C1_ECONOMICS_WORDS,
        activities: makeStandardActivities(
          "c1-u7-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
        ),
      },
      {
        id: "c1-u7-l2",
        number: 2,
        unitId: "c1-u7",
        level: "C1",
        titleUz: "Dars 2: Ekologik barqarorlik siyosati",
        titleDe: "Lektion 2: Nachhaltigkeitspolitik",
        kind: "lesson",
        wordCount: C1_SUSTAINABILITY_POLICY_WORDS.length,
        estimatedMinutes: 10,
        words: C1_SUSTAINABILITY_POLICY_WORDS,
        activities: makeStandardActivities("c1-u7-l2"),
      },
      {
        id: "c1-u7-cp",
        number: 3,
        unitId: "c1-u7",
        level: "C1",
        titleUz: "C1 Nazorat testi 7",
        titleDe: "C1 Checkpoint 7",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 10,
        words: [
          ...C1_ECONOMICS_WORDS.slice(0, 5),
          ...C1_SUSTAINABILITY_POLICY_WORDS.slice(0, 5),
        ],
        activities: makeStandardActivities("c1-u7-cp"),
      },
    ],
  },
];

export const ALL_ROADMAP_LESSONS: RoadmapLesson[] = ROADMAP_UNITS.flatMap(
  (u) => u.lessons,
);

export function findRoadmapLessonById(id: string): RoadmapLesson | null {
  return ALL_ROADMAP_LESSONS.find((l) => l.id === id) ?? null;
}
