export type SearchDirection = "both" | "de" | "uz";
export type SearchTab = "soz" | "grammatika" | "kollokatsiya";

export interface NuanceSynonym {
  word: string;
  uzbek: string;
  nuanceUz: string;
  exampleDe: string;
  exampleUz: string;
}

export interface WordGrammarRule {
  titleUz: string;
  ruleUz: string;
  incorrectDe: string;
  correctDe: string;
}

export interface WordSense {
  id: string;
  uzbek: string;
  definitionDe: string;
  examples: Array<{ de: string; uz: string }>;
  moreExamples?: Array<{ pattern: string; de: string; uz: string }>;
  nuanceSynonyms?: NuanceSynonym[];
  grammarRules?: WordGrammarRule[];
}

export interface CollocationGroup {
  groupTitle: string;
  items: Array<{ de: string; uz: string; exampleDe: string }>;
}

export interface ThesaurusCard {
  word: string;
  uzbek: string;
  noteUz: string;
}

export interface WordEnrichment {
  lemma: string;
  article?: "der" | "die" | "das";
  pos: "Ot (Nomen)" | "Fe’l (Verb)" | "Sifat (Adjektiv)" | "Ibora (Ausdruck)";
  cefr: "A1" | "A2" | "B1" | "B2" | "C1";
  certTag?: "Goethe" | "ÖSD" | "telc";
  frequencyRank?: number;
  status?: "draft" | "reviewed";
  uzbek: string;
  ipa?: string;
  plural?: string;
  verbForms?: {
    praesens3: string;
    praeteritum: string;
    perfekt: string;
  };
  senses?: WordSense[];
  collocationGroups?: CollocationGroup[];
  thesaurus?: ThesaurusCard[];
  examples: Array<{ de: string; uz: string }>;
  collocations: Array<{ de: string; uz: string }>;
  synonyms: string[];
  antonyms: string[];
  idioms?: Array<{ de: string; uz: string }>;
  differenceUz?: {
    pair: string;
    explanationUz: string;
  };
}

export interface GrammarTopic {
  id: string;
  titleDe: string;
  titleUz: string;
  cefr: "A0" | "A1" | "A2" | "B1" | "B2";
  keywords: string[];
  summaryUz: string;
  rulesUz: string[];
  examples: Array<{ de: string; uz: string }>;
}

export interface CollocationEntry {
  id: string;
  german: string;
  uzbek: string;
  cefr: "A1" | "A2" | "B1" | "B2" | "C1";
  categoryUz: string;
  exampleDe: string;
  exampleUz: string;
}

/**
 * Normalizes German umlauts, ß, and Uzbek apostrophe variants so users
 * can type "uber"/"ueber" -> "über", "strasse" -> "straße", "o'qish" -> "o‘qish".
 */
export function normalizeGermanSearch(input: string): string {
  return input
    .normalize("NFC")
    .trim()
    .toLowerCase()
    .replace(/ä/g, "a")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/ae/g, "a")
    .replace(/oe/g, "o")
    .replace(/ue/g, "u")
    .replace(/ß/g, "ss")
    .replace(/[‘’'`ʻ]/g, "'")
    .replace(/\s+/g, " ");
}

export const GERMAN_ENRICHMENT: WordEnrichment[] = [
  {
    lemma: "Buch",
    article: "das",
    pos: "Ot (Nomen)",
    cefr: "A1",
    uzbek: "kitob; daftar; hisob kitobi",
    ipa: "/buːx/",
    plural: "die Bücher",
    senses: [
      {
        id: "buch-s1",
        uzbek: "kitob (bosma yoki elektron nashr)",
        definitionDe:
          "Ein gedrucktes oder digitales Werk mit vielen Seiten zum Lesen oder Lernen.",
        examples: [
          {
            de: "Ich lese jeden Abend ein interessantes Buch.",
            uz: "Men har kechqurun qiziqarli kitob o‘qiyman.",
          },
          {
            de: "Dieses Buch hilft mir beim Deutschlernen.",
            uz: "Bu kitob menga nemis tilini o‘rganishda yordam beradi.",
          },
        ],
        moreExamples: [
          {
            pattern: "[Adjektiv + ~]",
            de: "ein spannendes Buch / ein dickes Buch",
            uz: "qiziqarli kitob / qalin kitob",
          },
          {
            pattern: "[Typen von ~]",
            de: "das Lehrbuch, das Wörterbuch, das Hörbuch",
            uz: "darslik, lug‘at, audiokitob",
          },
        ],
        nuanceSynonyms: [
          {
            word: "der Band",
            uzbek: "jild, tom",
            nuanceUz:
              "'der Band' ko‘proq ko‘p jildli asarlar yoki rasmiy nashrlar uchun ishlatiladi; 'das Buch' esa kundalik va umumiy so‘z.",
            exampleDe: "Der erste Band des Romans ist sehr spannend.",
            exampleUz: "Romanning birinchi jildi juda qiziqarli.",
          },
          {
            word: "die Lektüre",
            uzbek: "o‘qish uchun kitob/material",
            nuanceUz:
              "'die Lektüre' — ko‘proq bo‘sh vaqtda yoki darsda o‘qiladigan matn/kitob ma’nosida ishlatiladi.",
            exampleDe: "Das ist eine leichte Lektüre für den Urlaub.",
            exampleUz: "Bu ta’til uchun yengil o‘qiladigan kitob.",
          },
        ],
        grammarRules: [
          {
            titleUz: "1. Artikl va umlautli ko‘plik",
            ruleUz:
              "'Buch' neytral ot (das Buch). Ko‘plikda 'u' harfi 'ü' ga aylanadi va '-er' qo‘shiladi: die Bücher.",
            incorrectDe: "Ich habe drei Buchs gekauft.",
            correctDe: "Ich habe drei Bücher gekauft.",
          },
          {
            titleUz: "2. 'ch' talaffuzi (ach-Laut vs ich-Laut)",
            ruleUz:
              "Birlikda 'u' dan keyin 'ch' qattiq 'x' (Bux), ko‘plikda 'ü' dan keyin yumshoq (Bücher) o‘qiladi!",
            incorrectDe: "Bücher ni 'Buxer' deb o‘qish",
            correctDe: "das Buch [buːx] → die Bücher [ˈbyːçɐ]",
          },
        ],
      },
      {
        id: "buch-s2",
        uzbek: "daftar, qayd kitobi, hisob-kitob daftari",
        definitionDe:
          "Ein Heft oder Verzeichnis, in dem man Notizen oder Finanzen festhält.",
        examples: [
          {
            de: "Die Firma führt genau Buch über alle Ausgaben.",
            uz: "Kompaniya barcha xarajatlar bo‘yicha aniq hisob yuritadi.",
          },
        ],
        nuanceSynonyms: [
          {
            word: "das Heft",
            uzbek: "daftar",
            nuanceUz:
              "Maktab va dars daftari uchun nemischada odatda 'das Heft' yoki 'das Notizbuch' ishlatiladi.",
            exampleDe: "Schreib die neuen Wörter in dein Heft.",
            exampleUz: "Yangi so‘zlarni daftaringga yoz.",
          },
        ],
      },
    ],
    collocationGroups: [
      {
        groupTitle: "FE’LLAR (Verb + Buch)",
        items: [
          {
            de: "ein Buch lesen",
            uz: "kitob o‘qimoq",
            exampleDe: "Am Wochenende lese ich ein Buch.",
          },
          {
            de: "ein Buch ausleihen",
            uz: "kutubxonadan kitob olmoq",
            exampleDe: "Ich leihe mir ein Buch in der Bibliothek aus.",
          },
          {
            de: "ein Buch zurückgeben",
            uz: "kitobni qaytarib topshirmoq",
            exampleDe: "Morgen muss ich das Buch zurückgeben.",
          },
          {
            de: "ein Buch veröffentlichen",
            uz: "kitob nashr etmoq",
            exampleDe: "Die Autorin hat ein neues Buch veröffentlicht.",
          },
        ],
      },
      {
        groupTitle: "OT + OT (Komposita)",
        items: [
          {
            de: "die Buchhandlung",
            uz: "kitob do‘koni",
            exampleDe: "Die Buchhandlung ist um die Ecke.",
          },
          {
            de: "das Bücherregal",
            uz: "kitob javoni",
            exampleDe: "Mein Bücherregal ist schon voll.",
          },
          {
            de: "die Buchmesse",
            uz: "kitob yarmarkasi",
            exampleDe: "Die Frankfurter Buchmesse ist weltberühmt.",
          },
        ],
      },
    ],
    thesaurus: [
      { word: "der Roman", uzbek: "roman", noteUz: "Badiiy uzun hikoya" },
      {
        word: "das Lehrbuch",
        uzbek: "darslik",
        noteUz: "Maktab yoki til kursi kitobi",
      },
      {
        word: "das Wörterbuch",
        uzbek: "lug‘at",
        noteUz: "So‘zlar tarjimasi kitobi",
      },
      {
        word: "das Sachbuch",
        uzbek: "ilmiy-ommabop kitob",
        noteUz: "Badiiy bo‘lmagan (non-fiction)",
      },
      {
        word: "das Hörbuch",
        uzbek: "audiokitob",
        noteUz: "Tinglash uchun yozilgan kitob",
      },
      {
        word: "die Biografie",
        uzbek: "tarjimai hol",
        noteUz: "Biror inson hayoti haqidagi kitob",
      },
    ],
    examples: [
      {
        de: "Ich lese jeden Abend ein interessantes Buch.",
        uz: "Men har kechqurun qiziqarli kitob o‘qiyman.",
      },
      {
        de: "Dieses Buch hilft mir beim Deutschlernen.",
        uz: "Bu kitob menga nemis tilini o‘rganishda yordam beradi.",
      },
    ],
    collocations: [
      { de: "ein Buch lesen", uz: "kitob o‘qimoq" },
      { de: "ein Buch ausleihen", uz: "kitobni kutubxonadan olmoq" },
      { de: "ein Buch schreiben", uz: "kitob yozmoq" },
      { de: "ein Buch empfehlen", uz: "kitob tavsiya qilmoq" },
    ],
    synonyms: ["Werk", "Lektüre", "Band"],
    antonyms: [],
    idioms: [
      {
        de: "wie ein offenes Buch sein",
        uz: "ochiq kitobdek tushunarli bo‘lmoq",
      },
      {
        de: "ein Buch mit sieben Siegeln",
        uz: "juda tushunarsiz, sirli narsa",
      },
    ],
  },
  {
    lemma: "lernen",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    uzbek: "o‘rganmoq, tahsil olmoq, yodlamoq",
    ipa: "/ˈlɛʁnən/",
    verbForms: {
      praesens3: "er/sie lernt",
      praeteritum: "lernte",
      perfekt: "hat gelernt",
    },
    senses: [
      {
        id: "lernen-s1",
        uzbek: "o‘rganmoq, bilim yoki ko‘nikma egallamoq",
        definitionDe: "Neues Wissen oder eine Fähigkeit durch Übung erwerben.",
        examples: [
          {
            de: "Ich lerne seit sechs Monaten Deutsch.",
            uz: "Men olti oydan beri nemis tilini o‘rganyapman.",
          },
          {
            de: "Wir lernen heute zwanzig neue Wörter.",
            uz: "Bugun yigirmata yangi so‘z o‘rganamiz.",
          },
        ],
        moreExamples: [
          {
            pattern: "[~ + Infinitiv]",
            de: "Sie lernt gerade Auto fahren.",
            uz: "U hozir mashina haydashni o‘rganyapti.",
          },
          {
            pattern: "[für + Akk + ~]",
            de: "Ich lerne für die B1-Prüfung.",
            uz: "Men B1 imtihoniga tayyorlanyapman.",
          },
        ],
        nuanceSynonyms: [
          {
            word: "studieren",
            uzbek: "universitetda o‘qimoq",
            nuanceUz:
              "'studieren' faqat oliygohda mutaxassislik bo‘yicha o‘qishda ishlatiladi. Til o‘rganishda doim 'lernen' deng!",
            exampleDe: "Mein Bruder studiert Medizin in München.",
            exampleUz: "Akam Myunxenda tibbiyot bo‘yicha o‘qiydi.",
          },
          {
            word: "üben",
            uzbek: "mashq qilmoq",
            nuanceUz:
              "'üben' — allaqachon o‘rgangan narsani takrorlab mustahkamlash (talaffuz, grammatika, sport).",
            exampleDe: "Wir üben jeden Tag das Hörverstehen.",
            exampleUz: "Biz har kuni tinglab tushunishni mashq qilamiz.",
          },
        ],
        grammarRules: [
          {
            titleUz: "1. Perfekt zamoni 'haben' bilan yasaladi",
            ruleUz: "'lernen' to‘g‘ri (regelmäßig) fe’l: hat gelernt.",
            incorrectDe: "Ich bin gestern Deutsch gelernt.",
            correctDe: "Ich habe gestern Deutsch gelernt.",
          },
          {
            titleUz: "2. 'lernen' + ikkinchi fe’l ('zu' siz!)",
            ruleUz:
              "Harakat o‘rganishni aytganda 'zu' ishlatilmaydi: schwimmen lernen, kochen lernen.",
            incorrectDe: "Ich lerne zu schwimmen.",
            correctDe: "Ich lerne schwimmen.",
          },
        ],
      },
      {
        id: "lernen-s2",
        uzbek: "saboq olmoq, tajribadan xulosa chiqarmoq",
        definitionDe: "Aus einer Erfahrung oder einem Fehler klüger werden.",
        examples: [
          {
            de: "Man lernt am meisten aus eigenen Fehlern.",
            uz: "Inson eng ko‘p o‘z xatolaridan saboq oladi.",
          },
        ],
      },
    ],
    collocationGroups: [
      {
        groupTitle: "ASOSIY BIRIKMALAR",
        items: [
          {
            de: "eine Sprache lernen",
            uz: "til o‘rganmoq",
            exampleDe: "Sie lernt ihre dritte Sprache.",
          },
          {
            de: "auswendig lernen",
            uz: "yoddan o‘rganmoq",
            exampleDe: "Lerne die Artikel am besten gleich mit!",
          },
          {
            de: "kennenlernen",
            uz: "tanishmoq",
            exampleDe: "Im Kurs habe ich nette Leute kennengelernt.",
          },
        ],
      },
    ],
    thesaurus: [
      { word: "üben", uzbek: "mashq qilmoq", noteUz: "Takroriy amaliyot" },
      {
        word: "studieren",
        uzbek: "oliygohda o‘qimoq",
        noteUz: "Universitet ta’limi",
      },
      {
        word: "wiederholen",
        uzbek: "takrorlamoq",
        noteUz: "O‘tilgan mavzuni mustahkamlash",
      },
      {
        word: "pauken",
        uzbek: "qattiq yodlamoq",
        noteUz: "Imtihondan oldin (norasmiy)",
      },
    ],
    examples: [
      {
        de: "Ich lerne seit sechs Monaten Deutsch.",
        uz: "Men olti oydan beri nemis tilini o‘rganyapman.",
      },
      {
        de: "Wir lernen heute zwanzig neue Wörter.",
        uz: "Bugun yigirmata yangi so‘z o‘rganamiz.",
      },
    ],
    collocations: [
      { de: "eine Sprache lernen", uz: "til o‘rganmoq" },
      { de: "auswendig lernen", uz: "yoddan o‘rganmoq" },
      { de: "für eine Prüfung lernen", uz: "imtihonga tayyorlanmoq" },
      { de: "aus Fehlern lernen", uz: "xatolardan saboq olmoq" },
    ],
    synonyms: ["üben", "pauken", "sich aneignen"],
    antonyms: ["vergessen", "verlernen"],
    differenceUz: {
      pair: "lernen vs. studieren",
      explanationUz:
        "'lernen' — til, so‘z, ko‘nikma yoki maktabda o‘rganish (Ich lerne Deutsch). 'studieren' — faqat universitetda biror yo‘nalishda tahsil olish (Ich studiere Informatik).",
    },
  },
  {
    lemma: "arbeiten",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    uzbek: "ishlamoq, mehnat qilmoq",
    ipa: "/ˈaʁbaɪ̯tn̩/",
    verbForms: {
      praesens3: "er/sie arbeitet",
      praeteritum: "arbeitete",
      perfekt: "hat gearbeitet",
    },
    examples: [
      {
        de: "Sie arbeitet als Ärztin im Krankenhaus.",
        uz: "U kasalxonada shifokor bo‘lib ishlaydi.",
      },
      {
        de: "Wir arbeiten an einem neuen Projekt.",
        uz: "Biz yangi loyiha ustida ishlayapmiz.",
      },
    ],
    collocations: [
      {
        de: "Vollzeit / Teilzeit arbeiten",
        uz: "to‘liq / yarim stavkada ishlamoq",
      },
      { de: "im Homeoffice arbeiten", uz: "uydan turib ishlamoq" },
      { de: "an einem Projekt arbeiten", uz: "loyiha ustida ishlamoq" },
      { de: "hart arbeiten", uz: "qattiq mehnat qilmoq" },
    ],
    synonyms: ["tätig sein", "schaffen", "jobben"],
    antonyms: ["ausruhen", "faulenzen"],
    differenceUz: {
      pair: "arbeiten vs. funktionieren",
      explanationUz:
        "Odamlar 'arbeiten' qiladi (Ich arbeite). Texnika, telefon yoki ilova ishlasa nemischada 'funktionieren' ishlatiladi (Das Internet funktioniert nicht).",
    },
  },
  {
    lemma: "wissen",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    uzbek: "bilmoq (fakt, ma’lumotni)",
    ipa: "/ˈvɪsn̩/",
    verbForms: {
      praesens3: "er/sie weiß",
      praeteritum: "wusste",
      perfekt: "hat gewusst",
    },
    examples: [
      {
        de: "Ich weiß die Antwort leider nicht.",
        uz: "Afsuski, javobni bilmayman.",
      },
      {
        de: "Weißt du, wann der Zug abfährt?",
        uz: "Poyezd qachon jo‘nashini bilasanmi?",
      },
    ],
    collocations: [
      { de: "Bescheid wissen", uz: "xabardor bo‘lmoq" },
      { de: "genau wissen", uz: "aniq bilmoq" },
      { de: "nicht weiter wissen", uz: "nima qilishni bilmay qolmoq" },
    ],
    synonyms: ["Bescheid wissen", "informiert sein"],
    antonyms: ["ahnungslos sein"],
    differenceUz: {
      pair: "wissen vs. kennen",
      explanationUz:
        "'wissen' — fakt va ma’lumotni bilish (Ich weiß, dass er kommt). 'kennen' — inson, shahar yoki kitob bilan tanish bo‘lish (Ich kenne Berlin gut).",
    },
  },
  {
    lemma: "kennen",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    uzbek: "tanimoq, bilmoq (inson, joy, asarni)",
    ipa: "/ˈkɛnən/",
    verbForms: {
      praesens3: "er/sie kennt",
      praeteritum: "kannte",
      perfekt: "hat gekannt",
    },
    examples: [
      {
        de: "Kennst du einen guten Deutschkurs in Taschkent?",
        uz: "Toshkentda yaxshi nemis tili kursini bilasanmi?",
      },
      {
        de: "Ich kenne diesen Film schon.",
        uz: "Men bu filmni allaqachon bilaman.",
      },
    ],
    collocations: [
      { de: "jemanden persönlich kennen", uz: "kimnidir shaxsan tanimoq" },
      { de: "sich gut auskennen", uz: "biror sohani yaxshi bilmoq" },
      { de: "kennenlernen", uz: "tanishmoq" },
    ],
    synonyms: ["vertraut sein mit"],
    antonyms: ["fremd sein"],
    differenceUz: {
      pair: "kennen vs. wissen",
      explanationUz:
        "'kennen' dan keyin doim ot (Akkusativ) keladi: Ich kenne ihn. 'wissen' esa fakt yoki 'dass/ob/w-' gaplar bilan ishlatiladi.",
    },
  },
  {
    lemma: "Haus",
    article: "das",
    pos: "Ot (Nomen)",
    cefr: "A1",
    uzbek: "uy, bino, xonadon",
    ipa: "/haʊ̯s/",
    plural: "die Häuser",
    examples: [
      {
        de: "Wir wohnen in einem kleinen Haus mit Garten.",
        uz: "Biz bog‘li kichkina uyda yashaymiz.",
      },
      {
        de: "Am Wochenende bleibe ich gern zu Hause.",
        uz: "Dam olish kunlari uyda qolishni yoqtiraman.",
      },
    ],
    collocations: [
      { de: "zu Hause sein", uz: "uyda bo‘lmoq" },
      { de: "nach Hause gehen", uz: "uyga ketmoq" },
      { de: "ein Haus bauen / mieten", uz: "uy qurmoq / ijaraga olmoq" },
    ],
    synonyms: ["Gebäude", "Wohnhaus", "Heim"],
    antonyms: [],
    idioms: [
      {
        de: "sich wie zu Hause fühlen",
        uz: "o‘zini o‘z uyidagidek his qilmoq",
      },
    ],
    differenceUz: {
      pair: "zu Hause vs. nach Hause",
      explanationUz:
        "'zu Hause' — qayerda? (uyda: Ich bin zu Hause). 'nach Hause' — qayerga? (uyga: Ich gehe nach Hause).",
    },
  },
  {
    lemma: "Termin",
    article: "der",
    pos: "Ot (Nomen)",
    cefr: "A1",
    uzbek: "qabul, belgilangan uchrashuv, muddat",
    ipa: "/tɛʁˈmiːn/",
    plural: "die Termine",
    examples: [
      {
        de: "Ich möchte einen Termin beim Zahnarzt vereinbaren.",
        uz: "Tish shifokori qabuliga yozilmoqchiman.",
      },
      {
        de: "Können wir den Termin auf Freitag verschieben?",
        uz: "Uchrashuvni juma kuniga ko‘chira olamizmi?",
      },
    ],
    collocations: [
      {
        de: "einen Termin vereinbaren / machen",
        uz: "qabulga yozilmoq / uchrashuv belgilamoq",
      },
      { de: "einen Termin absagen", uz: "uchrashuvni bekor qilmoq" },
      {
        de: "einen Termin verschieben",
        uz: "uchrashuvni boshqa kunga ko‘chirmoq",
      },
      { de: "einen Termin einhalten", uz: "belgilangan vaqtda kelmoq" },
    ],
    synonyms: ["Verabredung", "Frist", "Treffen"],
    antonyms: [],
  },
  {
    lemma: "Entscheidung",
    article: "die",
    pos: "Ot (Nomen)",
    cefr: "B1",
    uzbek: "qaror, yechim",
    ipa: "/ɛntˈʃaɪ̯dʊŋ/",
    plural: "die Entscheidungen",
    examples: [
      {
        de: "Der Umzug nach Deutschland war eine wichtige Entscheidung.",
        uz: "Germaniyaga ko‘chish muhim qaror edi.",
      },
    ],
    collocations: [
      { de: "eine Entscheidung treffen", uz: "qaror qabul qilmoq" },
      { de: "eine schwere Entscheidung", uz: "og‘ir qaror" },
      { de: "vor einer Entscheidung stehen", uz: "qaror oldida turmoq" },
    ],
    synonyms: ["Beschluss", "Wahl", "Urteil"],
    antonyms: ["Unentschlossenheit", "Zweifel"],
    differenceUz: {
      pair: "eine Entscheidung treffen (machen emas!)",
      explanationUz:
        "O‘zbekchada 'qaror qilmoq' deyilsa-da, nemischada 'Entscheidung machen' xato! To‘g‘ri kollokatsiya: 'eine Entscheidung treffen'.",
    },
  },
  {
    lemma: "sprechen",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    uzbek: "gapirmoq, so‘zlashmoq",
    ipa: "/ˈʃpʁɛçn̩/",
    verbForms: {
      praesens3: "er/sie spricht",
      praeteritum: "sprach",
      perfekt: "hat gesprochen",
    },
    examples: [
      {
        de: "Ich spreche Usbekisch, Russisch und ein bisschen Deutsch.",
        uz: "Men o‘zbek, rus va biroz nemis tilida gapiraman.",
      },
      {
        de: "Wir müssen über dieses Thema sprechen.",
        uz: "Biz bu mavzu haqida gaplashishimiz kerak.",
      },
    ],
    collocations: [
      { de: "fließend Deutsch sprechen", uz: "nemis tilida ravon gapirmoq" },
      { de: "mit jemandem sprechen", uz: "kim bilandir gaplashmoq" },
      { de: "über ein Thema sprechen", uz: "mavzu haqida so‘zlashmoq" },
    ],
    synonyms: ["reden", "sich unterhalten"],
    antonyms: ["schweigen"],
    differenceUz: {
      pair: "sprechen vs. sagen",
      explanationUz:
        "'sprechen' — til bilish yoki suhbatlashish (Ich spreche Deutsch). 'sagen' — aniq bir gap/fikrni aytish (Er sagt die Wahrheit).",
    },
  },
  {
    lemma: "hören",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    uzbek: "eshitmoq, tinglamoq",
    ipa: "/ˈhøːʁən/",
    verbForms: {
      praesens3: "er/sie hört",
      praeteritum: "hörte",
      perfekt: "hat gehört",
    },
    examples: [
      {
        de: "Ich höre gern deutsche Podcasts im Bus.",
        uz: "Men avtobusda nemischa podkastlar tinglashni yaxshi ko‘raman.",
      },
    ],
    collocations: [
      { de: "Musik / Radio hören", uz: "musiqa / radio tinglamoq" },
      { de: "aufmerksam zuhören", uz: "diqqat bilan tinglamoq" },
      { de: "von jemandem hören", uz: "kimdandir xabar eshitmoq" },
    ],
    synonyms: ["zuhören", "lauschen", "vernehmen"],
    antonyms: ["überhören"],
    differenceUz: {
      pair: "hören vs. zuhören",
      explanationUz:
        "'hören' — oddiy eshitish yoki musiqa tinglash. 'zuhören' — birovga diqqat bilan quloq solish (Hör mir bitte zu!).",
    },
  },
  {
    lemma: "Zeit",
    article: "die",
    pos: "Ot (Nomen)",
    cefr: "A1",
    uzbek: "vaqt, payt, zamon",
    ipa: "/tsaɪ̯t/",
    plural: "die Zeiten",
    examples: [
      {
        de: "Hast du morgen Nachmittag Zeit?",
        uz: "Ertaga tushdan keyin vaqting bormi?",
      },
    ],
    collocations: [
      { de: "Zeit haben / sparen", uz: "vaqti bo‘lmoq / vaqt tejamoq" },
      { de: "sich Zeit nehmen", uz: "vaqt ajratmoq" },
      { de: "zur rechten Zeit", uz: "ayni vaqtida" },
    ],
    synonyms: ["Dauer", "Zeitraum", "Epoche"],
    antonyms: ["Zeitnot", "Hektik"],
    idioms: [
      {
        de: "Kommt Zeit, kommt Rat.",
        uz: "Vaqt o‘tishi bilan yechim ham topiladi.",
      },
    ],
  },
  {
    lemma: "machen",
    pos: "Fe’l (Verb)",
    cefr: "A1",
    uzbek: "qilmoq, bajarmoq, yasamoq",
    ipa: "/ˈmaxn̩/",
    verbForms: {
      praesens3: "er/sie macht",
      praeteritum: "machte",
      perfekt: "hat gemacht",
    },
    examples: [
      {
        de: "Was machst du am Wochenende?",
        uz: "Dam olish kunlari nima qilasan?",
      },
    ],
    collocations: [
      { de: "Hausaufgaben machen", uz: "uy vazifasini bajarmoq" },
      { de: "eine Pause machen", uz: "tanaffus qilmoq" },
      { de: "Spaß machen", uz: "zavq bag‘ishlamoq" },
      { de: "einen Fehler machen", uz: "xato qilmoq" },
    ],
    synonyms: ["tun", "erledigen", "herstellen"],
    antonyms: ["unterlassen"],
  },
];

export const GERMAN_GRAMMAR_TOPICS: GrammarTopic[] = [
  {
    id: "gr-artikel",
    titleDe: "Artikel: der, die, das",
    titleUz: "Nemis artikllari (der / die / das) va qo‘shimcha sirlari",
    cefr: "A0",
    keywords: [
      "der",
      "die",
      "das",
      "artikl",
      "artikel",
      "jins",
      "genus",
      "plural",
    ],
    summaryUz:
      "Nemis tilida har bir ot 3 jinsdan biriga kiradi: der (erkak — ko‘k), die (ayol va ko‘plik — qizg‘ish), das (neytral — yashil).",
    rulesUz: [
      "-ung, -heit, -keit, -schaft, -tion bilan tugagan so‘zlar 100% DIE (die Zeitung, die Freiheit).",
      "-chen va -lein qo‘shimchalari 100% DAS (das Mädchen, das Brötchen).",
      "Hafta kunlari, oylar va fasllar 100% DER (der Montag, der Mai, der Sommer).",
    ],
    examples: [
      { de: "der Tisch → die Tische", uz: "stol → stollar" },
      { de: "die Entscheidung → die Entscheidungen", uz: "qaror → qarorlar" },
      { de: "das Buch → die Bücher", uz: "kitob → kitoblar" },
    ],
  },
  {
    id: "gr-pos2",
    titleDe: "Satzbau: Verb auf Position 2",
    titleUz: "Gap tartibi: tuslangan fe’l doim 2-o‘rinda",
    cefr: "A1",
    keywords: ["satzbau", "verb", "position", "tartib", "gap", "inversiya"],
    summaryUz:
      "Darak gapda tuslangan fe’l har doim 2-o‘rinda turadi. 1-o‘ringa vaqt yoki joy chiqsa, ega fe’ldan keyinga o‘tadi.",
    rulesUz: [
      "Oddiy tartib: Ich (1) lerne (2) heute Deutsch.",
      "Vaqt 1-o‘rinda: Heute (1) lerne (2) ich (3) Deutsch.",
      "Ja/Nein savolda fe’l 1-o‘rinda: Lernst (1) du (2) heute Deutsch?",
    ],
    examples: [
      {
        de: "Morgen fahre ich nach Samarkand.",
        uz: "Ertaga Samarqandga ketaman.",
      },
      { de: "Am Abend lese ich ein Buch.", uz: "Kechqurun kitob o‘qiyman." },
    ],
  },
  {
    id: "gr-nicht-kein",
    titleDe: "Verneinung: nicht vs. kein",
    titleUz: "Inkor: nicht va kein qachon ishlatiladi?",
    cefr: "A1",
    keywords: ["nicht", "kein", "keine", "inkor", "verneinung", "emas", "yoq"],
    summaryUz:
      "Noaniq artiklli (ein/eine) yoki artiklsiz otlar KEIN bilan, fe’l, sifat va aniq artiklli otlar esa NICHT bilan inkor qilinadi.",
    rulesUz: [
      "Ot (ein/artiklsiz): Ich habe kein Auto. / Ich habe keine Zeit.",
      "Fe’l va sifat: Ich komme heute nicht. / Das ist nicht schwer.",
    ],
    examples: [
      { de: "Ich trinke keinen Kaffee.", uz: "Men qahva ichmayman." },
      { de: "Er versteht die Frage nicht.", uz: "U savolni tushunmayapti." },
    ],
  },
  {
    id: "gr-kasus",
    titleDe: "Die 4 Fälle: Nominativ, Akkusativ, Dativ, Genitiv",
    titleUz: "Nemis tilidagi 4 ta kelishik",
    cefr: "A2",
    keywords: [
      "kasus",
      "kelishik",
      "nominativ",
      "akkusativ",
      "dativ",
      "genitiv",
      "den",
      "dem",
    ],
    summaryUz:
      "Akkusativda faqat 'der → den' o‘zgaradi. Dativda: der/das → dem, die → der, Plural → den + n.",
    rulesUz: [
      "Akkusativ (Kimni? Nimani?): Ich sehe den Mann / die Frau / das Kind.",
      "Dativ (Kimga? Qayerda?): Ich helfe dem Mann / der Frau / dem Kind.",
      "Genitiv (Kimning?): trotz des Regens, wegen der Arbeit.",
    ],
    examples: [
      {
        de: "Ich kaufe einen neuen Tisch.",
        uz: "Men yangi stol sotib olyapman (Akk).",
      },
      {
        de: "Ich danke dir für deine Hilfe.",
        uz: "Yordaming uchun rahmat (Dat).",
      },
    ],
  },
  {
    id: "gr-perfekt",
    titleDe: "Perfekt: haben oder sein?",
    titleUz: "O‘tgan zamon (Perfekt): haben va sein farqi",
    cefr: "A2",
    keywords: [
      "perfekt",
      "otgan",
      "zamon",
      "haben",
      "sein",
      "partizip",
      "gegangen",
      "gemacht",
    ],
    summaryUz:
      "Og‘zaki nutqda o‘tgan zamon Perfekt bilan aytiladi: haben/sein (2-o‘rin) + Partizip II (gap oxirida).",
    rulesUz: [
      "Harakat (joy o‘zgarishi) va holat o‘zgarishi → SEIN (gehen, fahren, fliegen, aufstehen, werden).",
      "Qolgan barcha ko‘pchilik fe’llar → HABEN (lernen, machen, essen, arbeiten).",
    ],
    examples: [
      {
        de: "Gestern bin ich nach Berlin gefahren.",
        uz: "Kecha Berlinga bordim.",
      },
      {
        de: "Ich habe viel Deutsch gelernt.",
        uz: "Men ko‘p nemis tili o‘rgandim.",
      },
    ],
  },
  {
    id: "gr-nebensatz",
    titleDe: "Nebensätze: weil, dass, obwohl, wenn",
    titleUz: "Ergash gaplar (fe’l eng oxiriga ketadi)",
    cefr: "B1",
    keywords: [
      "weil",
      "dass",
      "obwohl",
      "wenn",
      "nebensatz",
      "ergash",
      "boglovchi",
    ],
    summaryUz:
      "weil, dass, obwohl, wenn, ob bog‘lovchilaridan keyin tuslangan fe’l ergash gapning eng oxiriga tushadi.",
    rulesUz: [
      "Ich lerne Deutsch, weil ich in Deutschland arbeiten möchte.",
      "Obwohl es regnet, gehen wir spazieren.",
    ],
    examples: [
      {
        de: "Ich glaube, dass diese Methode sehr effektiv ist.",
        uz: "Bu usul juda samarali deb o‘ylayman.",
      },
    ],
  },
];

export const GERMAN_COLLOCATIONS: CollocationEntry[] = [
  {
    id: "col-1",
    german: "eine Entscheidung treffen",
    uzbek: "qaror qabul qilmoq",
    cefr: "B1",
    categoryUz: "Ish va hayot",
    exampleDe: "Wir müssen bis morgen eine Entscheidung treffen.",
    exampleUz: "Ertagacha qaror qabul qilishimiz kerak.",
  },
  {
    id: "col-2",
    german: "einen Termin vereinbaren",
    uzbek: "qabulga yozilmoq / uchrashuv belgilamoq",
    cefr: "A1",
    categoryUz: "Kundalik hayot",
    exampleDe: "Ich möchte telefonisch einen Termin vereinbaren.",
    exampleUz: "Telefon orqali qabulga yozilmoqchiman.",
  },
  {
    id: "col-3",
    german: "Sport treiben",
    uzbek: "sport bilan shug‘ullanmoq",
    cefr: "A1",
    categoryUz: "Sog‘liq",
    exampleDe: "Er treibt dreimal pro Woche Sport.",
    exampleUz: "U haftada uch marta sport bilan shug‘ullanadi.",
  },
  {
    id: "col-4",
    german: "eine Frage stellen",
    uzbek: "savol bermoq",
    cefr: "A1",
    categoryUz: "O‘qish",
    exampleDe: "Darf ich Ihnen eine kurze Frage stellen?",
    exampleUz: "Sizga qisqa savol bersam maylimi?",
  },
  {
    id: "col-5",
    german: "Bescheid geben / sagen",
    uzbek: "xabar bermoq",
    cefr: "A2",
    categoryUz: "Muloqot",
    exampleDe: "Gib mir bitte Bescheid, wenn du ankommst!",
    exampleUz: "Yetib borganingda menga xabar ber, iltimos!",
  },
  {
    id: "col-6",
    german: "sich Zeit nehmen",
    uzbek: "vaqt ajratmoq",
    cefr: "A2",
    categoryUz: "Kundalik hayot",
    exampleDe: "Nimm dir jeden Tag zehn Minuten Zeit für Deutsch.",
    exampleUz: "Har kuni nemis tili uchun o‘n daqiqa vaqt ajrat.",
  },
  {
    id: "col-7",
    german: "Angst haben vor (+ Dat)",
    uzbek: "...dan qo‘rqmoq",
    cefr: "A2",
    categoryUz: "His-tuyg‘ular",
    exampleDe: "Hab keine Angst vor Fehlern!",
    exampleUz: "Xatolardan qo‘rqma!",
  },
  {
    id: "col-8",
    german: "sich interessieren für (+ Akk)",
    uzbek: "...ga qiziqmoq",
    cefr: "A2",
    categoryUz: "Qiziqishlar",
    exampleDe: "Ich interessiere mich sehr für Technologie.",
    exampleUz: "Men texnologiyaga juda qiziqaman.",
  },
  {
    id: "col-9",
    german: "zur Verfügung stehen",
    uzbek: "ixtiyorida / xizmatida bo‘lmoq",
    cefr: "B2",
    categoryUz: "Rasmiy / Ish",
    exampleDe: "Für Rückfragen stehe ich Ihnen jederzeit zur Verfügung.",
    exampleUz: "Qo‘shimcha savollar uchun har doim xizmatingizdaman.",
  },
  {
    id: "col-10",
    german: "Rücksicht nehmen auf (+ Akk)",
    uzbek: "...ni inobatga olmoq / hurmat qilmoq",
    cefr: "B2",
    categoryUz: "Jamiyat",
    exampleDe: "Im Straßenverkehr muss man Rücksicht auf Fußgänger nehmen.",
    exampleUz: "Yo‘l harakatida piyodalarni inobatga olish kerak.",
  },
  {
    id: "col-11",
    german: "eine Rolle spielen",
    uzbek: "rol o‘ynamoq, ahamiyatga ega bo‘lmoq",
    cefr: "B1",
    categoryUz: "Tahlil",
    exampleDe:
      "Regelmäßiges Hören spielt beim Sprachenlernen eine große Rolle.",
    exampleUz: "Muntazam tinglash til o‘rganishda katta rol o‘ynaydi.",
  },
  {
    id: "col-12",
    german: "in Betracht ziehen",
    uzbek: "ko‘rib chiqmoq, nazarda tutmoq",
    cefr: "C1",
    categoryUz: "Akademik / Ish",
    exampleDe: "Wir sollten auch alternative Lösungen in Betracht ziehen.",
    exampleUz: "Biz muqobil yechimlarni ham ko‘rib chiqishimiz kerak.",
  },
];

export interface SearchableCatalogWord {
  id: string;
  lemma: string;
  article?: string | null;
  translation_uz: string;
  plural?: string | null;
  lektion?: number | null;
  example_de?: string | null;
  example_uz?: string | null;
}

export interface UnifiedSearchHit {
  id: string;
  lemma: string;
  slug: string;
  article?: "der" | "die" | "das";
  pos: string;
  cefr: string;
  certTag?: "Goethe" | "ÖSD" | "telc";
  frequencyRank?: number;
  status: "draft" | "reviewed";
  uzbek: string;
  plural?: string;
  score: number;
  enrichment?: WordEnrichment;
  catalogWord?: SearchableCatalogWord;
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (!a.length) return b.length;
  if (!b.length) return a.length;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  const curr = new Array<number>(b.length + 1);
  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }
  return prev[b.length];
}

export function toSeoWordSlug(lemma: string): string {
  return normalizeGermanSearch(lemma)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getAllSeoWordSlugs(): string[] {
  return GERMAN_ENRICHMENT.map((e) => toSeoWordSlug(e.lemma));
}

export function getSeoWordEntry(slug: string): WordEnrichment | undefined {
  const clean = toSeoWordSlug(decodeURIComponent(slug));
  return GERMAN_ENRICHMENT.find((e) => toSeoWordSlug(e.lemma) === clean);
}

export function findEnrichmentForLemma(
  lemma: string,
): WordEnrichment | undefined {
  const norm = normalizeGermanSearch(lemma);
  return GERMAN_ENRICHMENT.find((e) => normalizeGermanSearch(e.lemma) === norm);
}

export function searchUnifiedGermanWords(
  query: string,
  direction: SearchDirection,
  catalogWords: SearchableCatalogWord[],
  limit = 20,
): UnifiedSearchHit[] {
  const normQ = normalizeGermanSearch(query);
  if (!normQ) return [];

  const byKey = new Map<string, UnifiedSearchHit>();

  function scoreField(haystack: string): number {
    const normH = normalizeGermanSearch(haystack);
    if (!normH) return 0;
    if (normH === normQ) return 100;
    if (normH.startsWith(normQ)) return 82;
    const tokens = normH.split(/[\s,;/()]+/).filter(Boolean);
    if (tokens.some((tok) => tok === normQ)) return 75;
    if (tokens.some((tok) => tok.startsWith(normQ))) return 65;
    if (normH.includes(normQ)) return 48;
    // Fuzzy typo-tolerant match (1-2 edit distance for words >= 4 chars)
    if (normQ.length >= 4) {
      const maxDist = normQ.length >= 7 ? 2 : 1;
      for (const tok of tokens) {
        if (Math.abs(tok.length - normQ.length) <= maxDist) {
          const dist = levenshteinDistance(normQ, tok);
          if (dist <= maxDist) return dist === 1 ? 58 : 42;
        }
      }
    }
    return 0;
  }

  // 1. Score enriched entries first
  for (let idx = 0; idx < GERMAN_ENRICHMENT.length; idx++) {
    const e = GERMAN_ENRICHMENT[idx];
    const deScore =
      direction === "uz"
        ? 0
        : Math.max(
            scoreField(e.lemma),
            scoreField(`${e.article ?? ""} ${e.lemma}`),
            ...e.synonyms.map((s) => Math.round(scoreField(s) * 0.6)),
          );
    const uzScore = direction === "de" ? 0 : scoreField(e.uzbek);
    const best = Math.max(deScore, uzScore);
    if (best > 0) {
      const key = normalizeGermanSearch(e.lemma);
      byKey.set(key, {
        id: `enriched-${key}`,
        lemma: e.lemma,
        slug: toSeoWordSlug(e.lemma),
        article: e.article,
        pos: e.pos,
        cefr: e.cefr,
        certTag: e.certTag ?? (e.cefr === "A1" ? "Goethe" : "telc"),
        frequencyRank: e.frequencyRank ?? (idx + 1) * 35,
        status: e.status ?? "reviewed",
        uzbek: e.uzbek,
        plural: e.plural,
        score: best + 5, // slight boost for rich linguistic entry
        enrichment: e,
      });
    }
  }

  // 2. Score catalog words
  for (const w of catalogWords) {
    const deScore =
      direction === "uz"
        ? 0
        : Math.max(
            scoreField(w.lemma),
            scoreField(`${w.article ?? ""} ${w.lemma}`),
          );
    const uzScore = direction === "de" ? 0 : scoreField(w.translation_uz);
    const best = Math.max(deScore, uzScore);
    if (best <= 0) continue;

    const key = normalizeGermanSearch(w.lemma);
    const existing = byKey.get(key);
    const art =
      w.article === "der" || w.article === "die" || w.article === "das"
        ? w.article
        : undefined;
    if (existing) {
      existing.id = w.id;
      existing.catalogWord = w;
      existing.score = Math.max(existing.score, best + 5);
    } else {
      byKey.set(key, {
        id: w.id,
        lemma: w.lemma,
        slug: toSeoWordSlug(w.lemma),
        article: art,
        pos: art ? "Ot (Nomen)" : "So‘z",
        cefr: w.lektion && w.lektion <= 8 ? "A1" : "A2",
        status: "reviewed",
        uzbek: w.translation_uz,
        plural: w.plural ?? undefined,
        score: best,
        catalogWord: w,
      });
    }
  }

  return Array.from(byKey.values())
    .sort((a, b) => b.score - a.score || a.lemma.localeCompare(b.lemma))
    .slice(0, limit);
}

export function searchGrammarTopics(query: string): GrammarTopic[] {
  const normQ = normalizeGermanSearch(query);
  if (!normQ) return GERMAN_GRAMMAR_TOPICS;
  return GERMAN_GRAMMAR_TOPICS.filter((g) => {
    const hay = [
      g.titleDe,
      g.titleUz,
      g.summaryUz,
      ...g.keywords,
      ...g.rulesUz,
    ].join(" ");
    return normalizeGermanSearch(hay).includes(normQ);
  });
}

export function searchCollocations(query: string): CollocationEntry[] {
  const normQ = normalizeGermanSearch(query);
  if (!normQ) return GERMAN_COLLOCATIONS;
  return GERMAN_COLLOCATIONS.filter((c) => {
    const hay = `${c.german} ${c.uzbek} ${c.categoryUz} ${c.exampleDe}`;
    return normalizeGermanSearch(hay).includes(normQ);
  });
}
