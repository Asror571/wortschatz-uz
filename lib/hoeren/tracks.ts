export type HoerenLevel = "A0" | "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type HoerenVocab = {
  de: string;
  uz: string;
};

export type HoerenQuestion = {
  id: string;
  prompt_uz: string;
  options: string[];
  correct_answer: string;
  explanation_uz: string;
};

/** One sentence of a track's transcript, paired for line-by-line (subtitle-style) display. */
export type HoerenLine = {
  de: string;
  uz: string;
};

export type HoerenGrammarNote = {
  patternDe: string;
  titleUz: string;
  explanationUz: string;
};

/**
 * Either a real, officially published YouTube video (embedded via the
 * standard youtube.com/embed iframe — never downloaded or re-hosted), or a
 * short Lummeo-produced clip hosted under /public/videos (videoUrl set
 * instead of youtubeId) — e.g. a Uzbek-narrated explainer for a topic with
 * no suitable existing Uzbek-language video. Exactly one of youtubeId /
 * videoUrl must be set.
 */
export type HoerenVideo = {
  youtubeId?: string;
  /** Path to a self-hosted clip under /public (e.g. "/videos/foo.mp4"). */
  videoUrl?: string;
  /** Poster image for a self-hosted clip's <video> element. */
  posterUrl?: string;
  title_de: string;
  source_label_uz: string;
  course_url: string;
  link_label_uz: string;
};

export type HoerenTrack = {
  id: string;
  level: HoerenLevel;
  title_uz: string;
  subtitle_uz: string;
  duration_label: string;
  transcript_de: string;
  transcript_uz: string;
  vocab: HoerenVocab[];
  questions: HoerenQuestion[];
  /** Sentence-by-sentence breakdown of transcript_de/transcript_uz, for the Video darslar line player. */
  lines?: HoerenLine[];
  /** Real official video(s) for this level, if one or more have been verified. */
  videos?: HoerenVideo[];
  /** German teacher grammar micro-notes tailored for Uzbek learners. */
  grammarNotes?: HoerenGrammarNote[];
  /** Focused German pronunciation coach tip for this lesson. */
  pronunciationTipUz?: string;
};

export const HOEREN_LEVELS: readonly HoerenLevel[] = [
  "A0",
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

export const HOEREN_TRACKS: HoerenTrack[] = [
  {
    id: "hoeren-a0-alifbo",
    level: "A0",
    title_uz: "1. Nemis alifbosi va harflarni o‘qish",
    subtitle_uz: "A0 — Nol darajadan boshlovchilar uchun · Alifbo va talaffuz",
    duration_label: "0:20",
    videos: [
      {
        youtubeId: "AXLqCxubXs0",
        title_de: "1. Birinchi dars | Nemis alifbosi, to‘g‘ri o‘qish qoidalari",
        source_label_uz:
          "Manba: «Blitz nemis tili markazi» — o‘zbek tilida izohlangan dars",
        course_url: "https://www.youtube.com/watch?v=AXLqCxubXs0",
        link_label_uz: "To‘liq videoni YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Das deutsche Alphabet hat 26 Buchstaben, plus die Umlaute ä, ö, ü und das ß. Ich heiße Nodira: N-O-D-I-R-A. Mein Bruder heißt Jahongir: J-A-H-O-N-G-I-R. Wie heißt du? Buchstabiere bitte deinen Namen!",
    transcript_uz:
      "Nemis alifbosida 26 ta harf bor, shuningdek ä, ö, ü umlautlari va ß harfi ham bor. Mening ismim Nodira: N-O-D-I-R-A. Akamning ismi Jahongir: J-A-H-O-N-G-I-R. Sening isming nima? Iltimos, ismingni harflab ayt!",
    vocab: [
      { de: "das Alphabet", uz: "alifbo" },
      { de: "der Buchstabe", uz: "harf" },
      { de: "buchstabieren", uz: "harflab aytmoq" },
      { de: "die Aussprache", uz: "talaffuz" },
      { de: "der Umlaut", uz: "umlaut (ä, ö, ü belgili harf)" },
      { de: "das Wort", uz: "so‘z" },
    ],
    pronunciationTipUz:
      "ä, ö, ü — bu alohida tovushlar, «a», «o», «u» bilan bir xil emas (masalan, «ü» aytish uchun «i» deb lab yumaloqlab ayting). «ß» = qattiq «s» (masalan, «heißt» so‘zida). «sch» = «sh», «ch» esa so‘zga qarab yumshoq yoki qattiq «x» kabi o‘qiladi.",
    grammarNotes: [
      {
        patternDe: "ä, ö, ü",
        titleUz: "Umlautlar alifboning qismi",
        explanationUz:
          "Nemis alifbosida 26 lotin harfidan tashqari ä, ö, ü umlautlari bor — bular alohida harf hisoblanadi va so‘z ma’nosini butunlay o‘zgartirishi mumkin (masalan, «schon» va «schön»).",
      },
      {
        patternDe: "ß (das Eszett)",
        titleUz: "ß harfi — qattiq «s»",
        explanationUz:
          "ß faqat kichik harf shaklida yoziladi va «ss» kabi qattiq talaffuz qilinadi. Shveytsariyada ß o‘rniga odatda «ss» yoziladi.",
      },
      {
        patternDe: "Nomen werden großgeschrieben (das Alphabet, der Buchstabe)",
        titleUz: "Otlar har doim bosh harf bilan yoziladi",
        explanationUz:
          "Nemis tilida boshqa Yevropa tillaridan farqli o‘laroq, HAR QANDAY ot (gap o‘rtasida bo‘lsa ham) bosh harf bilan yoziladi — «das Alphabet», «der Buchstabe».",
      },
    ],
    lines: [
      {
        de: "Das deutsche Alphabet hat 26 Buchstaben, plus die Umlaute ä, ö, ü und das ß.",
        uz: "Nemis alifbosida 26 ta harf bor, shuningdek ä, ö, ü umlautlari va ß harfi ham bor.",
      },
      {
        de: "Ich heiße Nodira: N-O-D-I-R-A.",
        uz: "Mening ismim Nodira: N-O-D-I-R-A.",
      },
      {
        de: "Mein Bruder heißt Jahongir: J-A-H-O-N-G-I-R.",
        uz: "Akamning ismi Jahongir: J-A-H-O-N-G-I-R.",
      },
      { de: "Wie heißt du?", uz: "Sening isming nima?" },
      {
        de: "Buchstabiere bitte deinen Namen!",
        uz: "Iltimos, ismingni harflab ayt!",
      },
    ],
    questions: [
      {
        id: "a0-q1",
        prompt_uz: "Nemis alifbosida nechta asosiy (lotin) harf bor?",
        options: ["24", "26", "28", "30"],
        correct_answer: "26",
        explanation_uz:
          "«Das deutsche Alphabet hat 26 Buchstaben» — nemis alifbosida 26 ta asosiy harf bor, bundan tashqari ä, ö, ü va ß ham ishlatiladi.",
      },
      {
        id: "a0-q2",
        prompt_uz: "Matnda qanday maxsus harflar (umlautlar) tilga olingan?",
        options: ["ä, ö, ü", "â, ê, î", "å, æ, ø", "é, è, ê"],
        correct_answer: "ä, ö, ü",
        explanation_uz:
          "«die Umlaute ä, ö, ü und das ß» — bular nemis tiliga xos maxsus harflar.",
      },
      {
        id: "a0-q3",
        prompt_uz: "«Buchstabiere bitte deinen Namen!» nimani anglatadi?",
        options: [
          "Ismingni ayt",
          "Iltimos, ismingni harflab ayt",
          "Familiyangni yoz",
          "Necha yoshdasan?",
        ],
        correct_answer: "Iltimos, ismingni harflab ayt",
        explanation_uz:
          "«buchstabieren» — «harflab aytmoq» degani, shu sababli bu so‘roq ismni harf-harf aytishni so‘raydi.",
      },
      {
        id: "a0-q4",
        prompt_uz:
          "Nemis tilida otlar (das Alphabet, der Buchstabe kabi) qanday yoziladi?",
        options: [
          "Har doim kichik harf bilan",
          "Faqat gap boshida bosh harf bilan",
          "Har doim bosh harf bilan",
          "Faqat atoqli otlar bosh harf bilan",
        ],
        correct_answer: "Har doim bosh harf bilan",
        explanation_uz:
          "Nemis tilida barcha otlar — gapning istalgan joyida bo‘lsa ham — doim bosh harf bilan yoziladi.",
      },
    ],
  },
  {
    id: "hoeren-a0-sonlar",
    level: "A0",
    title_uz: "2. Nemis tilida sonlar (0–100)",
    subtitle_uz:
      "A0 — Nol darajadan boshlovchilar uchun · Sanoq va tartib sonlar",
    duration_label: "9:12",
    videos: [
      {
        youtubeId: "Fm9xenYhmRs",
        title_de:
          "17-dars. Sanoq va tartib sonlar | die nummerale und ordinale Zahlen",
        source_label_uz:
          "Manba: «Blitz nemis tili markazi» — o‘zbek tilida izohlangan dars",
        course_url: "https://www.youtube.com/watch?v=Fm9xenYhmRs",
        link_label_uz: "To‘liq videoni YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Null, eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn. Nach zwanzig zählen wir die Einer vor den Zehnern: einundzwanzig, zweiundzwanzig. Hundert schreibt man als ein Wort: einhundert. Der erste Tag, die zweite Woche, das dritte Jahr — das sind Ordnungszahlen.",
    transcript_uz:
      "Nol, bir, ikki, uch, to‘rt, besh, olti, yetti, sakkiz, to‘qqiz, o‘n. Yigirmadan keyin birlik son o‘nlikdan oldin aytiladi: yigirma bir, yigirma ikki. Yuz bitta so‘z sifatida yoziladi: einhundert. Birinchi kun, ikkinchi hafta, uchinchi yil — bular tartib sonlar.",
    vocab: [
      { de: "null", uz: "nol" },
      { de: "zehn", uz: "o‘n" },
      { de: "einundzwanzig", uz: "yigirma bir" },
      { de: "hundert", uz: "yuz" },
      { de: "die Zahl", uz: "son, raqam" },
      { de: "der/die/das erste", uz: "birinchi" },
    ],
    pronunciationTipUz:
      "«zwei» so‘zini telefon raqamlarida chalkashlik bo‘lmasligi uchun ko‘pincha «zwo» deb ham aytishadi. «-zig» qo‘shimchasi (zwanzig, dreißig) «-sikh» kabi yumshoq talaffuz qilinadi, «-tsig» emas. «ß» (dreißig so‘zida) qattiq «s» kabi o‘qiladi.",
    grammarNotes: [
      {
        patternDe: "einundzwanzig = eins + und + zwanzig",
        titleUz: "21–99 oralig‘ida birlik o‘nlikdan oldin aytiladi",
        explanationUz:
          "Nemis tilida 21 dan boshlab son teskari tuziladi: avval birlik, keyin «und», keyin o‘nlik — masalan «fünfundvierzig» (45) so‘zma-so‘z «besh-va-qirq» degani, lekin «qirq besh» deb tushuniladi.",
      },
      {
        patternDe: "hundert, tausend — artikelsiz",
        titleUz: "Hundert va tausend old qo‘shimchasiz ishlatiladi",
        explanationUz:
          "«Yuz» va «ming» so‘zlari oldidan «ein» odatda tushirib qoldiriladi: «hundert Euro» (yuz yevro), faqat katta sonlar ichida aniqlik uchun «einhundert» yoziladi.",
      },
      {
        patternDe: "der erste, die zweite, das dritte",
        titleUz: "Tartib sonlar sifatdoshdek turlanadi",
        explanationUz:
          "Tartib sonlar (birinchi, ikkinchi...) otning jinsiga qarab der/die/das bilan keladi va sifat kabi oxiri o‘zgaradi: «der erste Tag», «die zweite Woche», «das dritte Jahr».",
      },
    ],
    lines: [
      {
        de: "Null, eins, zwei, drei, vier, fünf, sechs, sieben, acht, neun, zehn.",
        uz: "Nol, bir, ikki, uch, to‘rt, besh, olti, yetti, sakkiz, to‘qqiz, o‘n.",
      },
      {
        de: "Nach zwanzig zählen wir die Einer vor den Zehnern: einundzwanzig, zweiundzwanzig.",
        uz: "Yigirmadan keyin birlik son o‘nlikdan oldin aytiladi: yigirma bir, yigirma ikki.",
      },
      {
        de: "Hundert schreibt man als ein Wort: einhundert.",
        uz: "Yuz bitta so‘z sifatida yoziladi: einhundert.",
      },
      {
        de: "Der erste Tag, die zweite Woche, das dritte Jahr — das sind Ordnungszahlen.",
        uz: "Birinchi kun, ikkinchi hafta, uchinchi yil — bular tartib sonlar.",
      },
    ],
    questions: [
      {
        id: "a0-sonlar-q1",
        prompt_uz: "21 (yigirma bir) nemis tilida qanday yoziladi?",
        options: [
          "zwanzigeins",
          "einundzwanzig",
          "eins-zwanzig",
          "zwanzig-eins",
        ],
        correct_answer: "einundzwanzig",
        explanation_uz:
          "«einundzwanzig» = eins + und + zwanzig — birlik son avval, keyin «und», keyin o‘nlik aytiladi.",
      },
      {
        id: "a0-sonlar-q2",
        prompt_uz: "«Hundert» so‘zi nimani anglatadi?",
        options: ["O‘n", "Yuz", "Ming", "Million"],
        correct_answer: "Yuz",
        explanation_uz: "«Hundert schreibt man als ein Wort» — hundert = yuz.",
      },
      {
        id: "a0-sonlar-q3",
        prompt_uz: "«die zweite Woche» so‘zma-so‘z nimani bildiradi?",
        options: [
          "Ikkinchi hafta",
          "Ikkita hafta",
          "O‘tgan hafta",
          "Har hafta",
        ],
        correct_answer: "Ikkinchi hafta",
        explanation_uz:
          "«zweite» — «ikkinchi» tartib soni, «Woche» — hafta, shuning uchun «die zweite Woche» = ikkinchi hafta.",
      },
      {
        id: "a0-sonlar-q4",
        prompt_uz:
          "Tartib sonlar (erste, zweite, dritte) oldidan nima qo‘yiladi?",
        options: [
          "Hech narsa qo‘yilmaydi",
          "Har doim «ein»",
          "Otning jinsiga mos der/die/das",
          "Har doim «die»",
        ],
        correct_answer: "Otning jinsiga mos der/die/das",
        explanation_uz:
          "Tartib sonlar sifatdoshdek turlanadi, shu sababli otning jinsiga qarab der/die/das bilan keladi: der erste, die zweite, das dritte.",
      },
    ],
  },
  {
    id: "hoeren-a0-olmoshlar",
    level: "A0",
    title_uz: "3. Kishilik olmoshlari (ich, du, er/sie/es)",
    subtitle_uz:
      "A0 — Nol darajadan boshlovchilar uchun · Kishilik olmoshlari va fe’l tuslanishi",
    duration_label: "7:04",
    videos: [
      {
        youtubeId: "0AISCWEcM-c",
        title_de: "2. Ikkinchi dars | Nemis tilida kishilik olmoshlari",
        source_label_uz:
          "Manba: «Blitz nemis tili markazi» — o‘zbek tilida izohlangan dars",
        course_url: "https://www.youtube.com/watch?v=0AISCWEcM-c",
        link_label_uz: "To‘liq videoni YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Ich heiße Lola. Du heißt Jahongir. Er heißt Aziz, sie heißt Dilnoza, es heißt Kind. Wir lernen Deutsch, ihr lernt auch Deutsch, sie lernen Deutsch zusammen. Das Verb steht immer an zweiter Stelle im Satz.",
    transcript_uz:
      "Mening ismim Lola. Sening isming Jahongir. Uning ismi (u-erkak) Aziz, uning ismi (u-ayol) Dilnoza, uning nomi (u-bola) Kind. Biz nemis tilini o‘rganamiz, siz ham nemis tilini o‘rganasiz, ular birgalikda nemis tilini o‘rganishadi. Fe’l gapda doim ikkinchi o‘rinda turadi.",
    vocab: [
      { de: "ich", uz: "men" },
      { de: "du", uz: "sen" },
      { de: "er / sie / es", uz: "u (erkak/ayol/narsa-bola)" },
      { de: "wir", uz: "biz" },
      { de: "ihr", uz: "siz (ko‘plik, yaqin)" },
      { de: "sie / Sie", uz: "ular / Siz (hurmat)" },
    ],
    pronunciationTipUz:
      "«sie» (ular) va «Sie» (hurmat bilan «Siz») bir xil yoziladi va talaffuz qilinadi — faqat katta harf bilan farqlanadi, shuning uchun gap mazmunidan kelib chiqib tushuniladi. «er» so‘zidagi «r» tilning orqasida yumshoq talaffuz qilinadi, o‘zbekcha qattiq «r» emas.",
    grammarNotes: [
      {
        patternDe: "ich heiße, du heißt, er/sie/es heißt",
        titleUz: "Fe’l har bir olmoshga qarab tuslanadi",
        explanationUz:
          "Nemis fe’llari kishilik olmoshiga qarab oxiri o‘zgaradi: ich heiße (-e), du heißt (-st), er/sie/es heißt (-t) — bu «heißen» (nomlanmoq) fe’lining hozirgi zamon tuslanishi.",
      },
      {
        patternDe: "Ich lerne Deutsch. (Fe’l 2-o‘rinda)",
        titleUz: "Darak gapda fe’l doim ikkinchi o‘rinda",
        explanationUz:
          "Nemis tilida darak gapning tartibi qanday bo‘lmasin (ega birinchi yoki boshqa bo‘lak birinchi bo‘lsa ham), tuslangan fe’l har doim gapning ikkinchi o‘rnida turadi.",
      },
      {
        patternDe: "sie (ular) vs. Sie (Siz — hurmat)",
        titleUz: "Kichik «sie» va katta «Sie» farqi",
        explanationUz:
          "«sie» kichik harf bilan «ular» yoki «u (ayol)» degani, «Sie» katta harf bilan — notanish yoki katta yoshdagi odamga hurmat bilan murojaat qilishda ishlatiladigan «Siz» olmoshi.",
      },
    ],
    lines: [
      { de: "Ich heiße Lola.", uz: "Mening ismim Lola." },
      { de: "Du heißt Jahongir.", uz: "Sening isming Jahongir." },
      {
        de: "Er heißt Aziz, sie heißt Dilnoza, es heißt Kind.",
        uz: "Uning ismi (u-erkak) Aziz, uning ismi (u-ayol) Dilnoza, uning nomi (u-bola) Kind.",
      },
      {
        de: "Wir lernen Deutsch, ihr lernt auch Deutsch, sie lernen Deutsch zusammen.",
        uz: "Biz nemis tilini o‘rganamiz, siz ham nemis tilini o‘rganasiz, ular birgalikda nemis tilini o‘rganishadi.",
      },
      {
        de: "Das Verb steht immer an zweiter Stelle im Satz.",
        uz: "Fe’l gapda doim ikkinchi o‘rinda turadi.",
      },
    ],
    questions: [
      {
        id: "a0-olmoshlar-q1",
        prompt_uz: "«du» olmoshi nimani anglatadi?",
        options: ["Men", "Sen", "U", "Biz"],
        correct_answer: "Sen",
        explanation_uz: "«du» — yaqin, bitta kishiga murojaat qilishda «sen».",
      },
      {
        id: "a0-olmoshlar-q2",
        prompt_uz: "«heißen» fe’li «du» bilan qanday tuslanadi?",
        options: ["du heiße", "du heißt", "du heißen", "du heißest"],
        correct_answer: "du heißt",
        explanation_uz:
          "«du»ga mos tuslanish qo‘shimchasi «-st»: du heißt (sening isming ... ekan).",
      },
      {
        id: "a0-olmoshlar-q3",
        prompt_uz: "Darak gapda tuslangan fe’l qaysi o‘rinda turadi?",
        options: [
          "Birinchi o‘rinda",
          "Ikkinchi o‘rinda",
          "Oxirida",
          "Istalgan joyda",
        ],
        correct_answer: "Ikkinchi o‘rinda",
        explanation_uz:
          "«Das Verb steht immer an zweiter Stelle im Satz» — nemis darak gapida fe’l doim ikkinchi o‘rinda.",
      },
      {
        id: "a0-olmoshlar-q4",
        prompt_uz: "Katta harf bilan yozilgan «Sie» nimani anglatadi?",
        options: ["Ular", "U (ayol)", "Hurmat bilan «Siz»", "Biz"],
        correct_answer: "Hurmat bilan «Siz»",
        explanation_uz:
          "Katta harfli «Sie» notanish yoki katta yoshdagi kishiga hurmat bilan murojaat qilishda ishlatiladigan «Siz» olmoshi, kichik «sie» esa «ular»/«u (ayol)» degani.",
      },
    ],
  },
  {
    id: "hoeren-a0-artikllar",
    level: "A0",
    title_uz: "4. Aniq artikllar: der, die, das",
    subtitle_uz: "A0 — Nol darajadan boshlovchilar uchun · Artikllar asoslari",
    duration_label: "4:30",
    videos: [
      {
        youtubeId: "CU6uAijdswg",
        title_de: "7-dars. Bestimmte Artikel (aniq artikl)",
        source_label_uz:
          "Manba: «Blitz nemis tili markazi» — o‘zbek tilida izohlangan dars",
        course_url: "https://www.youtube.com/watch?v=CU6uAijdswg",
        link_label_uz: "To‘liq videoni YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Jedes Nomen im Deutschen hat einen Artikel: der, die oder das. Der Mann, der Tisch — maskulin. Die Frau, die Tür — feminin. Das Kind, das Buch — neutral. Man muss den Artikel immer mit dem Wort zusammen lernen.",
    transcript_uz:
      "Nemis tilidagi har bir ot o‘z artikliga ega: der, die yoki das. Der Mann, der Tisch — erkak jinsi (maskulin). Die Frau, die Tür — ayol jinsi (feminin). Das Kind, das Buch — neytral. Artiklni har doim so‘z bilan birga yodlash kerak.",
    vocab: [
      { de: "der Artikel", uz: "artikl" },
      { de: "der Mann", uz: "erkak" },
      { de: "die Frau", uz: "ayol" },
      { de: "das Kind", uz: "bola" },
      { de: "das Geschlecht", uz: "jins (grammatik)" },
      { de: "auswendig lernen", uz: "yoddan o‘rganmoq" },
    ],
    pronunciationTipUz:
      "«der» va «die» talaffuzda farq qiladi: «der»dagi «r» yumshoq, «die»dagi «ie» cho‘ziq «i» tovushi («di:»). «das»dagi «a» qisqa va ochiq tovush, o‘zbekcha «a» ga yaqin.",
    grammarNotes: [
      {
        patternDe: "der Mann, die Frau, das Kind",
        titleUz: "Har bir ot uchta jinsdan biriga tegishli",
        explanationUz:
          "O‘zbek tilidan farqli o‘laroq, nemis tilida har bir ot grammatik jinsga ega — maskulin (der), feminin (die) yoki neytral (das). Ko‘pincha jinsni so‘zning ma’nosidan taxmin qilib bo‘lmaydi, shuning uchun yoddan o‘rganish kerak.",
      },
      {
        patternDe: "Nomen + Artikel zusammen lernen",
        titleUz: "Yangi so‘zni artikl bilan birga yodlash",
        explanationUz:
          "Har safar yangi ot o‘rganganda, uni alohida emas, balki artikli bilan birga («der Tisch», «die Tür» kabi) yodlash tavsiya qilinadi — aks holda keyinchalik artiklni to‘g‘ri eslab qolish qiyin bo‘ladi.",
      },
      {
        patternDe: "das Mädchen (qiz) — das, nicht die!",
        titleUz: "Istisno: «-chen» bilan tugagan so‘zlar har doim «das»",
        explanationUz:
          "Qoidaga ko‘ra «qiz» ma’nosiga ko‘ra «die» bo‘lishi kerakdek tuyuladi, lekin «-chen» kichraytirish qo‘shimchasi bilan tugagan har qanday ot (das Mädchen, das Brötchen) har doim «das» oladi.",
      },
    ],
    lines: [
      {
        de: "Jedes Nomen im Deutschen hat einen Artikel: der, die oder das.",
        uz: "Nemis tilidagi har bir ot o‘z artikliga ega: der, die yoki das.",
      },
      {
        de: "Der Mann, der Tisch — maskulin.",
        uz: "Der Mann, der Tisch — erkak jinsi (maskulin).",
      },
      {
        de: "Die Frau, die Tür — feminin.",
        uz: "Die Frau, die Tür — ayol jinsi (feminin).",
      },
      {
        de: "Das Kind, das Buch — neutral.",
        uz: "Das Kind, das Buch — neytral.",
      },
      {
        de: "Man muss den Artikel immer mit dem Wort zusammen lernen.",
        uz: "Artiklni har doim so‘z bilan birga yodlash kerak.",
      },
    ],
    questions: [
      {
        id: "a0-artikllar-q1",
        prompt_uz: "«der Mann» so‘zidagi artikl qaysi jinsni bildiradi?",
        options: ["Feminin", "Maskulin", "Neytral", "Ko‘plik"],
        correct_answer: "Maskulin",
        explanation_uz: "«der» — maskulin (erkak jinsi) artikli.",
      },
      {
        id: "a0-artikllar-q2",
        prompt_uz: "«das Kind» so‘zidagi artikl qaysi jinsni bildiradi?",
        options: ["Maskulin", "Feminin", "Neytral", "Hurmat shakli"],
        correct_answer: "Neytral",
        explanation_uz:
          "«das» — neytral artikl, masalan «das Kind», «das Buch».",
      },
      {
        id: "a0-artikllar-q3",
        prompt_uz:
          "Yangi otni o‘rganayotganda nima bilan birga yodlash tavsiya qilinadi?",
        options: [
          "Faqat ko‘plik shakli bilan",
          "Faqat tarjimasi bilan",
          "Artikli bilan birga",
          "Faqat talaffuzi bilan",
        ],
        correct_answer: "Artikli bilan birga",
        explanation_uz:
          "«Man muss den Artikel immer mit dem Wort zusammen lernen» — har bir otni artikli bilan birga yodlash kerak.",
      },
      {
        id: "a0-artikllar-q4",
        prompt_uz:
          "«-chen» bilan tugagan otlar (das Mädchen kabi) qaysi artiklni oladi?",
        options: ["der", "die", "das", "Jinsga qarab o‘zgaradi"],
        correct_answer: "das",
        explanation_uz:
          "«-chen» kichraytirish qo‘shimchasi bilan tugagan har qanday ot — ma’nosidan qat’i nazar — har doim «das» artiklini oladi.",
      },
    ],
  },
  {
    id: "hoeren-a0-salomlashish",
    level: "A0",
    title_uz: "5. Salomlashish va rahmat aytish",
    subtitle_uz: "A0 — Nol darajadan boshlovchilar uchun · Kundalik iboralar",
    duration_label: "0:52",
    videos: [
      {
        videoUrl: "/videos/hoeren-a0-salomlashish-uz.mp4",
        posterUrl: "/videos/hoeren-a0-salomlashish-uz-poster.jpg",
        title_de: "Hallo und Tschüss (Uzbek izohli hikoya)",
        source_label_uz: "Lummeo o‘zbekcha izohli qisqa video",
        course_url: "https://lummeo.vercel.app/video/hoeren-a0-salomlashish",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Hallo! Ich heiße Aziz. Hallo Aziz, wie geht's? Danke, gut! Und dir? Auch gut, danke. Tschüss! Tschüss, bis bald!",
    transcript_uz:
      "Salom! Mening ismim Aziz. Salom Aziz, qalaysiz? Rahmat, yaxshi! Sizchi? Men ham yaxshiman, rahmat. Xayr! Xayr, ko‘rishguncha!",
    vocab: [
      { de: "Hallo", uz: "salom (norasmiy)" },
      { de: "Guten Tag", uz: "xayrli kun (rasmiy salom)" },
      { de: "Danke", uz: "rahmat" },
      { de: "Bitte", uz: "iltimos / arzimaydi" },
      { de: "Wie geht's?", uz: "qalaysiz?" },
      { de: "Tschüss", uz: "xayr (norasmiy)" },
    ],
    pronunciationTipUz:
      "«Tschüss»dagi «ü» — lablarni yumaloqlab «i» aytganda chiqadigan tovush. «Wie geht's?»dagi apostrof «geht es» qisqargan shaklini bildiradi, tez nutqda shunday aytiladi.",
    grammarNotes: [
      {
        patternDe: "Hallo (norasmiy) / Guten Tag (rasmiy)",
        titleUz: "Norasmiy va rasmiy salom farqi",
        explanationUz:
          "«Hallo» do‘stlar va tengdoshlar uchun, «Guten Tag» esa notanish yoki hurmatli odamlar bilan ishlatiladi — xuddi o‘zbekchada «salom» va «assalomu alaykum» farqiga o‘xshash.",
      },
      {
        patternDe: "Bitte = iltimos VA arzimaydi",
        titleUz: "«Bitte» so‘zining ikki ma'nosi",
        explanationUz:
          "«Bitte» gapni boshida ishlatilsa «iltimos», «Danke»ga javob sifatida ishlatilsa «arzimaydi» ma'nosini bildiradi — kontekstga qarab farqlanadi.",
      },
      {
        patternDe: "Wie geht's? — Danke, gut!",
        titleUz: "Hol-ahvol so'rashish qolipi",
        explanationUz:
          "«Wie geht's?» (qalaysiz?) savoliga odatda «Danke, gut!» (rahmat, yaxshi!) deb javob berib, keyin «Und dir?» (sizchi?) deb qaytarib so'raladi.",
      },
    ],
    lines: [
      { de: "Hallo! Ich heiße Aziz.", uz: "Salom! Mening ismim Aziz." },
      { de: "Hallo Aziz, wie geht's?", uz: "Salom Aziz, qalaysiz?" },
      { de: "Danke, gut! Und dir?", uz: "Rahmat, yaxshi! Sizchi?" },
      { de: "Auch gut, danke.", uz: "Men ham yaxshiman, rahmat." },
      { de: "Tschüss, bis bald!", uz: "Xayr, ko‘rishguncha!" },
    ],
    questions: [
      {
        id: "a0-salom-q1",
        prompt_uz: "«Hallo» qanday vaziyatda ishlatiladi?",
        options: [
          "Faqat rasmiy uchrashuvlarda",
          "Do‘stlar va tengdoshlar bilan norasmiy",
          "Faqat telefon suhbatida",
          "Faqat xayrlashganda",
        ],
        correct_answer: "Do‘stlar va tengdoshlar bilan norasmiy",
        explanation_uz:
          "«Hallo» — eng oddiy va norasmiy salom, do‘stlar va tengdoshlar uchun ishlatiladi.",
      },
      {
        id: "a0-salom-q2",
        prompt_uz: "«Bitte» so‘zi nechta asosiy ma'noni bildirishi mumkin?",
        options: ["Faqat bitta", "Ikkita", "Uchta", "Ma'nosi yo‘q"],
        correct_answer: "Ikkita",
        explanation_uz:
          "«Bitte» ham «iltimos», ham «Danke»ga javoban «arzimaydi» ma'nosida ishlatiladi.",
      },
      {
        id: "a0-salom-q3",
        prompt_uz: "«Wie geht's?» savoliga nima deb javob berish mumkin?",
        options: ["Tschüss!", "Danke, gut!", "Guten Tag!", "Bitte schön!"],
        correct_answer: "Danke, gut!",
        explanation_uz:
          "«Danke, gut!» (rahmat, yaxshi!) — «Wie geht's?» savoliga eng keng tarqalgan javob.",
      },
      {
        id: "a0-salom-q4",
        prompt_uz: "Notanish yoki hurmatli odam bilan qaysi salom ishlatiladi?",
        options: ["Hallo", "Tschüss", "Guten Tag", "Bitte"],
        correct_answer: "Guten Tag",
        explanation_uz:
          "«Guten Tag» — rasmiy va hurmatli salomlashish, notanish kattalar bilan ishlatiladi.",
      },
    ],
  },
  {
    id: "hoeren-a0-ranglar-vaqt",
    level: "A0",
    title_uz: "6. Ranglar va vaqt so‘zlari",
    subtitle_uz:
      "A0 — Nol darajadan boshlovchilar uchun · Ranglar va bugun/ertaga",
    duration_label: "0:53",
    videos: [
      {
        videoUrl: "/videos/hoeren-a0-ranglar-vaqt-uz.mp4",
        posterUrl: "/videos/hoeren-a0-ranglar-vaqt-uz-poster.jpg",
        title_de: "Farben und Zeit (Uzbek izohli hikoya)",
        source_label_uz: "Lummeo o‘zbekcha izohli qisqa video",
        course_url: "https://lummeo.vercel.app/video/hoeren-a0-ranglar-vaqt",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Ich habe einen roten Ballon, einen blauen Ballon und einen grünen Ballon. Feierst du heute? Ja, heute Abend! Bis morgen... äh, bis heute!",
    transcript_uz:
      "Mening qizil, ko‘k va yashil sharlarim bor. Bugun nishonlaysizmi? Ha, bugun kechqurun! Ertaga... voy, bugun ko‘rishguncha!",
    vocab: [
      { de: "rot", uz: "qizil" },
      { de: "blau", uz: "ko‘k" },
      { de: "grün", uz: "yashil" },
      { de: "heute", uz: "bugun" },
      { de: "morgen", uz: "ertaga" },
      { de: "der Ballon", uz: "shar (o‘yinchoq)" },
    ],
    pronunciationTipUz:
      "«grün»dagi «ü» — lablarni yumaloqlab «i» aytganda chiqadigan tovush. Kichik harf bilan «morgen» — «ertaga», katta harf bilan «Morgen» esa «tong» (ot) degani — nemis tilida bu farq muhim.",
    grammarNotes: [
      {
        patternDe: "einen roten/blauen/grünen Ballon",
        titleUz: "Sifatlarga oxirgi qo‘shimcha qo‘shiladi",
        explanationUz:
          "Ot oldidan kelgan sifatga (rot, blau, grün) artikl va otning holatiga qarab oxirgi qo‘shimcha qo‘shiladi — «einen roten Ballon» (erkak jins, tushum kelishigi).",
      },
      {
        patternDe: "heute (kichik h) / Morgen (katta M)",
        titleUz: "«morgen» va «Morgen» — ikki xil ma'no",
        explanationUz:
          "Kichik harf bilan yozilgan «morgen» — vaqt zarfi, «ertaga» degani. Katta harf bilan «Morgen» esa ot bo‘lib, «tong» degan ma'noni bildiradi.",
      },
      {
        patternDe: "heute Abend",
        titleUz: "Kun qismlarini vaqt bilan birga ishlatish",
        explanationUz:
          "«heute Abend» (bugun kechqurun), «heute Morgen» (bugun ertalab) kabi birikmalar kun qismini aniq vaqt bilan bog‘laydi.",
      },
    ],
    lines: [
      { de: "Ich habe einen roten Ballon.", uz: "Mening qizil sharim bor." },
      { de: "Und einen blauen Ballon.", uz: "Va ko‘k sharim bor." },
      { de: "Und einen grünen Ballon!", uz: "Va yashil sharim bor!" },
      { de: "Feierst du heute?", uz: "Bugun nishonlaysizmi?" },
      { de: "Ja, heute Abend!", uz: "Ha, bugun kechqurun!" },
    ],
    questions: [
      {
        id: "a0-ranglar-q1",
        prompt_uz: "«grün» so‘zi qanday rangni bildiradi?",
        options: ["Qizil", "Ko‘k", "Yashil", "Sariq"],
        correct_answer: "Yashil",
        explanation_uz: "«grün» — yashil rang.",
      },
      {
        id: "a0-ranglar-q2",
        prompt_uz: "«heute» so‘zi nimani anglatadi?",
        options: ["Ertaga", "Bugun", "Kecha", "Hozir"],
        correct_answer: "Bugun",
        explanation_uz: "«heute» — «bugun» degani.",
      },
      {
        id: "a0-ranglar-q3",
        prompt_uz: "Kichik harf bilan «morgen» nimani bildiradi?",
        options: ["Tong (ot)", "Ertaga (vaqt zarfi)", "Kecha", "Kun"],
        correct_answer: "Ertaga (vaqt zarfi)",
        explanation_uz:
          "Kichik «morgen» — «ertaga» vaqt zarfi; katta «Morgen» esa «tong» degan ot.",
      },
      {
        id: "a0-ranglar-q4",
        prompt_uz: "«heute Abend» birikmasi nimani anglatadi?",
        options: [
          "Ertaga ertalab",
          "Bugun kechqurun",
          "Kecha kechqurun",
          "Har kuni",
        ],
        correct_answer: "Bugun kechqurun",
        explanation_uz: "«heute Abend» — «bugun kechqurun» degani.",
      },
    ],
  },
  {
    id: "hoeren-a0-sonlash-hikoya",
    level: "A0",
    title_uz: "7. Sonlash (1-5) — hikoya",
    subtitle_uz:
      "A0 — Nol darajadan boshlovchilar uchun · Bozorda olma sotib olish",
    duration_label: "0:50",
    videos: [
      {
        videoUrl: "/videos/hoeren-a0-sonlash-hikoya-uz.mp4",
        posterUrl: "/videos/hoeren-a0-sonlash-hikoya-uz-poster.jpg",
        title_de: "Zahlen beim Markt (Uzbek izohli hikoya)",
        source_label_uz: "Lummeo o'zbekcha izohli qisqa video",
        course_url: "https://lummeo.vercel.app/video/hoeren-a0-sonlash-hikoya",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Eins, zwei, drei, vier, fünf. Fünf Äpfel für dich! Danke! Eins, zwei, drei... sechs, sieben? Nein, Aziz! Nur fünf! Ach so! Eins, zwei, drei, vier, fünf. Genau! Fünf Äpfel. Danke, Lena! Tschüss!",
    transcript_uz:
      "Bir, ikki, uch, to'rt, besh. Senga besh ta olma! Rahmat! Bir, ikki, uch... olti, yetti? Yo'q, Aziz! Faqat besh! Voy, tushundim! Bir, ikki, uch, to'rt, besh. To'g'ri! Besh ta olma. Rahmat, Lena! Xayr!",
    vocab: [
      { de: "eins", uz: "bir" },
      { de: "zwei", uz: "ikki" },
      { de: "drei", uz: "uch" },
      { de: "vier", uz: "to'rt" },
      { de: "fünf", uz: "besh" },
      { de: "der Apfel", uz: "olma" },
    ],
    pronunciationTipUz:
      "«zwei»dagi «z» harfi nemis tilida «ts» deb talaffuz qilinadi (tsvay), inglizcha «z» kabi emas. «vier»dagi «v» esa «f» deb o'qiladi (fir).",
    grammarNotes: [
      {
        patternDe: "ein Apfel / fünf Äpfel",
        titleUz: "Ko'plikda ot shakli o'zgaradi",
        explanationUz:
          "«der Apfel» — birlik. Ko'plikda artikl tushadi va ba'zan unli tovush o'zgaradi: «die Äpfel» (olmalar). Son bilan ishlatilganda artiklsiz keladi: «fünf Äpfel».",
      },
      {
        patternDe: "eins / ein",
        titleUz: "«eins» va «ein» farqi",
        explanationUz:
          "Sanashda yolg'iz holda «eins» ishlatiladi (eins, zwei, drei...). Ot oldidan kelganda esa «ein» bo'ladi: «ein Apfel» (bitta olma).",
      },
      {
        patternDe: "Nur fünf!",
        titleUz: "«nur» — faqat",
        explanationUz:
          "«nur» so'zi chegarani bildiradi — «faqat», «bor-yo'g'i». Kundalik nutqda juda ko'p ishlatiladi.",
      },
    ],
    lines: [
      {
        de: "Eins, zwei, drei, vier, fünf.",
        uz: "Bir, ikki, uch, to'rt, besh.",
      },
      { de: "Fünf Äpfel für dich!", uz: "Senga besh ta olma!" },
      { de: "Nein, Aziz! Nur fünf!", uz: "Yo'q, Aziz! Faqat besh!" },
      { de: "Genau! Fünf Äpfel.", uz: "To'g'ri! Besh ta olma." },
      { de: "Danke, Lena! Tschüss!", uz: "Rahmat, Lena! Xayr!" },
    ],
    questions: [
      {
        id: "a0-sonlash-q1",
        prompt_uz: "«fünf» soni nechchiga teng?",
        options: ["Uch", "To'rt", "Besh", "Olti"],
        correct_answer: "Besh",
        explanation_uz: "«fünf» — besh.",
      },
      {
        id: "a0-sonlash-q2",
        prompt_uz: "«zwei» so'zi qanday talaffuz qilinadi?",
        options: ["zvay", "tsvay", "zvey", "dvay"],
        correct_answer: "tsvay",
        explanation_uz: "Nemis tilida «z» harfi «ts» deb o'qiladi.",
      },
      {
        id: "a0-sonlash-q3",
        prompt_uz: "Ot oldidan «bitta» ma'nosida qaysi so'z ishlatiladi?",
        options: ["eins", "ein", "eine", "einen"],
        correct_answer: "ein",
        explanation_uz:
          "Sanashda «eins», ot oldida esa (erkak/neytral jinsda) «ein» ishlatiladi.",
      },
      {
        id: "a0-sonlash-q4",
        prompt_uz: "«Nur fünf!» iborasi nimani anglatadi?",
        options: ["Yana besh", "Faqat besh", "Besh emas", "Besh ketdi"],
        correct_answer: "Faqat besh",
        explanation_uz: "«nur» — «faqat» degani.",
      },
    ],
  },
  {
    id: "hoeren-a0-artikllar-hikoya",
    level: "A0",
    title_uz: "8. der / die / das — hikoya",
    subtitle_uz:
      "A0 — Nol darajadan boshlovchilar uchun · Bozordagi mevalar orqali artikllar",
    duration_label: "0:50",
    videos: [
      {
        videoUrl: "/videos/hoeren-a0-artikllar-hikoya-uz.mp4",
        posterUrl: "/videos/hoeren-a0-artikllar-hikoya-uz-poster.jpg",
        title_de: "Der, die, das am Marktstand (Uzbek izohli hikoya)",
        source_label_uz: "Lummeo o'zbekcha izohli qisqa video",
        course_url:
          "https://lummeo.vercel.app/video/hoeren-a0-artikllar-hikoya",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Das ist ein Apfel. Der Apfel. Die Apfel? Nein! Der Apfel. Männlich! Der Banane? Nein, die Banane! Weiblich. Also... das Brot? Ja! Das Brot. Richtig!",
    transcript_uz:
      "Bu olma. Der Apfel. Die Apfel? Yo'q! Der Apfel. Erkak jinsi! Der Banane? Yo'q, die Banane! Ayol jinsi. Unda... das Brot? Ha! Das Brot. To'g'ri!",
    vocab: [
      { de: "der Apfel", uz: "olma (erkak jins)" },
      { de: "die Banane", uz: "banan (ayol jins)" },
      { de: "das Brot", uz: "non (neytral jins)" },
      { de: "männlich", uz: "erkak jinsiga oid" },
      { de: "weiblich", uz: "ayol jinsiga oid" },
      { de: "richtig", uz: "to'g'ri" },
    ],
    pronunciationTipUz:
      "«Banane» so'zidagi ikkala «a» ham cho'ziq talaffuz qilinadi: ba-NA-ne. Urg'u ikkinchi bo'g'inga tushadi.",
    grammarNotes: [
      {
        patternDe: "der / die / das",
        titleUz: "Nemis tilida 3 xil artikl",
        explanationUz:
          "Har bir nemis oti uchta jinsdan biriga tegishli: erkak (der), ayol (die) yoki neytral (das). Artikl otning o'zidan ajralmas qismi — uni ot bilan birga yodlash kerak.",
      },
      {
        patternDe: "der Apfel — die Banane",
        titleUz: "Jinsni ma'nodan taxmin qilib bo'lmaydi",
        explanationUz:
          "Otning jinsini ma'nosidan bilib bo'lmaydi — «Apfel» (olma) erkak jins, «Banane» (banan) esa ayol jins, garchi ikkisi ham meva bo'lsa ham. Shuning uchun har doim artikl bilan birga yodlanadi.",
      },
      {
        patternDe: "ein Apfel (artikl o'zgaradi)",
        titleUz: "Noaniq artikl: ein / eine",
        explanationUz:
          "Noaniq artiklda erkak va neytral jins «ein» bo'ladi («ein Apfel», «ein Brot»), ayol jinsida esa «eine» («eine Banane»).",
      },
    ],
    lines: [
      { de: "Das ist ein Apfel. Der Apfel.", uz: "Bu olma. Der Apfel." },
      { de: "Nein! Der Apfel. Männlich!", uz: "Yo'q! Der Apfel. Erkak jinsi!" },
      {
        de: "Nein, die Banane! Weiblich.",
        uz: "Yo'q, die Banane! Ayol jinsi.",
      },
      { de: "Also... das Brot?", uz: "Unda... das Brot?" },
      { de: "Ja! Das Brot. Richtig!", uz: "Ha! Das Brot. To'g'ri!" },
    ],
    questions: [
      {
        id: "a0-artikl-h-q1",
        prompt_uz: "«der Apfel» qaysi jinsga tegishli?",
        options: ["Ayol", "Erkak", "Neytral", "Ko'plik"],
        correct_answer: "Erkak",
        explanation_uz: "«der» — erkak jins artikli.",
      },
      {
        id: "a0-artikl-h-q2",
        prompt_uz: "«Banane» (banan) so'zining to'g'ri artikli qaysi?",
        options: ["der Banane", "die Banane", "das Banane", "dem Banane"],
        correct_answer: "die Banane",
        explanation_uz: "«Banane» — ayol jins, artikli «die».",
      },
      {
        id: "a0-artikl-h-q3",
        prompt_uz: "«Brot» (non) qaysi jinsga tegishli?",
        options: ["Erkak", "Ayol", "Neytral", "Ko'plik"],
        correct_answer: "Neytral",
        explanation_uz: "«das Brot» — neytral jins.",
      },
      {
        id: "a0-artikl-h-q4",
        prompt_uz: "Otning jinsini qanday aniqlash mumkin?",
        options: [
          "Ma'nosidan taxmin qilib",
          "Har doim artikl bilan birga yodlab",
          "Harflar soniga qarab",
          "Uzunligiga qarab",
        ],
        correct_answer: "Har doim artikl bilan birga yodlab",
        explanation_uz:
          "Nemis tilida ot jinsini ma'nodan bilib bo'lmaydi — har bir ot o'z artikli bilan birga yodlanadi.",
      },
    ],
  },
  {
    id: "hoeren-a0-tanishuv-hikoya",
    level: "A0",
    title_uz: "9. Tanishuv — hikoya",
    subtitle_uz:
      "A0 — Nol darajadan boshlovchilar uchun · Parkda ism va yurtni so'rash",
    duration_label: "0:50",
    videos: [
      {
        videoUrl: "/videos/hoeren-a0-tanishuv-hikoya-uz.mp4",
        posterUrl: "/videos/hoeren-a0-tanishuv-hikoya-uz-poster.jpg",
        title_de: "Kennenlernen im Park (Uzbek izohli hikoya)",
        source_label_uz: "Lummeo o'zbekcha izohli qisqa video",
        course_url: "https://lummeo.vercel.app/video/hoeren-a0-tanishuv-hikoya",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Hallo! Wie heißt du? Ich heiße Lena. Und du? Ich heiße... äh... Aziz? Nein, warte... ich heiße Aziz! Haha! Freut mich, Aziz! Freut mich auch! Woher kommst du? Ich komme aus Usbekistan.",
    transcript_uz:
      "Salom! Ismingiz nima? Mening ismim Lena. Sizniki-chi? Mening ismim... oh... Aziz? Yo'q, kutib turing... Mening ismim Aziz! Haha! Tanishganimdan xursandman, Aziz! Men ham xursandman! Qayerdan kelasiz? Men O'zbekistondan kelaman.",
    vocab: [
      { de: "Wie heißt du?", uz: "Ismingiz nima?" },
      { de: "Ich heiße...", uz: "Mening ismim..." },
      { de: "Woher kommst du?", uz: "Qayerdan kelasiz?" },
      { de: "Ich komme aus...", uz: "Men ...dan kelaman" },
      { de: "Freut mich!", uz: "Tanishganimdan xursandman!" },
      { de: "Usbekistan", uz: "O'zbekiston" },
    ],
    pronunciationTipUz:
      "«heißt»dagi «ß» harfi «ss» kabi talaffuz qilinadi (hayst). «Woher» so'zidagi «h» aniq eshitiladi — «vo-her».",
    grammarNotes: [
      {
        patternDe: "Wie heißt du? — Ich heiße...",
        titleUz: "Ism so'rash va javob berish",
        explanationUz:
          "«heißen» fe'li — «ism bilan atalmoq». «Wie heißt du?» so'roq, «Ich heiße...» javob — fe'l shaxsga qarab o'zgaradi (du heißt / ich heiße).",
      },
      {
        patternDe: "Woher kommst du? — Ich komme aus...",
        titleUz: "Yurt so'rash va javob berish",
        explanationUz:
          "«kommen» — «kelmoq». «Woher» — «qayerdan» so'roq so'zi. Javobda «aus» old qo'shimchasi mamlakat nomidan oldin keladi: «aus Usbekistan».",
      },
      {
        patternDe: "Ich heiße... äh... Aziz?",
        titleUz: "Ikkilanish so'zlari",
        explanationUz:
          "«äh» — nemis tilida o'ylab turganda ishlatiladigan tovush, o'zbekcha «ээ...» ga teng. Tabiiy nutqda juda tez-tez ishlatiladi.",
      },
    ],
    lines: [
      { de: "Hallo! Wie heißt du?", uz: "Salom! Ismingiz nima?" },
      { de: "Ich heiße Lena. Und du?", uz: "Mening ismim Lena. Sizniki-chi?" },
      { de: "Freut mich, Aziz!", uz: "Tanishganimdan xursandman, Aziz!" },
      { de: "Woher kommst du?", uz: "Qayerdan kelasiz?" },
      { de: "Ich komme aus Usbekistan.", uz: "Men O'zbekistondan kelaman." },
    ],
    questions: [
      {
        id: "a0-tanishuv-q1",
        prompt_uz: "«Wie heißt du?» nimani so'raydi?",
        options: [
          "Yoshingiz nechida?",
          "Ismingiz nima?",
          "Qayerdansiz?",
          "Qalaysiz?",
        ],
        correct_answer: "Ismingiz nima?",
        explanation_uz: "«Wie heißt du?» — «Ismingiz nima?» degani.",
      },
      {
        id: "a0-tanishuv-q2",
        prompt_uz: "«Ich komme aus...» nimani anglatadi?",
        options: [
          "Men ketaman...",
          "Men ...dan kelaman",
          "Men yashayman...",
          "Men boraman...",
        ],
        correct_answer: "Men ...dan kelaman",
        explanation_uz:
          "«Ich komme aus...» — qayerdan kelganini aytish uchun ishlatiladi.",
      },
      {
        id: "a0-tanishuv-q3",
        prompt_uz: "«ß» harfi qanday talaffuz qilinadi?",
        options: ["b", "ss", "sh", "z"],
        correct_answer: "ss",
        explanation_uz: "«ß» (Eszett) — «ss» tovushini bildiradi.",
      },
      {
        id: "a0-tanishuv-q4",
        prompt_uz: "«Freut mich!» qanday holatda ishlatiladi?",
        options: [
          "Xayrlashganda",
          "Tanishganda",
          "Uzr so'raganda",
          "Rahmat aytganda",
        ],
        correct_answer: "Tanishganda",
        explanation_uz:
          "«Freut mich!» — «Tanishganimdan xursandman!» — kimdir bilan tanishganda aytiladi.",
      },
    ],
  },
  {
    id: "hoeren-a1-vorstellung",
    level: "A1",
    title_uz: "1. Tanishuv va soat nechada uchrashish",
    subtitle_uz: "0 dan boshlovchilar uchun · Kundalik muloqot",
    duration_label: "0:35",
    videos: [
      {
        youtubeId: "dC6ZGLzdaTs",
        title_de: "Deutsch lernen (A1) | Nicos Weg | Folge 1: Hallo!",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "4-eDoThe6qo",
        title_de: "Deutsch lernen (A1): Ganzer Film auf Deutsch – „Nicos Weg“",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Hallo! Ich heiße Dilshod und komme aus Taschkent. Ich wohne jetzt in Berlin und lerne jeden Tag Deutsch. Morgen treffe ich meine Freundin Anna um halb zehn am Alexanderplatz. Danach trinken wir zusammen einen Kaffee.",
    transcript_uz:
      "Salom! Mening ismim Dilshod va men Toshkentdanman. Hozir Berlinda yashayman va har kuni nemis tilini o‘rganaman. Ertaga dugonam Anna bilan soat 09:30 da Aleksanderplatsda uchrashaman. Shundan keyin birga kofe ichamiz.",
    vocab: [
      { de: "halb zehn", uz: "soat 09:30 (o‘nga yarim)" },
      { de: "jeden Tag", uz: "har kuni" },
      { de: "danach", uz: "shundan keyin" },
      { de: "die Freundin", uz: "dugona / yaqin do‘st (ayol)" },
      { de: "sich treffen", uz: "uchrashmoq" },
      { de: "der Kaffee", uz: "qahva" },
    ],
    pronunciationTipUz:
      "«heiße» va «Taschkent» so‘zlarida ei = «ay» kabi, sch = «sh» kabi o‘qiladi; «Kaffee»da urg‘u birinchi bo‘g‘inga (Káf-fee) tushadi.",
    grammarNotes: [
      {
        patternDe: "Morgen treffe ich ... / Danach trinken wir ...",
        titleUz: "V2 qoidasi (Fe’l doim 2-o‘rinda)",
        explanationUz:
          "Gap «Morgen» yoki «Danach» (vaqt) bilan boshlansa, ega («ich», «wir») fe’ldan keyinga o‘tadi — fe’l baribir 2-o‘rinda qoladi.",
      },
      {
        patternDe: "um halb zehn = 09:30",
        titleUz: "Nemischa soat mantiqi",
        explanationUz:
          "«halb zehn» o‘zbekchada «o‘ndan yarim» emas, balki «o‘nga yarim (ya’ni 09:30)» degani. Har doim bir soat orqaga hisoblang.",
      },
      {
        patternDe: "ich komme aus ... / ich wohne in ...",
        titleUz: "Kelib chiqish va yashash joyi predloglari",
        explanationUz:
          "Tug‘ilgan shahar/mamlakatdan kelishda «aus», hozir yashayotgan joyda «in», bekat/maydon oldida esa «am» (am Alexanderplatz) ishlatiladi.",
      },
    ],
    lines: [
      { de: "Hallo!", uz: "Salom!" },
      {
        de: "Ich heiße Dilshod und komme aus Taschkent.",
        uz: "Mening ismim Dilshod va men Toshkentdanman.",
      },
      {
        de: "Ich wohne jetzt in Berlin und lerne jeden Tag Deutsch.",
        uz: "Hozir Berlinda yashayman va har kuni nemis tilini o‘rganaman.",
      },
      {
        de: "Morgen treffe ich meine Freundin Anna um halb zehn am Alexanderplatz.",
        uz: "Ertaga dugonam Anna bilan soat 09:30 da Aleksanderplatsda uchrashaman.",
      },
      {
        de: "Danach trinken wir zusammen einen Kaffee.",
        uz: "Shundan keyin birga kofe ichamiz.",
      },
    ],
    questions: [
      {
        id: "a1-q1",
        prompt_uz: "Dilshod hozir qayerda yashaydi?",
        options: ["Toshkentda", "Berlinda", "Myunxenda", "Vena shahrida"],
        correct_answer: "Berlinda",
        explanation_uz:
          "Matnda «Ich wohne jetzt in Berlin» — «Men hozir Berlinda yashayman» deyilgan. Toshkent — uning kelgan shahri.",
      },
      {
        id: "a1-q2",
        prompt_uz: "Ular ertaga soat nechada uchrashishadi?",
        options: ["10:30", "09:30", "09:00", "10:00"],
        correct_answer: "09:30",
        explanation_uz:
          "Muhim qoida: Nemis tilida «halb zehn» (o‘nga yarim) 10:30 emas, balki 09:30 ni bildiradi!",
      },
      {
        id: "a1-q3",
        prompt_uz: "Uchrashuvdan keyin ular nima qilishadi?",
        options: [
          "Kino ko‘rishadi",
          "Birga kofe ichishadi",
          "Do‘konga borishadi",
          "Dars qilishadi",
        ],
        correct_answer: "Birga kofe ichishadi",
        explanation_uz:
          "«Danach trinken wir zusammen einen Kaffee» — «Shundan keyin birga kofe ichamiz».",
      },
      {
        id: "a1-q4",
        prompt_uz: "Dilshod qanchalik tez-tez nemis tilini o‘rganadi?",
        options: [
          "Faqat dam olish kunlari",
          "Haftada bir marta",
          "Har kuni",
          "Oyiga ikki marta",
        ],
        correct_answer: "Har kuni",
        explanation_uz:
          "«lerne jeden Tag Deutsch» — «har kuni nemis tilini o‘rganaman».",
      },
    ],
  },
  {
    id: "hoeren-a2-arzt",
    level: "A2",
    title_uz: "2. Shifokor qabulini ko‘chirish",
    subtitle_uz: "Boshlang‘ich muloqot · Sana va vaqt",
    duration_label: "0:45",
    videos: [
      {
        youtubeId: "ZPQepR4B8eo",
        title_de: "Deutsch lernen (A2) | Nicos Weg | Folge 1: Lebenslinien",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "Lg5P2w_Ro1c",
        title_de: "Deutsch lernen (A2): Ganzer Film auf Deutsch – „Nicos Weg“",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Guten Tag, Praxis Doktor Weber. Hier spricht Jasur Karimov. Ich habe am Donnerstag um elf Uhr einen Termin bei Ihnen. Leider muss ich am Donnerstag arbeiten. Kann ich den Termin auf Freitagvormittag um neun Uhr verschieben? Vielen Dank!",
    transcript_uz:
      "Assalomu alaykum, Doktor Veber klinikasi. Bu Jasur Karimov. Payshanba kuni soat 11:00 da sizda qabulim bor edi. Afsuski, payshanba kuni ishlashim kerak. Qabulni juma kuni ertalab soat 09:00 ga ko‘chira olamanmi? Katta rahmat!",
    vocab: [
      { de: "der Termin", uz: "belgilangan uchrashuv / qabul" },
      { de: "verschieben", uz: "boshqa vaqtga ko‘chirmoq" },
      { de: "leider", uz: "afsuski" },
      { de: "die Praxis", uz: "shifokor klinikasi / qabulxonasi" },
      { de: "der Vormittag", uz: "tushgacha bo‘lgan vaqt" },
      { de: "bei Ihnen", uz: "Sizning qabulingizda (rasmiy)" },
    ],
    pronunciationTipUz:
      "«verschieben» so‘zida v = «f» kabi («fer-shi-ben») talaffuz qilinadi; «ihnen»dagi «h» o‘qilmaydi, faqat «i» cho‘ziladi.",
    grammarNotes: [
      {
        patternDe: "muss ... arbeiten / kann ... verschieben",
        titleUz: "Modal fe’lli gap tuzilishi",
        explanationUz:
          "Modal fe’l (muss, kann) 2-o‘rinda tuslanadi, asosiy fe’l (arbeiten, verschieben) esa o‘zgarmasdan gapning eng oxiriga ketadi.",
      },
      {
        patternDe: "am Donnerstag / um elf Uhr / auf Freitag",
        titleUz: "Vaqt predloglari (am, um, auf)",
        explanationUz:
          "Hafta kunlari bilan «am», aniq soat bilan «um», uchrashuvni boshqa kunga ko‘chirishda «auf + Akkusativ» ishlatiladi.",
      },
      {
        patternDe: "Hier spricht ... (Telefonda)",
        titleUz: "Telefon muloqoti standarti",
        explanationUz:
          "Nemis tilida telefonda o‘zini tanishtirganda «Ich bin ...» dan ko‘ra rasmiyroq «Hier spricht ...» (Gapirayotgan ...) shakli keng tarqalgan.",
      },
    ],
    lines: [
      {
        de: "Guten Tag, Praxis Doktor Weber.",
        uz: "Assalomu alaykum, Doktor Veber klinikasi.",
      },
      { de: "Hier spricht Jasur Karimov.", uz: "Bu Jasur Karimov." },
      {
        de: "Ich habe am Donnerstag um elf Uhr einen Termin bei Ihnen.",
        uz: "Payshanba kuni soat 11:00 da sizda qabulim bor edi.",
      },
      {
        de: "Leider muss ich am Donnerstag arbeiten.",
        uz: "Afsuski, payshanba kuni ishlashim kerak.",
      },
      {
        de: "Kann ich den Termin auf Freitagvormittag um neun Uhr verschieben?",
        uz: "Qabulni juma kuni ertalab soat 09:00 ga ko‘chira olamanmi?",
      },
      { de: "Vielen Dank!", uz: "Katta rahmat!" },
    ],
    questions: [
      {
        id: "a2-q1",
        prompt_uz: "Jasurning oldingi qabuli qachon edi?",
        options: [
          "Juma kuni soat 09:00 da",
          "Payshanba kuni soat 11:00 da",
          "Chorshanba kuni soat 11:00 da",
          "Dushanba kuni ertalab",
        ],
        correct_answer: "Payshanba kuni soat 11:00 da",
        explanation_uz:
          "«Ich habe am Donnerstag um elf Uhr einen Termin» — payshanba (Donnerstag) soat 11:00.",
      },
      {
        id: "a2-q2",
        prompt_uz: "Nima uchun u qabulni ko‘chirmoqchi?",
        options: [
          "Tuzalib qolgani uchun",
          "Payshanba kuni ishlashi kerakligi uchun",
          "Safarga ketayotgani uchun",
          "Transport kechikkani uchun",
        ],
        correct_answer: "Payshanba kuni ishlashi kerakligi uchun",
        explanation_uz:
          "«Leider muss ich am Donnerstag arbeiten» — «Afsuski, payshanba kuni ishlashim kerak».",
      },
      {
        id: "a2-q3",
        prompt_uz: "U qaysi vaqtni taklif qildi?",
        options: [
          "Juma kuni tushdan keyin",
          "Juma kuni ertalab soat 09:00",
          "Shanba kuni soat 09:00",
          "Payshanba kuni kechqurun",
        ],
        correct_answer: "Juma kuni ertalab soat 09:00",
        explanation_uz:
          "«Freitagvormittag um neun Uhr» — «Juma kuni tushgacha (ertalab) soat 09:00 da».",
      },
      {
        id: "a2-q4",
        prompt_uz: "Jasur kimga qo‘ng‘iroq qilmoqda?",
        options: [
          "Tish do‘koniga",
          "Doktor Veber klinikasiga",
          "Sug‘urta bo‘limiga",
          "Dorixonaga",
        ],
        correct_answer: "Doktor Veber klinikasiga",
        explanation_uz:
          "Qo‘ng‘iroq «Guten Tag, Praxis Doktor Weber» salomi bilan boshlangan.",
      },
    ],
  },
  {
    id: "hoeren-b1-bahnhof",
    level: "B1",
    title_uz: "3. Vokzaldagi e’lon: Poyezd kechikishi",
    subtitle_uz: "O‘rta daraja · Rasmiy e’lonlarni tushunish",
    duration_label: "0:50",
    videos: [
      {
        youtubeId: "o1zJ-BNQrU0",
        title_de: "Deutsch lernen (B1) | Nicos Weg | Folge 1: Berufsberatung",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "LkufozluseI",
        title_de: "Deutsch lernen (B1): Ganzer Film auf Deutsch – „Nicos Weg“",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Achtung am Gleis vier! Der ICE 572 nach Hamburg hat heute wegen Bauarbeiten etwa zwanzig Minuten Verspätung. Außerdem fährt der Zug heute ausnahmsweise nicht von Gleis vier, sondern von Gleis sieben ab. Fahrgäste nach Bremen müssen in Hannover umsteigen.",
    transcript_uz:
      "4-yo‘lakda diqqat! Gamburg tomonga ketayotgan ICE 572 poyezdi ta’mirlash ishlari sababli bugun taxminan 20 daqiqa kechikadi. Bundan tashqari, poyezd bugun istisno tariqasida 4-yo‘lakdan emas, 7-yo‘lakdan jo‘naydi. Bremenga boruvchi yo‘lovchilar Gannoverda boshqa poyezdga o‘tishlari kerak.",
    vocab: [
      { de: "die Verspätung", uz: "kechikish" },
      { de: "ausnahmsweise", uz: "istisno tariqasida" },
      { de: "umsteigen", uz: "boshqa transportga o‘tmoq" },
      { de: "das Gleis", uz: "temiryo‘l yo‘lagi / platforma" },
      { de: "die Bauarbeiten", uz: "qurilish / ta’mirlash ishlari" },
      { de: "der Fahrgast", uz: "yo‘lovchi" },
    ],
    pronunciationTipUz:
      "«sp» va «st» bo‘g‘in boshida «shp / sht» kabi o‘qiladi: «Verspätung» -> «fer-shpé-tung», «umsteigen» -> «um-shtay-gen».",
    grammarNotes: [
      {
        patternDe: "wegen Bauarbeiten",
        titleUz: "Sabab predlogi: wegen",
        explanationUz:
          "«wegen» (...sababli) rasmiy e’lonlarda juda ko‘p ishlatiladi. «Tufayli» ma’nosini berib, asosiy xabarni qisqa tushuntiradi.",
      },
      {
        patternDe: "nicht von Gleis 4, sondern von Gleis 7",
        titleUz: "Juft bog‘lovchi: nicht ..., sondern ...",
        explanationUz:
          "Biror narsani inkor etib, uning o‘rniga to‘g‘ri variantni qo‘yishda «nicht ..., sondern ...» («... emas, balki ...») ishlatiladi.",
      },
      {
        patternDe: "fährt ... ab (abfahren)",
        titleUz: "Ajraladigan old qo‘shimcha (Trennbares Verb)",
        explanationUz:
          "«abfahren» (jo‘namoq) fe’li gapda tuslanganda «fährt» 2-o‘rinda qoladi, «ab» esa gap oxiriga tushadi: «Der Zug fährt von Gleis 7 ab.»",
      },
    ],
    lines: [
      { de: "Achtung am Gleis vier!", uz: "4-yo‘lakda diqqat!" },
      {
        de: "Der ICE 572 nach Hamburg hat heute wegen Bauarbeiten etwa zwanzig Minuten Verspätung.",
        uz: "Gamburg tomonga ketayotgan ICE 572 poyezdi ta’mirlash ishlari sababli bugun taxminan 20 daqiqa kechikadi.",
      },
      {
        de: "Außerdem fährt der Zug heute ausnahmsweise nicht von Gleis vier, sondern von Gleis sieben ab.",
        uz: "Bundan tashqari, poyezd bugun istisno tariqasida 4-yo‘lakdan emas, 7-yo‘lakdan jo‘naydi.",
      },
      {
        de: "Fahrgäste nach Bremen müssen in Hannover umsteigen.",
        uz: "Bremenga boruvchi yo‘lovchilar Gannoverda boshqa poyezdga o‘tishlari kerak.",
      },
    ],
    questions: [
      {
        id: "b1-q1",
        prompt_uz: "Poyezd nima sababdan kechikmoqda?",
        options: [
          "Ob-havo yomonligi sababli",
          "Yo‘l ta’mirlash ishlari sababli",
          "Yo‘lovchilar ko‘pligi sababli",
          "Elektr uzilishi sababli",
        ],
        correct_answer: "Yo‘l ta’mirlash ishlari sababli",
        explanation_uz:
          "«wegen Bauarbeiten» (+ Genitiv/Dativ) — «qurilish/ta’mirlash ishlari tufayli» degan ma’noni beradi.",
      },
      {
        id: "b1-q2",
        prompt_uz: "Poyezd bugun qaysi yo‘lakdan (Gleis) jo‘naydi?",
        options: ["4-yo‘lakdan", "5-yo‘lakdan", "7-yo‘lakdan", "2-yo‘lakdan"],
        correct_answer: "7-yo‘lakdan",
        explanation_uz:
          "«nicht von Gleis vier, sondern von Gleis sieben» — «4-dan emas, balki 7-yo‘lakdan» («nicht ..., sondern ...» konstruksiyasiga e’tibor bering).",
      },
      {
        id: "b1-q3",
        prompt_uz: "Bremenga boruvchilar qayerda poyezd almashtirishadi?",
        options: [
          "Gamburgda",
          "Gannoverda",
          "Berlinda",
          "Almashtirish shart emas",
        ],
        correct_answer: "Gannoverda",
        explanation_uz:
          "«Fahrgäste nach Bremen müssen in Hannover umsteigen» — Gannoverda o‘tishlari (umsteigen) lozim.",
      },
      {
        id: "b1-q4",
        prompt_uz:
          "ICE 572 poyezdi qaysi yo‘nalishga bormoqda va taxminan necha daqiqa kechikadi?",
        options: [
          "Berlinga, 10 daqiqa",
          "Gamburgga, taxminan 20 daqiqa",
          "Bremenga, 30 daqiqa",
          "Myunxenga, 15 daqiqa",
        ],
        correct_answer: "Gamburgga, taxminan 20 daqiqa",
        explanation_uz:
          "«Der ICE 572 nach Hamburg hat heute wegen Bauarbeiten etwa zwanzig Minuten Verspätung.»",
      },
    ],
  },
  {
    id: "hoeren-b2-interview",
    level: "B2",
    title_uz: "4. Ish suhbati: Masofaviy ish va jamoa",
    subtitle_uz: "Yuqori o‘rta daraja · Professional muloqot",
    duration_label: "0:55",
    videos: [
      {
        youtubeId: "QdpAJcuYX18",
        title_de: "Arbeit | Easy German 116",
        source_label_uz:
          "Manba: Easy German — rasmiy YouTube kanali (haqiqiy, sinxron tarjimasiz suhbat)",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Kanal haqida (Easy German) →",
      },
    ],
    transcript_de:
      "In unserem Unternehmen legen wir großen Wert auf Eigenverantwortung. Sie könnten zweimal pro Woche im Homeoffice arbeiten, sofern alle Projektfristen eingehalten werden. Allerdings erwarten wir an den übrigen Tagen Ihre persönliche Anwesenheit im Büro, weil uns der direkte Austausch im Team besonders wichtig ist.",
    transcript_uz:
      "Kompaniyamizda mustaqil mas’uliyatga katta ahamiyat beramiz. Barcha loyiha muddatlariga rioya qilingan taqdirda, haftasiga ikki marta uydan ishlashingiz mumkin. Biroq qolgan kunlarda ofisda shaxsan bo‘lishingizni kutamiz, chunki jamoadagi bevosita fikr almashish biz uchun juda muhim.",
    vocab: [
      { de: "Wert legen auf + Akk.", uz: "biror narsaga ahamiyat bermoq" },
      { de: "sofern", uz: "agar / sharti bilan" },
      { de: "allerdings", uz: "biroq / ammo" },
      { de: "die Eigenverantwortung", uz: "mustaqil mas’uliyat" },
      { de: "die Anwesenheit", uz: "shaxsan hozir bo‘lish / ishtirok" },
      { de: "die Frist", uz: "belgilangan muddat (dedlayn)" },
    ],
    pronunciationTipUz:
      "«Eigenverantwortung» — uzun qo‘shma ot. Uni «Eigen + ver + ant + wor + tung» deb qismlarga bo‘lib, osoyishta o‘qing.",
    grammarNotes: [
      {
        patternDe: "sofern ... eingehalten werden / weil ... wichtig ist",
        titleUz: "Ergash gap (Nebensatz) va Passiv",
        explanationUz:
          "«sofern» va «weil» bog‘lovchilaridan keyin tuslangan fe’l («werden», «ist») verguldan boshlangan bo‘lakning eng oxiriga ketadi.",
      },
      {
        patternDe: "Sie könnten ... arbeiten",
        titleUz: "Konjunktiv II — rasmiy muloyim taklif",
        explanationUz:
          "Ish suhbatida «könnten» shart mayli «siz shunday qila olardingiz» kabi yumshoq va hurmatli taklifni ifodalaydi.",
      },
      {
        patternDe: "Wert legen auf + Akkusativ",
        titleUz: "Barqaror birikma (Feste Verbindung)",
        explanationUz:
          "«auf» predlogidan keyin keladigan ot tushum kelishigida (Akkusativ) turadi: «auf den direkten Austausch», «auf Eigenverantwortung».",
      },
    ],
    lines: [
      {
        de: "In unserem Unternehmen legen wir großen Wert auf Eigenverantwortung.",
        uz: "Kompaniyamizda mustaqil mas’uliyatga katta ahamiyat beramiz.",
      },
      {
        de: "Sie könnten zweimal pro Woche im Homeoffice arbeiten, sofern alle Projektfristen eingehalten werden.",
        uz: "Barcha loyiha muddatlariga rioya qilingan taqdirda, haftasiga ikki marta uydan ishlashingiz mumkin.",
      },
      {
        de: "Allerdings erwarten wir an den übrigen Tagen Ihre persönliche Anwesenheit im Büro, weil uns der direkte Austausch im Team besonders wichtig ist.",
        uz: "Biroq qolgan kunlarda ofisda shaxsan bo‘lishingizni kutamiz, chunki jamoadagi bevosita fikr almashish biz uchun juda muhim.",
      },
    ],
    questions: [
      {
        id: "b2-q1",
        prompt_uz: "Uydan ishlashga qaysi shart bilan ruxsat beriladi?",
        options: [
          "Faqat shanba kunlari",
          "Loyiha muddatlariga rioya qilinsa",
          "Kamera doim yoqilgan bo‘lsa",
          "Rahbar roziligisiz ham",
        ],
        correct_answer: "Loyiha muddatlariga rioya qilinsa",
        explanation_uz:
          "«sofern alle Projektfristen eingehalten werden» — «barcha loyiha muddatlari bajarilishi sharti bilan».",
      },
      {
        id: "b2-q2",
        prompt_uz: "Xodim qolgan kunlari nega ofisga kelishi kerak?",
        options: [
          "Jamoadagi bevosita muloqot muhimligi uchun",
          "Uyda internet sekinligi uchun",
          "Mijozlar ofisga kelishi uchun",
          "Shartnomada yozilgani uchun",
        ],
        correct_answer: "Jamoadagi bevosita muloqot muhimligi uchun",
        explanation_uz:
          "«weil uns der direkte Austausch im Team besonders wichtig ist» — jamoadagi bevosita fikr almashish muhimligi sababli.",
      },
      {
        id: "b2-q3",
        prompt_uz: "Haftasiga necha kun uydan ishlash mumkin?",
        options: ["Bir kun", "Ikki kun", "Uch kun", "Butun hafta"],
        correct_answer: "Ikki kun",
        explanation_uz:
          "«zweimal pro Woche im Homeoffice» — haftasiga ikki marta.",
      },
      {
        id: "b2-q4",
        prompt_uz: "Kompaniyada xodimdan qaysi sifat ayniqsa qadrlanadi?",
        options: [
          "Faqat yakka holda ishlash",
          "Mustaqil mas’uliyat (Eigenverantwortung)",
          "Dam olish kunlari ham ishlash",
          "Yozma hisobotlardan qochish",
        ],
        correct_answer: "Mustaqil mas’uliyat (Eigenverantwortung)",
        explanation_uz:
          "«legen wir großen Wert auf Eigenverantwortung» — mustaqil mas’uliyatga katta ahamiyat beriladi.",
      },
    ],
  },
  {
    id: "hoeren-c1-ki",
    level: "C1",
    title_uz: "5. Podium muhokamasi: Sun’iy intellekt va bozor",
    subtitle_uz: "Yuqori daraja · Akademik va analitik uslub",
    duration_label: "1:00",
    videos: [
      {
        youtubeId: "Eb4jrk6DD-8",
        title_de:
          "The Future of Artificial Intelligence | Learn German with Podcast | Episode 18 | Easy German",
        source_label_uz:
          "Manba: Learn German Podcast (Easy German mavzusi) — rasmiy YouTube",
        course_url: "https://www.easygerman.org/podcast",
        link_label_uz: "Easy German podkastlar →",
      },
    ],
    transcript_de:
      "Es greift zu kurz, künstliche Intelligenz lediglich als Bedrohung für Arbeitsplätze zu betrachten. Vielmehr zieht die Forschung in Betracht, dass Routineaufgaben zunehmend automatisiert werden, während menschliche Urteilskraft und Empathie an Bedeutung gewinnen. Entscheidend ist daher eine kontinuierliche Weiterbildung der Beschäftigten.",
    transcript_uz:
      "Sun’iy intellektni faqat ish o‘rinlariga tahdid sifatida ko‘rish yuzaki yondashuvdir. Aksincha, tadqiqotlar shuni hisobga olmoqdaki, oddiy takrorlanuvchi vazifalar tobora avtomatlashtirilarkan, insonning baholash qobiliyati va empatiyasi yanada qadrli bo‘lib boradi. Shu bois hal qiluvchi omil — xodimlarning uzluksiz malaka oshirishidir.",
    vocab: [
      { de: "zu kurz greifen", uz: "masalaga yuzaki/tor yondashmoq" },
      { de: "in Betracht ziehen", uz: "e’tiborga olmoq (Funktionsverbgefüge)" },
      { de: "vielmehr", uz: "aksincha / balki" },
      {
        de: "die Urteilskraft",
        uz: "tanqidiy baholash va mulohaza qobiliyati",
      },
      { de: "die Weiterbildung", uz: "malaka oshirish / uzluksiz ta’lim" },
      { de: "zunehmend", uz: "tobora ortib borayotgan" },
    ],
    pronunciationTipUz:
      "«Urteilskraft» va «Beschäftigten» so‘zlarida unli va undoshlar birikmasini («ä = e», «sch = sh») aniq ajratib talaffuz qiling.",
    grammarNotes: [
      {
        patternDe: "in Betracht ziehen / an Bedeutung gewinnen",
        titleUz: "Funktionsverbgefüge (C1 uslubi)",
        explanationUz:
          "Akademik nemis tilida oddiy fe’l o‘rniga «ot + fe’l» juftliklari ishlatiladi (masalan, «bedeutend werden» o‘rniga «an Bedeutung gewinnen»).",
      },
      {
        patternDe: "während ... werden, während ...",
        titleUz: "Qiyosiy «während» bog‘lovchisi",
        explanationUz:
          "Bu yerda «während» vaqt emas, ikki holatni qarama-qarshi qo‘yish («bir tomondan..., boshqa tomondan esa...») vazifasini bajaradi.",
      },
      {
        patternDe: "Es greift zu kurz, ... zu betrachten",
        titleUz: "Infinitivsatz (zu + Infinitiv)",
        explanationUz:
          "«Es» formal egasidan keyin asosiy fikr gap oxirida «zu + Infinitiv» tuzilmasi bilan ochib beriladi.",
      },
    ],
    lines: [
      {
        de: "Es greift zu kurz, künstliche Intelligenz lediglich als Bedrohung für Arbeitsplätze zu betrachten.",
        uz: "Sun’iy intellektni faqat ish o‘rinlariga tahdid sifatida ko‘rish yuzaki yondashuvdir.",
      },
      {
        de: "Vielmehr zieht die Forschung in Betracht, dass Routineaufgaben zunehmend automatisiert werden, während menschliche Urteilskraft und Empathie an Bedeutung gewinnen.",
        uz: "Aksincha, tadqiqotlar shuni hisobga olmoqdaki, oddiy takrorlanuvchi vazifalar tobora avtomatlashtirilarkan, insonning baholash qobiliyati va empatiyasi yanada qadrli bo‘lib boradi.",
      },
      {
        de: "Entscheidend ist daher eine kontinuierliche Weiterbildung der Beschäftigten.",
        uz: "Shu bois hal qiluvchi omil — xodimlarning uzluksiz malaka oshirishidir.",
      },
    ],
    questions: [
      {
        id: "c1-q1",
        prompt_uz:
          "Ma’ruzachi sun’iy intellektni faqat tahdid deb bilishga qanday qaraydi?",
        options: [
          "To‘liq qo‘shiladi",
          "Buni tor/yuzaki qarash deb hisoblaydi",
          "Bu fikrni statistikaga tayanadi deydi",
          "Hech qanday munosabat bildirmaydi",
        ],
        correct_answer: "Buni tor/yuzaki qarash deb hisoblaydi",
        explanation_uz:
          "«Es greift zu kurz, ... zu betrachten» — C1 darajadagi idiomatik ibora bo‘lib, «masalaga tor/yuzaki qarash» degan ma’noni beradi.",
      },
      {
        id: "c1-q2",
        prompt_uz: "Matnga ko‘ra kelajakda nimalarning qadri oshadi?",
        options: [
          "Takrorlanuvchi vazifalarning",
          "Insoniy baholash qobiliyati va empatiyaning",
          "Qog‘oz hujjatlarning",
          "Qisqa muddatli shartnomalarning",
        ],
        correct_answer: "Insoniy baholash qobiliyati va empatiyaning",
        explanation_uz:
          "«während menschliche Urteilskraft und Empathie an Bedeutung gewinnen» — «an Bedeutung gewinnen» (ahamiyat kasb etmoq).",
      },
      {
        id: "c1-q3",
        prompt_uz: "Hal qiluvchi omil sifatida nima ko‘rsatilgan?",
        options: [
          "Ish haqini kamaytirish",
          "Xodimlarning uzluksiz malaka oshirishi",
          "Texnologiyani cheklash",
          "Ish soatlarini oshirish",
        ],
        correct_answer: "Xodimlarning uzluksiz malaka oshirishi",
        explanation_uz:
          "«Entscheidend ist daher eine kontinuierliche Weiterbildung der Beschäftigten».",
      },
      {
        id: "c1-q4",
        prompt_uz:
          "Avtomatlashtirish ko‘proq qaysi turdagi ishlarga ta’sir qiladi?",
        options: [
          "Empatiya talab qiladigan suhbatlarga",
          "Oddiy takrorlanuvchi vazifalarga (Routineaufgaben)",
          "Strategik baholashga",
          "Ilmiy munozaralarga",
        ],
        correct_answer: "Oddiy takrorlanuvchi vazifalarga (Routineaufgaben)",
        explanation_uz:
          "«dass Routineaufgaben zunehmend automatisiert werden» — takroriy kundalik vazifalar avtomatlashtiriladi.",
      },
    ],
  },
  {
    id: "hoeren-c2-essay",
    level: "C2",
    title_uz: "6. Esse: Til — insonning ichki vatani",
    subtitle_uz: "Ekspert daraja · Stilistika va Konjunktiv I",
    duration_label: "1:05",
    videos: [
      {
        youtubeId: "cOYJ4BniZnY",
        title_de: "Typical German Idioms | Easy German 94",
        source_label_uz:
          "Manba: Easy Languages (Easy German) — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
      {
        youtubeId: "R_C1iGKXVBc",
        title_de: "Training Dialekte | Hörverstehen C2 | B2 C1 Deutsch",
        source_label_uz:
          "Manba: Deutsch lernen mit Max — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=R_C1iGKXVBc",
        link_label_uz: "YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Man möge nicht verkennen, dass eine Fremdsprache weit mehr sei als ein bloßes Werkzeug zur Informationsübermittlung. Eine bekannte Sprachwissenschaftlerin betonte jüngst, wer eine neue Sprache durchdringe, gewinne gewissermaßen ein zweites Bewusstsein hinzu. Gerade in den scheinbar unscheinbaren Modalpartikeln offenbare sich doch jene kulturelle Feinzeichnung, die kein Wörterbuch restlos zu erfassen vermöge.",
    transcript_uz:
      "Chet tili shunchaki axborot uzatish vositasidan ko‘ra ancha kengroq hodisa ekanini e’tibordan chetda qoldirmaslik lozim. Taniqli tilshunos yaqinda ta’kidlaganidek, kimki yangi tilning tubiga yetsa, go‘yo ikkinchi bir ongga ega bo‘larkan. Aynan ko‘zga tashlanmaydigandek tuyulgan modal yuklamalarda hech bir lug‘at to‘liq qamrab ololmaydigan madaniy nozikliklar namoyon bo‘ladi.",
    vocab: [
      { de: "nicht verkennen", uz: "inkor etmaslik / e’tibordan qochirmaslik" },
      { de: "gewissermaßen", uz: "ma’lum ma’noda / go‘yo" },
      {
        de: "vermögen (vermöge)",
        uz: "qodir bo‘lmoq (gehoben / Konjunktiv I)",
      },
      { de: "durchdringen", uz: "tubiga yetmoq / chuqur anglamoq" },
      { de: "die Feinzeichnung", uz: "nozik badiiy va madaniy chizgilar" },
      { de: "restlos", uz: "to‘liq / biror qoldiqsiz" },
    ],
    pronunciationTipUz:
      "«Bewusstsein», «Modalpartikeln» va «vermöge» so‘zlarida ö umlautni lablarni oldinga cho‘zib («o-e» oralig‘ida) aniq talaffuz qiling.",
    grammarNotes: [
      {
        patternDe: "sei / gewinne / offenbare / vermöge",
        titleUz: "Konjunktiv I (Bilvosita nutq)",
        explanationUz:
          "Ilmiy matn va maqolalarda boshqa olimning fikrini betaraf yetkazish uchun Konjunktiv I fe’l shakllari qo‘llanadi.",
      },
      {
        patternDe: "Modalpartikeln (doch, ja, eben)",
        titleUz: "Ohang va nozik ma’no yuklamalari",
        explanationUz:
          "Nemis tilida modal yuklamalar tarjima qilinishi qiyin bo‘lgan hissiy urg‘u va madaniy noziklikni beradi.",
      },
      {
        patternDe: "Man möge nicht verkennen",
        titleUz: "Rasmiy murojaat mayli (Konjunktiv I)",
        explanationUz:
          "Ilmiy esse va badiiy nutqda «möge» shaxssiz umumiy maslahat yoki ehtiyotkor da’vat sifatida ishlatiladi.",
      },
    ],
    lines: [
      {
        de: "Man möge nicht verkennen, dass eine Fremdsprache weit mehr sei als ein bloßes Werkzeug zur Informationsübermittlung.",
        uz: "Chet tili shunchaki axborot uzatish vositasidan ko‘ra ancha kengroq hodisa ekanini e’tibordan chetda qoldirmaslik lozim.",
      },
      {
        de: "Eine bekannte Sprachwissenschaftlerin betonte jüngst, wer eine neue Sprache durchdringe, gewinne gewissermaßen ein zweites Bewusstsein hinzu.",
        uz: "Taniqli tilshunos yaqinda ta’kidlaganidek, kimki yangi tilning tubiga yetsa, go‘yo ikkinchi bir ongga ega bo‘larkan.",
      },
      {
        de: "Gerade in den scheinbar unscheinbaren Modalpartikeln offenbare sich doch jene kulturelle Feinzeichnung, die kein Wörterbuch restlos zu erfassen vermöge.",
        uz: "Aynan ko‘zga tashlanmaydigandek tuyulgan modal yuklamalarda hech bir lug‘at to‘liq qamrab ololmaydigan madaniy nozikliklar namoyon bo‘ladi.",
      },
    ],
    questions: [
      {
        id: "c2-q1",
        prompt_uz:
          "Matnda «sei», «gewinne», «offenbare» fe’l shakllari nega ishlatilgan?",
        options: [
          "Buyruq mayli (Imperativ) uchun",
          "Bilvosita nutq (Konjunktiv I) uchun",
          "O‘tgan zamon (Präteritum) uchun",
          "Majhul nisbat (Passiv) uchun",
        ],
        correct_answer: "Bilvosita nutq (Konjunktiv I) uchun",
        explanation_uz:
          "C2 akademik va publitsistik matnlarda boshqa muallifning fikrini yetkazishda «Konjunktiv I» (sei, gewinne, offenbare, vermöge) ishlatiladi.",
      },
      {
        id: "c2-q2",
        prompt_uz:
          "Tilshunosning fikricha, madaniy nozikliklar eng ko‘p nimada namoyon bo‘ladi?",
        options: [
          "Uzun ilmiy atamalarda",
          "Modal yuklamalarda (Modalpartikeln)",
          "Raqamli sanalarda",
          "Rasmiy qisqartmalarda",
        ],
        correct_answer: "Modal yuklamalarda (Modalpartikeln)",
        explanation_uz:
          "«Gerade in den scheinbar unscheinbaren Modalpartikeln offenbare sich doch jene kulturelle Feinzeichnung...» — masalan «doch», «ja», «eben» kabi yuklamalarda.",
      },
      {
        id: "c2-q3",
        prompt_uz:
          "Muallif chet tilini faqat axborot vositasi deyishga qanday munosabatda?",
        options: [
          "Buni to‘g‘ri ta’rif deb biladi",
          "Undan ancha chuqurroq va ongga ta’sir qiluvchi hodisa deb hisoblaydi",
          "Faqat lug‘at yodlash yetarli deydi",
          "Til o‘rganishni foydasiz deydi",
        ],
        correct_answer:
          "Undan ancha chuqurroq va ongga ta’sir qiluvchi hodisa deb hisoblaydi",
        explanation_uz:
          "«weit mehr sei als ein bloßes Werkzeug» va «zweites Bewusstsein» iboralari tilning chuqur tafakkuriy rolini ko‘rsatadi.",
      },
      {
        id: "c2-q4",
        prompt_uz: "«gewissermaßen» so‘zi gapga qanday ma’no qo‘shadi?",
        options: [
          "Qat’iy inkor",
          "«Ma’lum ma’noda / go‘yo» degan yumshoq qiyos",
          "Vaqt cheklovini",
          "Buyruq ohangini",
        ],
        correct_answer: "«Ma’lum ma’noda / go‘yo» degan yumshoq qiyos",
        explanation_uz:
          "C2 stilistikasida «gewissermaßen» metaforik fikrni ilmiy ehtiyotkorlik bilan yumshatish uchun qo‘llanadi.",
      },
    ],
  },
  {
    id: "hoeren-a1-cafe",
    level: "A1",
    title_uz: "7. Kafeda buyurtma berish va hisob so‘rash",
    subtitle_uz: "A1 amaliyot · Kafe, narx va muloyim murojaat",
    duration_label: "0:40",
    videos: [
      {
        youtubeId: "w-Zea1mverM",
        title_de:
          "Deutsch lernen (A1) | Nicos Weg | Folge 15: Eine Pizza, bitte!",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "baNJ1euMsRs",
        title_de:
          "A1 Deutsch - Wie man im Café oder Restaurant bestellt | Einfaches Deutsch",
        source_label_uz: "Manba: German for Beginners — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=baNJ1euMsRs",
        link_label_uz: "YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Guten Tag! Ich hätte gern einen Cappuccino und ein Stück Apfelkuchen. Möchten Sie das hier essen oder mitnehmen? Ich esse hier, bitte. Entschuldigung, ich möchte zahlen! Zusammen oder getrennt? Zusammen, bitte. Das macht sieben Euro fünfzig.",
    transcript_uz:
      "Assalomu alaykum! Menga bitta kapuchino va bir bo‘lak olma pirogi kerak edi. Shu yerda yeysizmi yoki olib ketasizmi? Shu yerda yeyman, iltimos. Kechirasiz, hisobni to‘lamoqchiman! Birgami yoki alohida? Birga, iltimos. Jami yetti yevro ellik sent bo‘ladi.",
    vocab: [
      { de: "das Stück", uz: "bo‘lak (shirinlik, pirog)" },
      { de: "mitnehmen", uz: "o‘zi bilan olib ketmoq" },
      { de: "getrennt oder zusammen", uz: "alohida yoki birga to‘lash" },
      { de: "die Rechnung", uz: "hisob varaqasi" },
      { de: "der Apfelkuchen", uz: "olma pirogi" },
      { de: "zahlen", uz: "to‘lamoq (hisobni)" },
    ],
    pronunciationTipUz:
      "«hätte» va «Stück» so‘zlaridagi «ä» (e) va «ü» tovushlarini yumshoq, «Cappuccino»ni esa italyancha kelib chiqishiga mos «ka-pu-chi-no» deb ayting.",
    grammarNotes: [
      {
        patternDe: "Ich hätte gern ... / Ich möchte ...",
        titleUz: "Muloyim buyurtma berish",
        explanationUz:
          "Germaniyada «Ich will» (xohlayman) buyruqdek eshitiladi. Do‘kon va kafeda doim «Ich hätte gern» yoki «Ich möchte» ishlating.",
      },
      {
        patternDe: "einen Cappuccino / ein Stück",
        titleUz: "Akkusativda artikl o‘zgarishi",
        explanationUz:
          "«der Cappuccino» fe’ldan keyin tushum kelishigida «einen»ga aylanadi; «das Stück» esa «ein» holida o‘zgarishsiz qoladi.",
      },
      {
        patternDe: "hier essen oder mitnehmen",
        titleUz: "Ikki fe’lning «oder» bilan bog‘lanishi",
        explanationUz:
          "«Möchten» modal fe’li sababli «essen» va «mitnehmen» fe’llarining ikkalasi ham tuslanmay oxirida keladi.",
      },
    ],
    lines: [
      {
        de: "Guten Tag! Ich hätte gern einen Cappuccino und ein Stück Apfelkuchen.",
        uz: "Assalomu alaykum! Menga bitta kapuchino va bir bo‘lak olma pirogi kerak edi.",
      },
      {
        de: "Möchten Sie das hier essen oder mitnehmen?",
        uz: "Shu yerda yeysizmi yoki olib ketasizmi?",
      },
      {
        de: "Ich esse hier, bitte.",
        uz: "Shu yerda yeyman, iltimos.",
      },
      {
        de: "Entschuldigung, ich möchte zahlen!",
        uz: "Kechirasiz, hisobni to‘lamoqchiman!",
      },
      {
        de: "Zusammen oder getrennt? Zusammen, bitte.",
        uz: "Birgami yoki alohida? Birga, iltimos.",
      },
      {
        de: "Das macht sieben Euro fünfzig.",
        uz: "Jami yetti yevro ellik sent bo‘ladi.",
      },
    ],
    questions: [
      {
        id: "a1-cafe-q1",
        prompt_uz: "Mijoz kafeda nima buyurtma qildi?",
        options: [
          "Choy va sendvich",
          "Kapuchino va bir bo‘lak olma pirogi",
          "Faqat suv",
          "Ikki chashka qora kofe",
        ],
        correct_answer: "Kapuchino va bir bo‘lak olma pirogi",
        explanation_uz:
          "Matnda «einen Cappuccino und ein Stück Apfelkuchen» — kapuchino va olma pirogi buyurtma qilingan.",
      },
      {
        id: "a1-cafe-q2",
        prompt_uz: "Mijoz buyurtmani olib ketadimi?",
        options: [
          "Ha, uyiga olib ketadi",
          "Yo‘q, kafening o‘zida yeydi",
          "Keyinroq kelib oladi",
          "Bekor qildi",
        ],
        correct_answer: "Yo‘q, kafening o‘zida yeydi",
        explanation_uz:
          "«Ich esse hier, bitte» — «Shu yerda yeyman» degan javob berildi.",
      },
      {
        id: "a1-cafe-q3",
        prompt_uz: "To‘lov jami qancha bo‘ldi?",
        options: ["5,50 yevro", "6,70 yevro", "7,50 yevro", "8,00 yevro"],
        correct_answer: "7,50 yevro",
        explanation_uz: "«sieben Euro fünfzig» — 7 yevro 50 sent (7,50 €).",
      },
      {
        id: "a1-cafe-q4",
        prompt_uz: "Mijoz to‘lovni qanday qilmoqchi?",
        options: [
          "Alohida (getrennt)",
          "Birga (zusammen)",
          "Keyinroq",
          "Faqat karta orqali bo‘lib-bo‘lib",
        ],
        correct_answer: "Birga (zusammen)",
        explanation_uz:
          "«Zusammen oder getrennt? Zusammen, bitte.» — birga to‘layman dedi.",
      },
    ],
  },
  {
    id: "hoeren-a2-wohnung",
    level: "A2",
    title_uz: "8. Uy ijarasi: Xonadon ko‘rish va shartlar",
    subtitle_uz: "A2 hayotiy muloqot · Ijara, kommunal to‘lov va depozit",
    duration_label: "0:48",
    videos: [
      {
        youtubeId: "5Qu4i1syMyg",
        title_de:
          "Deutsch lernen (A2) | Nicos Weg | Folge 42: Auf Wohnungssuche",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "JmjnyhFLXKg",
        title_de:
          "Deutsch lernen (A2) | Nicos Weg | Folge 13: Wohngemeinschaft",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Willkommen zur Wohnungsbesichtigung! Die Zweizimmerwohnung ist fünfzig Quadratmeter groß und hat einen kleinen Balkon. Die Kaltmiete beträgt sechshundert Euro im Monat. Dazu kommen hundertfünfzig Euro Nebenkosten für Heizung und Wasser. Die Kaution liegt bei zwei Kaltmieten. Ab dem ersten Mai können Sie einziehen.",
    transcript_uz:
      "Xonadonni ko‘rishga xush kelibsiz! Ikki xonali kvartira 50 kvadrat metr bo‘lib, kichik balkoni bor. Sof ijara haqi (Kaltmiete) oyiga 600 yevro. Bunga isitish va suv uchun 150 yevro kommunal to‘lovlar (Nebenkosten) qo‘shiladi. Depozit (Kaution) ikki oylik sof ijara miqdorida. 1-maydan ko‘chib kirishingiz mumkin.",
    vocab: [
      { de: "die Kaltmiete", uz: "kommunal to‘lovsiz ijara haqi" },
      { de: "die Nebenkosten", uz: "kommunal va qo‘shimcha to‘lovlar" },
      { de: "die Kaution", uz: "ijara depoziti (garov puli)" },
      { de: "einziehen", uz: "yangi uyga ko‘chib kirmoq" },
      { de: "der Balkon", uz: "balkon / ayvon" },
      { de: "die Heizung", uz: "isitish tizimi" },
    ],
    pronunciationTipUz:
      "«Wohnungsbesichtigung» so‘zida oxirgi «-ig» qo‘shimchasi shimoliy va standart nemischada «-ix» («be-zix-ti-gung») kabi talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "Kaltmiete + Nebenkosten = Warmmiete",
        titleUz: "Germaniya ijara tizimi atamalari",
        explanationUz:
          "Germaniyada uy narxi «Kaltmiete» (sof ijara) va «Nebenkosten» (suv, isitish, chiqindi)ga bo‘linadi. Ikkisi qo‘shilganda «Warmmiete» chiqadi.",
      },
      {
        patternDe: "Ab dem ersten Mai",
        titleUz: "Tartib sonlar sanalarda",
        explanationUz:
          "«dem» predlogidan keyin oy kuni «-en» qo‘shimchasi bilan aytiladi: «am / ab dem ersten Mai» (1-maydan).",
      },
      {
        patternDe: "Dazu kommen ... Euro",
        titleUz: "Inversiya (Dazu + fe’l + ega)",
        explanationUz:
          "«Dazu» (bunga qo‘shimcha) gap boshida kelgani uchun «kommen» fe’li 2-o‘rinda, miqdor esa undan keyin turadi.",
      },
    ],
    lines: [
      {
        de: "Willkommen zur Wohnungsbesichtigung!",
        uz: "Xonadonni ko‘rishga xush kelibsiz!",
      },
      {
        de: "Die Zweizimmerwohnung ist fünfzig Quadratmeter groß und hat einen kleinen Balkon.",
        uz: "Ikki xonali kvartira 50 kvadrat metr bo‘lib, kichik balkoni bor.",
      },
      {
        de: "Die Kaltmiete beträgt sechshundert Euro im Monat.",
        uz: "Sof ijara haqi oyiga 600 yevro.",
      },
      {
        de: "Dazu kommen hundertfünfzig Euro Nebenkosten für Heizung und Wasser.",
        uz: "Bunga isitish va suv uchun 150 yevro kommunal to‘lovlar qo‘shiladi.",
      },
      {
        de: "Die Kaution liegt bei zwei Kaltmieten.",
        uz: "Depozit ikki oylik sof ijara miqdorida.",
      },
      {
        de: "Ab dem ersten Mai können Sie einziehen.",
        uz: "1-maydan ko‘chib kirishingiz mumkin.",
      },
    ],
    questions: [
      {
        id: "a2-wohnung-q1",
        prompt_uz:
          "Kvartira umumiy kommunal to‘lovlar bilan oyiga necha yevro (Warmmiete) turadi?",
        options: ["600 yevro", "650 yevro", "750 yevro", "900 yevro"],
        correct_answer: "750 yevro",
        explanation_uz:
          "600 € Kaltmiete + 150 € Nebenkosten = 750 € jami oylik to‘lov.",
      },
      {
        id: "a2-wohnung-q2",
        prompt_uz: "Depozit (Kaution) qancha etib belgilangan?",
        options: [
          "150 yevro",
          "Ikki oylik Kaltmiete (1200 yevro)",
          "Uch oylik Warmmiete",
          "Depozit talab qilinmaydi",
        ],
        correct_answer: "Ikki oylik Kaltmiete (1200 yevro)",
        explanation_uz:
          "«Die Kaution liegt bei zwei Kaltmieten» — 2 × 600 € = 1200 €.",
      },
      {
        id: "a2-wohnung-q3",
        prompt_uz: "Qachondan ko‘chib kirish mumkin?",
        options: ["Darhol", "1-apreldan", "1-maydan", "1-iyundan"],
        correct_answer: "1-maydan",
        explanation_uz: "«Ab dem ersten Mai können Sie einziehen» — 1-maydan.",
      },
      {
        id: "a2-wohnung-q4",
        prompt_uz: "Kvartira nechta xonali va maydoni qancha?",
        options: [
          "1 xonali, 35 m²",
          "2 xonali, 50 m², kichik balkoni bor",
          "3 xonali, 75 m²",
          "2 xonali, balkonsiz",
        ],
        correct_answer: "2 xonali, 50 m², kichik balkoni bor",
        explanation_uz:
          "«Die Zweizimmerwohnung ist fünfzig Quadratmeter groß und hat einen kleinen Balkon.»",
      },
    ],
  },
  {
    id: "hoeren-b1-ausbildung",
    level: "B1",
    title_uz: "9. Ausbildung suhbati: Motivatsiya va kuchli tomonlar",
    subtitle_uz: "B1 kasbiy tayyorgarlik · Suhbatda o‘zini ko‘rsatish",
    duration_label: "0:55",
    videos: [
      {
        youtubeId: "2Ufp1fCf3Kk",
        title_de:
          "Einladung zum Gespräch | Deutsch im Job | B1 | DW Deutsch lernen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — Deutsch im Job",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "DW kasbiy nemis tili →",
      },
      {
        youtubeId: "m0gtw44eMDI",
        title_de:
          "Im Vorstellungsgespräch | Deutsch im Job | B1 | DW Deutsch lernen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — Deutsch im Job",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "DW kasbiy nemis tili →",
      },
    ],
    transcript_de:
      "Warum bewerben Sie sich um eine Ausbildung als Pflegefachkraft? Ich helfe Menschen sehr gern und arbeite zuverlässig im Team. Während meines Praktikums habe ich gemerkt, wie wichtig Geduld und klare Kommunikation sind. Außerdem lerne ich jeden Tag Deutsch, damit ich Patienten noch besser verstehen kann.",
    transcript_uz:
      "Nega hamshiralik (Pflegefachkraft) bo‘yicha Ausbildung’ga ariza topshiryapsiz? Men odamlarga yordam berishni juda yaxshi ko‘raman va jamoada mas’uliyat bilan ishlayman. Amaliyotim davomida sabr va aniq muloqot naqadar muhimligini angladim. Bundan tashqari, bemorlarni yanada yaxshiroq tushunish uchun har kuni nemis tilini o‘rganyapman.",
    vocab: [
      { de: "sich bewerben um + Akk.", uz: "biror o‘ringa ariza topshirmoq" },
      { de: "zuverlässig", uz: "ishonchli / mas’uliyatli" },
      { de: "die Geduld", uz: "sabr-toqat" },
      { de: "das Praktikum", uz: "ishlab chiqarish amaliyoti" },
      {
        de: "die Pflegefachkraft",
        uz: "malakali hamshira / tibbiy parvarish mutaxassisi",
      },
      { de: "der Patient", uz: "bemor" },
    ],
    pronunciationTipUz:
      "«zuverlässig» so‘zida z = «ts» («tsu-fer-les-six»), «Geduld»da esa «u» qisqa va qat’iy talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "sich bewerben um eine Ausbildung",
        titleUz: "Fe’l boshqaruvi: sich bewerben um",
        explanationUz:
          "Ish yoki Ausbildung’ga ariza berishda «für» emas, rasmiy ravishda «sich bewerben um + Akkusativ» ishlatiladi.",
      },
      {
        patternDe: "damit ich Patienten besser verstehen kann",
        titleUz: "Maqsad ergash gapi: damit",
        explanationUz:
          "«damit» (...uchun) ishlatilganda fe’llar («verstehen kann») gap oxiriga tushadi va bu suhbatda B1 darajangizni ko‘rsatadi.",
      },
      {
        patternDe: "Während meines Praktikums (+ Genitiv)",
        titleUz: "Vaqt predlogi: während",
        explanationUz:
          "«während» (...davomida) Genitiv kelishigini boshqaradi: «während meines Praktikums».",
      },
    ],
    lines: [
      {
        de: "Warum bewerben Sie sich um eine Ausbildung als Pflegefachkraft?",
        uz: "Nega hamshiralik bo‘yicha Ausbildung’ga ariza topshiryapsiz?",
      },
      {
        de: "Ich helfe Menschen sehr gern und arbeite zuverlässig im Team.",
        uz: "Men odamlarga yordam berishni juda yaxshi ko‘raman va jamoada mas’uliyat bilan ishlayman.",
      },
      {
        de: "Während meines Praktikums habe ich gemerkt, wie wichtig Geduld und klare Kommunikation sind.",
        uz: "Amaliyotim davomida sabr va aniq muloqot naqadar muhimligini angladim.",
      },
      {
        de: "Außerdem lerne ich jeden Tag Deutsch, damit ich Patienten noch besser verstehen kann.",
        uz: "Bundan tashqari, bemorlarni yanada yaxshiroq tushunish uchun har kuni nemis tilini o‘rganyapman.",
      },
    ],
    questions: [
      {
        id: "b1-ausb-q1",
        prompt_uz:
          "Nomzod qaysi yo‘nalish bo‘yicha Ausbildung’ga ariza bermoqda?",
        options: [
          "Dasturlash",
          "Hamshiralik / parvarish (Pflegefachkraft)",
          "Oshpazlik",
          "Avtomexanik",
        ],
        correct_answer: "Hamshiralik / parvarish (Pflegefachkraft)",
        explanation_uz:
          "«eine Ausbildung als Pflegefachkraft» — tibbiyot va parvarish mutaxassisligi.",
      },
      {
        id: "b1-ausb-q2",
        prompt_uz: "Amaliyot davomida nomzod nimani tushungan?",
        options: [
          "Faqat tez ishlash kerakligini",
          "Sabr va aniq muloqot muhimligini",
          "Jamoada ishlash shart emasligini",
          "Ish haqi kamligini",
        ],
        correct_answer: "Sabr va aniq muloqot muhimligini",
        explanation_uz:
          "«wie wichtig Geduld und klare Kommunikation sind» — sabr va aniq muloqotning ahamiyatini anglagan.",
      },
      {
        id: "b1-ausb-q3",
        prompt_uz: "Nima uchun u har kuni nemis tilini o‘rganmoqda?",
        options: [
          "Sayohat qilish uchun",
          "Bemorlarni yaxshiroq tushunish uchun",
          "Faqat test topshirish uchun",
          "Kitob yozish uchun",
        ],
        correct_answer: "Bemorlarni yaxshiroq tushunish uchun",
        explanation_uz:
          "«damit ich Patienten noch besser verstehen kann» — bemorlarni yanada yaxshiroq tushunish maqsadida.",
      },
      {
        id: "b1-ausb-q4",
        prompt_uz: "Nomzod o‘zining ish uslubini qanday tasvirlaydi?",
        options: [
          "Faqat yolg‘iz ishlashni yoqtiradi",
          "Jamoada mas’uliyat (zuverlässig) bilan ishlaydi",
          "Tajribasiz boshlamoqchi",
          "Ish vaqtini qisqartirmoqchi",
        ],
        correct_answer: "Jamoada mas’uliyat (zuverlässig) bilan ishlaydi",
        explanation_uz:
          "«Ich helfe Menschen sehr gern und arbeite zuverlässig im Team.»",
      },
    ],
  },
  {
    id: "hoeren-b2-krankenkasse",
    level: "B2",
    title_uz: "10. Shifokor, sug‘urta va kasallik varaqasi (Krankenkasse)",
    subtitle_uz:
      "B2 kundalik tizim · Tibbiy sug‘urta va ish beruvchi qoidalari",
    duration_label: "0:55",
    videos: [
      {
        youtubeId: "zSyQKznluA4",
        title_de:
          "Health Insurance in Germany | Krankenversicherung Tipps & Mistakes",
        source_label_uz: "Manba: Perfect Deutsch — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=zSyQKznluA4",
        link_label_uz: "YouTube’da ko‘rish →",
      },
      {
        youtubeId: "40Xxi4Y19KU",
        title_de: "An der Krankenkasse (Dialog)",
        source_label_uz: "Manba: American Deutsch — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=40Xxi4Y19KU",
        link_label_uz: "YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Bitte bringen Sie zu jedem Arztbesuch Ihre elektronische Gesundheitskarte mit. Falls Sie wegen einer Erkrankung nicht arbeiten können, müssen Sie Ihren Arbeitgeber sofort informieren. Seit der Einführung der elektronischen Arbeitsunfähigkeitsbescheinigung übermittelt Ihre Krankenkasse die Krankmeldung direkt an das Unternehmen.",
    transcript_uz:
      "Har bir shifokor ko‘rigiga elektron tibbiy kartangizni olib keling. Agar kasallik tufayli ishlay olmasangiz, ish beruvchingizni darhol xabardor qilishingiz shart. Elektron mehnatga layoqatsizlik varaqasi (eAU) joriy etilganidan beri sug‘urta kompaniyangiz kasallik ma’lumotnomasini to‘g‘ridan-to‘g‘ri korxonaga yuboradi.",
    vocab: [
      { de: "die Gesundheitskarte", uz: "tibbiy sug‘urta kartasi" },
      { de: "die Krankenkasse", uz: "tibbiy sug‘urta tashkiloti" },
      { de: "die Krankmeldung", uz: "kasallik haqida xabarnoma" },
      { de: "übermitteln", uz: "uzatmoq / rasman yubormoq" },
      { de: "der Arbeitgeber", uz: "ish beruvchi" },
      { de: "der Arztbesuch", uz: "shifokor ko‘rigiga borish" },
    ],
    pronunciationTipUz:
      "«Arbeitsunfähigkeitsbescheinigung» so‘zini «Arbeits + unfähigkeits + bescheinigung» tarzida bo‘lib o‘qing — o‘pka nafasini birinchi bo‘g‘inda ushlab turing.",
    grammarNotes: [
      {
        patternDe: "Falls Sie ... nicht arbeiten können",
        titleUz: "Shart bog‘lovchisi: Falls",
        explanationUz:
          "«Falls» («agar mabodo») rasmiy qoidalarda «wenn»ga qaraganda aniqroq shartni bildiradi va fe’lni oxirga yuboradi.",
      },
      {
        patternDe: "Seit der Einführung (+ Genitiv)",
        titleUz: "Nominal uslub (B2 rasmiy til)",
        explanationUz:
          "«Seitdem man eingeführt hat» o‘rniga B2 darajada «Seit der Einführung der ...» kabi otlashgan uslub ko‘p uchraydi.",
      },
      {
        patternDe: "mitbringen (zu jedem Arztbesuch)",
        titleUz: "Ajraladigan fe’l va harakat predlogi",
        explanationUz:
          "«mitbringen» (o‘zi bilan olib kelmoq) buyruq shaklida «bringen Sie ... mit» deb ajraladi; «zu + dem = zum» / «zu jedem».",
      },
    ],
    lines: [
      {
        de: "Bitte bringen Sie zu jedem Arztbesuch Ihre elektronische Gesundheitskarte mit.",
        uz: "Har bir shifokor ko‘rigiga elektron tibbiy kartangizni olib keling.",
      },
      {
        de: "Falls Sie wegen einer Erkrankung nicht arbeiten können, müssen Sie Ihren Arbeitgeber sofort informieren.",
        uz: "Agar kasallik tufayli ishlay olmasangiz, ish beruvchingizni darhol xabardor qilishingiz shart.",
      },
      {
        de: "Seit der Einführung der elektronischen Arbeitsunfähigkeitsbescheinigung übermittelt Ihre Krankenkasse die Krankmeldung direkt an das Unternehmen.",
        uz: "Elektron kasallik varaqasi joriy etilganidan beri sug‘urta kompaniyangiz kasallik ma’lumotnomasini to‘g‘ridan-to‘g‘ri korxonaga yuboradi.",
      },
    ],
    questions: [
      {
        id: "b2-kk-q1",
        prompt_uz: "Shifokorga har safar o‘zi bilan nima olib borish kerak?",
        options: [
          "Faqat pasport nusxasi",
          "Elektron tibbiy sug‘urta kartasi",
          "Mehnat shartnomasi",
          "Naqd pul",
        ],
        correct_answer: "Elektron tibbiy sug‘urta kartasi",
        explanation_uz:
          "«Bitte bringen Sie zu jedem Arztbesuch Ihre elektronische Gesundheitskarte mit».",
      },
      {
        id: "b2-kk-q2",
        prompt_uz:
          "Kasal bo‘lib qolgan xodim birinchi navbatda nima qilishi kerak?",
        options: [
          "Hech kimga aytmasdan uyda qolish",
          "Ish beruvchini darhol xabardor qilish",
          "Hafta oxirigacha kutish",
          "Qog‘oz xat pochta orqali jo‘natish",
        ],
        correct_answer: "Ish beruvchini darhol xabardor qilish",
        explanation_uz:
          "«müssen Sie Ihren Arbeitgeber sofort informieren» — ish beruvchini darhol xabardor qilish shart.",
      },
      {
        id: "b2-kk-q3",
        prompt_uz: "Elektron kasallik ma’lumotnomasini korxonaga kim uzatadi?",
        options: [
          "Xodimning o‘zi pochta orqali",
          "Sug‘urta tashkiloti (Krankenkasse) elektron tarzda",
          "Shahar hokimiyati",
          "Dorixona",
        ],
        correct_answer: "Sug‘urta tashkiloti (Krankenkasse) elektron tarzda",
        explanation_uz:
          "«übermittelt Ihre Krankenkasse die Krankmeldung direkt an das Unternehmen» — sug‘urta kompaniyasi to‘g‘ridan-to‘g‘ri uzatadi.",
      },
      {
        id: "b2-kk-q4",
        prompt_uz: "eAU tizimining asosiy afzalligi nimada?",
        options: [
          "Shifokorga borish bekor qilindi",
          "Sug‘urta kasallik ma’lumotnomasini to‘g‘ridan-to‘g‘ri ishxonaga yuboradi",
          "Faqat xususiy klinikalar ishlaydi",
          "Kasallik varaqasi 1 oy kech chiqadi",
        ],
        correct_answer:
          "Sug‘urta kasallik ma’lumotnomasini to‘g‘ridan-to‘g‘ri ishxonaga yuboradi",
        explanation_uz:
          "«übermittelt Ihre Krankenkasse die Krankmeldung direkt an das Unternehmen» — qog‘oz varaqani pochta bilan yuborish shart emas.",
      },
    ],
  },
  {
    id: "hoeren-a1-supermarkt",
    level: "A1",
    title_uz: "11. Supermarketda xarid qilish va narxlar",
    subtitle_uz: "A1 kundalik xarid · Sabzavot, meva va to‘lov",
    duration_label: "0:42",
    videos: [
      {
        youtubeId: "SRAk_KZlrwY",
        title_de:
          "Deutsch lernen (A1) | Nicos Weg | Folge 51: Sonst noch etwas?",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "3tq7bRB9iu0",
        title_de: "Deutsch lernen (A1) | Nicos Weg | Folge 45: Lebensmittel",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Guten Tag! Was darf es sein? Ich hätte gern ein Kilo Tomaten und vier rote Äpfel. Sonst noch etwas? Ja, ich brauche noch eine Flasche Milch und ein frisches Brot. Wie viel kostet alles zusammen? Das macht sechs Euro zwanzig. Zahlen Sie bar oder mit Karte? Mit Karte, bitte!",
    transcript_uz:
      "Assalomu alaykum! Nima buyurasiz? Menga bir kilo pomidor va to‘rtta qizil olma bering. Yana biror narsa kerakmi? Ha, menga yana bir shisha sut va yangi non kerak. Hammasi qancha bo‘ladi? Jami olti yevro yigirma sent bo‘ladi. Naqd to‘laysizmi yoki karta bilanmi? Karta bilan, iltimos!",
    vocab: [
      { de: "das Kilo", uz: "kilogramm" },
      { de: "die Flasche", uz: "shisha / butilka" },
      { de: "frisch", uz: "yangi / barra" },
      { de: "bar zahlen", uz: "naqd pul bilan to‘lamoq" },
      { de: "mit Karte", uz: "bank kartasi bilan" },
      { de: "die Tomate", uz: "pomidor" },
    ],
    pronunciationTipUz:
      "«Äpfel» so‘zida «ä» qisqa «e» kabi («ep-fel»), «zwanzig»da esa oxirgi «-ig» «-ix» kabi («tsvantsix») talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "Was darf es sein? / Sonst noch etwas?",
        titleUz: "Sotuvchining standart iboralari",
        explanationUz:
          "Germaniya bozor va do‘konlarida sotuvchi «Nima xohlaysiz?» o‘rniga «Was darf es sein?» va «Yana-chi?» o‘rniga «Sonst noch etwas?» deydi.",
      },
      {
        patternDe: "ein Kilo Tomaten (birlik o‘lchov)",
        titleUz: "Og‘irlik va miqdor birliklari",
        explanationUz:
          "«das Kilo», «das Gramm», «der Liter» kabi o‘lchov so‘zlari sonlardan keyin ko‘plik qo‘shimchasi olmaydi: «zwei Kilo Äpfel».",
      },
      {
        patternDe: "bar oder mit Karte",
        titleUz: "Kassada to‘lov usullari",
        explanationUz:
          "«bar» predlogsiz («naqd»), «mit Karte» esa «mit» predlogi bilan aytiladi.",
      },
    ],
    lines: [
      {
        de: "Guten Tag! Was darf es sein?",
        uz: "Assalomu alaykum! Nima xohlaysiz?",
      },
      {
        de: "Ich hätte gern ein Kilo Tomaten und vier rote Äpfel.",
        uz: "Menga bir kilo pomidor va to‘rtta qizil olma bering.",
      },
      {
        de: "Sonst noch etwas?",
        uz: "Yana biror narsa kerakmi?",
      },
      {
        de: "Ja, ich brauche noch eine Flasche Milch und ein frisches Brot.",
        uz: "Ha, menga yana bir shisha sut va yangi non kerak.",
      },
      {
        de: "Wie viel kostet alles zusammen? Das macht sechs Euro zwanzig.",
        uz: "Hammasi qancha bo‘ladi? Jami olti yevro yigirma sent bo‘ladi.",
      },
      {
        de: "Zahlen Sie bar oder mit Karte? Mit Karte, bitte!",
        uz: "Naqd to‘laysizmi yoki karta bilanmi? Karta bilan, iltimos!",
      },
    ],
    questions: [
      {
        id: "a1-sup-q1",
        prompt_uz: "Xaridor necha kilo pomidor va nechta olma so‘radi?",
        options: [
          "2 kilo pomidor va 3 ta olma",
          "1 kilo pomidor va 4 ta qizil olma",
          "Yarim kilo pomidor va 5 ta olma",
          "Faqat 4 ta olma",
        ],
        correct_answer: "1 kilo pomidor va 4 ta qizil olma",
        explanation_uz:
          "«ein Kilo Tomaten und vier rote Äpfel» — bir kilo pomidor va to‘rtta qizil olma.",
      },
      {
        id: "a1-sup-q2",
        prompt_uz: "«Sonst noch etwas?» savoli nimani anglatadi?",
        options: [
          "Qayerda yashaysiz?",
          "Yana biror narsa kerakmi?",
          "Qaysi karta bilan to‘laysiz?",
          "Kassaga o‘ting",
        ],
        correct_answer: "Yana biror narsa kerakmi?",
        explanation_uz:
          "Sotuvchi buyurtmadan keyin mijozga qo‘shimcha narsa kerakligini shu ibora bilan so‘raydi.",
      },
      {
        id: "a1-sup-q3",
        prompt_uz: "Xaridor jami necha pul to‘lashi kerak?",
        options: ["4,20 yevro", "6,20 yevro", "6,50 yevro", "7,20 yevro"],
        correct_answer: "6,20 yevro",
        explanation_uz:
          "«sechs Euro zwanzig» — olti yevro yigirma sent (6,20 €).",
      },
      {
        id: "a1-sup-q4",
        prompt_uz: "Xaridor to‘lovni qaysi usulda amalga oshiradi?",
        options: [
          "Naqd pul bilan",
          "Bank kartasi bilan",
          "Keyinroq o‘tkazma bilan",
          "Chek bilan",
        ],
        correct_answer: "Bank kartasi bilan",
        explanation_uz:
          "Oxirida xaridor «Mit Karte, bitte!» (Karta bilan, iltimos!) deb javob berdi.",
      },
    ],
  },
  {
    id: "hoeren-a1-familie",
    level: "A1",
    title_uz: "12. Oila va xonadon haqida suhbat",
    subtitle_uz: "A1 asos · Qarindoshlar, uy va egalik olmoshlari",
    duration_label: "0:44",
    videos: [
      {
        youtubeId: "6CQ32OWDyq4",
        title_de: "Deutsch lernen (A1) | Nicos Weg | Folge 61: Meine Familie",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "YRWehEtSPQY",
        title_de: "Deutsch lernen (A1) | Nicos Weg | Folg 26: Meine Wohnung",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Das ist ein Foto von meiner Familie. Meine Eltern wohnen in Samarkand und mein älterer Bruder arbeitet als Ingenieur. Ich habe auch eine jüngere Schwester; sie studiert Medizin. Am Sonntag kochen wir oft zusammen in der großen Küche. Danach trinken meine Großeltern gern grünen Tee im Wohnzimmer.",
    transcript_uz:
      "Bu mening oilamning surati. Ota-onam Samarqandda yashashadi va katta akam muhandis bo‘lib ishlaydi. Mening kichik singlim ham bor; u tibbiyotni o‘qiydi. Yakshanba kunlari biz ko‘pincha katta oshxonada birga ovqat pishiramiz. Shundan keyin buvim va bobom mehmonxonada ko‘k choy ichishni yaxshi ko‘rishadi.",
    vocab: [
      { de: "die Eltern", uz: "ota-ona (faqat ko‘plik)" },
      { de: "der Bruder", uz: "aka / uka" },
      { de: "die Schwester", uz: "opa / singil" },
      { de: "die Großeltern", uz: "bobo va buvi (ko‘plik)" },
      { de: "die Küche", uz: "oshxona" },
      { de: "das Wohnzimmer", uz: "mehmonxona / zal" },
    ],
    pronunciationTipUz:
      "«Großeltern»da «ß» jarangsiz «ss», «Küche»da esa «ü» ingichka va «ch» yumshoq «ih» («kyu-he») kabi aytiladi.",
    grammarNotes: [
      {
        patternDe: "mein Bruder / meine Schwester / meine Eltern",
        titleUz: "Egalik olmoshlari (mein vs meine)",
        explanationUz:
          "Erkak (der) va o‘rta (das) jinsdagi birlik otlarda «mein», ayol (die) jinsi va barcha ko‘plik otlarida esa «meine» ishlatiladi.",
      },
      {
        patternDe: "arbeitet als Ingenieur",
        titleUz: "Kasb aytishda artiklsiz «als»",
        explanationUz:
          "Kasbni bildirganda «als» dan keyin odatda artikl qo‘yilmaydi: «Er arbeitet als Ingenieur».",
      },
      {
        patternDe: "die Eltern (ko‘plik)",
        titleUz: "Jinsiga emas, ko‘plikka qarab fe’l tuslash",
        explanationUz:
          "«die Eltern» va «die Großeltern» har doim ko‘plik bo‘lgani uchun fe’l «wohnen / trinken» shaklida keladi.",
      },
    ],
    lines: [
      {
        de: "Das ist ein Foto von meiner Familie.",
        uz: "Bu mening oilamning surati.",
      },
      {
        de: "Meine Eltern wohnen in Samarkand und mein älterer Bruder arbeitet als Ingenieur.",
        uz: "Ota-onam Samarqandda yashashadi va katta akam muhandis bo‘lib ishlaydi.",
      },
      {
        de: "Ich habe auch eine jüngere Schwester; sie studiert Medizin.",
        uz: "Mening kichik singlim ham bor; u tibbiyotni o‘qiydi.",
      },
      {
        de: "Am Sonntag kochen wir oft zusammen in der großen Küche.",
        uz: "Yakshanba kunlari biz ko‘pincha katta oshxonada birga ovqat pishiramiz.",
      },
      {
        de: "Danach trinken meine Großeltern gern grünen Tee im Wohnzimmer.",
        uz: "Shundan keyin buvim va bobom mehmonxonada ko‘k choy ichishni yaxshi ko‘rishadi.",
      },
    ],
    questions: [
      {
        id: "a1-fam-q1",
        prompt_uz: "Katta aka qaysi kasbda ishlaydi?",
        options: [
          "Shifokor",
          "Muhandis (Ingenieur)",
          "O‘qituvchi",
          "Dasturchi",
        ],
        correct_answer: "Muhandis (Ingenieur)",
        explanation_uz:
          "«mein älterer Bruder arbeitet als Ingenieur» — akasi muhandis bo‘lib ishlaydi.",
      },
      {
        id: "a1-fam-q2",
        prompt_uz: "Singlisi qaysi yo‘nalishda tahsil olmoqda?",
        options: ["Iqtisodiyot", "Tibbiyot (Medizin)", "Arxitektura", "Huquq"],
        correct_answer: "Tibbiyot (Medizin)",
        explanation_uz:
          "«sie studiert Medizin» — u tibbiyot fakultetida o‘qiydi.",
      },
      {
        id: "a1-fam-q3",
        prompt_uz: "Oila yakshanba kunlari ko‘pincha qayerda ovqat pishiradi?",
        options: ["Restoranda", "Katta oshxonada", "Hovlida", "Mehmonxonada"],
        correct_answer: "Katta oshxonada",
        explanation_uz:
          "«Am Sonntag kochen wir oft zusammen in der großen Küche.»",
      },
      {
        id: "a1-fam-q4",
        prompt_uz:
          "Buvim va bobom mehmonxonada nima ichishni yaxshi ko‘rishadi?",
        options: ["Qora qahva", "Ko‘k choy", "Sharbat", "Gazlangan suv"],
        correct_answer: "Ko‘k choy",
        explanation_uz:
          "«trinken meine Großeltern gern grünen Tee im Wohnzimmer.»",
      },
    ],
  },
  {
    id: "hoeren-a1-transport",
    level: "A1",
    title_uz: "25. Shaharda yo‘l so‘rash va jamoat transporti",
    subtitle_uz: "A1 asos · Bekat, yo‘nalish va chiptaga oid so‘zlar",
    duration_label: "1:12",
    videos: [
      {
        youtubeId: "4us1ZoH9K04",
        title_de:
          "Deutsch lernen (A1) | Nicos Weg | Folge 43: Mit Bus und Bahn",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        videoUrl: "/videos/hoeren-a1-transport-uz.mp4",
        posterUrl: "/videos/hoeren-a1-transport-uz-poster.jpg",
        title_de: "Nach dem Weg fragen (Uzbek izohli)",
        source_label_uz: "Lummeo o‘zbekcha izohli qisqa video",
        course_url: "https://lummeo.vercel.app/video/hoeren-a1-transport",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Entschuldigung, wo ist die Bushaltestelle? Die Bushaltestelle ist dort links, neben der Apotheke. Fährt der Bus zum Hauptbahnhof? Ja, nehmen Sie die Linie 12, sie fährt direkt dorthin. Wie oft fährt die U-Bahn? Die U-Bahn fährt alle zehn Minuten.",
    transcript_uz:
      "Kechirasiz, avtobus bekati qayerda? Avtobus bekati o‘sha yerda, chapda, dorixona yonida. Avtobus markaziy vokzalga boradimi? Ha, 12-marshrutni oling, u to‘g‘ridan-to‘g‘ri o‘sha yerga boradi. Metro qanchalik tez-tez qatnaydi? Metro har o‘n daqiqada qatnaydi.",
    vocab: [
      { de: "die Bushaltestelle", uz: "avtobus bekati" },
      { de: "der Hauptbahnhof", uz: "markaziy vokzal" },
      { de: "die U-Bahn", uz: "metro" },
      { de: "die Linie", uz: "marshrut (raqami)" },
      { de: "links / rechts", uz: "chapda / o‘ngda" },
      { de: "einsteigen", uz: "(transportga) chiqmoq, kirmoq" },
    ],
    pronunciationTipUz:
      "«Bushaltestelle» uzun qo‘shma so‘z — uni «Bus-halte-stelle» deb bo‘g‘inlarga bo‘lib talaffuz qilish osonroq. «U-Bahn»dagi «U» cho‘ziq «u» tovushi, «Bahn»dagi «ah» ham cho‘ziq aytiladi.",
    grammarNotes: [
      {
        patternDe: "Nehmen Sie die Linie 12.",
        titleUz: "Rasmiy buyruq gap (Sie bilan imperativ)",
        explanationUz:
          "Notanish odamga yoki rasmiy vaziyatda buyruq/tavsiya berishda fe’l birinchi o‘rinda, so‘ng «Sie» keladi: «Nehmen Sie...», «Steigen Sie...».",
      },
      {
        patternDe: "Wie oft fährt die U-Bahn?",
        titleUz: "«Wie oft» — tezlik/takrorlanish haqida savol",
        explanationUz:
          "«Wie oft» («qancha-qancha marta», «qanchalik tez-tez») biror harakatning necha marta takrorlanishini so‘rashda ishlatiladi, javobida «alle X Minuten» kabi shakl keladi.",
      },
      {
        patternDe: "links neben der Apotheke",
        titleUz: "Joy ko‘rsatish: neben + Dativ",
        explanationUz:
          "«neben» (yonida) predlogi joy ko‘rsatganda Dativ bilan keladi: «neben der Apotheke» (dorixona yonida), «neben dem Bahnhof» (vokzal yonida).",
      },
    ],
    lines: [
      {
        de: "Entschuldigung, wo ist die Bushaltestelle?",
        uz: "Kechirasiz, avtobus bekati qayerda?",
      },
      {
        de: "Die Bushaltestelle ist dort links, neben der Apotheke.",
        uz: "Avtobus bekati o‘sha yerda, chapda, dorixona yonida.",
      },
      {
        de: "Fährt der Bus zum Hauptbahnhof? Ja, nehmen Sie die Linie 12.",
        uz: "Avtobus markaziy vokzalga boradimi? Ha, 12-marshrutni oling.",
      },
      {
        de: "Wie oft fährt die U-Bahn? Alle zehn Minuten.",
        uz: "Metro qanchalik tez-tez qatnaydi? Har o‘n daqiqada.",
      },
    ],
    questions: [
      {
        id: "a1-transport-q1",
        prompt_uz: "Avtobus bekati qayerda joylashgan?",
        options: [
          "O‘ngda, do‘kon yonida",
          "Chapda, dorixona yonida",
          "Vokzal ichida",
          "Metro bekatida",
        ],
        correct_answer: "Chapda, dorixona yonida",
        explanation_uz:
          "«Die Bushaltestelle ist dort links, neben der Apotheke.»",
      },
      {
        id: "a1-transport-q2",
        prompt_uz: "Qaysi marshrut (Linie) markaziy vokzalga boradi?",
        options: ["Linie 2", "Linie 10", "Linie 12", "Linie 20"],
        correct_answer: "Linie 12",
        explanation_uz: "«nehmen Sie die Linie 12, sie fährt direkt dorthin.»",
      },
      {
        id: "a1-transport-q3",
        prompt_uz: "Metro necha daqiqada bir marta qatnaydi?",
        options: [
          "Besh daqiqada",
          "O‘n daqiqada",
          "Yigirma daqiqada",
          "Yarim soatda",
        ],
        correct_answer: "O‘n daqiqada",
        explanation_uz: "«Die U-Bahn fährt alle zehn Minuten.»",
      },
      {
        id: "a1-transport-q4",
        prompt_uz: "«Nehmen Sie die Linie 12» gapi qanday shakl?",
        options: [
          "Savol gap",
          "Rasmiy buyruq (Sie bilan imperativ)",
          "O‘tgan zamon",
          "Shart mayli",
        ],
        correct_answer: "Rasmiy buyruq (Sie bilan imperativ)",
        explanation_uz:
          "Fe’l birinchi o‘rinda, so‘ng «Sie» kelishi notanish/rasmiy odamga qaratilgan buyruq-tavsiya shaklidir.",
      },
    ],
  },
  {
    id: "hoeren-a2-reisen",
    level: "A2",
    title_uz: "13. Sayohat va mehmonxonada xona band qilish",
    subtitle_uz: "A2 sayohat · Mehmonxona, poyezd chiptasi va sanalar",
    duration_label: "0:48",
    videos: [
      {
        youtubeId: "0ijgOLUE3NQ",
        title_de: "Deutsch lernen (A2) | Nicos Weg | Folge 18: Im Hotel",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "iU7swr8-hk0",
        title_de: "Deutsch lernen (A2) | Nicos Weg | Folge 19: Bahnreisen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Guten Abend! Ich habe ein Einzelzimmer auf den Namen Karimov reserviert. Herzlich willkommen! Ihr Zimmer liegt im dritten Stock und hat WLAN sowie Frühstück inklusive. Ab wann gibt es morgen Frühstück? Von halb sieben bis zehn Uhr im Erdgeschoss. Hier ist Ihre Schlüsselkarte, und der Aufzug ist gleich links.",
    transcript_uz:
      "Xayrli kech! Men Karimov nomiga bir kishilik xona band qilgan edim. Xush kelibsiz! Xonangiz uchinchi qavatda joylashgan bo‘lib, Wi-Fi va nonushta narx ichiga kiritilgan. Ertaga nonushta soat nechadan boshlab beriladi? Birinchi qavatda soat 06:30 dan 10:00 gacha. Mana kalit-kartangiz, lift esa shundoq chap tomonda.",
    vocab: [
      { de: "das Einzelzimmer", uz: "bir kishilik xona" },
      { de: "reservieren", uz: "oldindan band qilmoq" },
      { de: "das Frühstück", uz: "nonushta" },
      { de: "inklusive", uz: "narx ichiga kiritilgan" },
      { de: "das Erdgeschoss", uz: "birinchi (yer) qavat" },
      { de: "der Aufzug", uz: "lift" },
    ],
    pronunciationTipUz:
      "«Aufzug» so‘zida z = «ts» («auf-tsug» — oxirida «k»), «Erdgeschoss»da esa «sch» = «sh» deb o‘qiladi.",
    grammarNotes: [
      {
        patternDe: "im dritten Stock / im Erdgeschoss",
        titleUz: "Qavatlarni aytish (Dativ)",
        explanationUz:
          "Germaniyada 0-qavat «Erdgeschoss» (EG), yuqoridagisi «erster Stock» deb sanaladi; «im (= in dem)» Dativda «dritten» bilan keladi.",
      },
      {
        patternDe: "von halb sieben bis zehn Uhr",
        titleUz: "Vaqt oralig‘i (von ... bis ...)",
        explanationUz:
          "Boshlanish va tugash vaqtini ko‘rsatish uchun «von ... bis ...» juftligi ishlatiladi. «halb sieben» = 06:30!",
      },
      {
        patternDe: "auf den Namen ... reserviert",
        titleUz: "Perfekt bilan qabulxona muloqoti",
        explanationUz:
          "Mehmonxonada «Ich habe auf den Namen ... reserviert» iborasi band qilingan xonani tekshirishda asosiy kalit gapdir.",
      },
    ],
    lines: [
      {
        de: "Guten Abend! Ich habe ein Einzelzimmer auf den Namen Karimov reserviert.",
        uz: "Xayrli kech! Men Karimov nomiga bir kishilik xona band qilgan edim.",
      },
      {
        de: "Herzlich willkommen! Ihr Zimmer liegt im dritten Stock und hat WLAN sowie Frühstück inklusive.",
        uz: "Xush kelibsiz! Xonangiz uchinchi qavatda joylashgan bo‘lib, Wi-Fi va nonushta narx ichiga kiritilgan.",
      },
      {
        de: "Ab wann gibt es morgen Frühstück?",
        uz: "Ertaga nonushta soat nechadan boshlab beriladi?",
      },
      {
        de: "Von halb sieben bis zehn Uhr im Erdgeschoss.",
        uz: "Birinchi qavatda soat 06:30 dan 10:00 gacha.",
      },
      {
        de: "Hier ist Ihre Schlüsselkarte, und der Aufzug ist gleich links.",
        uz: "Mana kalit-kartangiz, lift esa shundoq chap tomonda.",
      },
    ],
    questions: [
      {
        id: "a2-reis-q1",
        prompt_uz: "Mehmon qanday turdagi xonani band qilgan?",
        options: [
          "Ikki kishilik xona",
          "Bir kishilik xona (Einzelzimmer)",
          "Oilaviy lyuks",
          "Xona band qilmagan",
        ],
        correct_answer: "Bir kishilik xona (Einzelzimmer)",
        explanation_uz:
          "«Ich habe ein Einzelzimmer auf den Namen Karimov reserviert.»",
      },
      {
        id: "a2-reis-q2",
        prompt_uz: "Xona nechanchi qavatda joylashgan?",
        options: [
          "1-qavatda",
          "2-qavatda",
          "3-qavatda (im dritten Stock)",
          "4-qavatda",
        ],
        correct_answer: "3-qavatda (im dritten Stock)",
        explanation_uz:
          "«Ihr Zimmer liegt im dritten Stock» — uchinchi qavatda.",
      },
      {
        id: "a2-reis-q3",
        prompt_uz: "Nonushta soat nechadan nechagacha beriladi?",
        options: [
          "07:30 dan 10:00 gacha",
          "06:30 dan 10:00 gacha",
          "07:00 dan 11:00 gacha",
          "06:00 dan 09:00 gacha",
        ],
        correct_answer: "06:30 dan 10:00 gacha",
        explanation_uz:
          "«Von halb sieben bis zehn Uhr» — «halb sieben» 06:30 ni bildiradi.",
      },
      {
        id: "a2-reis-q4",
        prompt_uz: "Nonushta qaysi qavatda beriladi va lift qayerda?",
        options: [
          "3-qavatda, lift o‘ngda",
          "Yer/birinchi qavatda (Erdgeschoss), lift chapda",
          "2-qavatda, lift to‘g‘rida",
          "Tashqarida",
        ],
        correct_answer: "Yer/birinchi qavatda (Erdgeschoss), lift chapda",
        explanation_uz: "«im Erdgeschoss» va «der Aufzug ist gleich links».",
      },
    ],
  },
  {
    id: "hoeren-a2-kleidung",
    level: "A2",
    title_uz: "14. Kiyim do‘konida o‘lcham va rang tanlash",
    subtitle_uz: "A2 xarid · Kiyimlar, o‘lchamlar va sifat darajalari",
    duration_label: "0:46",
    videos: [
      {
        youtubeId: "DiNQle2s1lQ",
        title_de:
          "Deutsch lernen (A1) | Nicos Weg | Folge 57: Das ist jetzt modern",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "9iJnx2PESSk",
        title_de:
          "Deutsch lernen (A1) | Nicos Weg | Folge 58: Mein Lieblingspulli",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Entschuldigung, kann ich Ihnen helfen? Ja, ich suche eine warme Winterjacke in Dunkelblau. Welche Größe tragen Sie? Normalerweise Größe M. Hier ist ein Modell zum Anprobieren — die Umkleidekabine ist dort hinten. Hm, die Ärmel sind etwas zu kurz. Haben Sie diese Jacke auch eine Nummer größer?",
    transcript_uz:
      "Kechirasiz, sizga yordam bera olamanmi? Ha, men to‘q ko‘k rangdagi issiq qishki kurtka qidiryapman. Qaysi o‘lchamda kiyasiz? Odatda M o‘lchamni. Mana kiyib ko‘rish uchun bitta model — kiyinish xonasi anavi orqada. Hm, yenglari biroz kaltaroq ekan. Shu kurtkaning bir o‘lcham kattarog‘i ham bormi?",
    vocab: [
      { de: "die Größe", uz: "kiyim o‘lchami (razmer)" },
      { de: "anprobieren", uz: "kiyib ko‘rmoq" },
      { de: "die Umkleidekabine", uz: "kiyinish kabinasi" },
      { de: "der Ärmel", uz: "kiyim yengi" },
      { de: "die Winterjacke", uz: "qishki kurtka" },
      { de: "eine Nummer größer", uz: "bir razmer kattaroq" },
    ],
    pronunciationTipUz:
      "«Größe»da «ö» va «ß» («gro‘-se»), «Umkleidekabine»da esa «ei» = «ay» («um-klay-de-ka-bi-ne») tovushlariga diqqat qiling.",
    grammarNotes: [
      {
        patternDe: "eine Nummer größer / etwas zu kurz",
        titleUz: "Sifat qiyosiy darajasi (Komparativ)",
        explanationUz:
          "«groß -> größer» (kattaroq) — ko‘p qisqa sifatlarda a/o/u umlaut oladi (groß -> größer, kurz -> kürzer, warm -> wärmer).",
      },
      {
        patternDe: "eine warme Winterjacke (Akkusativ)",
        titleUz: "Noaniq artikldan keyingi sifat qo‘shimchasi",
        explanationUz:
          "«die Jacke» ayol jinsida bo‘lgani uchun «eine warm-e Jacke» tarzida sifat oxiriga «-e» qo‘shiladi.",
      },
      {
        patternDe: "zum Anprobieren (= zu dem Anprobieren)",
        titleUz: "Maqsadni bildiruvchi otlashgan fe’l",
        explanationUz:
          "«zum + katta harfli Infinitiv» — «... qilish uchun» degan tabiiy do‘kon iborasi.",
      },
    ],
    lines: [
      {
        de: "Entschuldigung, kann ich Ihnen helfen?",
        uz: "Kechirasiz, sizga yordam bera olamanmi?",
      },
      {
        de: "Ja, ich suche eine warme Winterjacke in Dunkelblau.",
        uz: "Ha, men to‘q ko‘k rangdagi issiq qishki kurtka qidiryapman.",
      },
      {
        de: "Welche Größe tragen Sie? Normalerweise Größe M.",
        uz: "Qaysi o‘lchamda kiyasiz? Odatda M o‘lchamni.",
      },
      {
        de: "Hier ist ein Modell zum Anprobieren — die Umkleidekabine ist dort hinten.",
        uz: "Mana kiyib ko‘rish uchun bitta model — kiyinish xonasi anavi orqada.",
      },
      {
        de: "Hm, die Ärmel sind etwas zu kurz. Haben Sie diese Jacke auch eine Nummer größer?",
        uz: "Hm, yenglari biroz kaltaroq ekan. Shu kurtkaning bir o‘lcham kattarog‘i ham bormi?",
      },
    ],
    questions: [
      {
        id: "a2-kleid-q1",
        prompt_uz: "Mijoz qanday rangdagi kurtka qidirmoqda?",
        options: ["Qora", "To‘q ko‘k (Dunkelblau)", "Yashil", "Och kulrang"],
        correct_answer: "To‘q ko‘k (Dunkelblau)",
        explanation_uz:
          "«eine warme Winterjacke in Dunkelblau» — to‘q ko‘k rangli qishki kurtka.",
      },
      {
        id: "a2-kleid-q2",
        prompt_uz: "Mijoz odatda qaysi o‘lchamda kiyinadi?",
        options: ["S", "M", "L", "XL"],
        correct_answer: "M",
        explanation_uz: "«Normalerweise Größe M» — odatda M razmer.",
      },
      {
        id: "a2-kleid-q3",
        prompt_uz: "Kurtkani kiyib ko‘rganda qanday kamchilik sezildi?",
        options: [
          "Rangi yoqmadi",
          "Yenglari biroz kalta edi",
          "Tugmasi yo‘q edi",
          "Juda keng edi",
        ],
        correct_answer: "Yenglari biroz kalta edi",
        explanation_uz:
          "«die Ärmel sind etwas zu kurz» — yenglari biroz kalta ekan.",
      },
      {
        id: "a2-kleid-q4",
        prompt_uz: "Mijoz sotuvchidan nima so‘radi?",
        options: [
          "Chegirma berishini",
          "Bir razmer kattaroq variantini",
          "Boshqa rangini",
          "Qaytarib olishini",
        ],
        correct_answer: "Bir razmer kattaroq variantini",
        explanation_uz:
          "«Haben Sie diese Jacke auch eine Nummer größer?» — bir razmer kattarog‘ini so‘radi.",
      },
    ],
  },
  {
    id: "hoeren-a2-kundalik-tartib",
    level: "A2",
    title_uz: "26. Kundalik tartib va bo‘sh vaqt",
    subtitle_uz: "A2 · Qo‘shma fe’llar, refleksiv fe’llar va vaqt zarflari",
    duration_label: "1:31",
    videos: [
      {
        youtubeId: "oEWakpD2JaQ",
        title_de:
          "Deutsch lernen (A2) | Nicos Weg | Folge 21: Alltag und Freizeit",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        videoUrl: "/videos/hoeren-a2-kundalik-uz.mp4",
        posterUrl: "/videos/hoeren-a2-kundalik-uz-poster.jpg",
        title_de: "Alltag und Freizeit (Uzbek izohli hikoya)",
        source_label_uz: "Lummeo o‘zbekcha izohli qisqa video",
        course_url: "https://lummeo.vercel.app/video/hoeren-a2-kundalik-tartib",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Jeden Morgen stehe ich um sieben Uhr auf. Ich dusche mich schnell und ziehe mich an. Nach der Arbeit treffe ich mich oft mit Freunden im Park. Am Wochenende gehe ich gern joggen oder lese ein Buch zu Hause. Manchmal habe ich wirklich keine Zeit für meine Hobbys.",
    transcript_uz:
      "Har kuni ertalab soat yettida turaman. Men tezda dush qabul qilaman va kiyinaman. Ishdan keyin ko‘pincha parkda do‘stlarim bilan uchrashaman. Dam olish kunlari yugurishni yoki uyda kitob o‘qishni yaxshi ko‘raman. Ba’zan sevimli mashg‘ulotlarim uchun haqiqatan ham vaqtim yo‘q.",
    vocab: [
      { de: "aufstehen", uz: "turmoq (uyqudan)" },
      { de: "sich duschen", uz: "dush qabul qilmoq" },
      { de: "sich anziehen", uz: "kiyinmoq" },
      { de: "sich treffen (mit)", uz: "(biror kishi bilan) uchrashmoq" },
      { de: "das Hobby", uz: "sevimli mashg‘ulot" },
      { de: "das Wochenende", uz: "dam olish kuni (shanba-yakshanba)" },
    ],
    pronunciationTipUz:
      "«aufstehen»da urg‘u old qo‘shimcha «auf»ga tushadi: «AUF-stehen». «sich duschen»dagi «sch» o‘zbekcha «sh» tovushiga yaqin, lekin lablar yumaloqroq bo‘ladi.",
    grammarNotes: [
      {
        patternDe: "Ich stehe ... auf. (aufstehen)",
        titleUz: "Ajraladigan fe’llar (trennbare Verben)",
        explanationUz:
          "«aufstehen» kabi ajraladigan fe’llarda old qo‘shimcha («auf») gap oxiriga ko‘chadi: «Ich stehe um sieben Uhr auf.»",
      },
      {
        patternDe: "Ich dusche mich. / Ich ziehe mich an.",
        titleUz: "Refleksiv fe’llar (sich bilan)",
        explanationUz:
          "Harakat bajaruvchiga qaytganda refleksiv olmosh «sich» ishlatiladi; olmosh shaxs-songa qarab o‘zgaradi: mich, dich, sich, uns, euch, sich.",
      },
      {
        patternDe: "jeden Morgen, am Wochenende, manchmal",
        titleUz: "Vaqt zarflari gapning boshida yoki o‘rtasida",
        explanationUz:
          "«jeden Morgen» (har tong), «am Wochenende» (dam olish kunlari), «manchmal» (ba’zan) kabi vaqt zarflari gap boshida kelsa, fe’l darhol undan keyin, 2-o‘rinda turadi.",
      },
    ],
    lines: [
      {
        de: "Jeden Morgen stehe ich um sieben Uhr auf.",
        uz: "Har kuni ertalab soat yettida turaman.",
      },
      {
        de: "Ich dusche mich schnell und ziehe mich an.",
        uz: "Men tezda dush qabul qilaman va kiyinaman.",
      },
      {
        de: "Nach der Arbeit treffe ich mich oft mit Freunden im Park.",
        uz: "Ishdan keyin ko‘pincha parkda do‘stlarim bilan uchrashaman.",
      },
      {
        de: "Manchmal habe ich wirklich keine Zeit für meine Hobbys.",
        uz: "Ba’zan sevimli mashg‘ulotlarim uchun haqiqatan ham vaqtim yo‘q.",
      },
    ],
    questions: [
      {
        id: "a2-kundalik-q1",
        prompt_uz: "Ertalab soat nechada turadi?",
        options: ["Oltida", "Yettida", "Sakkizda", "To‘qqizda"],
        correct_answer: "Yettida",
        explanation_uz: "«Jeden Morgen stehe ich um sieben Uhr auf.»",
      },
      {
        id: "a2-kundalik-q2",
        prompt_uz: "Ishdan keyin ko‘pincha nima qiladi?",
        options: [
          "Kutubxonaga boradi",
          "Parkda do‘stlar bilan uchrashadi",
          "Uxlab qoladi",
          "Darhol uyga qaytadi",
        ],
        correct_answer: "Parkda do‘stlar bilan uchrashadi",
        explanation_uz: "«treffe ich mich oft mit Freunden im Park.»",
      },
      {
        id: "a2-kundalik-q3",
        prompt_uz: "«Ich stehe auf» gapida «auf» nima uchun oxirida?",
        options: [
          "Xato yozilgan",
          "«aufstehen» ajraladigan fe’l bo‘lgani uchun",
          "Savol gap bo‘lgani uchun",
          "O‘tgan zamon bo‘lgani uchun",
        ],
        correct_answer: "«aufstehen» ajraladigan fe’l bo‘lgani uchun",
        explanation_uz:
          "Ajraladigan fe’llarning old qo‘shimchasi darak gapda fe’ldan ajralib, gap oxiriga ko‘chadi.",
      },
      {
        id: "a2-kundalik-q4",
        prompt_uz: "Ba’zan nima uchun yetarli vaqt bo‘lmaydi?",
        options: [
          "Ish uchun",
          "Uyqu uchun",
          "Sevimli mashg‘ulotlar uchun",
          "Ovqat uchun",
        ],
        correct_answer: "Sevimli mashg‘ulotlar uchun",
        explanation_uz:
          "«Manchmal habe ich wirklich keine Zeit für meine Hobbys.»",
      },
    ],
  },
  {
    id: "hoeren-b1-bewerbung",
    level: "B1",
    title_uz: "15. Ishga hujjat topshirish va rezyume suhbati",
    subtitle_uz: "B1 karyera · E’lonlar, rezyume va suhbatga tayyorgarlik",
    duration_label: "0:54",
    videos: [
      {
        youtubeId: "K04r60Qn8Xg",
        title_de: "Deutsch lernen (B1) | Nicos Weg | Folge 19: Bewerbungen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "D3QhN29ElDM",
        title_de: "Deutsch lernen (B1) | Nicos Weg | Folge 18: Stellenanzeigen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "FL0n-FMuxhA",
        title_de: "Deutsch lernen (B1) | Nicos Weg | Folge 14: Geldprobleme",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Gestern habe ich eine interessante Stellenanzeige im Internet entdeckt. Für eine vollständige Bewerbung braucht man einen tabellarischen Lebenslauf sowie ein überzeugendes Anschreiben. Besonders wichtig ist es, die eigenen Berufserfahrungen konkret mit Beispielen zu belegen. Wenn die Unterlagen vollständig sind, wird man meistens zu einem Vorstellungsgespräch eingeladen.",
    transcript_uz:
      "Kecha internetda qiziqarli bo‘sh ish o‘rni e’lonini ko‘rib qoldim. To‘liq ariza (Bewerbung) uchun jadval ko‘rinishidagi rezyume hamda ishonarli motivatsion xat (Anschreiben) kerak bo‘ladi. Ayniqsa, o‘z ish tajribangizni aniq misollar bilan asoslab berish juda muhim. Agar hujjatlar to‘liq bo‘lsa, odatda ish suhbatiga taklif qilishadi.",
    vocab: [
      { de: "die Stellenanzeige", uz: "bo‘sh ish o‘rni e’loni" },
      { de: "der Lebenslauf", uz: "rezyume / tarjimayi hol" },
      { de: "das Anschreiben", uz: "motivatsion / kuzatuv xati" },
      { de: "belegen", uz: "dalil va misol bilan asoslamoq" },
      { de: "die Unterlagen", uz: "zarur hujjatlar to‘plami" },
      { de: "das Vorstellungsgespräch", uz: "ishga qabul suhbati" },
    ],
    pronunciationTipUz:
      "«Vorstellungsgespräch» so‘zida v = «f» («for-shtel-lungs-ge-shpreh»), «ä» esa cho‘ziq «e» kabi talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "wird man ... eingeladen",
        titleUz: "Präsens Passiv (Majhul nisbat)",
        explanationUz:
          "«werden + Partizip II» (taklif qilinadi) ish va rasmiy jarayonlarni tasvirlashda B1 imtihonida juda muhim.",
      },
      {
        patternDe: "Besonders wichtig ist es, ... zu belegen",
        titleUz: "«es ..., zu + Infinitiv» baholash tuzilmasi",
        explanationUz:
          "Biror harakatning muhimligini ta’kidlash uchun «Es ist wichtig, ... zu + Infinitiv» konstruksiyasidan foydalaning.",
      },
      {
        patternDe: "sowohl ... als auch / sowie",
        titleUz: "Sanab o‘tishda «sowie» bog‘lovchisi",
        explanationUz:
          "«und» o‘rniga rasmiy matnlarda «hamda» ma’nosida «sowie» ishlatish uslubni boyitadi.",
      },
    ],
    lines: [
      {
        de: "Gestern habe ich eine interessante Stellenanzeige im Internet entdeckt.",
        uz: "Kecha internetda qiziqarli bo‘sh ish o‘rni e’lonini ko‘rib qoldim.",
      },
      {
        de: "Für eine vollständige Bewerbung braucht man einen tabellarischen Lebenslauf sowie ein überzeugendes Anschreiben.",
        uz: "To‘liq ariza uchun jadval ko‘rinishidagi rezyume hamda ishonarli motivatsion xat kerak bo‘ladi.",
      },
      {
        de: "Besonders wichtig ist es, die eigenen Berufserfahrungen konkret mit Beispielen zu belegen.",
        uz: "Ayniqsa, o‘z ish tajribangizni aniq misollar bilan asoslab berish juda muhim.",
      },
      {
        de: "Wenn die Unterlagen vollständig sind, wird man meistens zu einem Vorstellungsgespräch eingeladen.",
        uz: "Agar hujjatlar to‘liq bo‘lsa, odatda ish suhbatiga taklif qilishadi.",
      },
    ],
    questions: [
      {
        id: "b1-bew-q1",
        prompt_uz:
          "To‘liq ariza (Bewerbung) uchun qanday asosiy ikki hujjat talab qilinadi?",
        options: [
          "Faqat diplom va tibbiy varaq",
          "Jadval ko‘rinishidagi rezyume (Lebenslauf) va motivatsion xat (Anschreiben)",
          "Pasport va haydovchilik guvohnomasi",
          "Bank hisoboti va ijara shartnomasi",
        ],
        correct_answer:
          "Jadval ko‘rinishidagi rezyume (Lebenslauf) va motivatsion xat (Anschreiben)",
        explanation_uz:
          "«braucht man einen tabellarischen Lebenslauf sowie ein überzeugendes Anschreiben».",
      },
      {
        id: "b1-bew-q2",
        prompt_uz: "Ish tajribasini qanday tasvirlash tavsiya etiladi?",
        options: [
          "Qisqa umumiy so‘zlar bilan",
          "Aniq misollar bilan asoslab (mit Beispielen belegen)",
          "Faqat sanalarni yozib",
          "Yozmasdan suhbatda aytish",
        ],
        correct_answer: "Aniq misollar bilan asoslab (mit Beispielen belegen)",
        explanation_uz:
          "«die eigenen Berufserfahrungen konkret mit Beispielen zu belegen».",
      },
      {
        id: "b1-bew-q3",
        prompt_uz: "Hujjatlar to‘liq bo‘lsa, keyingi bosqich nima bo‘ladi?",
        options: [
          "Darhol shartnoma imzolanadi",
          "Ko‘pincha ish suhbatiga (Vorstellungsgespräch) taklif qilinadi",
          "Qayta e’lon beriladi",
          "Imtihonga yuboriladi",
        ],
        correct_answer:
          "Ko‘pincha ish suhbatiga (Vorstellungsgespräch) taklif qilinadi",
        explanation_uz:
          "«wird man meistens zu einem Vorstellungsgespräch eingeladen».",
      },
      {
        id: "b1-bew-q4",
        prompt_uz: "Muallif e’lonni qachon va qayerda topgan?",
        options: [
          "Bugun gazetada",
          "Kecha internetda",
          "O‘tgan hafta idorada",
          "Do‘stidan eshitgan",
        ],
        correct_answer: "Kecha internetda",
        explanation_uz:
          "«Gestern habe ich eine interessante Stellenanzeige im Internet entdeckt.»",
      },
    ],
  },
  {
    id: "hoeren-b1-umwelt",
    level: "B1",
    title_uz: "16. Ekologiya, chiqindi saralash va barqaror hayot",
    subtitle_uz: "B1 jamiyat · Umweltschutz, Mülltrennung va odatlar",
    duration_label: "0:52",
    videos: [
      {
        youtubeId: "RvkSvNngJ7U",
        title_de: "Deutsch lernen (B1) | Nicos Weg | Folge 47: Umweltschutz",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "Nt6mmntjFWU",
        title_de:
          "Learn German | B2-C1 | Podcast - Nachhaltigkeit | Sustainability",
        source_label_uz: "Manba: Learn German — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=Nt6mmntjFWU",
        link_label_uz: "YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "In Deutschland gehört die Mülltrennung zum Alltag, weil viele Rohstoffe wiederverwertet werden können. Papier, Glas und Kunststoff landen in getrennten Tonnen. Außerdem nehmen viele Menschen eine Stofftasche mit zum Einkaufen, um Plastikmüll zu vermeiden. Kleine Schritte im Alltag leisten bereits einen spürbaren Beitrag zum Umweltschutz.",
    transcript_uz:
      "Germaniyada chiqindilarni saralash kundalik hayotning bir qismidir, chunki ko‘plab xomashyolarni qayta ishlash mumkin. Qog‘oz, shisha va plastik alohida qutilarga tashlanadi. Bundan tashqari, ko‘pchilik plastik chiqindini kamaytirish uchun xaridga mato sumka olib chiqadi. Kundalik hayotdagi kichik qadamlar ham atrof-muhitni muhofaza qilishga sezilarli hissa qo‘shadi.",
    vocab: [
      { de: "die Mülltrennung", uz: "chiqindilarni saralash" },
      { de: "wiederverwerten", uz: "qayta ishlab foydalanmoq" },
      { de: "der Kunststoff", uz: "plastik / sintetik material" },
      { de: "vermeiden", uz: "oldini olmoq / chetlab o‘tmoq" },
      { de: "der Umweltschutz", uz: "atrof-muhitni muhofaza qilish" },
      { de: "einen Beitrag leisten", uz: "hissa qo‘shmoq" },
    ],
    pronunciationTipUz:
      "«Mülltrennung»da «ü» qisqa va «ll» ikkilangan, «Stofftasche»da esa «st» boshida «sht» kabi talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "um Plastikmüll zu vermeiden",
        titleUz: "Maqsad tuzilmasi: um ... zu + Infinitiv",
        explanationUz:
          "Ega ikkala qismda ham bir xil bo‘lsa, «damit» o‘rniga ixchamroq «um ... zu + Infinitiv» (...uchun) ishlatiladi.",
      },
      {
        patternDe: "weil viele Rohstoffe wiederverwertet werden können",
        titleUz: "Sabab ergash gapi + Modal Passiv",
        explanationUz:
          "«weil» sababli tuslangan modal fe’l («können») guruhning eng oxiriga ketadi.",
      },
      {
        patternDe: "einen Beitrag leisten zu + Dativ",
        titleUz: "B1/B2 muhim ibora",
        explanationUz:
          "«hissa qo‘shmoq» ma’nosida «machen» emas, doimo «einen Beitrag leisten (zum Umweltschutz)» birikmasi ishlatiladi.",
      },
    ],
    lines: [
      {
        de: "In Deutschland gehört die Mülltrennung zum Alltag, weil viele Rohstoffe wiederverwertet werden können.",
        uz: "Germaniyada chiqindilarni saralash kundalik hayotning bir qismidir, chunki ko‘plab xomashyolarni qayta ishlash mumkin.",
      },
      {
        de: "Papier, Glas und Kunststoff landen in getrennten Tonnen.",
        uz: "Qog‘oz, shisha va plastik alohida qutilarga tashlanadi.",
      },
      {
        de: "Außerdem nehmen viele Menschen eine Stofftasche mit zum Einkaufen, um Plastikmüll zu vermeiden.",
        uz: "Bundan tashqari, ko‘pchilik plastik chiqindini kamaytirish uchun xaridga mato sumka olib chiqadi.",
      },
      {
        de: "Kleine Schritte im Alltag leisten bereits einen spürbaren Beitrag zum Umweltschutz.",
        uz: "Kundalik hayotdagi kichik qadamlar ham atrof-muhitni muhofaza qilishga sezilarli hissa qo‘shadi.",
      },
    ],
    questions: [
      {
        id: "b1-umw-q1",
        prompt_uz: "Germaniyada nima uchun chiqindilar saralanadi?",
        options: [
          "Faqat jarima to‘lamaslik uchun",
          "Ko‘plab xomashyolarni qayta ishlash (wiederverwerten) mumkinligi uchun",
          "Chiqindi qutilari kamligi uchun",
          "Faqat maktablarda talab qilingani uchun",
        ],
        correct_answer:
          "Ko‘plab xomashyolarni qayta ishlash (wiederverwerten) mumkinligi uchun",
        explanation_uz:
          "«weil viele Rohstoffe wiederverwertet werden können» — xomashyo qayta ishlanishi sababli.",
      },
      {
        id: "b1-umw-q2",
        prompt_uz:
          "Plastik chiqindini kamaytirish uchun odamlar do‘konga nima olib borishadi?",
        options: [
          "Shisha bankalar",
          "Mato sumka (eine Stofftasche)",
          "Katta qog‘oz quti",
          "Hech narsa",
        ],
        correct_answer: "Mato sumka (eine Stofftasche)",
        explanation_uz:
          "«nehmen viele Menschen eine Stofftasche mit zum Einkaufen, um Plastikmüll zu vermeiden».",
      },
      {
        id: "b1-umw-q3",
        prompt_uz:
          "Matnda qaysi materiallar alohida qutilarga tashlanishi aytilgan?",
        options: [
          "Faqat shisha va metall",
          "Qog‘oz, shisha va plastik",
          "Faqat oziq-ovqat qoldiqlari",
          "Faqat eski kiyimlar",
        ],
        correct_answer: "Qog‘oz, shisha va plastik",
        explanation_uz:
          "«Papier, Glas und Kunststoff landen in getrennten Tonnen.»",
      },
      {
        id: "b1-umw-q4",
        prompt_uz: "Matnning asosiy xulosasi qanday?",
        options: [
          "Ekologiya faqat davlatlar zimmasida",
          "Kundalik kichik odatlar ham sezilarli hissa qo‘shadi",
          "Saralash juda qiyin jarayon",
          "Plastikdan voz kechib bo‘lmaydi",
        ],
        correct_answer: "Kundalik kichik odatlar ham sezilarli hissa qo‘shadi",
        explanation_uz:
          "«Kleine Schritte im Alltag leisten bereits einen spürbaren Beitrag zum Umweltschutz.»",
      },
    ],
  },
  {
    id: "hoeren-b1-anmeldung",
    level: "B1",
    title_uz: "27. Bürgeramtda ro‘yxatdan o‘tish (Anmeldung)",
    subtitle_uz: "B1 · Uy-joy va rasmiy ishlar bo‘yicha lug‘at",
    duration_label: "17:22",
    videos: [
      {
        youtubeId: "aZTbnXzTsV4",
        title_de:
          "At the Bürgeramt: Anmeldung, Personalausweis, Int. Führerschein | Super Easy German 291",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "To‘liq videoni YouTube’da ko‘rish →",
      },
      {
        videoUrl: "/videos/hoeren-b1-anmeldung-uz.mp4",
        posterUrl: "/videos/hoeren-b1-anmeldung-uz-poster.jpg",
        title_de: "Beim Bürgeramt: die Anmeldung (Uzbek izohli hikoya)",
        source_label_uz: "Lummeo o‘zbekcha izohli qisqa video",
        course_url: "https://lummeo.vercel.app/video/hoeren-b1-anmeldung",
        link_label_uz: "Lummeo tomonidan tayyorlangan",
      },
    ],
    transcript_de:
      "Wenn man nach Deutschland zieht, muss man sich innerhalb von zwei Wochen beim Bürgeramt anmelden. Dafür braucht man den Personalausweis oder Reisepass und die Wohnungsgeberbestätigung vom Vermieter. Am besten vereinbart man vorher online einen Termin. Nach der Anmeldung bekommt man eine Meldebescheinigung, die man für viele andere Behördengänge braucht.",
    transcript_uz:
      "Agar kimdir Germaniyaga ko‘chib o‘tsa, ikki hafta ichida Bürgeramtda ro‘yxatdan o‘tishi kerak. Buning uchun shaxsini tasdiqlovchi hujjat yoki pasport va uy egasidan olingan tasdiqnoma (Wohnungsgeberbestätigung) kerak bo‘ladi. Eng yaxshisi, oldindan onlayn navbat (Termin) olib qo‘yish. Ro‘yxatdan o‘tgandan so‘ng, boshqa ko‘plab rasmiy ishlar uchun kerak bo‘ladigan ro‘yxatga olinganlik haqida ma’lumotnoma (Meldebescheinigung) beriladi.",
    vocab: [
      { de: "das Bürgeramt", uz: "fuqarolar xizmati boshqarmasi" },
      { de: "die Anmeldung", uz: "(manzil bo‘yicha) ro‘yxatdan o‘tish" },
      { de: "der Vermieter", uz: "uy egasi, ijaraga beruvchi" },
      { de: "die Wohnungsgeberbestätigung", uz: "uy egasining tasdiqnomasi" },
      { de: "der Termin", uz: "uchrashuv/navbat vaqti" },
      {
        de: "die Meldebescheinigung",
        uz: "ro‘yxatga olinganlik haqida ma’lumotnoma",
      },
    ],
    pronunciationTipUz:
      "«Bürgeramt»dagi «ü» lablarni yumaloqlab «i» aytilganda chiqadigan tovush. Uzun qo‘shma so‘zlarni («Wohnungsgeberbestätigung» kabi) bo‘g‘inlarga bo‘lib o‘qish ancha osonlashtiradi: Wohnungs-geber-bestätigung.",
    grammarNotes: [
      {
        patternDe: "muss man sich ... anmelden",
        titleUz: "Modal fe’l + refleksiv + ajraladigan fe’l birgalikda",
        explanationUz:
          "«sich anmelden» refleksiv va ajraladigan fe’l; modal fe’l («muss») bilan ishlatilganda fe’l infinitiv holida gap oxiriga, refleksiv olmosh esa modal fe’ldan keyin keladi: «man muss sich ... anmelden».",
      },
      {
        patternDe: "innerhalb von zwei Wochen",
        titleUz: "«innerhalb von» — muddat ichida",
        explanationUz:
          "«innerhalb von» + Dativ birikmasi «...ichida, ...muddatda» ma’nosini beradi va rasmiy hujjatlarda muddat ko‘rsatishda tez-tez uchraydi.",
      },
      {
        patternDe: "man muss ..., man braucht ..., man bekommt ...",
        titleUz: "Rasmiy ko‘rsatma berishda «man»",
        explanationUz:
          "Umumiy qoida yoki yo‘riqnoma aytilganda, aniq shaxs ko‘rsatilmay, «man» (har kim, inson) olmoshi ishlatiladi — rasmiy matnlar va yo‘riqnomalarda keng tarqalgan uslub.",
      },
    ],
    lines: [
      {
        de: "Man muss sich innerhalb von zwei Wochen beim Bürgeramt anmelden.",
        uz: "Ikki hafta ichida Bürgeramtda ro‘yxatdan o‘tish kerak.",
      },
      {
        de: "Dafür braucht man den Personalausweis und die Wohnungsgeberbestätigung.",
        uz: "Buning uchun shaxsni tasdiqlovchi hujjat va uy egasining tasdiqnomasi kerak.",
      },
      {
        de: "Am besten vereinbart man vorher online einen Termin.",
        uz: "Eng yaxshisi, oldindan onlayn navbat olib qo‘yish.",
      },
      {
        de: "Nach der Anmeldung bekommt man eine Meldebescheinigung.",
        uz: "Ro‘yxatdan o‘tgandan so‘ng ro‘yxatga olinganlik haqida ma’lumotnoma beriladi.",
      },
    ],
    questions: [
      {
        id: "b1-anmeldung-q1",
        prompt_uz:
          "Germaniyaga ko‘chib o‘tgan odam necha hafta ichida ro‘yxatdan o‘tishi kerak?",
        options: ["Bir hafta", "Ikki hafta", "Bir oy", "Uch oy"],
        correct_answer: "Ikki hafta",
        explanation_uz:
          "«muss man sich innerhalb von zwei Wochen beim Bürgeramt anmelden.»",
      },
      {
        id: "b1-anmeldung-q2",
        prompt_uz: "Anmeldung uchun uy egasidan qanday hujjat kerak?",
        options: [
          "Bank hisobvarag‘i",
          "Wohnungsgeberbestätigung",
          "Mehnat shartnomasi",
          "Sug‘urta polisi",
        ],
        correct_answer: "Wohnungsgeberbestätigung",
        explanation_uz:
          "«braucht man den Personalausweis oder Reisepass und die Wohnungsgeberbestätigung vom Vermieter.»",
      },
      {
        id: "b1-anmeldung-q3",
        prompt_uz: "Bürgeramtga borishdan oldin nima qilish tavsiya etiladi?",
        options: [
          "Darhol, navbatsiz borish",
          "Oldindan onlayn Termin olish",
          "Faqat telefon qilish",
          "Hech narsa kerak emas",
        ],
        correct_answer: "Oldindan onlayn Termin olish",
        explanation_uz:
          "«Am besten vereinbart man vorher online einen Termin.»",
      },
      {
        id: "b1-anmeldung-q4",
        prompt_uz: "Ro‘yxatdan o‘tgandan so‘ng nima beriladi?",
        options: [
          "Pasport",
          "Meldebescheinigung",
          "Ish ruxsatnomasi",
          "Haydovchilik guvohnomasi",
        ],
        correct_answer: "Meldebescheinigung",
        explanation_uz:
          "«Nach der Anmeldung bekommt man eine Meldebescheinigung, die man für viele andere Behördengänge braucht.»",
      },
    ],
  },
  {
    id: "hoeren-b2-digital",
    level: "B2",
    title_uz: "17. Raqamli texnologiyalar va media savodxonligi",
    subtitle_uz:
      "B2 tahlil · Digitalisierung, algoritmlar va ma’lumot xavfsizligi",
    duration_label: "0:58",
    videos: [
      {
        youtubeId: "_UNWkf4x3kU",
        title_de:
          "So spricht man über digitale Technologien und ihre Folgen | Deutsch B2 | Ep. 1",
        source_label_uz: "Manba: Deutsch Doppel — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=_UNWkf4x3kU",
        link_label_uz: "YouTube’da ko‘rish →",
      },
      {
        youtubeId: "whxPsewe7Fo",
        title_de:
          "Über Digitalisierung im Alltag sprechen | Deutsch Podcast B1–B2",
        source_label_uz:
          "Manba: Learn German Through Listening — rasmiy YouTube",
        course_url: "https://www.youtube.com/watch?v=whxPsewe7Fo",
        link_label_uz: "YouTube’da ko‘rish →",
      },
      {
        youtubeId: "N547AZpkVk8",
        title_de: "Technologies of the future (2) | Easy German 33",
        source_label_uz:
          "Manba: Easy Languages (Easy German) — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
    ],
    transcript_de:
      "Die fortschreitende Digitalisierung erleichtert zwar unseren Arbeitsalltag, stellt jedoch hohe Anforderungen an den Datenschutz. Da soziale Netzwerke Inhalte mithilfe von Algorithmen filtern, entsteht leicht eine sogenannte Filterblase. Umso wichtiger wird es, Nachrichtenquellen kritisch zu überprüfen, anstatt jede Schlagzeile ungeprüft zu teilen.",
    transcript_uz:
      "Tobora rivojlanayotgan raqamlashtirish kundalik ishimizni yengillashtirsa-da, ma’lumotlarni himoya qilish borasida yuqori talablar qo‘ymoqda. Ijtimoiy tarmoqlar kontentni algoritmlar yordamida saralagani uchun «axborot pufagi» (Filterblase) yuzaga kelishi oson. Shu sababli har bir sarlavhani tekshirmasdan ulashish o‘rniga, yangilik manbalarini tanqidiy tekshirish yanada muhimroq bo‘lib bormoqda.",
    vocab: [
      { de: "die Digitalisierung", uz: "raqamlashtirish" },
      { de: "der Datenschutz", uz: "shaxsiy ma’lumotlar himoyasi" },
      { de: "die Filterblase", uz: "bir yoqlama axborot doirasi (pufak)" },
      { de: "kritisch überprüfen", uz: "tanqidiy tekshirib chiqmoq" },
      { de: "die Schlagzeile", uz: "gazeta / yangilik sarlavhasi" },
      { de: "zwar ..., jedoch ...", uz: "... bo‘lsa-da, biroq ..." },
    ],
    pronunciationTipUz:
      "«Digitalisierung» va «Algorithmen» kabi o‘zlashma so‘zlarda urg‘u oxirgi -ie-/-ith- bo‘g‘inlariga («Di-gi-ta-li-ZIE-rung») tushadi.",
    grammarNotes: [
      {
        patternDe: "erleichtert zwar ..., stellt jedoch ...",
        titleUz: "Muvozanatli qarama-qarshilik: zwar ..., jedoch ...",
        explanationUz:
          "B2 munozara va insholarda ikki tomonni taqqoslash uchun «... to‘g‘ri/yengil bo‘lsa-da, ammo ...» tuzilmasi juda yuqori ball beradi.",
      },
      {
        patternDe: "anstatt ... zu teilen",
        titleUz: "O‘rinbosar harakat: anstatt ... zu + Infinitiv",
        explanationUz:
          "«... qilish o‘rniga» ma’nosini berib, B2 darajadagi argumentatsiyani kuchaytiradi.",
      },
      {
        patternDe: "mithilfe von (+ Dativ)",
        titleUz: "Vosita predlogi",
        explanationUz:
          "«mithilfe» (... yordamida) texnik va ilmiy matnlarda «durch»ga nisbatan aniqroq uslub beradi.",
      },
    ],
    lines: [
      {
        de: "Die fortschreitende Digitalisierung erleichtert zwar unseren Arbeitsalltag, stellt jedoch hohe Anforderungen an den Datenschutz.",
        uz: "Tobora rivojlanayotgan raqamlashtirish kundalik ishimizni yengillashtirsa-da, ma’lumotlarni himoya qilish borasida yuqori talablar qo‘ymoqda.",
      },
      {
        de: "Da soziale Netzwerke Inhalte mithilfe von Algorithmen filtern, entsteht leicht eine sogenannte Filterblase.",
        uz: "Ijtimoiy tarmoqlar kontentni algoritmlar yordamida saralagani uchun «axborot pufagi» yuzaga kelishi oson.",
      },
      {
        de: "Umso wichtiger wird es, Nachrichtenquellen kritisch zu überprüfen, anstatt jede Schlagzeile ungeprüft zu teilen.",
        uz: "Shu sababli har bir sarlavhani tekshirmasdan ulashish o‘rniga, yangilik manbalarini tanqidiy tekshirish yanada muhimroq bo‘lib bormoqda.",
      },
    ],
    questions: [
      {
        id: "b2-dig-q1",
        prompt_uz:
          "Raqamlashtirish bilan birga qaysi sohada yuqori talablar paydo bo‘lmoqda?",
        options: [
          "Qog‘oz arxivlashda",
          "Ma’lumotlarni himoya qilishda (Datenschutz)",
          "Transport jadvalida",
          "Bino ijarasida",
        ],
        correct_answer: "Ma’lumotlarni himoya qilishda (Datenschutz)",
        explanation_uz:
          "«stellt jedoch hohe Anforderungen an den Datenschutz» — shaxsiy ma’lumotlar himoyasiga yuqori talablar qo‘yiladi.",
      },
      {
        id: "b2-dig-q2",
        prompt_uz:
          "«Filterblase» (axborot pufagi) nimaning natijasida paydo bo‘ladi?",
        options: [
          "Internet tezligi pasayishidan",
          "Ijtimoiy tarmoqlar kontentni algoritmlar orqali filtrlashidan",
          "Televideniye ko‘rishdan",
          "Kitob kam o‘qishdan",
        ],
        correct_answer:
          "Ijtimoiy tarmoqlar kontentni algoritmlar orqali filtrlashidan",
        explanation_uz:
          "«Da soziale Netzwerke Inhalte mithilfe von Algorithmen filtern, entsteht leicht eine sogenannte Filterblase.»",
      },
      {
        id: "b2-dig-q3",
        prompt_uz: "Matnda foydalanuvchilarga qanday tavsiya berilgan?",
        options: [
          "Barcha sarlavhalarni darhol ulashish",
          "Yangilik manbalarini tanqidiy tekshirish (kritisch überprüfen)",
          "Internetdan butunlay voz kechish",
          "Faqat bitta blogga ishonish",
        ],
        correct_answer:
          "Yangilik manbalarini tanqidiy tekshirish (kritisch überprüfen)",
        explanation_uz:
          "«Nachrichtenquellen kritisch zu überprüfen, anstatt jede Schlagzeile ungeprüft zu teilen».",
      },
      {
        id: "b2-dig-q4",
        prompt_uz: "«ungeprüft» sifati nimani anglatadi?",
        options: [
          "Sifatli va ishonchli",
          "Tekshirilmagan holda",
          "Rasmiy tasdiqlangan",
          "Qisqa shaklda",
        ],
        correct_answer: "Tekshirilmagan holda",
        explanation_uz:
          "«un-» inkor old qo‘shimchasi + «geprüft» (tekshirilgan) = «tekshirilmagan».",
      },
    ],
  },
  {
    id: "hoeren-b2-arbeitskultur",
    level: "B2",
    title_uz: "18. Germaniyada ish madaniyati va jamoa yig‘ilishi",
    subtitle_uz:
      "B2 kasbiy hayot · Work-Life-Balance, punktiallik va fikr bildirish",
    duration_label: "0:56",
    videos: [
      {
        youtubeId: "g_h1DtGIAfQ",
        title_de: "Do Germans Like to Work? | Easy German 636",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
      {
        youtubeId: "o_XXYrHjDVg",
        title_de: "DW Deutsch lernen | Deutsch im Job | B1 | Dienstbesprechung",
        source_label_uz: "Manba: DW „Deutsch lernen“ — Deutsch im Job",
        course_url: "https://learngerman.dw.com",
        link_label_uz: "DW kasbiy nemis tili →",
      },
      {
        youtubeId: "UlvqYsdfu7Q",
        title_de:
          "Berufliche Perspektiven | Deutsch im Job | B1 | DW Deutsch lernen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — Deutsch im Job",
        course_url: "https://learngerman.dw.com",
        link_label_uz: "DW kasbiy nemis tili →",
      },
    ],
    transcript_de:
      "In vielen deutschen Betrieben gilt Pünktlichkeit nicht bloß als Höflichkeit, sondern als Ausdruck von Verlässlichkeit. Gleichzeitig achten die Beschäftigten stark auf eine klare Trennung zwischen Beruf und Freizeit. Nach Feierabend werden dienstliche Nachrichten selten beantwortet, es sei denn, es liegt ein dringender Notfall vor.",
    transcript_uz:
      "Ko‘plab nemis korxonalarida vaqtida kelish shunchaki odob belgisi emas, balki ishonchlilik ifodasi hisoblanadi. Shu bilan birga, xodimlar ish va bo‘sh vaqtni qat’iy ajratishga katta e’tibor berishadi. Ish vaqti tugagandan (Feierabend) so‘ng xizmat xabarlariga kamdan-kam javob beriladi, agar o‘ta shoshilinch favqulodda holat bo‘lmasa.",
    vocab: [
      { de: "die Pünktlichkeit", uz: "vaqtga rioya qilish / aniqlik" },
      { de: "die Verlässlichkeit", uz: "ishonchlilik / so‘zida turish" },
      {
        de: "der Feierabend",
        uz: "ish kunining tugashi / ishdan keyingi bo‘sh vaqt",
      },
      { de: "dienstlich", uz: "xizmatga oid / rasmiy" },
      { de: "es sei denn", uz: "agar ... bo‘lmasa (istisno)" },
      { de: "der Notfall", uz: "favqulodda holat" },
    ],
    pronunciationTipUz:
      "«Pünktlichkeit»da «ü» qisqa va «ch» yumshoq («pyunkt-lih-kayt»), «Feierabend»da esa «ei» = «ay» deb talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "gilt ... als Ausdruck (+ Nom.)",
        titleUz: "Baholash fe’li: gelten als",
        explanationUz:
          "«gelten als» (... sifatida tan olinmoq / hisoblanmoq) B2 yozma va og‘zaki nutqida fikrni rasmiy ifodalash uchun keng qo‘llanadi.",
      },
      {
        patternDe: "es sei denn, es liegt ein Notfall vor",
        titleUz: "Istisno bog‘lovchisi: es sei denn",
        explanationUz:
          "«... bo‘lmasa / agar istisno tariqasida ...» ma’nosida kelib, verguldan keyin oddiy darak gap tartibi (V2) saqlanishi mumkin.",
      },
      {
        patternDe: "eine klare Trennung zwischen ... und ...",
        titleUz: "Nominal ifoda uslubi",
        explanationUz:
          "«trennen» (ajratmoq) fe’li o‘rniga «auf eine klare Trennung achten» kabi otli birikma yuqori registr beradi.",
      },
    ],
    lines: [
      {
        de: "In vielen deutschen Betrieben gilt Pünktlichkeit nicht bloß als Höflichkeit, sondern als Ausdruck von Verlässlichkeit.",
        uz: "Ko‘plab nemis korxonalarida vaqtida kelish shunchaki odob belgisi emas, balki ishonchlilik ifodasi hisoblanadi.",
      },
      {
        de: "Gleichzeitig achten die Beschäftigten stark auf eine klare Trennung zwischen Beruf und Freizeit.",
        uz: "Shu bilan birga, xodimlar ish va bo‘sh vaqtni qat’iy ajratishga katta e’tibor berishadi.",
      },
      {
        de: "Nach Feierabend werden dienstliche Nachrichten selten beantwortet, es sei denn, es liegt ein dringender Notfall vor.",
        uz: "Ish vaqti tugagandan so‘ng xizmat xabarlariga kamdan-kam javob beriladi, agar o‘ta shoshilinch favqulodda holat bo‘lmasa.",
      },
    ],
    questions: [
      {
        id: "b2-arb-q1",
        prompt_uz:
          "Nemis korxonalarida aniqlik (Pünktlichkeit) qanday baholanadi?",
        options: [
          "Faqat kichik odat sifatida",
          "Ishonchlilikning (Verlässlichkeit) ko‘rinishi sifatida",
          "Ixtiyoriy qoida sifatida",
          "Faqat rahbarlar uchun shart",
        ],
        correct_answer:
          "Ishonchlilikning (Verlässlichkeit) ko‘rinishi sifatida",
        explanation_uz:
          "«gilt Pünktlichkeit nicht bloß als Höflichkeit, sondern als Ausdruck von Verlässlichkeit».",
      },
      {
        id: "b2-arb-q2",
        prompt_uz: "«Feierabend» tushunchasi nimani bildiradi?",
        options: [
          "Bayram kechasi",
          "Ish kunining tugashi va dam olish vaqti",
          "Ish suhbati",
          "Tushlik tanaffusi",
        ],
        correct_answer: "Ish kunining tugashi va dam olish vaqti",
        explanation_uz:
          "«Feierabend» — ish tugagandan keyingi shaxsiy bo‘sh vaqt.",
      },
      {
        id: "b2-arb-q3",
        prompt_uz:
          "Qachon ish vaqtidan keyin xizmat xabarlariga javob berilishi mumkin?",
        options: [
          "Har oqshom soat 22:00 da",
          "Faqat shoshilinch favqulodda holat (Notfall) bo‘lganda",
          "Faqat dushanba kunlari",
          "Hech qachon javob berilmaydi",
        ],
        correct_answer:
          "Faqat shoshilinch favqulodda holat (Notfall) bo‘lganda",
        explanation_uz:
          "«es sei denn, es liegt ein dringender Notfall vor» — faqat favqulodda vaziyatda.",
      },
      {
        id: "b2-arb-q4",
        prompt_uz:
          "Xodimlar ish va bo‘sh vaqt o‘rtasida qanday chegara qo‘yishadi?",
        options: [
          "Ikkalasini aralashtirib yuborishadi",
          "Aniq va qat’iy ajratishga (klare Trennung) e’tibor berishadi",
          "Bo‘sh vaqtda faqat o‘qishadi",
          "Ish joyida uxlashadi",
        ],
        correct_answer:
          "Aniq va qat’iy ajratishga (klare Trennung) e’tibor berishadi",
        explanation_uz:
          "«achten die Beschäftigten stark auf eine klare Trennung zwischen Beruf und Freizeit».",
      },
    ],
  },
  {
    id: "hoeren-c1-philosophie",
    level: "C1",
    title_uz: "19. Falsafa va etika: Abadiy yashash savoli",
    subtitle_uz:
      "C1 akademik munozara · Qadriyatlar, vaqt va axloqiy dilemmalar",
    duration_label: "1:04",
    videos: [
      {
        youtubeId: "E-EvyNaCMcQ",
        title_de: "Your favorite Philosopher | Easy German 193",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
      {
        youtubeId: "NM2wPjGN6Io",
        title_de: "Do You Want to Live Forever? | Easy German 476",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
    ],
    transcript_de:
      "Die Frage nach einem potenziell endlosen Leben berührt grundlegende ethische Prinzipien der Philosophie. Während einige Denker in der Verlängerung der Lebensspanne einen wissenschaftlichen Triumph sehen, geben andere zu bedenken, dass erst die Begrenztheit unserer Zeit menschlichen Entscheidungen Gewicht verleiht. Letztlich misst sich ein erfülltes Dasein nicht an der bloßen Dauer, sondern an der Tiefe der gemachten Erfahrungen.",
    transcript_uz:
      "Potensial cheksiz umr haqidagi savol falsafaning fundamental axloqiy tamoyillariga borib taqaladi. Ba’zi mutafakkirlar umr davomiyligini uzaytirishda ilmiy zafar ko‘rsalar-da, boshqalar aynan vaqtimizning cheklanganligi insoniy qarorlarga qadr-qimmat bag‘ishlashini ta’kidlashadi. Oxir-oqibat mazmunli hayot shunchaki davomiylik bilan emas, balki orttirilgan tajribalarning teranligi bilan o‘lchanadi.",
    vocab: [
      { de: "zu bedenken geben", uz: "mulohaza uchun ta’kidlamoq" },
      { de: "die Begrenztheit", uz: "cheklanganlik" },
      { de: "Gewicht verleihen + Dat.", uz: "vazn / qadr-qimmat bag‘ishlamoq" },
      { de: "das Dasein", uz: "mavjudlik / hayot kechirish" },
      { de: "sich messen an + Dat.", uz: "... bilan o‘lchanmoq" },
      { de: "letztlich", uz: "oxir-oqibat / pirovardida" },
    ],
    pronunciationTipUz:
      "«Philosophie» so‘zida «ph» = «f» («fi-lo-zo-fi»), «Begrenztheit»da esa «z» = «ts» va «h» soqovligiga («be-grentst-hayt») e’tibor bering.",
    grammarNotes: [
      {
        patternDe: "zu bedenken geben, dass ...",
        titleUz: "Ilmiy munozara iborasi (C1)",
        explanationUz:
          "«e’tiroz bildirish yoki muhim jihatni eslatish» uchun «sagen» o‘rniga «zu bedenken geben» ishlatish C1 darajaning muhim belgisidir.",
      },
      {
        patternDe: "nicht an ..., sondern an + Dativ",
        titleUz: "Abstrakt tahlilda «sich messen an»",
        explanationUz:
          "«an» predlogi bu yerda mezonni bildiradi va Dativ kelishigi bilan keladi: «an der Dauer», «an der Tiefe».",
      },
      {
        patternDe: "der gemachten Erfahrungen (Partizipialattribut)",
        titleUz: "Kengaytirilgan aniqlovchi",
        explanationUz:
          "Otlardan oldin sifatdosh qo‘yish («orttirilgan tajribalarning teranligi») akademik C1 matnlarini ixchamlashtiradi.",
      },
    ],
    lines: [
      {
        de: "Die Frage nach einem potenziell endlosen Leben berührt grundlegende ethische Prinzipien der Philosophie.",
        uz: "Potensial cheksiz umr haqidagi savol falsafaning fundamental axloqiy tamoyillariga borib taqaladi.",
      },
      {
        de: "Während einige Denker in der Verlängerung der Lebensspanne einen wissenschaftlichen Triumph sehen, geben andere zu bedenken, dass erst die Begrenztheit unserer Zeit menschlichen Entscheidungen Gewicht verleiht.",
        uz: "Ba’zi mutafakkirlar umr davomiyligini uzaytirishda ilmiy zafar ko‘rsalar-da, boshqalar aynan vaqtimizning cheklanganligi insoniy qarorlarga qadr-qimmat bag‘ishlashini ta’kidlashadi.",
      },
      {
        de: "Letztlich misst sich ein erfülltes Dasein nicht an der bloßen Dauer, sondern an der Tiefe der gemachten Erfahrungen.",
        uz: "Oxir-oqibat mazmunli hayot shunchaki davomiylik bilan emas, balki orttirilgan tajribalarning teranligi bilan o‘lchanadi.",
      },
    ],
    questions: [
      {
        id: "c1-phil-q1",
        prompt_uz:
          "Ba’zi mutafakkirlar nima uchun vaqtning cheklanganligini ijobiy omil deb bilishadi?",
        options: [
          "U odamlarni charchatmagani uchun",
          "Aynan cheklanganlik qarorlarga qadr-qimmat bag‘ishlagani uchun",
          "Ilm-fan rivojlanishini sekinlashtirgani uchun",
          "Falsafani soddalashtirgani uchun",
        ],
        correct_answer:
          "Aynan cheklanganlik qarorlarga qadr-qimmat bag‘ishlagani uchun",
        explanation_uz:
          "«dass erst die Begrenztheit unserer Zeit menschlichen Entscheidungen Gewicht verleiht».",
      },
      {
        id: "c1-phil-q2",
        prompt_uz:
          "Matnga ko‘ra mazmunli hayot (erfülltes Dasein) nima bilan o‘lchanadi?",
        options: [
          "Faqat yashalgan yillar soni bilan",
          "Orttirilgan tajribalarning teranligi bilan",
          "Moddiy boylik hajmi bilan",
          "Texnologik yutuqlar soni bilan",
        ],
        correct_answer: "Orttirilgan tajribalarning teranligi bilan",
        explanation_uz:
          "«misst sich ... nicht an der bloßen Dauer, sondern an der Tiefe der gemachten Erfahrungen».",
      },
      {
        id: "c1-phil-q3",
        prompt_uz:
          "«zu bedenken geben» iborasi kontekstda qanday vazifani bajaradi?",
        options: [
          "Qat’iy buyruq berish",
          "Boshqa muhim jihatni mulohaza uchun eslatish",
          "Raqamlarni sanash",
          "Mavzuni yakunlash",
        ],
        correct_answer: "Boshqa muhim jihatni mulohaza uchun eslatish",
        explanation_uz:
          "Akademik munozarada muqobil nuqtayi nazarni muloyim, ammo asosli tarzda kiritish uchun ishlatiladi.",
      },
      {
        id: "c1-phil-q4",
        prompt_uz: "Boshqa guruh olimlari umrni uzaytirishga qanday qarashadi?",
        options: [
          "Ilmiy zafar (wissenschaftlichen Triumph) sifatida",
          "Mutlaqo imkonsiz narsa sifatida",
          "Axloqiy jinoyat sifatida",
          "E’tiborsiz mavzu sifatida",
        ],
        correct_answer: "Ilmiy zafar (wissenschaftlichen Triumph) sifatida",
        explanation_uz:
          "«Während einige Denker in der Verlängerung der Lebensspanne einen wissenschaftlichen Triumph sehen...»",
      },
    ],
  },
  {
    id: "hoeren-c2-gesellschaft",
    level: "C2",
    title_uz: "20. Shaxsiyat, jamiyat va madaniy identifikatsiya",
    subtitle_uz: "C2 jonli nutq · Idiomatika, o‘zlik va ijtimoiy qarashlar",
    duration_label: "1:08",
    videos: [
      {
        youtubeId: "I9kmYRRG6sM",
        title_de: "Germans Answer 7 Personal Questions | Easy German 547",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
      {
        youtubeId: "cOYJ4BniZnY",
        title_de: "Typical German Idioms | Easy German 94",
        source_label_uz:
          "Manba: Easy Languages (Easy German) — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
    ],
    transcript_de:
      "Kulturelle Identität lässt sich kaum auf einen einzigen Nenner bringen, zumal sich persönliche Wertvorstellungen im Laufe eines Lebens fortlaufend wandeln. Wer zwischen mehreren Sprachräumen aufwächst, schlägt häufig Brücken zwischen scheinbar unvereinbaren Perspektiven. Gerade diese Mehrschichtigkeit eröffnet jenen Spielraum, in dem echtes gegenseitiges Verständnis überhaupt erst gedeihen kann.",
    transcript_uz:
      "Madaniy identifikatsiyani bitta umumiy qolipga solib bo‘lmaydi, boz ustiga insonning shaxsiy qadriyatlari hayot davomida uzluksiz o‘zgarib boradi. Bir nechta til muhitlari o‘rtasida ulg‘aygan inson esa ko‘pincha bir qarashda birlashmaydigandek tuyulgan nuqtayi nazarlar o‘rtasida ko‘prik quradi. Aynan shu ko‘p qatlamlilik chinakam o‘zaro tushunish unib-o‘sadigan maydonni ochib beradi.",
    vocab: [
      {
        de: "auf einen Nenner bringen",
        uz: "umumiy maxrajga / yagona qolipga keltirmoq",
      },
      { de: "zumal", uz: "boz ustiga / ayniqsa shu sababli" },
      {
        de: "die Wertvorstellung",
        uz: "axloqiy va madaniy qadriyatlar tizimi",
      },
      { de: "Brücken schlagen", uz: "ko‘prik qurmoq / bog‘lamoq (majoziy)" },
      { de: "die Mehrschichtigkeit", uz: "ko‘p qatlamlilik / murakkab boylik" },
      { de: "gedeihen", uz: "unib-o‘smoq / rivoj topmoq" },
    ],
    pronunciationTipUz:
      "«Mehrschichtigkeit» so‘zida «eh» cho‘ziq «e:a», ikkita «ch» esa yumshoq «ih» («me:a-shih-tix-kayt») shaklida talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "lässt sich kaum ... bringen",
        titleUz: "Passiv muqobili: sich lassen + Infinitiv",
        explanationUz:
          "C2 nutqda «kann kaum gebracht werden» o‘rniga nafisroq «lässt sich kaum bringen» (keltirib bo‘lmaydi) ishlatiladi.",
      },
      {
        patternDe: "zumal (+ Nebensatz)",
        titleUz: "Kuchaytirilgan sabab bog‘lovchisi: zumal",
        explanationUz:
          "«zumal» («boz ustiga, buning ustiga») avvalgi dalilni yanada mustahkamlaydigan qo‘shimcha sababni kiritadi.",
      },
      {
        patternDe: "jener Spielraum, in dem ... gedeihen kann",
        titleUz: "Ko‘rsatish olmoshi «jener» + Relativsatz",
        explanationUz:
          "«jener/jene/jenes» ko‘rsatish olmoshi yuqori stilistik registrda keyingi nisbiy ergash gapga alohida urg‘u beradi.",
      },
    ],
    lines: [
      {
        de: "Kulturelle Identität lässt sich kaum auf einen einzigen Nenner bringen, zumal sich persönliche Wertvorstellungen im Laufe eines Lebens fortlaufend wandeln.",
        uz: "Madaniy identifikatsiyani bitta umumiy qolipga solib bo‘lmaydi, boz ustiga insonning shaxsiy qadriyatlari hayot davomida uzluksiz o‘zgarib boradi.",
      },
      {
        de: "Wer zwischen mehreren Sprachräumen aufwächst, schlägt häufig Brücken zwischen scheinbar unvereinbaren Perspektiven.",
        uz: "Bir nechta til muhitlari o‘rtasida ulg‘aygan inson esa ko‘pincha bir qarashda birlashmaydigandek tuyulgan nuqtayi nazarlar o‘rtasida ko‘prik quradi.",
      },
      {
        de: "Gerade diese Mehrschichtigkeit eröffnet jenen Spielraum, in dem echtes gegenseitiges Verständnis überhaupt erst gedeihen kann.",
        uz: "Aynan shu ko‘p qatlamlilik chinakam o‘zaro tushunish unib-o‘sadigan maydonni ochib beradi.",
      },
    ],
    questions: [
      {
        id: "c2-ges-q1",
        prompt_uz:
          "«auf einen einzigen Nenner bringen» idiomasining ma’nosi nima?",
        options: [
          "Matematik hisob-kitob qilish",
          "Yagona umumiy ta’rif yoki qolipga keltirish",
          "Bahoni pasaytirish",
          "Hammasini inkor etish",
        ],
        correct_answer: "Yagona umumiy ta’rif yoki qolipga keltirish",
        explanation_uz:
          "«auf einen Nenner bringen» — murakkab narsani bitta soddalashtirilgan umumiy qolipga keltirish degani.",
      },
      {
        id: "c2-ges-q2",
        prompt_uz: "Ko‘p tilli muhitda ulg‘aygan inson qanday rol o‘ynaydi?",
        options: [
          "Tillarni aralashtirib yuboradi",
          "Turli qarashlar o‘rtasida ko‘prik (Brücken schlagen) quradi",
          "Faqat bitta madaniyatni tanlaydi",
          "Muloqotdan qochadi",
        ],
        correct_answer:
          "Turli qarashlar o‘rtasida ko‘prik (Brücken schlagen) quradi",
        explanation_uz:
          "«schlägt häufig Brücken zwischen scheinbar unvereinbaren Perspektiven».",
      },
      {
        id: "c2-ges-q3",
        prompt_uz: "Chinakam o‘zaro tushunish uchun nima imkoniyat yaratadi?",
        options: [
          "Qat’iy bir xillik",
          "Madaniy ko‘p qatlamlilik (Mehrschichtigkeit)",
          "Tarixni unutish",
          "Faqat yozma qoidalar",
        ],
        correct_answer: "Madaniy ko‘p qatlamlilik (Mehrschichtigkeit)",
        explanation_uz:
          "«Gerade diese Mehrschichtigkeit eröffnet jenen Spielraum, in dem echtes gegenseitiges Verständnis überhaupt erst gedeihen kann.»",
      },
      {
        id: "c2-ges-q4",
        prompt_uz: "Insonning shaxsiy qadriyatlari haqida nima deyilgan?",
        options: [
          "Ular tug‘ilgandan o‘zgarmaydi",
          "Hayot davomida uzluksiz o‘zgarib boradi (fortlaufend wandeln)",
          "Faqat yoshlikda shakllanadi",
          "Tashqi muhitga bog‘liq emas",
        ],
        correct_answer:
          "Hayot davomida uzluksiz o‘zgarib boradi (fortlaufend wandeln)",
        explanation_uz:
          "«zumal sich persönliche Wertvorstellungen im Laufe eines Lebens fortlaufend wandeln».",
      },
    ],
  },
  {
    id: "hoeren-c1-politik",
    level: "C1",
    title_uz: "21. Siyosiy tizim va saylovlar: Germaniya misolida",
    subtitle_uz: "C1 akademik tahlil · Davlat tuzilishi va fuqarolik ishtiroki",
    duration_label: "1:02",
    videos: [
      {
        youtubeId: "v-Wf1UoV-wU",
        title_de: "Germany's Political System Explained | Easy German 388",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
    ],
    transcript_de:
      "Das politische System Deutschlands beruht auf dem Prinzip der Gewaltenteilung, wobei Legislative, Exekutive und Judikative einander wechselseitig kontrollieren. Bei der Bundestagswahl entscheiden sich die Wählerinnen und Wähler nicht nur für eine Partei, sondern zugleich über die Zusammensetzung der künftigen Regierungskoalition. Gerade das Prinzip der Verhältniswahl sorgt dafür, dass auch kleinere Parteien parlamentarisch vertreten sein können, sofern sie die Fünf-Prozent-Hürde überwinden.",
    transcript_uz:
      "Germaniyaning siyosiy tizimi hokimiyatlar taqsimoti tamoyiliga asoslanadi: qonun chiqaruvchi, ijro etuvchi va sud hokimiyati bir-birini o‘zaro nazorat qiladi. Bundestag saylovlarida saylovchilar nafaqat bitta partiyani, balki bir vaqtning o‘zida bo‘lajak hukumat koalitsiyasining tarkibini ham belgilaydi. Aynan proporsional saylov tizimi tamoyili, agar besh foizlik to‘siqni yengib o‘tsa, kichikroq partiyalarning ham parlamentda vakil bo‘lishini ta’minlaydi.",
    vocab: [
      {
        de: "die Gewaltenteilung",
        uz: "hokimiyatlar taqsimoti (konstitutsiyaviy tamoyil)",
      },
      { de: "wechselseitig", uz: "o‘zaro / ikki tomonlama" },
      { de: "die Zusammensetzung", uz: "tarkib / tuzilish" },
      { de: "die Verhältniswahl", uz: "proporsional saylov tizimi" },
      {
        de: "parlamentarisch vertreten sein",
        uz: "parlamentda vakillikka ega bo‘lmoq",
      },
      {
        de: "die Fünf-Prozent-Hürde",
        uz: "besh foizlik to‘siq (saylov bosqichi)",
      },
    ],
    pronunciationTipUz:
      "«Gewaltenteilung» so‘zida uchta bo‘g‘inni aniq ajrating: «ge-wal-ten-tai-lung»; «ü» tovushini esa «Fünf-Prozent-Hürde»da lablarni yumaloqlab talaffuz qiling.",
    grammarNotes: [
      {
        patternDe: "wobei ... einander wechselseitig kontrollieren",
        titleUz: "«wobei» bog‘lovchisi (izohlovchi ergash gap)",
        explanationUz:
          "Akademik nemis tilida «wobei» asosiy gapdagi fikrni kengaytirib, qo‘shimcha holat yoki natijani bildiradi — vergul bilan ajratiladi va so‘roq ma’nosi yo‘q.",
      },
      {
        patternDe: "sofern sie die Fünf-Prozent-Hürde überwinden",
        titleUz: "«sofern» — shartli bog‘lovchi (C1 uslubi)",
        explanationUz:
          "«sofern» = «agar ... bo‘lsa» ma’nosida rasmiy shart bildiradi va «wenn»ga qaraganda yuqori registrli matnlarda qo‘llanadi.",
      },
      {
        patternDe:
          "die künftige Regierungskoalition / die parlamentarische Vertretung",
        titleUz: "Nominalisatsiya (Nominalstil)",
        explanationUz:
          "Fe’llardan yasalgan otlar («vertreten» → «die Vertretung») orqali gap ixchamlashtiriladi — bu rasmiy/siyosiy matnlarning o‘ziga xos xususiyati.",
      },
    ],
    lines: [
      {
        de: "Das politische System Deutschlands beruht auf dem Prinzip der Gewaltenteilung, wobei Legislative, Exekutive und Judikative einander wechselseitig kontrollieren.",
        uz: "Germaniyaning siyosiy tizimi hokimiyatlar taqsimoti tamoyiliga asoslanadi: qonun chiqaruvchi, ijro etuvchi va sud hokimiyati bir-birini o‘zaro nazorat qiladi.",
      },
      {
        de: "Bei der Bundestagswahl entscheiden sich die Wählerinnen und Wähler nicht nur für eine Partei, sondern zugleich über die Zusammensetzung der künftigen Regierungskoalition.",
        uz: "Bundestag saylovlarida saylovchilar nafaqat bitta partiyani, balki bir vaqtning o‘zida bo‘lajak hukumat koalitsiyasining tarkibini ham belgilaydi.",
      },
      {
        de: "Gerade das Prinzip der Verhältniswahl sorgt dafür, dass auch kleinere Parteien parlamentarisch vertreten sein können, sofern sie die Fünf-Prozent-Hürde überwinden.",
        uz: "Aynan proporsional saylov tizimi tamoyili, agar besh foizlik to‘siqni yengib o‘tsa, kichikroq partiyalarning ham parlamentda vakil bo‘lishini ta’minlaydi.",
      },
    ],
    questions: [
      {
        id: "c1-pol-q1",
        prompt_uz:
          "Germaniyaning siyosiy tizimi qaysi asosiy tamoyilga asoslanadi?",
        options: [
          "Markazlashgan yagona hokimiyat",
          "Hokimiyatlar taqsimoti (Gewaltenteilung)",
          "Monarxiya tamoyili",
          "Harbiy boshqaruv",
        ],
        correct_answer: "Hokimiyatlar taqsimoti (Gewaltenteilung)",
        explanation_uz:
          "«Das politische System Deutschlands beruht auf dem Prinzip der Gewaltenteilung...»",
      },
      {
        id: "c1-pol-q2",
        prompt_uz: "Bundestag saylovida saylovchilar nimani hal qiladi?",
        options: [
          "Faqat bitta nomzodni",
          "Partiya va bo‘lajak hukumat koalitsiyasi tarkibini",
          "Faqat mahalliy hokimni",
          "Prezidentni to‘g‘ridan-to‘g‘ri",
        ],
        correct_answer: "Partiya va bo‘lajak hukumat koalitsiyasi tarkibini",
        explanation_uz:
          "«entscheiden sich ... nicht nur für eine Partei, sondern zugleich über die Zusammensetzung der künftigen Regierungskoalition».",
      },
      {
        id: "c1-pol-q3",
        prompt_uz:
          "Kichik partiyalar parlamentda vakil bo‘lishi uchun nima talab qilinadi?",
        options: [
          "Hech qanday shart yo‘q",
          "Besh foizlik to‘siqni yengib o‘tish",
          "Faqat poytaxtda faoliyat yuritish",
          "Prezident ruxsati",
        ],
        correct_answer: "Besh foizlik to‘siqni yengib o‘tish",
        explanation_uz: "«sofern sie die Fünf-Prozent-Hürde überwinden».",
      },
      {
        id: "c1-pol-q4",
        prompt_uz: "Matnda qaysi uchta hokimiyat tarmog‘i tilga olingan?",
        options: [
          "Qonun chiqaruvchi, ijro etuvchi, sud",
          "Diniy, harbiy, fuqarolik",
          "Mahalliy, mintaqaviy, milliy",
          "Prezident, bosh vazir, parlament spikeri",
        ],
        correct_answer: "Qonun chiqaruvchi, ijro etuvchi, sud",
        explanation_uz:
          "«Legislative, Exekutive und Judikative einander wechselseitig kontrollieren».",
      },
    ],
  },
  {
    id: "hoeren-c2-buerokratie",
    level: "C2",
    title_uz: "22. Byurokratiya tanqidi: Davlat tizimining murakkabligi",
    subtitle_uz: "C2 ekspert tahlil · Institutsional tanqid va Konjunktiv II",
    duration_label: "1:10",
    videos: [
      {
        youtubeId: "B9EJ_x-RSuY",
        title_de:
          "Why Is German Bureaucracy So Inefficient? (with Ulf Buermeyer) | Easy German Podcast 481",
        source_label_uz: "Manba: Easy German Podcast — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org/podcast",
        link_label_uz: "Easy German podkastlar →",
      },
    ],
    transcript_de:
      "Würde man die deutsche Verwaltung allein an der schieren Anzahl ihrer Formulare bemessen, entstünde rasch der Eindruck hoffnungsloser Überregulierung. Tatsächlich jedoch liegt die eigentliche Ursache der Ineffizienz weniger in der Regelungsdichte selbst als vielmehr in der mangelnden Digitalisierung und der daraus resultierenden Zuständigkeitszersplitterung zwischen Bund, Ländern und Kommunen. Ließe sich diese Zersplitterung überwinden, könnten Verwaltungsvorgänge, die bislang Wochen in Anspruch nehmen, binnen weniger Tage erledigt werden.",
    transcript_uz:
      "Agar germaniya davlat boshqaruvini faqat uning blankalari sonining ko‘pligi bilan o‘lchasak, umidsiz darajadagi haddan tashqari tartibga solish taassuroti tezda paydo bo‘lardi. Biroq aslida samarasizlikning haqiqiy sababi tartibga solish zichligining o‘zida emas, balki ko‘proq raqamlashtirishning yetishmasligida va shundan kelib chiquvchi federatsiya, yerlar va munitsipalitetlar o‘rtasidagi vakolatlarning bo‘linib ketganligida. Agar ushbu bo‘linishni yengib o‘tish imkoni bo‘lsa, hozirgacha haftalab vaqt talab qiladigan boshqaruv jarayonlari bir necha kun ichida bajarilishi mumkin bo‘lar edi.",
    vocab: [
      { de: "bemessen an + Dat.", uz: "...bo‘yicha baholamoq / o‘lchamoq" },
      { de: "die Überregulierung", uz: "ortiqcha tartibga solish" },
      { de: "die Regelungsdichte", uz: "qoidalar zichligi" },
      {
        de: "die Zuständigkeitszersplitterung",
        uz: "vakolatlarning bo‘linib ketishi",
      },
      { de: "binnen + Gen./Dat.", uz: "...ichida (rasmiy vaqt predlogi)" },
      { de: "in Anspruch nehmen", uz: "(vaqt/resurs) talab qilmoq" },
    ],
    pronunciationTipUz:
      "«Zuständigkeitszersplitterung» kabi uzun qo‘shma so‘zlarni bo‘g‘inlab o‘qing: «tsu-shtan-dig-kaits-tser-shplit-te-rung» — har bir qismni alohida urg‘u bilan ajrating.",
    grammarNotes: [
      {
        patternDe: "Würde man ... bemessen, entstünde ...",
        titleUz: "Irreal shart gap — Konjunktiv II",
        explanationUz:
          "C2 darajadagi rasmiy uslubda shart va natija ikkalasi ham «würde» yoki sintetik Konjunktiv II shakli bilan beriladi («entstünde», «könnten», «ließe»).",
      },
      {
        patternDe: "weniger in ..., als vielmehr in ...",
        titleUz: "Qiyosiy inkor tuzilmasi",
        explanationUz:
          "«weniger ... als vielmehr» ikki sababni solishtirib, ikkinchisini asosiy sabab sifatida ajratib ko‘rsatish uchun ishlatiladi — yuqori akademik uslub belgisi.",
      },
      {
        patternDe: "die Zuständigkeitszersplitterung / die Regelungsdichte",
        titleUz: "Murakkab qo‘shma otlar (Komposita)",
        explanationUz:
          "Nemis tilida bir nechta tushunchani bitta uzun qo‘shma otga birlashtirish C2 matnlarining o‘ziga xos ixcham ifoda usulidir.",
      },
    ],
    lines: [
      {
        de: "Würde man die deutsche Verwaltung allein an der schieren Anzahl ihrer Formulare bemessen, entstünde rasch der Eindruck hoffnungsloser Überregulierung.",
        uz: "Agar germaniya davlat boshqaruvini faqat uning blankalari sonining ko‘pligi bilan o‘lchasak, umidsiz darajadagi haddan tashqari tartibga solish taassuroti tezda paydo bo‘lardi.",
      },
      {
        de: "Tatsächlich jedoch liegt die eigentliche Ursache der Ineffizienz weniger in der Regelungsdichte selbst als vielmehr in der mangelnden Digitalisierung und der daraus resultierenden Zuständigkeitszersplitterung zwischen Bund, Ländern und Kommunen.",
        uz: "Biroq aslida samarasizlikning haqiqiy sababi tartibga solish zichligining o‘zida emas, balki ko‘proq raqamlashtirishning yetishmasligida va shundan kelib chiquvchi federatsiya, yerlar va munitsipalitetlar o‘rtasidagi vakolatlarning bo‘linib ketganligida.",
      },
      {
        de: "Ließe sich diese Zersplitterung überwinden, könnten Verwaltungsvorgänge, die bislang Wochen in Anspruch nehmen, binnen weniger Tage erledigt werden.",
        uz: "Agar ushbu bo‘linishni yengib o‘tish imkoni bo‘lsa, hozirgacha haftalab vaqt talab qiladigan boshqaruv jarayonlari bir necha kun ichida bajarilishi mumkin bo‘lar edi.",
      },
    ],
    questions: [
      {
        id: "c2-bur-q1",
        prompt_uz:
          "Matn muallifi byurokratiyaning asosiy muammosi sifatida nimani ko‘rsatadi?",
        options: [
          "Blankalar sonining ko‘pligini",
          "Raqamlashtirish yetishmasligi va vakolatlar bo‘linishini",
          "Amaldorlarning yetishmasligini",
          "Qonunlarning yo‘qligini",
        ],
        correct_answer:
          "Raqamlashtirish yetishmasligi va vakolatlar bo‘linishini",
        explanation_uz:
          "«die eigentliche Ursache der Ineffizienz ... in der mangelnden Digitalisierung und der daraus resultierenden Zuständigkeitszersplitterung».",
      },
      {
        id: "c2-bur-q2",
        prompt_uz:
          "Vakolatlar bo‘linishi qaysi uchta daraja o‘rtasida yuz beradi?",
        options: [
          "Federatsiya, yerlar, munitsipalitetlar",
          "Prezident, hukumat, parlament",
          "Shimol, janub, markaz",
          "Davlat, xususiy, nodavlat sektor",
        ],
        correct_answer: "Federatsiya, yerlar, munitsipalitetlar",
        explanation_uz: "«zwischen Bund, Ländern und Kommunen».",
      },
      {
        id: "c2-bur-q3",
        prompt_uz:
          "Agar bo‘linish yengib o‘tilsa, jarayonlar qancha vaqtda bajarilishi mumkin bo‘lar edi?",
        options: [
          "Bir necha oyda",
          "Bir necha kunda",
          "Bir necha yilda",
          "Darhol, bir soniyada",
        ],
        correct_answer: "Bir necha kunda",
        explanation_uz: "«könnten ... binnen weniger Tage erledigt werden».",
      },
      {
        id: "c2-bur-q4",
        prompt_uz:
          "«Würde man ... bemessen, entstünde ...» jumlasi qanday gap turiga misol bo‘ladi?",
        options: [
          "Haqiqiy shart gap (Real Konditionalsatz)",
          "Irreal shart gap (Konjunktiv II)",
          "Buyruq gap",
          "Savol gap",
        ],
        correct_answer: "Irreal shart gap (Konjunktiv II)",
        explanation_uz:
          "«Würde» + Infinitiv va «entstünde» sintetik Konjunktiv II shakllari — bu haqiqatga mos kelmaydigan, faraziy vaziyatni bildiradi.",
      },
    ],
  },
  {
    id: "hoeren-c1-avlodlar",
    level: "C1",
    title_uz:
      "23. Avlodlar o‘rtasidagi nizo: Germaniyada qadriyatlar to‘qnashuvi",
    subtitle_uz: "C1 bahs uslubi · Qarama-qarshi fikrlarni asoslash",
    duration_label: "0:58",
    videos: [
      {
        youtubeId: "uudiZBTvvQ0",
        title_de:
          "Young Germans vs. Old Germans - What Do They Fight About? | Easy German 619",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
    ],
    transcript_de:
      "Zwischen den Generationen in Deutschland zeichnet sich zunehmend ein Konflikt ab, der weit über bloße Geschmacksfragen hinausgeht. Während die ältere Generation den jüngeren vorwirft, es an Durchhaltevermögen und Pflichtbewusstsein fehlen zu lassen, werfen Jüngere den Älteren vor, an überholten Rollenbildern festzuhalten und den gesellschaftlichen Wandel zu verschlafen. So berechtigt beide Standpunkte im Einzelnen erscheinen mögen, so sehr verkennen sie, dass sich die wirtschaftlichen Rahmenbedingungen von Generation zu Generation grundlegend verändert haben.",
    transcript_uz:
      "Germaniyada avlodlar o‘rtasida, oddiy didiy farqlardan ancha uzoqqa boradigan nizo tobora yaqqolroq ko‘rinmoqda. Katta avlod yoshlarni chidamlilik va mas’uliyat tuyg‘usi yetishmasligida ayblasa, yoshlar kattalarni eskirgan rol qoliplariga yopishib olganlikda va ijtimoiy o‘zgarishlarni payqamay qolganlikda ayblaydi. Ikkala nuqtai nazar ham alohida olinganda qanchalik asosli ko‘rinmasin, ular iqtisodiy sharoitlarning har bir avlodda tubdan o‘zgarganligini e’tiborsiz qoldiradi.",
    vocab: [
      { de: "der Konflikt", uz: "nizo / ziddiyat" },
      {
        de: "das Durchhaltevermögen",
        uz: "chidamlilik / bardoshlilik qobiliyati",
      },
      { de: "das Pflichtbewusstsein", uz: "mas’uliyat (burch) tuyg‘usi" },
      {
        de: "an etwas festhalten",
        uz: "biror narsaga yopishib olmoq (fikr/odatga)",
      },
      { de: "überholt", uz: "eskirgan / zamonga mos kelmaydigan" },
      {
        de: "die Rahmenbedingungen",
        uz: "sharoitlar / asosiy shart-sharoitlar",
      },
    ],
    pronunciationTipUz:
      "«Durchhaltevermögen» uzun qo‘shma so‘zini bo‘g‘inlarga bo‘lib talaffuz qiling: «durch-hal-te-fer-mö-gen»; «ö» tovushida lablarni yumaloq tuting.",
    grammarNotes: [
      {
        patternDe: "So ... wie sehr ...",
        titleUz: "Qiyosiy ustunlik konstruksiyasi (C1 uslubi)",
        explanationUz:
          "«So berechtigt ... erscheinen mögen, so sehr verkennen sie ...» — ikki qarama-qarshi fikrni bir xil darajada kuchli deb tan olib, so‘ng ularning kamchiligini ko‘rsatuvchi rasmiy uslub.",
      },
      {
        patternDe: "den jüngeren vorwerfen, es an ... fehlen zu lassen",
        titleUz: "«vorwerfen» + zu-Infinitiv konstruksiyasi",
        explanationUz:
          "«jemandem vorwerfen, etwas zu tun» — kimnidir biror narsada ayblash, rasmiy nutqda keng qo‘llanadigan fe’l+zu-Infinitiv birikmasi.",
      },
      {
        patternDe: "den gesellschaftlichen Wandel verschlafen",
        titleUz: "Metaforik fe’l qo‘llanishi",
        explanationUz:
          "«verschlafen» (uxlab qolib o‘tkazib yubormoq) bu yerda real ma’noda emas, balki «o‘zgarishga ulgurmaslik» metaforasi sifatida ishlatilgan.",
      },
    ],
    lines: [
      {
        de: "Zwischen den Generationen in Deutschland zeichnet sich zunehmend ein Konflikt ab, der weit über bloße Geschmacksfragen hinausgeht.",
        uz: "Germaniyada avlodlar o‘rtasida, oddiy didiy farqlardan ancha uzoqqa boradigan nizo tobora yaqqolroq ko‘rinmoqda.",
      },
      {
        de: "Während die ältere Generation den jüngeren vorwirft, es an Durchhaltevermögen und Pflichtbewusstsein fehlen zu lassen, werfen Jüngere den Älteren vor, an überholten Rollenbildern festzuhalten.",
        uz: "Katta avlod yoshlarni chidamlilik va mas’uliyat tuyg‘usi yetishmasligida ayblasa, yoshlar kattalarni eskirgan rol qoliplariga yopishib olganlikda ayblaydi.",
      },
      {
        de: "So berechtigt beide Standpunkte im Einzelnen erscheinen mögen, so sehr verkennen sie, dass sich die wirtschaftlichen Rahmenbedingungen von Generation zu Generation grundlegend verändert haben.",
        uz: "Ikkala nuqtai nazar ham alohida olinganda qanchalik asosli ko‘rinmasin, ular iqtisodiy sharoitlarning har bir avlodda tubdan o‘zgarganligini e’tiborsiz qoldiradi.",
      },
    ],
    questions: [
      {
        id: "c1-avl-q1",
        prompt_uz: "Katta avlod yoshlarni nimada ayblaydi?",
        options: [
          "Chidamlilik va mas’uliyat tuyg‘usi yetishmasligida",
          "Haddan tashqari mehnatsevarlikda",
          "Siyosatga qiziqmaslikda",
          "Juda ko‘p pul sarflashda",
        ],
        correct_answer: "Chidamlilik va mas’uliyat tuyg‘usi yetishmasligida",
        explanation_uz:
          "«den jüngeren vorwirft, es an Durchhaltevermögen und Pflichtbewusstsein fehlen zu lassen».",
      },
      {
        id: "c1-avl-q2",
        prompt_uz: "Yoshlar kattalarni nimada ayblaydi?",
        options: [
          "Eskirgan rol qoliplariga yopishib olganlikda",
          "Juda zamonaviy bo‘lishda",
          "Pul ishlamaslikda",
          "Ta’lim olmaslikda",
        ],
        correct_answer: "Eskirgan rol qoliplariga yopishib olganlikda",
        explanation_uz:
          "«werfen Jüngere den Älteren vor, an überholten Rollenbildern festzuhalten».",
      },
      {
        id: "c1-avl-q3",
        prompt_uz:
          "Muallifning fikricha, ikkala tomon ham nimani e’tiborsiz qoldiradi?",
        options: [
          "Iqtisodiy sharoitlarning avlodlar bo‘yicha tubdan o‘zgarganini",
          "Tilning o‘zgarishini",
          "Ob-havo o‘zgarishini",
          "Diniy farqlarni",
        ],
        correct_answer:
          "Iqtisodiy sharoitlarning avlodlar bo‘yicha tubdan o‘zgarganini",
        explanation_uz:
          "«verkennen sie, dass sich die wirtschaftlichen Rahmenbedingungen von Generation zu Generation grundlegend verändert haben».",
      },
      {
        id: "c1-avl-q4",
        prompt_uz:
          "«So berechtigt ... so sehr verkennen sie ...» konstruksiyasi nimani bildiradi?",
        options: [
          "Ikki fikrni teng kuchli deb tan olib, so‘ng kamchiligini ko‘rsatish",
          "Oddiy sanab o‘tish",
          "Savol berish",
          "Buyruq berish",
        ],
        correct_answer:
          "Ikki fikrni teng kuchli deb tan olib, so‘ng kamchiligini ko‘rsatish",
        explanation_uz:
          "Bu qiyosiy-ustunlik (Konzessiv) konstruksiyasi: fikrning kuchini tan olib, keyin uni rad etish.",
      },
    ],
  },
  {
    id: "hoeren-c2-kelajak",
    level: "C2",
    title_uz: "24. 2050-yilga nazar: shahar kelajagi haqida spekulyativ bahs",
    subtitle_uz: "C2 futurologik mulohaza · Faraziy konstruksiyalar",
    duration_label: "1:05",
    videos: [
      {
        youtubeId: "IJZRtbWoa60",
        title_de: "What Berliners Think 2050 Will Look Like | Easy German 448",
        source_label_uz: "Manba: Easy German — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
    ],
    transcript_de:
      "Stellte man Berlinerinnen und Berlinern die Frage, wie sich ihre Stadt bis zum Jahr 2050 entwickeln werde, so fielen die Antworten überraschend unterschiedlich aus. Während die einen auf eine Stadt hofften, in der autonome Fahrzeuge den motorisierten Individualverkehr nahezu vollständig verdrängt hätten, befürchteten andere, dass die fortschreitende Gentrifizierung ganze Kieze ihres ursprünglichen Charakters berauben würde. Interessanterweise waren sich jedoch nahezu alle Befragten darin einig, dass ohne einschneidende politische Weichenstellungen eine lebenswerte Stadt kaum zu verwirklichen sei.",
    transcript_uz:
      "Agar Berlin aholisidan shahar 2050-yilgacha qanday rivojlanishi haqida so‘ralsa, javoblar kutilmaganda xilma-xil bo‘lar edi. Ba’zilar avtonom transport vositalari shaxsiy avtomobil transportini deyarli to‘liq siqib chiqargan shaharga umid bog‘lasa, boshqalari jadal gentrifikatsiya butun mahallalarni o‘zining asl xususiyatidan mahrum qilishidan xavotirda edi. Qiziqarlisi shundaki, deyarli barcha so‘ralganlar keskin siyosiy qarorlarsiz yashash uchun qulay shaharni amalga oshirish qiyinligi haqida bir fikrda edi.",
    vocab: [
      {
        de: "der motorisierte Individualverkehr",
        uz: "shaxsiy avtomobil transporti (rasmiy atama)",
      },
      { de: "verdrängen", uz: "siqib chiqarmoq / o‘rnini egallamoq" },
      {
        de: "die Gentrifizierung",
        uz: "gentrifikatsiya (mahalla qimmatlashuvi)",
      },
      { de: "der Kiez", uz: "shahar mahallasi (Berlin shevasida)" },
      {
        de: "die Weichenstellung",
        uz: "yo‘nalish belgilovchi qaror (metaforik)",
      },
      { de: "lebenswert", uz: "yashash uchun qulay / munosib" },
    ],
    pronunciationTipUz:
      "«Gentrifizierung» so‘zida urg‘u uchinchi bo‘g‘inga tushadi: «gen-tri-fi-TSI-rung»; «Weichenstellung»da «ei» diftongini aniq «ay» deb talaffuz qiling.",
    grammarNotes: [
      {
        patternDe:
          "Stellte man ... die Frage, ..., so fielen die Antworten ...",
        titleUz: "Konjunktiv II — inversiya bilan shart gap (C2 uslubi)",
        explanationUz:
          "«wenn»siz, faqat fe’l inversiyasi orqali yasalgan shart gap («Stellte man» = «Wenn man stellte») — yuqori akademik/adabiy uslubga xos.",
      },
      {
        patternDe:
          "dass die fortschreitende Gentrifizierung ... berauben würde",
        titleUz: "«berauben» + Genitiv boshqaruvi",
        explanationUz:
          "«jemanden/etwas einer Sache berauben» — biror narsani mahrum qilish, Genitiv talab qiluvchi rasmiy fe’l (kundalik nutqda kamdan-kam ishlatiladi).",
      },
      {
        patternDe: "ohne einschneidende politische Weichenstellungen",
        titleUz: "«ohne» + nominalizatsiya (predlogli ixcham ifoda)",
        explanationUz:
          "«ohne» predlogi otlashgan fe’l (Weichenstellung) bilan birga ergash gapni bir so‘z birikmasiga ixchamlashtiradi — C2 matnlarining tipik xususiyati.",
      },
    ],
    lines: [
      {
        de: "Stellte man Berlinerinnen und Berlinern die Frage, wie sich ihre Stadt bis zum Jahr 2050 entwickeln werde, so fielen die Antworten überraschend unterschiedlich aus.",
        uz: "Agar Berlin aholisidan shahar 2050-yilgacha qanday rivojlanishi haqida so‘ralsa, javoblar kutilmaganda xilma-xil bo‘lar edi.",
      },
      {
        de: "Während die einen auf eine Stadt hofften, in der autonome Fahrzeuge den motorisierten Individualverkehr nahezu vollständig verdrängt hätten, befürchteten andere eine fortschreitende Gentrifizierung.",
        uz: "Ba’zilar avtonom transport vositalari shaxsiy avtomobil transportini deyarli to‘liq siqib chiqargan shaharga umid bog‘lasa, boshqalari jadal gentrifikatsiyadan xavotirda edi.",
      },
      {
        de: "Interessanterweise waren sich jedoch nahezu alle Befragten darin einig, dass ohne einschneidende politische Weichenstellungen eine lebenswerte Stadt kaum zu verwirklichen sei.",
        uz: "Qiziqarlisi shundaki, deyarli barcha so‘ralganlar keskin siyosiy qarorlarsiz yashash uchun qulay shaharni amalga oshirish qiyinligi haqida bir fikrda edi.",
      },
    ],
    questions: [
      {
        id: "c2-kel-q1",
        prompt_uz: "Ba’zi so‘ralganlar qanday shaharga umid bog‘laydi?",
        options: [
          "Avtonom transport shaxsiy avtomobillarni siqib chiqargan shahar",
          "Hech qanday transport bo‘lmagan shahar",
          "Faqat velosiped ishlaydigan shahar",
          "Transport umuman yo‘q qishloq",
        ],
        correct_answer:
          "Avtonom transport shaxsiy avtomobillarni siqib chiqargan shahar",
        explanation_uz:
          "«autonome Fahrzeuge den motorisierten Individualverkehr nahezu vollständig verdrängt hätten».",
      },
      {
        id: "c2-kel-q2",
        prompt_uz: "Boshqalar nimadan xavotirda edi?",
        options: [
          "Gentrifikatsiya mahallalarning asl xususiyatini yo‘qotishidan",
          "Shahar aholisi kamayishidan",
          "Iqlim issishidan",
          "Yangi uylar qurilmasligidan",
        ],
        correct_answer:
          "Gentrifikatsiya mahallalarning asl xususiyatini yo‘qotishidan",
        explanation_uz:
          "«befürchteten andere, dass die fortschreitende Gentrifizierung ganze Kieze ihres ursprünglichen Charakters berauben würde».",
      },
      {
        id: "c2-kel-q3",
        prompt_uz: "Deyarli barcha so‘ralganlar nimada bir fikrda edi?",
        options: [
          "Siyosiy qarorlarsiz qulay shaharni qurish qiyinligida",
          "Shahar hech qachon o‘zgarmasligida",
          "Faqat yoshlar fikri muhimligida",
          "Hukumat kerak emasligida",
        ],
        correct_answer: "Siyosiy qarorlarsiz qulay shaharni qurish qiyinligida",
        explanation_uz:
          "«ohne einschneidende politische Weichenstellungen eine lebenswerte Stadt kaum zu verwirklichen sei».",
      },
      {
        id: "c2-kel-q4",
        prompt_uz:
          "«Stellte man ... die Frage» konstruksiyasi qanday gap turi?",
        options: [
          "«wenn»siz inversiya orqali yasalgan shart gap",
          "Oddiy o‘tgan zamon hikoyasi",
          "Buyruq mayli",
          "To‘g‘ridan-to‘g‘ri savol",
        ],
        correct_answer: "«wenn»siz inversiya orqali yasalgan shart gap",
        explanation_uz:
          "Fe’l egadan oldin kelishi (inversiya) «wenn» bog‘lovchisisiz shart ma’nosini beradi — yuqori rasmiy/adabiy uslub belgisi.",
      },
    ],
  },
];
