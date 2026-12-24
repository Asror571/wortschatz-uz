import { ALL_ROADMAP_LESSONS, type RoadmapLesson } from "./curriculum";
import { A0_ALPHABET } from "@/lib/a0/phase6-curriculum";
import { A0_PHONETIC_COMBINATIONS } from "@/lib/a0/pedagogy-studio-data";
import {
  A0_KURSRAUM_TPR_COMMANDS,
  A0_SYLLABUS_MODULES,
} from "@/lib/a0/syllabus-a0-a2";
import {
  A1_SYLLABUS_DETAILS,
  A2_SYLLABUS_DETAILS,
  CEFR_FEHLERANALYSE_ITEMS,
} from "./a1-a2-syllabus-data";
import {
  A1_A2_MODULE_MINI_DRILLS,
  type ModuleMiniDrill,
} from "./a1-a2-practice-drills";
import { HOEREN_TRACKS, type HoerenTrack } from "@/lib/hoeren/tracks";
import { selectMiniDialogForTopic } from "@/lib/lesson-engine/exercise-generator";

export type LessonCardKey = "intro" | "vocab" | "grammar" | "test";

export interface LessonGrammarRow {
  patternDe: string;
  uzbekMeaning: string;
  tipUz?: string;
}

export interface LessonGrammarMistake {
  wrongDe: string;
  correctDe: string;
  reasonUz: string;
}

export interface LessonGrammarGuide {
  titleUz: string;
  ruleUz: string;
  l1TipUz: string;
  exampleDe: string;
  exampleUz: string;
  formulaRows: LessonGrammarRow[];
  commonMistake?: LessonGrammarMistake;
  canDoChecksUz?: string[];
  drill: ModuleMiniDrill;
}

export interface LessonVideoSpec {
  youtubeId: string;
  titleDe: string;
  titleUz: string;
  durationLabel: string;
  courseUrl: string;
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
  video: LessonVideoSpec;
  videoTrack: HoerenTrack;
}

const TOPIC_VIDEO_OVERRIDES: Record<string, LessonVideoSpec> = {
  "a0-u1-l1": {
    youtubeId: "hAkxKMlYUI4",
    titleDe: "Easy German · German Alphabet & Pronunciation (Full Guide)",
    titleUz: "Nemis alifbosi (A–Z, Ä, Ö, Ü, ß) va talaffuz qoidalari",
    durationLabel: "21:01",
    courseUrl: "https://www.youtube.com/watch?v=hAkxKMlYUI4",
  },
  "a0-u1-l2": {
    youtubeId: "dC6ZGLzdaTs",
    titleDe: "DW Nicos Weg | Folge 1: Hallo! (Begrüßung)",
    titleUz: "Salomlashish va tanishuv",
    durationLabel: "1:37",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a0-u1-cp": {
    youtubeId: "nI77g2VWysE",
    titleDe: "YourGermanTeacher · German Pronunciation Basics A1",
    titleUz: "Fonetik birikmalar va talaffuz takrori",
    durationLabel: "15:34",
    courseUrl: "https://www.youtube.com/watch?v=nI77g2VWysE",
  },
  "a0-u2-l1": {
    youtubeId: "p1dci7nBJRo",
    titleDe: "DW Nicos Weg | Folge 9: Zahlen von 1 bis 100",
    titleUz: "Sonlar 0 dan 100 gacha",
    durationLabel: "1:49",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a0-u2-l2": {
    youtubeId: "dycagB-jaXI",
    titleDe: "YourGermanTeacher · 50 Essential German Phrases (A1)",
    titleUz: "Sinfxona va kundalik muhim iboralar",
    durationLabel: "26:31",
    courseUrl: "https://www.youtube.com/watch?v=dycagB-jaXI",
  },
  "a0-u2-cp": {
    youtubeId: "Bje6l_koJig",
    titleDe: "YourGermanTeacher · German Numbers 1–20 & Pronunciation",
    titleUz: "Sonlar va talaffuz takrori",
    durationLabel: "4:51",
    courseUrl: "https://www.youtube.com/watch?v=Bje6l_koJig",
  },
  "a0-u3-l1": {
    youtubeId: "KhkCwwAxyBs",
    titleDe: "German with Dani · Der, Die, Das einfach erklärt",
    titleUz: "Der, die, das artikllarini oson ajratish",
    durationLabel: "11:18",
    courseUrl: "https://www.youtube.com/watch?v=KhkCwwAxyBs",
  },
  "a0-u3-l2": {
    youtubeId: "7euPPqMFnqE",
    titleDe: "YourGermanTeacher · Basic German Question Words (W-Fragen)",
    titleUz: "Savol so‘zlari (W-Fragen) va gap tartibi",
    durationLabel: "13:53",
    courseUrl: "https://www.youtube.com/watch?v=7euPPqMFnqE",
  },
  "a0-u3-cp": {
    youtubeId: "YAmWZMyhrYo",
    titleDe: "DW Deutschtrainer · Farben & Grundwortschatz",
    titleUz: "Ranglar va asosiy so‘zlar takrori",
    durationLabel: "2:02",
    courseUrl: "https://www.youtube.com/watch?v=YAmWZMyhrYo",
  },
  "a1-u1-l1": {
    youtubeId: "KhkCwwAxyBs",
    titleDe: "German with Dani · Erste Wörter & der/die/das Artikel",
    titleUz: "Ilk so‘zlar va artikllar",
    durationLabel: "11:18",
    courseUrl: "https://www.youtube.com/watch?v=KhkCwwAxyBs",
  },
  "a1-u1-l2": {
    youtubeId: "cOqqe61msNg",
    titleDe: "DW Deutschtrainer · Sich vorstellen",
    titleUz: "O‘zini tanishtirish",
    durationLabel: "2:27",
    courseUrl: "https://www.youtube.com/watch?v=cOqqe61msNg",
  },
  "a1-u1-l3": {
    youtubeId: "D8vA_QMrq9g",
    titleDe: "DW Deutschtrainer · Daily routine (Tagesablauf)",
    titleUz: "Kun tartibi",
    durationLabel: "2:15",
    courseUrl: "https://www.youtube.com/watch?v=D8vA_QMrq9g",
  },
  "a1-u1-l4": {
    youtubeId: "SEV3kmyQCII",
    titleDe: "DW Nicos Weg | Folge 33: Wie spät ist es?",
    titleUz: "Vaqt va uchrashuv",
    durationLabel: "2:10",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a1-u1-l5": {
    youtubeId: "jmt4_rmaUos",
    titleDe: "DW Deutschtrainer · Telling time (Uhrzeit)",
    titleUz: "1-bo‘lim nazorati: soat va tanishuv",
    durationLabel: "2:15",
    courseUrl: "https://www.youtube.com/watch?v=jmt4_rmaUos",
  },
  "a1-u2-l1": {
    youtubeId: "kpsunyYYPOM",
    titleDe: "DW Deutschtrainer · Family (Meine Familie)",
    titleUz: "Yaqin oila a’zolari",
    durationLabel: "2:20",
    courseUrl: "https://www.youtube.com/watch?v=kpsunyYYPOM",
  },
  "a1-u2-l2": {
    youtubeId: "6CQ32OWDyq4",
    titleDe: "DW Nicos Weg | Folge 61: Meine Familie",
    titleUz: "Katta oila va qarindoshlar",
    durationLabel: "2:15",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a1-u3-l4": {
    youtubeId: "baNJ1euMsRs",
    titleDe: "A1 Deutsch · Im Café oder Restaurant bestellen",
    titleUz: "Restoranda buyurtma",
    durationLabel: "4:30",
    courseUrl: "https://www.youtube.com/watch?v=baNJ1euMsRs",
  },
  "a1-u4-l1": {
    youtubeId: "Fz_AuTNFa8k",
    titleDe: "DW Nicos Weg | Folge 41: Wo ist der Bahnhof?",
    titleUz: "Shahar joylari va yo‘l so‘rash",
    durationLabel: "2:25",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a1-u4-l2": {
    youtubeId: "4us1ZoH9K04",
    titleDe: "DW Nicos Weg | Folge 43: Mit Bus und Bahn",
    titleUz: "Jamoat transporti: avtobus va poyezd",
    durationLabel: "2:20",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a1-u4-l3": {
    youtubeId: "5_pXp3akjr4",
    titleDe: "DW Nicos Weg | Folge 42: An der Ampel links",
    titleUz: "Yo‘nalish ko‘rsatish (chapga / o‘ngga)",
    durationLabel: "2:15",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a1-u5-l1": {
    youtubeId: "YRWehEtSPQY",
    titleDe: "DW Nicos Weg | Folge 26: Meine Wohnung",
    titleUz: "Xonalar va uy tuzilishi",
    durationLabel: "2:15",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a1-u6-l1": {
    youtubeId: "jsL5ckCF_jw",
    titleDe: "DW Deutschtrainer · Body parts (Der Körper)",
    titleUz: "Tana a’zolari",
    durationLabel: "2:25",
    courseUrl: "https://www.youtube.com/watch?v=jsL5ckCF_jw",
  },
  "a1-u6-l2": {
    youtubeId: "cTJ1KFzmhbc",
    titleDe: "DW Nicos Weg | Folge 70: Beim Arzt",
    titleUz: "Shifokor qabulida",
    durationLabel: "2:15",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a1-u6-l3": {
    youtubeId: "EQ3vQS3JUNQ",
    titleDe: "DW Deutschtrainer · At the doctor's (Beim Arzt)",
    titleUz: "Dorixona va davolanish",
    durationLabel: "2:20",
    courseUrl: "https://www.youtube.com/watch?v=EQ3vQS3JUNQ",
  },
  "a1-u6-l4": {
    youtubeId: "0b66BzvKgMY",
    titleDe: "DW Nicos Weg | Folge 69: Geht es dir gut?",
    titleUz: "Sog‘lom turmush tarzi",
    durationLabel: "2:15",
    courseUrl: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
  },
  "a2-u3-l1": {
    youtubeId: "cWFjOK9sfBw",
    titleDe: "YourGermanTeacher · Das Perfekt mit haben",
    titleUz: "O‘tgan zamon (Perfekt) tushuntirishi",
    durationLabel: "20:11",
    courseUrl: "https://www.youtube.com/watch?v=cWFjOK9sfBw",
  },
};

const UNIT_FALLBACK_TRACKS: Record<string, string> = {
  "a1-u1": "hoeren-a1-vorstellung",
  "a1-u2": "hoeren-a1-familie",
  "a1-u3": "hoeren-a1-supermarkt",
  "a1-u4": "hoeren-a1-cafe",
  "a1-u5": "hoeren-a2-wohnung",
  "a1-u6": "hoeren-a2-arzt",
  "a1-u7": "hoeren-b1-ausbildung",
  "a1-u8": "hoeren-a1-cafe",
  "a1-u9": "hoeren-a2-kleidung",
  "a1-u10": "hoeren-a2-reisen",
  "a2-u1": "hoeren-a2-arzt",
  "a2-u2": "hoeren-a2-wohnung",
  "a2-u3": "hoeren-a2-kleidung",
  "a2-u4": "hoeren-b1-umwelt",
  "a2-u5": "hoeren-b2-digital",
  "a2-u6": "hoeren-b1-bewerbung",
  "b1-u1": "hoeren-b1-bahnhof",
  "b1-u2": "hoeren-b1-umwelt",
  "b2-u1": "hoeren-b2-interview",
  "b2-u2": "hoeren-b2-digital",
  "c1-u1": "hoeren-c1-philosophie",
  "c1-u2": "hoeren-c1-ki",
};

export function resolveVideoTrackForLesson(lesson: RoadmapLesson): HoerenTrack {
  const unitTrackId = UNIT_FALLBACK_TRACKS[lesson.unitId];
  if (unitTrackId) {
    const found = HOEREN_TRACKS.find((t) => t.id === unitTrackId);
    if (found) return found;
  }

  const targetLevel = lesson.level === "A0" ? "A1" : lesson.level;
  const levelTracks = HOEREN_TRACKS.filter(
    (t) => t.level === targetLevel && t.videos && t.videos.length > 0,
  );
  if (levelTracks.length > 0) {
    return levelTracks[Math.max(0, lesson.number - 1) % levelTracks.length];
  }
  return HOEREN_TRACKS[0];
}

export function resolveVideoForLesson(
  lesson: RoadmapLesson,
  track: HoerenTrack,
): LessonVideoSpec {
  const override = TOPIC_VIDEO_OVERRIDES[lesson.id];
  if (override) return override;
  const videos = track.videos ?? [];
  const v =
    videos.length > 0
      ? videos[Math.max(0, lesson.number - 1) % videos.length]
      : undefined;
  return {
    youtubeId: v?.youtubeId ?? "dC6ZGLzdaTs",
    titleDe: v?.title_de ?? lesson.titleDe,
    titleUz: lesson.titleUz,
    durationLabel: track.duration_label || "4:00",
    courseUrl: v?.course_url ?? "https://learngerman.dw.com",
  };
}

const UPPER_LEVEL_GRAMMAR: Record<"B1" | "B2" | "C1", LessonGrammarGuide> = {
  B1: {
    titleUz: "B1: Nebensatz va fikr bildirish (obwohl / deshalb)",
    ruleUz:
      "«obwohl» (garchi ... bo‘lsa ham) ergash gapida tuslangan fe’l gap oxiriga tushadi; «deshalb» (shuning uchun) dan keyin esa fe’l darhol 2-o‘rinda turadi.",
    l1TipUz:
      "O‘zbekchada ham ergash gap fe’li oxirida keladi, nemischada verguldan keyingi asosiy gap fe’l bilan boshlanishini unutmang.",
    exampleDe:
      "Obwohl ich müde bin, lerne ich heute noch dreißig Minuten Deutsch.",
    exampleUz:
      "Garchi charchagan bo‘lsam ham, bugun yana 30 daqiqa nemis tili o‘rganaman.",
    formulaRows: [
      {
        patternDe: "obwohl + Ega + ... + Fe’l (oxirida)",
        uzbekMeaning: "garchi ... bo‘lsa ham",
        tipUz: "Ergash gap ichida tuslangan fe’l har doim oxirida turadi.",
      },
      {
        patternDe: "deshalb + Fe’l (2-o‘rin) + Ega + ...",
        uzbekMeaning: "shuning uchun ...",
        tipUz: "deshalb dan keyin ega emas, darhol fe’l keladi.",
      },
    ],
    commonMistake: {
      wrongDe: "Obwohl es regnet, wir gehen spazieren.",
      correctDe: "Obwohl es regnet, gehen wir spazieren.",
      reasonUz:
        "Ergash gap 1-o‘rinni egallagani uchun asosiy gapda fe’l («gehen») darhol verguldan keyin turadi.",
    },
    canDoChecksUz: [
      "obwohl va deshalb bilan sabab-to‘siq gaplarini ayta olaman.",
      "Murakkab gapda fe’l o‘rnini to‘g‘ri qo‘ya olaman.",
    ],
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
    formulaRows: [
      {
        patternDe: "Ega + wird / werden + ... + Partizip II",
        uzbekMeaning: "Majhul nisbat (Passiv Präsens)",
        tipUz: "Harakatni bajaruvchi emas, natija muhim bo‘lganda qo‘llanadi.",
      },
      {
        patternDe: "je + sifat (-er) + ... + fe’l, desto + sifat (-er) + fe’l",
        uzbekMeaning: "qancha ... shuncha ...",
        tipUz: "je qismida fe’l oxirida, desto da esa sifatdan keyin keladi.",
      },
    ],
    commonMistake: {
      wrongDe: "Der Bericht hat heute vom Team geprüft.",
      correctDe: "Der Bericht wird heute vom Team geprüft.",
      reasonUz:
        "Passiv hozirgi zamonida «hat» emas, yordamchi fe’l «wird / werden» ishlatiladi.",
    },
    canDoChecksUz: [
      "Passiv (werden + Partizip II) tuzilmasini rasmiy matnda qo‘llay olaman.",
      "je … desto bilan qiyosiy fikr bildira olaman.",
    ],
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
    formulaRows: [
      {
        patternDe: "aufgrund / wegen + Genitiv (des / der)",
        uzbekMeaning: "... sababli / tufayli (rasmiy)",
        tipUz: "«weil» o‘rniga bitta ixcham ot birikmasi beradi.",
      },
      {
        patternDe: "trotz + Genitiv (des / der)",
        uzbekMeaning: "... ga qaramay (rasmiy)",
        tipUz: "«obwohl» ning ixcham akademik muqobili.",
      },
    ],
    commonMistake: {
      wrongDe: "Trotz dem schlechtes Wetter fand das Treffen statt.",
      correctDe: "Trotz des schlechten Wetters fand das Treffen statt.",
      reasonUz:
        "C1 yozma uslubida «trotz» Genitiv («des ... -s / der») bilan keladi.",
    },
    canDoChecksUz: [
      "Ergash gaplarni Nominalstil (Genitiv predloglari) ga aylantira olaman.",
      "Ilmiy va tahliliy uslubda ixcham gap tuza olaman.",
    ],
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

  const a0Mistake: LessonGrammarMistake =
    modIdx === 0
      ? {
          wrongDe: "«Guten Tag» da «v/w/ei/sch» ni inglizcha o‘qish",
          correctDe:
            "ei = «ay» (mein), ie = «i:» (wie), v = «f» (Vater), w = «v» (wir)",
          reasonUz:
            "Nemis tilida har bir harf birikmasi o‘zgarmas aniq qoidaga bo‘ysunadi.",
        }
      : modIdx <= 2
        ? {
            wrongDe: "«Ich Taschkent wohne.» / «zwanzig-eins»",
            correctDe: "Ich wohne in Taschkent. · einundzwanzig (21)",
            reasonUz:
              "Darak gapda fe’l 2-o‘rinda turadi; 21–99 sonlar esa teskari (birlik + und + o‘nlik) o‘qiladi.",
          }
        : {
            wrongDe: "«Ich habe der Apfel.» / «das Lampe»",
            correctDe: "Ich habe einen Apfel (der). · die Lampe",
            reasonUz:
              "Har bir otni artikli (der/die/das) bilan yodlash shart, chunki Akkusativda «der» o‘zgarib «den / einen» bo‘ladi.",
          };

  return {
    titleUz: `${mod.code} · ${mod.titleUz}`,
    ruleUz: mod.grammarSummaryUz,
    l1TipUz: mod.nutqVazifalariUz,
    exampleDe: mod.leksika[0]?.exampleDe ?? "Hallo! Ich lerne Deutsch.",
    exampleUz:
      mod.leksika[0]?.exampleUz ?? "Salom! Men nemis tilini o‘rganyapman.",
    formulaRows: mod.grammarRows.slice(0, 4),
    commonMistake: a0Mistake,
    canDoChecksUz: mod.canDoChecksUz,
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

function countKeywordOverlap(
  lessonLemmas: string[],
  keywords: string[],
): number {
  const lemmaSet = new Set(lessonLemmas.map((lemma) => lemma.toLowerCase()));
  return keywords.reduce(
    (score, keyword) => score + (lemmaSet.has(keyword.toLowerCase()) ? 1 : 0),
    0,
  );
}

function resolveCefrGuide(
  lesson: RoadmapLesson,
  level: "A1" | "A2",
  videoTrack: HoerenTrack,
): LessonGrammarGuide {
  const details = level === "A1" ? A1_SYLLABUS_DETAILS : A2_SYLLABUS_DETAILS;
  const explicitMatch = details.find((d) => d.linkedLessonId === lesson.id);
  // Most lessons have no explicit linkedLessonId (the syllabus data only
  // covers one representative lesson per module), so instead of blindly
  // cycling through modules by lesson number — which can hand a learner a
  // grammar explanation unrelated to the vocabulary they just studied —
  // pick the module whose keyword list actually overlaps this lesson's
  // words, and only fall back to the lesson-number cycle when no module
  // shares any vocabulary with the lesson at all.
  const bestKeywordMatch = explicitMatch
    ? undefined
    : details.reduce<
        { detail: (typeof details)[number]; score: number } | undefined
      >((best, detail) => {
        const score = countKeywordOverlap(
          lesson.words.map((w) => w.lemma),
          detail.leksikaKeywords,
        );
        if (score > 0 && (!best || score > best.score)) {
          return { detail, score };
        }
        return best;
      }, undefined);
  // When a lesson shares no vocabulary with any module (e.g. furniture or
  // weather words that don't appear in any of the 13 CEFR grammar
  // waypoints), reuse whichever module a sibling lesson in the same
  // roadmap unit already resolved to — this keeps the grammar content at
  // least consistent across a unit instead of landing on an arbitrary,
  // unrelated module purely by lesson-number position.
  const unitSiblingMatch =
    explicitMatch || bestKeywordMatch
      ? undefined
      : ALL_ROADMAP_LESSONS.filter(
          (sibling) =>
            sibling.unitId === lesson.unitId && sibling.id !== lesson.id,
        )
          .map((sibling) => {
            const siblingExplicit = details.find(
              (d) => d.linkedLessonId === sibling.id,
            );
            if (siblingExplicit) return siblingExplicit;
            const siblingLemmas = sibling.words.map((w) => w.lemma);
            const siblingBest = details.reduce<
              { detail: (typeof details)[number]; score: number } | undefined
            >((best, detail) => {
              const score = countKeywordOverlap(
                siblingLemmas,
                detail.leksikaKeywords,
              );
              if (score > 0 && (!best || score > best.score)) {
                return { detail, score };
              }
              return best;
            }, undefined);
            return siblingBest?.detail;
          })
          .find((detail): detail is NonNullable<typeof detail> => !!detail);
  const matched =
    explicitMatch ??
    bestKeywordMatch?.detail ??
    unitSiblingMatch ??
    details[Math.max(0, lesson.number - 1) % details.length];
  const drill = A1_A2_MODULE_MINI_DRILLS[matched.code];
  const fehlerList = CEFR_FEHLERANALYSE_ITEMS.filter((f) => f.level === level);
  const matchedFehler =
    fehlerList[Math.max(0, lesson.number - 1) % fehlerList.length];

  const formulaRows: LessonGrammarRow[] = (videoTrack.grammarNotes ?? [])
    .slice(0, 2)
    .map((n) => ({
      patternDe: n.patternDe,
      uzbekMeaning: n.titleUz,
      tipUz: n.explanationUz,
    }));

  if (formulaRows.length === 0) {
    formulaRows.push({
      patternDe: matched.audioExampleDe,
      uzbekMeaning: matched.audioExampleUz,
      tipUz: matched.grammatikaUz,
    });
  }

  return {
    titleUz: `${matched.code} · ${matched.titleUz}`,
    ruleUz: matched.grammatikaUz,
    l1TipUz: matched.culturalTipUz ?? matched.nutqVazifalariUz,
    exampleDe: matched.audioExampleDe,
    exampleUz: matched.audioExampleUz,
    formulaRows,
    commonMistake: matchedFehler
      ? {
          wrongDe: matchedFehler.wrongDe,
          correctDe: matchedFehler.correctDe,
          reasonUz: matchedFehler.reasonUz,
        }
      : undefined,
    canDoChecksUz: matched.canDoChecksUz,
    drill,
  };
}

export function getLessonModuleCards(lesson: RoadmapLesson): LessonCardBundle {
  const topic = lesson.words[0]?.topic ?? "kundalik";
  const dialog = selectMiniDialogForTopic(topic);
  const videoTrack = resolveVideoTrackForLesson(lesson);
  const video = resolveVideoForLesson(lesson, videoTrack);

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
        ? resolveCefrGuide(lesson, lesson.level, videoTrack)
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
    video,
    videoTrack,
  };
}

const LESSON_CARDS_STORAGE_KEY = "lummeo_lesson_cards_v1";

export type LessonCardCompletionMap = Record<
  string,
  Partial<Record<LessonCardKey, boolean>>
>;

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
      window.localStorage.setItem(
        LESSON_CARDS_STORAGE_KEY,
        JSON.stringify(next),
      );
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
