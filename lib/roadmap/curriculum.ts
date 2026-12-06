import {
  A0_FAMILY_HOME_WORDS,
  A0_GREETINGS_WORDS,
  A1_CITY_TRANSPORT_WORDS,
  A1_FAMILY_FRIENDS_WORDS,
  A1_FOOD_SHOPPING_WORDS,
  A2_HEALTH_TRAVEL_WORDS,
  A2_WORK_CAREER_WORDS,
  A2_WORK_LISTENING,
  A2_WORK_READING,
  B1_MEDIA_DIGITAL_WORDS,
  B1_OPINION_EXAM_WORDS,
  B1_OPINION_READING,
  B2_ACADEMIC_PRO_WORDS,
  C1_ACADEMIC_STYLE_WORDS,
} from "./word-banks";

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
    { id: `${lessonId}-intro`, type: "intro_cards", titleUz: "Yangi so‘zlar", required: true },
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

export const ROADMAP_UNITS: RoadmapUnit[] = [
  {
    id: "a0-u1",
    level: "A0",
    order: 1,
    titleUz: "0 dan boshlash: Alifbo va ilk so‘zlar",
    titleDe: "Alphabet & Erste Wörter",
    descriptionUz: "Harflar, umlautlar va eng zarur salomlashish iboralari.",
    lessons: [
      {
        id: "a0-u1-l1",
        number: 1,
        unitId: "a0-u1",
        level: "A0",
        titleUz: "Salomlashish va tanishuv",
        titleDe: "Hallo & Begrüßung",
        kind: "lesson",
        wordCount: A0_GREETINGS_WORDS.length,
        estimatedMinutes: 5,
        words: A0_GREETINGS_WORDS,
        activities: makeStandardActivities("a0-u1-l1", true),
      },
      {
        id: "a0-u1-l2",
        number: 2,
        unitId: "a0-u1",
        level: "A0",
        titleUz: "Oila va uy-joy",
        titleDe: "Familie & Haus",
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
        titleUz: "A0 Bo‘lim nazorati",
        titleDe: "A0 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 8,
        words: [...A0_GREETINGS_WORDS.slice(0, 5), ...A0_FAMILY_HOME_WORDS.slice(0, 5)],
        activities: makeStandardActivities("a0-u1-cp"),
      },
    ],
  },
  {
    id: "a1-u1",
    level: "A1",
    order: 1,
    titleUz: "1-bo‘lim: Kundalik hayot va tanishuv",
    titleDe: "Einheit 1: Alltag & Kennenlernen",
    descriptionUz: "Salomlashish, artikllar, oila, ovqatlanish va shahar transporti.",
    lessons: [
      {
        id: "a1-u1-l1",
        number: 1,
        unitId: "a1-u1",
        level: "A1",
        titleUz: "Dars 1: Ilk so‘zlar va artikllar",
        titleDe: "Lektion 1: Erste Wörter",
        kind: "lesson",
        wordCount: LESSON_1_WORDS.length,
        estimatedMinutes: 6,
        words: LESSON_1_WORDS,
        activities: makeStandardActivities("a1-u1-l1", true),
      },
      {
        id: "a1-u1-l2",
        number: 2,
        unitId: "a1-u1",
        level: "A1",
        titleUz: "Dars 2: Oila va do‘stlar",
        titleDe: "Lektion 2: Familie & Freunde",
        kind: "lesson",
        wordCount: A1_FAMILY_FRIENDS_WORDS.length,
        estimatedMinutes: 6,
        words: A1_FAMILY_FRIENDS_WORDS,
        activities: makeStandardActivities("a1-u1-l2"),
      },
      {
        id: "a1-u1-l3",
        number: 3,
        unitId: "a1-u1",
        level: "A1",
        titleUz: "Dars 3: Ovqatlanish va xarid",
        titleDe: "Lektion 3: Essen & Einkaufen",
        kind: "lesson",
        wordCount: A1_FOOD_SHOPPING_WORDS.length,
        estimatedMinutes: 6,
        words: A1_FOOD_SHOPPING_WORDS,
        activities: makeStandardActivities("a1-u1-l3"),
      },
      {
        id: "a1-u1-l4",
        number: 4,
        unitId: "a1-u1",
        level: "A1",
        titleUz: "Dars 4: Shahar va transport",
        titleDe: "Lektion 4: Stadt & Verkehr",
        kind: "lesson",
        wordCount: A1_CITY_TRANSPORT_WORDS.length,
        estimatedMinutes: 7,
        words: A1_CITY_TRANSPORT_WORDS,
        activities: makeStandardActivities("a1-u1-l4"),
      },
      {
        id: "a1-u1-chest-5",
        number: 5,
        unitId: "a1-u1",
        level: "A1",
        titleUz: "Xazina sandig‘i (+25 XP)",
        titleDe: "Bonus-Truhe",
        kind: "chest",
        wordCount: 6,
        estimatedMinutes: 3,
        words: [...A1_FOOD_SHOPPING_WORDS.slice(0, 3), ...A1_CITY_TRANSPORT_WORDS.slice(0, 3)],
        activities: [
          {
            id: "a1-chest-5-q",
            type: "quiz_de_uz",
            titleUz: "Tezkor bonus mashq",
            required: true,
            config: { questionCount: 4 },
          },
        ],
      },
      {
        id: "a1-u1-cp",
        number: 6,
        unitId: "a1-u1",
        level: "A1",
        titleUz: "1-bo‘lim nazorat testi",
        titleDe: "Einheit 1 Checkpoint",
        kind: "checkpoint",
        wordCount: 10,
        estimatedMinutes: 8,
        words: [
          ...LESSON_1_WORDS.slice(0, 3),
          ...A1_FAMILY_FRIENDS_WORDS.slice(0, 3),
          ...A1_FOOD_SHOPPING_WORDS.slice(0, 2),
          ...A1_CITY_TRANSPORT_WORDS.slice(0, 2),
        ],
        activities: makeStandardActivities("a1-u1-cp"),
      },
    ],
  },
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
        activities: makeStandardActivities(
          "a2-u1-l1",
          true,
          A2_WORK_READING,
          A2_WORK_LISTENING,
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
        activities: makeStandardActivities("a2-u1-l2"),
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
        activities: makeStandardActivities("a2-u1-cp"),
      },
    ],
  },
  {
    id: "b1-u1",
    level: "B1",
    order: 1,
    titleUz: "B1: Fikr bildirish va raqamli dunyo",
    titleDe: "Meinung, Medien & Goethe B1",
    descriptionUz: "Nebensatz bog‘lovchilari, dalil keltirish va zamonaviy texnologiyalar.",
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
        activities: makeStandardActivities(
          "b1-u1-l1",
          true,
          B1_OPINION_READING,
          A2_WORK_LISTENING,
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
        activities: makeStandardActivities("b1-u1-l2"),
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
        activities: makeStandardActivities("b1-u1-cp"),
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
    ],
  },
];

export const ALL_ROADMAP_LESSONS: RoadmapLesson[] = ROADMAP_UNITS.flatMap(
  (u) => u.lessons,
);

export function findRoadmapLessonById(id: string): RoadmapLesson | null {
  return ALL_ROADMAP_LESSONS.find((l) => l.id === id) ?? null;
}
