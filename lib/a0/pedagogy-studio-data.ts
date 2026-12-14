export interface A0PhoneticCombo {
  id: string;
  combo: string;
  ipa: string;
  uzbekSound: string;
  category: "diftong" | "undosh" | "chozish";
  ruleUz: string;
  pitfallUz: string;
  examples: Array<{ de: string; readingUz: string; uz: string }>;
}

export interface A0SoundQuizItem {
  id: string;
  audioWord: string;
  hintUz: string;
  answer: string;
  options: string[];
  tip: string;
}

export interface A0GreetingCard {
  id: string;
  de: string;
  uz: string;
  category: "vaqt" | "rasmiy" | "norasmiy" | "xushmuomalalik";
  registerLabel: string;
  timeHint?: string;
  pronunciationUz: string;
  replyDe: string;
  replyUz: string;
  tipUz: string;
}

export interface A0MiniDialogueLine {
  speaker: string;
  de: string;
  uz: string;
  pronunciationUz: string;
}

export interface A0MiniDialogue {
  id: string;
  titleUz: string;
  subtitleUz: string;
  register: "Rasmiy (Sie)" | "Norasmiy (du)" | "Aralash";
  lines: A0MiniDialogueLine[];
  quizPromptUz: string;
  quizOptions: string[];
  quizCorrectIdx: number;
  quizWhyUz: string;
}

export interface A0GrammarTopic {
  id: string;
  order: number;
  titleUz: string;
  subtitleUz: string;
  badge: string;
  ruleSummaryUz: string;
  formulaRows: Array<{ left: string; middle: string; right: string }>;
  pitfallUz: string;
  examples: Array<{ de: string; uz: string; highlight?: string }>;
}

export interface A0GrammarDrill {
  id: string;
  topicId: string;
  type: "choice" | "fill" | "order";
  promptUz: string;
  sentenceDe?: string;
  options?: string[];
  orderedTokens?: string[];
  correctAnswer: string;
  acceptedAnswers?: string[];
  audioText: string;
  hintUz: string;
  explanationUz: string;
}

export interface A0SectionGrammarRule {
  titleUz: string;
  ruleUz: string;
  formulaUz: string;
  trapUz: string;
  checkQuestionUz: string;
  checkOptions: string[];
  checkCorrectIdx: number;
  checkWhyUz: string;
}

export const A0_PHONETIC_COMBINATIONS: A0PhoneticCombo[] = [
  {
    id: "ei-ai",
    combo: "ei / ai",
    ipa: "/aɪ̯/",
    uzbekSound: "ay",
    category: "diftong",
    ruleUz: "Har doim ‘ay’ deb o‘qiladi: mein (mayn), eins (ayns), Mai (May).",
    pitfallUz: "‘ey’ yoki ‘e-i’ deb alohida o‘qimang! Masalan, ‘klein’ = ‘klayn’.",
    examples: [
      { de: "mein", readingUz: "mayn", uz: "mening" },
      { de: "klein", readingUz: "klayn", uz: "kichik" },
    ],
  },
  {
    id: "ie",
    combo: "ie",
    ipa: "/iː/",
    uzbekSound: "i: (cho‘ziq i)",
    category: "diftong",
    ruleUz: "Bu yerda ‘e’ o‘qilmaydi — faqat cho‘ziq va tiniq ‘i’ aytiladi: hier (hi:r), Bier (bi:r).",
    pitfallUz: "‘ei’ (ay) bilan chalkashtirmang! Eslab qoling: ikkinchi harf qanday aytilsa shu: eI = ay, iE = i.",
    examples: [
      { de: "hier", readingUz: "hi:a", uz: "bu yerda" },
      { de: "die Liebe", readingUz: "di li:be", uz: "sevgi, mehr" },
    ],
  },
  {
    id: "eu-aeu",
    combo: "eu / äu",
    ipa: "/ɔʏ̯/",
    uzbekSound: "oy",
    category: "diftong",
    ruleUz: "Ikkala birikma ham bir xil ‘oy’ tovushini beradi: heute (hoyte), Häuser (hoyzer).",
    pitfallUz: "‘eu’ ni ‘ev’ yoki ‘eyu’ qilmang — ‘Euro’ nemischada ‘Oyro’, ‘Deutsch’ esa ‘Doych’!",
    examples: [
      { de: "Deutsch", readingUz: "Doych", uz: "nemis tili" },
      { de: "die Häuser", readingUz: "di hoyzer", uz: "uylar" },
    ],
  },
  {
    id: "au",
    combo: "au",
    ipa: "/aʊ̯/",
    uzbekSound: "au",
    category: "diftong",
    ruleUz: "Ravon ‘au’ (o‘zbekcha ‘av’ ga yaqin, lekin lablar yumshoqroq): Haus, Frau, blau.",
    pitfallUz: "Inglizcha ‘o’ (August = ogast) deb o‘qimang! Nemischada ‘August’ = ‘August’.",
    examples: [
      { de: "das Haus", readingUz: "das haus", uz: "uy" },
      { de: "die Frau", readingUz: "di frau", uz: "ayol" },
    ],
  },
  {
    id: "sch",
    combo: "sch",
    ipa: "/ʃ/",
    uzbekSound: "sh",
    category: "undosh",
    ruleUz: "Uchta harf bitta tovush beradi — aniq ‘sh’: Schule (shule), Tisch (tish), schön (sho‘n).",
    pitfallUz: "‘s-ch’ deb bo‘lmang. ‘Deutsch’ oxirida t + sh qo‘shilib yumshoq ‘ch’ chiqadi.",
    examples: [
      { de: "die Schule", readingUz: "di shule", uz: "maktab" },
      { de: "der Tisch", readingUz: "der tish", uz: "stol" },
    ],
  },
  {
    id: "ch-ich",
    combo: "ch (yumshoq)",
    ipa: "/ç/",
    uzbekSound: "ih / x‘ (yumshoq)",
    category: "undosh",
    ruleUz: "i, e, ä, ö, ü, ei, eu, l, n, r dan keyin yumshoq ‘ich-Laut’ (mushuk pishqirig‘iga o‘xshash yumshoq ‘h/x’): ich, Milch, Mädchen.",
    pitfallUz: "Qattiq tomoq ‘x’ yoki ‘k’ qilmang! ‘ich’ ni ‘ik’ yoki qattiq ‘ix’ emas, yengil havo bilan ‘ih’ ayting.",
    examples: [
      { de: "ich", readingUz: "ih", uz: "men" },
      { de: "die Milch", readingUz: "di milh", uz: "sut" },
    ],
  },
  {
    id: "ch-ach",
    combo: "ch (qattiq)",
    ipa: "/x/",
    uzbekSound: "x (tomoqdan)",
    category: "undosh",
    ruleUz: "a, o, u, au dan keyin o‘zbekcha ‘x’ kabi talaffuz qilinadi: Buch (bux), Nacht (naxt), kochen (koxen).",
    pitfallUz: "‘ch’ inglizchadagi ‘ch’ (chair) emas! ‘Buch’ hech qachon ‘Buch’ (bich) bo‘lmaydi.",
    examples: [
      { de: "das Buch", readingUz: "das bux", uz: "kitob" },
      { de: "machen", readingUz: "maxen", uz: "qilmoq" },
    ],
  },
  {
    id: "sp-st",
    combo: "sp / st (boshida)",
    ipa: "/ʃp/, /ʃt/",
    uzbekSound: "shp / sht",
    category: "undosh",
    ruleUz: "So‘z yoki o‘zak boshida s harfi p va t oldida ‘sh’ ga aylanadi: Sport (shport), Stadt (shtat), stehen (shte:en).",
    pitfallUz: "‘sport’ yoki ‘student’ emas — ‘Shport’ va ‘Shtudent’! Lekin so‘z o‘rtasi/oxirida ‘st’ odatdagidek ‘st’ qoladi: du bist.",
    examples: [
      { de: "die Stadt", readingUz: "di shtat", uz: "shahar" },
      { de: "sprechen", readingUz: "shprehen", uz: "gapirmoq" },
    ],
  },
  {
    id: "z-tz",
    combo: "z / tz",
    ipa: "/ts/",
    uzbekSound: "ts",
    category: "undosh",
    ruleUz: "z har doim ‘ts’ o‘qiladi (Zug = Tsug, Zeit = Tsayt). Qisqa unlidan keyin tz yoziladi (Katze = Katse, Platz = Plats).",
    pitfallUz: "‘z’ ni hech qachon ‘z’ deb o‘qimang! ‘zwei’ = ‘tsvay’, ‘zehn’ = ‘tse:n’.",
    examples: [
      { de: "zehn", readingUz: "tse:n", uz: "o‘n (10)" },
      { de: "die Katze", readingUz: "di katse", uz: "mushuk" },
    ],
  },
  {
    id: "qu",
    combo: "qu",
    ipa: "/kv/",
    uzbekSound: "kv",
    category: "undosh",
    ruleUz: "‘qu’ birikmasi doimo ‘kv’ bo‘lib o‘qiladi: Quelle (kvelle), Quatsch (kvach).",
    pitfallUz: "‘ku’ yoki ‘kvu’ deb cho‘zmang — tez ‘kv’ ayting.",
    examples: [
      { de: "die Quelle", readingUz: "di kvelle", uz: "manba" },
      { de: "bequem", readingUz: "bekve:m", uz: "qulay" },
    ],
  },
  {
    id: "ng",
    combo: "ng",
    ipa: "/ŋ/",
    uzbekSound: "ng (burundan)",
    category: "undosh",
    ruleUz: "O‘zbekcha ‘ng’ (tong, rang) kabi bitta burun tovushi — oxirida qattiq ‘g’ eshitilmaydi: Wohnung, Zeitung, jung.",
    pitfallUz: "‘WohnunG’ deb oxirida alohida ‘g’ portlatmang.",
    examples: [
      { de: "die Wohnung", readingUz: "di vo:nung", uz: "kvartira" },
      { de: "langsam", readingUz: "langzam", uz: "sekin" },
    ],
  },
  {
    id: "chs",
    combo: "chs",
    ipa: "/ks/",
    uzbekSound: "ks",
    category: "undosh",
    ruleUz: "So‘z o‘zagidagi ‘chs’ birikmasi ‘ks’ o‘qiladi: sechs (zeks), wachsen (vaksen).",
    pitfallUz: "‘6 — sechs’ ni ‘sexsh’ demang — to‘g‘ri talaffuz: ‘zeks’.",
    examples: [
      { de: "sechs", readingUz: "zeks", uz: "olti (6)" },
      { de: "der Fuchs", readingUz: "der fuks", uz: "tulki" },
    ],
  },
  {
    id: "ig-end",
    combo: "-ig (oxiri)",
    ipa: "/ɪç/",
    uzbekSound: "-ix (yumshoq)",
    category: "undosh",
    ruleUz: "So‘z oxiridagi ‘-ig’ qo‘shimchasi yumshoq ‘-ix’ kabi o‘qiladi: zwanzig (tsvantsix), richtig (rixtix), wichtig (vixtix).",
    pitfallUz: "Agar keyin unli qo‘shilsa (‘wichtige’), yana ‘g’ ga qaytadi: ‘vixtige’.",
    examples: [
      { de: "zwanzig", readingUz: "tsvantsix", uz: "yigirma (20)" },
      { de: "richtig", readingUz: "rixtix", uz: "to‘g‘ri" },
    ],
  },
  {
    id: "dehnungs-h",
    combo: "Unli + h",
    ipa: "/ː/",
    uzbekSound: "cho‘ziq unli (h soqov)",
    category: "chozish",
    ruleUz: "Unlidan keyingi ‘h’ talaffuz qilinmaydi — faqat oldingi unlini cho‘zadi: Uhr (u:a), Jahr (ya:a), sehen (ze:en), wohnen (vo:nen).",
    pitfallUz: "‘Uhr’ ni ‘uxr’ yoki ‘uhar’ demang! To‘g‘risi cho‘ziq ‘u:a’.",
    examples: [
      { de: "die Uhr", readingUz: "di u:a", uz: "soat" },
      { de: "wohnen", readingUz: "vo:nen", uz: "yashamoq" },
    ],
  },
];

export const A0_SOUND_QUIZ_ITEMS: A0SoundQuizItem[] = [
  {
    id: "sq-ss",
    audioWord: "Straße",
    hintUz: "Cho‘ziq unlidan keyingi jarangsiz tovush",
    answer: "\u00DF",
    options: ["\u00DF", "ä", "ö", "ü"],
    tip: "‘Straße’ so‘zida cho‘ziq ‘a’ dan keyin Eszett (ß) yoziladi.",
  },
  {
    id: "sq-ae",
    audioWord: "Äpfel",
    hintUz: "Yumshoq ‘e’ tovushini beruvchi umlaut",
    answer: "ä",
    options: ["ö", "ä", "ü", "\u00DF"],
    tip: "‘Apfel’ ko‘plikda ‘Äpfel’ bo‘lib, ‘epfel’ deb o‘qiladi.",
  },
  {
    id: "sq-oe",
    audioWord: "schön",
    hintUz: "Lablarni yumaloqlab ‘o‘’ tovushi",
    answer: "ö",
    options: ["ü", "ä", "ö", "\u00DF"],
    tip: "‘schön’ so‘zida yumshoq ‘ö’ bor.",
  },
  {
    id: "sq-ue",
    audioWord: "grün",
    hintUz: "Ingichka ‘u‘’ umlauti",
    answer: "ü",
    options: ["\u00DF", "ö", "ä", "ü"],
    tip: "‘grün’ da ‘ü’ tovushi lablarni cho‘zib aytiladi.",
  },
  {
    id: "sq-ei",
    audioWord: "mein",
    hintUz: "‘ay’ deb eshitiladigan diftong",
    answer: "ei",
    options: ["ei", "ie", "eu", "au"],
    tip: "‘ei’ har doim ‘ay’ o‘qiladi: mein = mayn.",
  },
  {
    id: "sq-ie",
    audioWord: "hier",
    hintUz: "Cho‘ziq ‘i:’ tovushini beruvchi juftlik",
    answer: "ie",
    options: ["ei", "ie", "eu", "au"],
    tip: "‘ie’ birikmasida ‘e’ o‘qilmaydi, faqat cho‘ziq ‘i’ aytiladi.",
  },
  {
    id: "sq-eu",
    audioWord: "Freund",
    hintUz: "‘oy’ deb eshitiladigan diftong",
    answer: "eu",
    options: ["au", "ei", "eu", "ie"],
    tip: "‘eu’ = ‘oy’ -> Freund = Froynt.",
  },
  {
    id: "sq-aeu",
    audioWord: "Häuser",
    hintUz: "‘Haus’ so‘zining ko‘plikdagi ‘oy’ shakli",
    answer: "äu",
    options: ["äu", "au", "ä", "ü"],
    tip: "Ko‘plikda ‘au’ umlaut olib ‘äu’ (‘oy’) ga aylanadi: Häuser = Hoyzer.",
  },
  {
    id: "sq-sch",
    audioWord: "Schule",
    hintUz: "Aniq ‘sh’ tovushini beruvchi 3 harfli birikma",
    answer: "sch",
    options: ["sch", "ch", "sp", "st"],
    tip: "‘sch’ har doim ‘sh’ deb o‘qiladi: Schule = Shule.",
  },
  {
    id: "sq-ch-ach",
    audioWord: "Buch",
    hintUz: "‘u’ dan keyingi tomoqdan ‘x’ tovushi",
    answer: "ch",
    options: ["sch", "ch", "z", "qu"],
    tip: "a, o, u, au dan keyin ‘ch’ qattiq ‘x’ o‘qiladi: Buch = Bux.",
  },
  {
    id: "sq-st",
    audioWord: "Stadt",
    hintUz: "So‘z boshida ‘sht’ bo‘lib eshitiladi",
    answer: "st",
    options: ["st", "sp", "sch", "tz"],
    tip: "So‘z boshida ‘st’ = ‘sht’: Stadt = Shtat.",
  },
  {
    id: "sq-sp",
    audioWord: "Sport",
    hintUz: "So‘z boshida ‘shp’ bo‘lib eshitiladi",
    answer: "sp",
    options: ["sp", "st", "sch", "z"],
    tip: "So‘z boshida ‘sp’ = ‘shp’: Sport = Shport.",
  },
  {
    id: "sq-v",
    audioWord: "Vater",
    hintUz: "Nemis so‘zlarida ‘f’ deb o‘qiladigan harf",
    answer: "V",
    options: ["V", "W", "Z", "J"],
    tip: "‘Vater’, ‘vier’, ‘viel’ da V harfi ‘f’ kabi o‘qiladi.",
  },
  {
    id: "sq-w",
    audioWord: "Wasser",
    hintUz: "Har doim sof ‘v’ deb o‘qiladigan harf",
    answer: "W",
    options: ["V", "W", "F", "J"],
    tip: "W = ‘v’: Wasser = Vasser, wir = vir.",
  },
  {
    id: "sq-z",
    audioWord: "Zug",
    hintUz: "Doimo ‘ts’ tovushini beradi",
    answer: "Z",
    options: ["S", "Z", "ß", "C"],
    tip: "Nemischada ‘Z’ hech qachon oddiy ‘z’ emas, doim ‘ts’: Zug = Tsug.",
  },
  {
    id: "sq-j",
    audioWord: "Jahr",
    hintUz: "‘y’ deb o‘qiladigan harf",
    answer: "J",
    options: ["Y", "J", "I", "G"],
    tip: "‘J’ harfi o‘zbekcha ‘y’ kabi aytiladi: Jahr = Ya:a.",
  },
];

export const A0_GREETING_CARDS: A0GreetingCard[] = [
  {
    id: "gr-hallo",
    de: "Hallo!",
    uz: "Salom!",
    category: "norasmiy",
    registerLabel: "Norasmiy · Universal",
    timeHint: "Istalgan vaqt",
    pronunciationUz: "‘ha-lo’ — yengil ‘h’ bilan",
    replyDe: "Hallo! Wie geht’s?",
    replyUz: "Salom! Qalaysan?",
    tipUz: "Do‘stlar, hamkasblar va do‘konlarda eng ko‘p ishlatiladi.",
  },
  {
    id: "gr-morgen",
    de: "Guten Morgen!",
    uz: "Xayrli tong!",
    category: "vaqt",
    registerLabel: "Rasmiy va norasmiy",
    timeHint: "06:00 – 10:30",
    pronunciationUz: "‘gu-ten mor-gen’",
    replyDe: "Guten Morgen! Gut geschlafen?",
    replyUz: "Xayrli tong! Yaxshi uxladingizmi?",
    tipUz: "Ertalab soat 10–11 gacha ishlatiladi.",
  },
  {
    id: "gr-tag",
    de: "Guten Tag!",
    uz: "Xayrli kun! / Assalomu alaykum!",
    category: "vaqt",
    registerLabel: "Rasmiy (Sie)",
    timeHint: "10:30 – 18:00",
    pronunciationUz: "‘gu-ten tak’ — oxirida ‘k’",
    replyDe: "Guten Tag! Kann ich Ihnen helfen?",
    replyUz: "Xayrli kun! Sizga yordam bera olamanmi?",
    tipUz: "O‘qituvchi, shifokor, bank yoki notanish katta insonlarga eng xavfsiz murojaat.",
  },
  {
    id: "gr-abend",
    de: "Guten Abend!",
    uz: "Xayrli kech!",
    category: "vaqt",
    registerLabel: "Rasmiy va norasmiy",
    timeHint: "18:00 – 22:00",
    pronunciationUz: "‘gu-ten a-bent’ — oxirida ‘t’",
    replyDe: "Guten Abend! Schön, dass Sie da sind.",
    replyUz: "Xayrli kech! Kelganingizdan xursandman.",
    tipUz: "Kechki uchrashuvlarda aytiladi.",
  },
  {
    id: "gr-nacht",
    de: "Gute Nacht!",
    uz: "Xayrli tun!",
    category: "vaqt",
    registerLabel: "Faqat xayrlashish",
    timeHint: "Uyqudan oldin",
    pronunciationUz: "‘gu-te naxt’ — ‘ch’ = x",
    replyDe: "Gute Nacht! Schlaf gut!",
    replyUz: "Xayrli tun! Yaxshi uxla!",
    tipUz: "EHTIYOT BO‘LING: Bu salom emas! Kechqurun ko‘rishganda ‘Guten Abend’, uxlashga ketayotganda ‘Gute Nacht’ deyiladi.",
  },
  {
    id: "gr-regional",
    de: "Servus! / Moin! / Grüß Gott!",
    uz: "Salom! (hududiy)",
    category: "norasmiy",
    registerLabel: "Hududiy salomlar",
    timeHint: "Germaniya / Avstriya",
    pronunciationUz: "‘zer-vus’ / ‘moyn’ / ‘gryus got’",
    replyDe: "Servus! Alles klar?",
    replyUz: "Salom! Hammasi joyidami?",
    tipUz: "Shimolda ‘Moin!’, Bavariya va Avstriyada ‘Grüß Gott!’ (rasmiy) yoki ‘Servus!’ (do‘stona) eshitasiz.",
  },
  {
    id: "gr-wie-ihnen",
    de: "Wie geht es Ihnen?",
    uz: "Ishlaringiz qalay? (Sizga)",
    category: "rasmiy",
    registerLabel: "Rasmiy (Sie)",
    pronunciationUz: "‘vi get es i:-nen’ — ‘Ih’ cho‘ziq ‘i’",
    replyDe: "Danke, mir geht es gut. Und Ihnen?",
    replyUz: "Rahmat, yaxshiman. O‘zingiz-chi?",
    tipUz: "‘Ihnen’ har doim katta harf bilan yoziladi va hurmatli murojaatdir.",
  },
  {
    id: "gr-wie-dir",
    de: "Wie geht’s? / Wie geht es dir?",
    uz: "Ishlaring qalay?",
    category: "norasmiy",
    registerLabel: "Norasmiy (du)",
    pronunciationUz: "‘vi gets’ / ‘vi get es dir’",
    replyDe: "Super, danke! Und dir?",
    replyUz: "Zo‘r, rahmat! O‘zing-chi?",
    tipUz: "‘geht’s’ = ‘geht es’ ning qisqarmasi — jonli nutqda juda ko‘p ishlatiladi.",
  },
  {
    id: "gr-sehr-gut",
    de: "Danke, sehr gut!",
    uz: "Rahmat, juda yaxshi!",
    category: "norasmiy",
    registerLabel: "Universal javob",
    pronunciationUz: "‘dan-ke, zer gut’",
    replyDe: "Das freut mich!",
    replyUz: "Bundan xursandman!",
    tipUz: "‘sehr’ = juda. Unutmang: nemischa ‘s’ unli oldida ‘z’ o‘qiladi.",
  },
  {
    id: "gr-es-geht",
    de: "Es geht. / Nicht so gut.",
    uz: "Bo‘ladi. / Unchalik yaxshi emas.",
    category: "norasmiy",
    registerLabel: "Universal javob",
    pronunciationUz: "‘es get’ / ‘niht zo gut’",
    replyDe: "Oh, warum denn? Gute Besserung!",
    replyUz: "Voy, nega? Tezroq tuzalib keting!",
    tipUz: "Kayfiyat o‘rtacha bo‘lganda ‘Es geht’ (yomon emas) ishlatiladi.",
  },
  {
    id: "gr-wiedersehen",
    de: "Auf Wiedersehen!",
    uz: "Ko‘rishguncha! (rasmiy)",
    category: "rasmiy",
    registerLabel: "Rasmiy xayrlashish",
    pronunciationUz: "‘auf vi-der-ze:-en’",
    replyDe: "Auf Wiedersehen, schönen Tag noch!",
    replyUz: "Ko‘rishguncha, kuningiz xayrli o‘tsin!",
    tipUz: "Ofis, do‘kon yoki dars tugaganda katta yoshdagilar bilan ishlatiladi. Telefonda esa ‘Auf Wiederhören!’ deyiladi.",
  },
  {
    id: "gr-tschuess",
    de: "Tschüss! / Bis bald!",
    uz: "Xayr! / Tez orada ko‘rishguncha!",
    category: "norasmiy",
    registerLabel: "Norasmiy xayrlashish",
    pronunciationUz: "‘chyus’ / ‘bis balt’",
    replyDe: "Tschüss, bis morgen!",
    replyUz: "Xayr, ertagacha!",
    tipUz: "Do‘stlar bilan xayrlashishda eng tabiiy variantlar: ‘Bis später’ (keyinroq ko‘rishguncha), ‘Bis morgen’ (ertagacha).",
  },
  {
    id: "gr-danke",
    de: "Vielen Dank! / Danke schön!",
    uz: "Katta rahmat!",
    category: "xushmuomalalik",
    registerLabel: "Minnatdorchilik",
    pronunciationUz: "‘fi-len dank’ / ‘dan-ke sho‘n’",
    replyDe: "Bitte schön! / Gern geschehen!",
    replyUz: "Arzimaydi! / Jonim bilan!",
    tipUz: "‘Vielen’ = ‘fi:len’ (V = f!). ‘Herzlichen Dank!’ yanada samimiyroq minnatdorchilik.",
  },
  {
    id: "gr-bitte",
    de: "Bitte schön!",
    uz: "Iltimos / Marhamat / Arzimaydi",
    category: "xushmuomalalik",
    registerLabel: "Ko‘p ma’noli kalit so‘z",
    pronunciationUz: "‘bi-te sho‘n’",
    replyDe: "Vielen Dank!",
    replyUz: "Katta rahmat!",
    tipUz: "‘Bitte’ ning 3 ta vazifasi bor: 1) Iltimos so‘raganda; 2) Narsa uzatganda (Marhamat); 3) Rahmatga javoban (Arzimaydi).",
  },
  {
    id: "gr-entschuldigung",
    de: "Entschuldigung! / Verzeihung!",
    uz: "Kechirasiz!",
    category: "xushmuomalalik",
    registerLabel: "Kechirim va e’tibor tortish",
    pronunciationUz: "‘ent-shul-di-gung’ / ‘fer-tsay-ung’",
    replyDe: "Kein Problem! Macht nichts.",
    replyUz: "Muammo yo‘q! Hechqisi yo‘q.",
    tipUz: "Ko‘chada yo‘l so‘rashdan oldin yoki birovga urilib ketganda ‘Entschuldigung, ...’ bilan boshlash juda odobli.",
  },
  {
    id: "gr-langsam",
    de: "Sprechen Sie bitte etwas langsamer?",
    uz: "Iltimos, biroz sekinroq gapira olasizmi?",
    category: "rasmiy",
    registerLabel: "A0 o‘quvchisi najoti",
    pronunciationUz: "‘shpre-hen zi bi-te et-vas lang-za-ma’",
    replyDe: "Natürlich, kein Problem! Verstehen Sie mich jetzt?",
    replyUz: "Albatta, muammo yo‘q! Hozir tushunyapsizmi?",
    tipUz: "Germaniyada yashashning eng zarur iborasi! Shuningdek: ‘Noch einmal, bitte’ = Yana bir marta, iltimos.",
  },
  {
    id: "gr-freut-mich",
    de: "Freut mich! / Sehr erfreut!",
    uz: "Tanishganimdan xursandman!",
    category: "rasmiy",
    registerLabel: "Tanishishda",
    pronunciationUz: "‘froyt mih’ — ‘eu’ = oy",
    replyDe: "Mich freut es auch!",
    replyUz: "Men ham xursandman!",
    tipUz: "Birinchi bor tanishganda ism aytilgandan so‘ng darhol aytiladi.",
  },
  {
    id: "gr-schoenes-we",
    de: "Schönes Wochenende!",
    uz: "Dam olish kunlaringiz yaxshi o‘tsin!",
    category: "xushmuomalalik",
    registerLabel: "Juma xayrlashuvi",
    pronunciationUz: "‘sho‘-nes vo-xen-en-de’",
    replyDe: "Danke, gleichfalls! / Ihnen auch!",
    replyUz: "Rahmat, sizga ham!",
    tipUz: "‘Gleichfalls!’ (glayhfals) = ‘Sizga ham shuni tilayman!’ — o‘ta foydali qisqa javob.",
  },
];

export const A0_MINI_DIALOGUES: A0MiniDialogue[] = [
  {
    id: "dlg-course-first-day",
    titleUz: "1. Kursda birinchi kun (Rasmiy)",
    subtitleUz: "O‘qituvchi va yangi talaba o‘rtasida tanishuv",
    register: "Rasmiy (Sie)",
    lines: [
      {
        speaker: "Frau Klein",
        de: "Guten Tag! Ich heiße Anna Klein. Wie heißen Sie?",
        uz: "Xayrli kun! Mening ismim Anna Klayn. Sizning ismingiz nima?",
        pronunciationUz: "Guten Tak! Ih hay-se Anna Klayn. Vi hay-sen Zi?",
      },
      {
        speaker: "Jasur",
        de: "Guten Tag, Frau Klein! Ich bin Jasur. Freut mich!",
        uz: "Xayrli kun, Klayn xonim! Men Jasurman. Tanishganimdan xursandman!",
        pronunciationUz: "Guten Tak, Frau Klayn! Ih bin Jasur. Froyt mih!",
      },
      {
        speaker: "Frau Klein",
        de: "Freut mich auch, Jasur! Woher kommen Sie?",
        uz: "Men ham xursandman, Jasur! Qayerdansiz?",
        pronunciationUz: "Froyt mih aux, Jasur! Vo-her komen Zi?",
      },
      {
        speaker: "Jasur",
        de: "Ich komme aus Usbekistan, aus Taschkent.",
        uz: "Men O‘zbekistondanman, Toshkentdan.",
        pronunciationUz: "Ih kome aus Usbekistan, aus Tashkent.",
      },
    ],
    quizPromptUz: "Frau Klein ‘Wie geht es Ihnen?’ desa, rasmiy to‘g‘ri javob qaysi?",
    quizOptions: [
      "Danke, gut. Und Ihnen?",
      "Tschüss, bis morgen!",
      "Gute Nacht!",
    ],
    quizCorrectIdx: 0,
    quizWhyUz: "‘Ihnen’ bilan so‘ralganda hurmat yuzasidan ‘Und Ihnen?’ (Sizniki-chi?) deb qaytariladi.",
  },
  {
    id: "dlg-friends",
    titleUz: "2. Do‘stona salomlashuv (Norasmiy)",
    subtitleUz: "Tengdosh talabalar uchrashuvi",
    register: "Norasmiy (du)",
    lines: [
      {
        speaker: "Lukas",
        de: "Hallo Madina! Wie geht’s dir heute?",
        uz: "Salom Madina! Bugun ishlaring qalay?",
        pronunciationUz: "Ha-lo Madina! Vi gets dir hoy-te?",
      },
      {
        speaker: "Madina",
        de: "Hi Lukas! Danke, sehr gut. Und dir?",
        uz: "Salom Lukas! Rahmat, juda yaxshi. O‘zing-chi?",
        pronunciationUz: "Hay Lukas! Dan-ke, zer gut. Unt dir?",
      },
      {
        speaker: "Lukas",
        de: "Auch gut! Lernst du jetzt Deutsch?",
        uz: "Menda ham yaxshi! Hozir nemis tili o‘rganyapsanmi?",
        pronunciationUz: "Aux gut! Lernst du yetst Doych?",
      },
      {
        speaker: "Madina",
        de: "Ja, jeden Tag zwanzig Minuten. Bis später!",
        uz: "Ha, har kuni 20 daqiqa. Keyinroq ko‘rishguncha!",
        pronunciationUz: "Ya, ye-den tak tsvantsix mi-nu-ten. Bis shpe-ta!",
      },
    ],
    quizPromptUz: "Do‘stingiz bilan kechki payt xayrlashib uyga uxlagani ketayotganda nima deysiz?",
    quizOptions: [
      "Guten Tag!",
      "Gute Nacht, schlaf gut!",
      "Wie heißen Sie?",
    ],
    quizCorrectIdx: 1,
    quizWhyUz: "Uxlashdan oldin ‘Gute Nacht’ ishlatiladi, kunduzi salomlashishda ‘Guten Tag’.",
  },
  {
    id: "dlg-cafe",
    titleUz: "3. Kafeda buyurtma berish",
    subtitleUz: "Ichimlik so‘rash va hisob to‘lash",
    register: "Rasmiy (Sie)",
    lines: [
      {
        speaker: "Kellner",
        de: "Guten Morgen! Was möchten Sie trinken?",
        uz: "Xayrli tong! Nima ichishni xohlaysiz?",
        pronunciationUz: "Guten Morgen! Vas mo‘h-ten Zi trin-ken?",
      },
      {
        speaker: "Dilnoza",
        de: "Ich möchte einen Kaffee und ein Wasser, bitte.",
        uz: "Men bitta qahva va bitta suv xohlayman, iltimos.",
        pronunciationUz: "Ih mo‘h-te ay-nen Kafe unt ayn Vasser, bi-te.",
      },
      {
        speaker: "Kellner",
        de: "Hier bitte schön! Das macht vier Euro fünfzig.",
        uz: "Marhamat! Hammasi to‘rt yevro ellik sent bo‘ldi.",
        pronunciationUz: "Hi:a bi-te sho‘n! Das maxt fi:a Oyro fyunftsix.",
      },
      {
        speaker: "Dilnoza",
        de: "Vielen Dank! Auf Wiedersehen!",
        uz: "Katta rahmat! Ko‘rishguncha!",
        pronunciationUz: "Fi-len dank! Auf Vi-der-ze:-en!",
      },
    ],
    quizPromptUz: "Ofitsiant narsani uzatib ‘Hier bitte schön!’ desa, nima deb javob berasiz?",
    quizOptions: ["Entschuldigung!", "Vielen Dank!", "Nein, kein Problem!"],
    quizCorrectIdx: 1,
    quizWhyUz: "Xizmat va buyurtma uzatilganda ‘Vielen Dank!’ (Katta rahmat!) deyish odatiy odob.",
  },
  {
    id: "dlg-not-understand",
    titleUz: "4. Tushunmay qolganda sekinroq so‘rash",
    subtitleUz: "Yangi o‘quvchi uchun eng kerakli muloqot",
    register: "Rasmiy (Sie)",
    lines: [
      {
        speaker: "O‘quvchi",
        de: "Entschuldigung, ich lerne erst Deutsch. Ich verstehe das nicht.",
        uz: "Kechirasiz, men nemis tilini endi o‘rganyapman. Buni tushunmadim.",
        pronunciationUz: "Ent-shul-di-gung, ih lerne erst Doych. Ih fersh-te-e das niht.",
      },
      {
        speaker: "Mahalliy",
        de: "Kein Problem! Soll ich langsamer sprechen?",
        uz: "Muammo yo‘q! Sekinroq gapiraymi?",
        pronunciationUz: "Kayn Problem! Zol ih lang-za-ma shprehen?",
      },
      {
        speaker: "O‘quvchi",
        de: "Ja, bitte! Noch einmal, bitte.",
        uz: "Ha, iltimos! Yana bir marta, iltimos.",
        pronunciationUz: "Ya, bi-te! Nox ayn-mal, bi-te.",
      },
      {
        speaker: "Mahalliy",
        de: "Gerne! Alles klar?",
        uz: "Bajonidil! Hammasi tushunarlimi?",
        pronunciationUz: "Ger-ne! Alles klar?",
      },
    ],
    quizPromptUz: "Kimdir sizdan kechirim so‘rab ‘Entschuldigung!’ desa, muloyim javob qaysi?",
    quizOptions: ["Kein Problem!", "Gute Nacht!", "Ich komme aus Taschkent."],
    quizCorrectIdx: 0,
    quizWhyUz: "‘Kein Problem!’ (Muammo yo‘q!) — kechirimga eng tabiiy va do‘stona javob.",
  },
  {
    id: "dlg-address-way",
    titleUz: "5. Bekat va yo‘l so‘rash",
    subtitleUz: "Ko‘chada xushmuomala murojaat",
    register: "Rasmiy (Sie)",
    lines: [
      {
        speaker: "Sardor",
        de: "Entschuldigung, wo ist hier die U-Bahn?",
        uz: "Kechirasiz, bu yerda metro qayerda?",
        pronunciationUz: "Ent-shul-di-gung, vo ist hi:a di U-Ban?",
      },
      {
        speaker: "Passantin",
        de: "Gehen Sie hier links und dann geradeaus.",
        uz: "Bu yerdan chapga va keyin to‘g‘riga yuring.",
        pronunciationUz: "Ge:-en Zi hi:a links unt dan ge-ra-de-aus.",
      },
      {
        speaker: "Sardor",
        de: "Ist es weit?",
        uz: "Uzoqmi?",
        pronunciationUz: "Ist es vayt?",
      },
      {
        speaker: "Passantin",
        de: "Nein, sehr nah — nur drei Minuten.",
        uz: "Yo‘q, juda yaqin — bor-yo‘g‘i uch daqiqa.",
        pronunciationUz: "Nayn, zer na — nur dray mi-nu-ten.",
      },
    ],
    quizPromptUz: "‘Qayerda?’ savoli nemis tilida qaysi W-so‘z bilan beriladi?",
    quizOptions: ["Woher?", "Wohin?", "Wo?"],
    quizCorrectIdx: 2,
    quizWhyUz: "Wo? = qayerda (joy), Woher? = qayerdan (kelib chiqish), Wohin? = qayerga (yo‘nalish).",
  },
  {
    id: "dlg-weekend",
    titleUz: "6. Juma kuni xayrlashish",
    subtitleUz: "Ish yoki kurs oxiridagi odobli suhbat",
    register: "Aralash",
    lines: [
      {
        speaker: "Kollege",
        de: "So, für heute ist Schluss! Schönes Wochenende!",
        uz: "Xo‘sh, buguncha tamom! Dam olish kunlaringiz yaxshi o‘tsin!",
        pronunciationUz: "Zo, fyur hoy-te ist Shlus! Sho‘-nes Vo-xen-en-de!",
      },
      {
        speaker: "Nilufar",
        de: "Vielen Dank, gleichfalls! Bis Montag!",
        uz: "Katta rahmat, sizga ham! Dushanbagacha!",
        pronunciationUz: "Fi-len dank, glayh-fals! Bis Mon-tak!",
      },
      {
        speaker: "Kollege",
        de: "Bis Montag! Mach’s gut!",
        uz: "Dushanbagacha! Omon bo‘l!",
        pronunciationUz: "Bis Mon-tak! Maxs gut!",
      },
    ],
    quizPromptUz: "Kimdir ‘Schönes Wochenende!’ desa, ‘Sizga ham!’ deyish uchun qaysi so‘z ishlatiladi?",
    quizOptions: ["Gleichfalls!", "Vielleicht!", "Entschuldigung!"],
    quizCorrectIdx: 0,
    quizWhyUz: "‘Gleichfalls!’ (glayhfals) = ‘Sizga ham shuni tilayman!’",
  },
];

export const A0_GRAMMAR_TOPICS: A0GrammarTopic[] = [
  {
    id: "gram-articles",
    order: 1,
    titleUz: "Artikllar: der / die / das + Ko‘plik die (Pl.)",
    subtitleUz: "Har bir nemis oti katta harf va jins bilan yoziladi",
    badge: "Jins va ko‘plik",
    ruleSummaryUz:
      "Nemis tilida 3 ta jins bor: erkak jinsi (der ■), ayol jinsi (die ▲), o‘rta jins (das ●). Ko‘plikda esa jinsidan qat’i nazar HAMMA otlar ‘die’ oladi!",
    formulaRows: [
      { left: "der ■ (Maskulin)", middle: "der Apfel, der Tisch, der Tag", right: "-er, -or, -ling, kunlar" },
      { left: "die ▲ (Feminin)", middle: "die Frau, die Wohnung, die Blume", right: "-ung, -heit, -keit, -ie, -e" },
      { left: "das ● (Neutrum)", middle: "das Buch, das Haus, das Mädchen", right: "-chen, -lein, -ment, ranglar" },
      { left: "die (Pl.) Ko‘plik", middle: "die Äpfel, die Bücher, die Kinder", right: "Barcha otlar ko‘plikda = die!" },
    ],
    pitfallUz:
      "O‘zbek tilida jins va artikl yo‘q, shuning uchun ‘das Mädchen’ (qiz bola) nega ‘das’ ekaniga hayron bo‘lmang: ‘-chen’ kichraytirish qo‘shimchasi HAR DOIM ‘das’ beradi. Shuningdek ‘die Äpfel’ ayol jinsi emas — ko‘plik!",
    examples: [
      { de: "Der Apfel ist rot.", uz: "Olma qizil. (birlik · der)", highlight: "Der" },
      { de: "Die Äpfel sind süß.", uz: "Olmalar shirin. (ko‘plik · die Pl.)", highlight: "Die" },
      { de: "Das Mädchen liest ein Buch.", uz: "Qizcha kitob o‘qiyapti.", highlight: "Das" },
    ],
  },
  {
    id: "gram-indefinite",
    order: 2,
    titleUz: "Noaniq artikl (ein / eine) va inkor (kein / keine)",
    subtitleUz: "Birinchi bor tilga olingan otlar va miqdor yo‘qligi",
    badge: "ein · eine · kein",
    ruleSummaryUz:
      "Narsa noma’lum bo‘lsa ‘ein/eine’ ishlatiladi (ko‘plikda noaniq artikl bo‘lmaydi!). Yo‘qlikni bildirish uchun ‘kein/keine’ ishlatiladi.",
    formulaRows: [
      { left: "der ■", middle: "ein Tisch / kein Tisch", right: "Bir stol / stol yo‘q" },
      { left: "das ●", middle: "ein Buch / kein Buch", right: "Bir kitob / kitob yo‘q" },
      { left: "die ▲", middle: "eine Tasche / keine Tasche", right: "Bir sumka / sumka yo‘q" },
      { left: "Ko‘plik (Pl.)", middle: "— Bücher / keine Bücher", right: "Ko‘plikda ‘ein’ yo‘q, faqat ‘keine’!" },
    ],
    pitfallUz:
      "Ko‘plikda ‘eine Bücher’ demang! Ko‘plikda noaniq artikl tushib qoladi (‘Das sind Bücher’), inkorida esa ‘keine’ qo‘yiladi (‘Das sind keine Bücher’).",
    examples: [
      { de: "Das ist ein Buch.", uz: "Bu bitta kitob. (das -> ein)" },
      { de: "Das ist eine Lampe.", uz: "Bu bitta chiroq. (die -> eine)" },
      { de: "Ich habe keine Zeit.", uz: "Mening vaqtim yo‘q. (die Zeit -> keine)" },
    ],
  },
  {
    id: "gram-pronouns",
    order: 3,
    titleUz: "Shaxs olmoshlari (ich, du, er, sie, es, wir, ihr, sie, Sie)",
    subtitleUz: "Uchta ‘sie’ orasidagi farqni bir umrga tushunish",
    badge: "Olmoshlar",
    ruleSummaryUz:
      "Nemis tilida shaxs olmoshlari fe’l oxirini belgilaydi. Diqqat: ‘sie’ (u — ayol), ‘sie’ (ular) va katta ‘Sie’ (Siz — rasmiy) fe’l shaklidan ajratiladi!",
    formulaRows: [
      { left: "Birlik", middle: "ich (men) · du (sen)", right: "er (u-erkak), sie (u-ayol), es (u-o‘rta)" },
      { left: "Ko‘plik", middle: "wir (biz) · ihr (sizlar)", right: "sie (ular)" },
      { left: "Rasmiy", middle: "Sie (Siz — bitta ham, ko‘p ham)", right: "DOIMO katta S bilan yoziladi!" },
    ],
    pitfallUz:
      "‘sie ist’ = u (ayol) ...dir, ‘sie sind’ = ular ...dir, ‘Sie sind’ = Siz ...siz. Fe’lga (‘ist’ vs ‘sind’) va bosh harfga (‘sie’ vs ‘Sie’) qarang!",
    examples: [
      { de: "Ich komme aus Taschkent.", uz: "Men Toshkentdan kelaman." },
      { de: "Sie wohnt in Berlin.", uz: "U (ayol) Berlinda yashaydi." },
      { de: "Sprechen Sie Deutsch?", uz: "Siz nemischa gapirasizmi? (rasmiy)" },
    ],
  },
  {
    id: "gram-sein",
    order: 4,
    titleUz: "‘sein’ (bo‘lmoq) fe’li — eng muhim bog‘lovchi",
    subtitleUz: "O‘zbek tilida tushib qoladigan ‘man/san/dir’ nemischada shart!",
    badge: "sein",
    ruleSummaryUz:
      "O‘zbekchada ‘Men talabaman’ yoki ‘Olma qizil’ deganda alohida fe’l ko‘rinmaydi, nemischada esa HAR DOIM ‘sein’ tuslangan shakli turishi shart.",
    formulaRows: [
      { left: "ich bin", middle: "du bist", right: "er / sie / es ist" },
      { left: "wir sind", middle: "ihr seid", right: "sie / Sie sind" },
    ],
    pitfallUz:
      "‘Ich Jasur’ yoki ‘Der Apfel rot’ deyish XATO! Albatta fe’l qo‘ying: ‘Ich bin Jasur’, ‘Der Apfel ist rot’.",
    examples: [
      { de: "Ich bin Student.", uz: "Men talabaman." },
      { de: "Bist du müde?", uz: "Charchadingmi?" },
      { de: "Wir sind in Taschkent.", uz: "Biz Toshkentdamiz." },
    ],
  },
  {
    id: "gram-haben",
    order: 5,
    titleUz: "‘haben’ (ega bo‘lmoq) va muloyim ‘möchten’",
    subtitleUz: "‘Menda bor’ va ‘Men xohlayman’ tuzilmalari",
    badge: "haben · möchten",
    ruleSummaryUz:
      "O‘zbekchada ‘Menda kitob bor’ deymiz, nemischada esa ‘Men kitobga egaman’ (Ich habe ein Buch) tuzilmasi ishlatiladi. Kafeda/do‘konda ‘möchten’ (xohlardim) juda odobli.",
    formulaRows: [
      { left: "ich habe", middle: "du hast (b yo‘q!)", right: "er/sie/es hat (b yo‘q!)" },
      { left: "wir haben", middle: "ihr habt", right: "sie / Sie haben" },
      { left: "ich möchte", middle: "du möchtest", right: "er/sie/es möchte" },
    ],
    pitfallUz:
      "Diqqat: ‘du habst’ va ‘er habt’ EMAS! To‘g‘risi: ‘du hast’, ‘er hat’ (‘b’ tushib qoladi). ‘haben’ dan keyin ot Akuzativda keladi: ‘Ich habe einen Bruder’.",
    examples: [
      { de: "Ich habe viel Zeit.", uz: "Menda ko‘p vaqt bor." },
      { de: "Hast du ein Handy?", uz: "Senda telefon bormi?" },
      { de: "Ich möchte einen Tee, bitte.", uz: "Men choy xohlayman, iltimos." },
    ],
  },
  {
    id: "gram-verbs",
    order: 6,
    titleUz: "Hozirgi zamon fe’llari (Präsens): -e, -st, -t, -en",
    subtitleUz: "Oddiy fe’llarni 10 soniyada tuslash formulasi",
    badge: "Tuslanish",
    ruleSummaryUz:
      "Fe’l o‘zagidan ‘-en’ ni olib tashlang (lernen -> lern-), so‘ng shaxsga qarab qo‘shimcha qo‘shing: -e, -st, -t, -en, -t, -en.",
    formulaRows: [
      { left: "ich lern-e", middle: "du lern-st", right: "er/sie/es lern-t" },
      { left: "wir lern-en", middle: "ihr lern-t", right: "sie / Sie lern-en" },
    ],
    pitfallUz:
      "O‘zagi ‘t’ yoki ‘d’ bilan tugasa (arbeiten -> arbeit-), talaffuz oson bo‘lishi uchun qo‘shimcha oldidan ‘-e-’ kiradi: du arbeit-e-st, er arbeit-e-t! (‘sprechen’ da du sprichst, er spricht).",
    examples: [
      { de: "Ich lerne jeden Tag Deutsch.", uz: "Men har kuni nemischa o‘rganaman." },
      { de: "Wo wohnst du?", uz: "Qayerda yashaysan?" },
      { de: "Er arbeitet in einem Büro.", uz: "U ofisda ishlaydi." },
    ],
  },
  {
    id: "gram-v2",
    order: 7,
    titleUz: "Darak gap tartibi: Fe’l doimo 2-o‘rinda! (V2)",
    subtitleUz: "Nemis gapining oltin qoidasi",
    badge: "V2 Qoidasi",
    ruleSummaryUz:
      "Darak gapda tuslangan fe’l DOIMO 2-o‘rinda turadi. Agar gap vaqt yoki o‘rin so‘zi bilan boshlansa, ega (ich/du/wir) 3-o‘ringa o‘tadi, fe’l esa 2-o‘rindan qimirlamaydi!",
    formulaRows: [
      { left: "1-o‘rin (Ega)", middle: "2-o‘rin (FE’L)", right: "3-o‘rin (Qolgan qism)" },
      { left: "Ich", middle: "lerne", right: "heute Deutsch." },
      { left: "Heute (Vaqt)", middle: "lerne", right: "ich Deutsch." },
    ],
    pitfallUz:
      "‘Heute ich lerne Deutsch’ — ENG KO‘P UCHRAYDIGAN XATO! ‘Heute’ 1-o‘rinni egallagani uchun ‘lerne’ 2-o‘rinda qolishi shart: ‘Heute lerne ich Deutsch’.",
    examples: [
      { de: "Morgen fahre ich nach Samarkand.", uz: "Ertaga Samarqandga boraman." },
      { de: "Am Abend lese ich ein Buch.", uz: "Kechqurun kitob o‘qiyman." },
    ],
  },
  {
    id: "gram-questions",
    order: 8,
    titleUz: "Savol turlari: W-Fragen va Ja/Nein-Fragen",
    subtitleUz: "So‘roq so‘zli va ‘ha/yo‘q’ savollarni to‘g‘ri tuzish",
    badge: "Savollar",
    ruleSummaryUz:
      "1) W-savollarda (Wer, Was, Wo, Woher, Wie, Wann, Warum) W-so‘z 1-o‘rinda, FE’L 2-o‘rinda turadi. 2) Ha/Yo‘q savolida esa FE’L 1-o‘ringa chiqadi!",
    formulaRows: [
      { left: "W-Frage", middle: "Wo (1) + wohnst (2) + du (3)?", right: "Qayerda yashaysan?" },
      { left: "Ja/Nein-Frage", middle: "Wohnst (1) + du (2) + in Berlin?", right: "Berlinda yashaysanmi?" },
    ],
    pitfallUz:
      "O‘zbekchada ‘-mi?’ qo‘shimchasi gap oxirida keladi (‘Sen Berlinda yashaysanmi?’), nemischada esa gap oxiriga hech narsa qo‘shilmaydi — shunchaki fe’lni boshiga olib chiqasiz!",
    examples: [
      { de: "Woher kommen Sie?", uz: "Qayerdansiz?" },
      { de: "Hast du morgen Zeit?", uz: "Ertaga vaqting bormi?" },
      { de: "Warum lernst du Deutsch?", uz: "Nega nemis tilini o‘rganyapsan?" },
    ],
  },
  {
    id: "gram-negation",
    order: 9,
    titleUz: "Inkor: ‘nicht’ va ‘kein / keine’ farqi",
    subtitleUz: "Qachon ‘nicht’, qachon ‘kein’ ishlatish aniq qoidasi",
    badge: "nicht vs kein",
    ruleSummaryUz:
      "‘kein / keine’ faqat noaniq artiklli (ein/eine) yoki artiklsiz otlarni inkor qiladi. Fe’l, sifat, ravish va aniq otlarni (der/die/das, egalik olmoshi) esa ‘nicht’ inkor qiladi!",
    formulaRows: [
      { left: "Ot (ein / artiklsiz)", middle: "kein / keine", right: "Ich habe kein Geld / keine Zeit." },
      { left: "Sifat / Ravish", middle: "nicht + sifat", right: "Das ist nicht gut / nicht teuer." },
      { left: "Fe’l / Harakat", middle: "fe’l ... nicht", right: "Ich verstehe das nicht." },
    ],
    pitfallUz:
      "‘Ich habe nicht Zeit’ yoki ‘Das ist kein gut’ demang! ‘Zeit’ — ot -> ‘keine Zeit’; ‘gut’ — sifat -> ‘nicht gut’.",
    examples: [
      { de: "Das ist kein Apfel, das ist eine Tomate.", uz: "Bu olma emas, bu pomidor." },
      { de: "Ich wohne nicht in Berlin.", uz: "Men Berlinda yashamayman." },
      { de: "Der Kaffee ist nicht heiß.", uz: "Qahva issiq emas." },
    ],
  },
  {
    id: "gram-possessive-prep",
    order: 10,
    titleUz: "Egalik olmoshlari (mein/dein), Predloglar va Sonlar",
    subtitleUz: "‘Mening kitobim’, ‘O‘zbekistondan’ va teskari sonlar (21)",
    badge: "mein · aus · 21",
    ruleSummaryUz:
      "1) ‘mein / dein / sein / ihr / unser’ ayol jinsi (die) va ko‘plik otlar oldida ‘-e’ oladi (meine Mutter). 2) Shahar/mamlakatdan = aus, shahar/uyga = nach! 3) 21–99 sonlar birlik + und + o‘nlik tarzida o‘qiladi.",
    formulaRows: [
      { left: "der / das -> mein", middle: "die / Pl. -> meine", right: "mein Vater · meine Mutter" },
      { left: "aus + mamlakat/shahar", middle: "in + joy · nach + yo‘nalish", right: "aus Usbekistan · nach Hause" },
      { left: "21 = ein-und-zwanzig", middle: "35 = fünf-und-dreißig", right: "Birlik + und + o‘nlik!" },
    ],
    pitfallUz:
      "‘nach Hause’ (uyga — harakat) va ‘zu Hause’ (uyda — joy) ni adashtirmang! ‘25’ ni ‘zwanzigfünf’ emas, ‘fünfundzwanzig’ (besh va yigirma) deb ayting.",
    examples: [
      { de: "Meine Schwester heißt Laylo.", uz: "Singlimning ismi Laylo." },
      { de: "Ich komme aus Taschkent und fahre nach Hause.", uz: "Toshkentdanman va uyga ketyapman." },
      { de: "Ich bin dreiundzwanzig Jahre alt.", uz: "Men yigirma uch yoshdaman." },
    ],
  },
];

export const A0_GRAMMAR_DRILLS: A0GrammarDrill[] = [
  {
    id: "gd-1",
    topicId: "gram-articles",
    type: "choice",
    promptUz: "‘Mädchen’ (qiz bola) so‘zining to‘g‘ri artiklini tanlang:",
    sentenceDe: "___ Mädchen liest ein Buch.",
    options: ["der", "die", "das"],
    correctAnswer: "das",
    audioText: "Das Mädchen liest ein Buch.",
    hintUz: "‘-chen’ qo‘shimchasi bilan tugaydigan barcha otlar bir xil artikl oladi.",
    explanationUz: "To‘g‘ri! ‘-chen’ va ‘-lein’ qo‘shimchali otlar jinsidan qat’i nazar DOIMO ‘das’ (o‘rta jins) bo‘ladi.",
  },
  {
    id: "gd-2",
    topicId: "gram-articles",
    type: "choice",
    promptUz: "Ko‘plikdagi ‘Bücher’ (kitoblar) uchun qaysi artikl ishlatiladi?",
    sentenceDe: "___ Bücher liegen auf dem Tisch.",
    options: ["das", "die", "der"],
    correctAnswer: "die",
    audioText: "Die Bücher liegen auf dem Tisch.",
    hintUz: "Birlikda ‘das Buch’, lekin ko‘plikda qoida bir xil!",
    explanationUz: "Barcha nemis otlari ko‘plikda (Plural) DOIMO ‘die’ artiklini oladi: die Bücher.",
  },
  {
    id: "gd-3",
    topicId: "gram-articles",
    type: "choice",
    promptUz: "‘Wohnung’ (kvartira) so‘zining artikli qaysi?",
    sentenceDe: "___ Wohnung ist hell und groß.",
    options: ["der", "die", "das"],
    correctAnswer: "die",
    audioText: "Die Wohnung ist hell und groß.",
    hintUz: "‘-ung’ qo‘shimchasi qaysi jins belgisi?",
    explanationUz: "‘-ung’, ‘-heit’, ‘-keit’ qo‘shimchali otlarning 100% i ayol jinsida (‘die’) bo‘ladi.",
  },
  {
    id: "gd-4",
    topicId: "gram-indefinite",
    type: "choice",
    promptUz: "Bo‘sh joyga mos noaniq artiklni qo‘ying (die Tasche):",
    sentenceDe: "Das ist ___ Tasche.",
    options: ["ein", "eine", "einen"],
    correctAnswer: "eine",
    audioText: "Das ist eine Tasche.",
    hintUz: "‘Tasche’ so‘zi ‘die’ artikliga ega.",
    explanationUz: "‘die’ jinsidagi otlar bilan noaniq artikl oxiriga ‘-e’ oladi: eine Tasche.",
  },
  {
    id: "gd-5",
    topicId: "gram-indefinite",
    type: "fill",
    promptUz: "Bo‘sh joyni to‘ldiring (das Buch -> noaniq artikl):",
    sentenceDe: "Hier liegt ___ Buch.",
    options: ["ein", "eine", "keine"],
    correctAnswer: "ein",
    acceptedAnswers: ["ein"],
    audioText: "Hier liegt ein Buch.",
    hintUz: "‘Buch’ o‘rta jinsda (‘das’).",
    explanationUz: "‘der’ va ‘das’ otlari bosh kelishikda ‘ein’ oladi: ein Buch.",
  },
  {
    id: "gd-6",
    topicId: "gram-pronouns",
    type: "choice",
    promptUz: "Rasmiy murojaatda ‘Siz qayerdansiz?’ qanday bo‘ladi?",
    sentenceDe: "Woher kommen ___?",
    options: ["sie", "ihr", "Sie"],
    correctAnswer: "Sie",
    audioText: "Woher kommen Sie?",
    hintUz: "Hurmat shakli doim katta harf bilan boshlanadi.",
    explanationUz: "Rasmiy ‘Siz’ = ‘Sie’ (katta S). ‘ihr’ = ‘sizlar’ (do‘stona ko‘plik).",
  },
  {
    id: "gd-7",
    topicId: "gram-pronouns",
    type: "choice",
    promptUz: "‘U (ayol) Berlinda yashaydi’ — qaysi juftlik to‘g‘ri?",
    options: ["Sie wohnt in Berlin.", "Sie wohnen in Berlin.", "Er wohnt in Berlin."],
    correctAnswer: "Sie wohnt in Berlin.",
    audioText: "Sie wohnt in Berlin.",
    hintUz: "3-shaxs birlik (‘u-ayol’) fe’lga ‘-t’ oladi.",
    explanationUz: "‘sie wohnt’ (-t) = u (ayol) yashaydi; ‘Sie wohnen’ (-en) = Siz yashaysiz.",
  },
  {
    id: "gd-8",
    topicId: "gram-sein",
    type: "fill",
    promptUz: "‘sein’ fe’lini to‘g‘ri tuslang:",
    sentenceDe: "Ich ___ Jasur und ich komme aus Taschkent.",
    options: ["bin", "bist", "ist", "sind"],
    correctAnswer: "bin",
    acceptedAnswers: ["bin"],
    audioText: "Ich bin Jasur und ich komme aus Taschkent.",
    hintUz: "1-shaxs birlik (ich).",
    explanationUz: "‘ich’ bilan ‘sein’ doimo ‘bin’ shaklida keladi: Ich bin Jasur.",
  },
  {
    id: "gd-9",
    topicId: "gram-sein",
    type: "choice",
    promptUz: "‘Bolalar maktabda’ gapini to‘g‘ri to‘ldiring:",
    sentenceDe: "Die Kinder ___ in der Schule.",
    options: ["bin", "bist", "ist", "sind"],
    correctAnswer: "sind",
    audioText: "Die Kinder sind in der Schule.",
    hintUz: "‘Die Kinder’ — ko‘plik (ular).",
    explanationUz: "Ko‘plik (‘ular’) uchun ‘sein’ shakli ‘sind’: Die Kinder sind...",
  },
  {
    id: "gd-10",
    topicId: "gram-sein",
    type: "choice",
    promptUz: "‘Sen uyda ekansan’ / ‘Sen uydamisan?’ uchun to‘g‘ri shakl:",
    sentenceDe: "___ du heute zu Hause?",
    options: ["Bin", "Bist", "Ist", "Sind"],
    correctAnswer: "Bist",
    audioText: "Bist du heute zu Hause?",
    hintUz: "‘du’ bilan ‘sein’ qanday tuslanadi?",
    explanationUz: "du -> bist: Bist du heute zu Hause?",
  },
  {
    id: "gd-11",
    topicId: "gram-haben",
    type: "choice",
    promptUz: "‘du’ bilan ‘haben’ fe’lining to‘g‘ri shaklini tanlang:",
    sentenceDe: "___ du einen Bruder?",
    options: ["Habst", "Hast", "Hat", "Habe"],
    correctAnswer: "Hast",
    audioText: "Hast du einen Bruder?",
    hintUz: "‘haben’ da ‘du’ va ‘er/sie/es’ da ‘b’ tushib qoladi!",
    explanationUz: "To‘g‘ri: du hast, er hat. ‘habst’ shakli nemischada yo‘q.",
  },
  {
    id: "gd-12",
    topicId: "gram-haben",
    type: "fill",
    promptUz: "Muloyim buyurtma uchun bo‘sh joyni to‘ldiring:",
    sentenceDe: "Ich ___ einen Tee, bitte.",
    options: ["möchte", "möchtest", "haben"],
    correctAnswer: "möchte",
    acceptedAnswers: ["möchte"],
    audioText: "Ich möchte einen Tee, bitte.",
    hintUz: "‘ich’ bilan ‘möchten’ fe’li.",
    explanationUz: "‘Ich möchte ...’ = ‘Men ... xohlardim’ — kafe va do‘konlarda eng odobli ibora.",
  },
  {
    id: "gd-13",
    topicId: "gram-verbs",
    type: "choice",
    promptUz: "‘arbeiten’ (o‘zagi -t bilan tugaydi) fe’lini ‘er’ bilan tuslang:",
    sentenceDe: "Er ___ jeden Tag im Büro.",
    options: ["arbeitt", "arbeitet", "arbeitest", "arbeiten"],
    correctAnswer: "arbeitet",
    audioText: "Er arbeitet jeden Tag im Büro.",
    hintUz: "‘t’ va ‘d’ bilan tugagan o‘zakka talaffuz uchun ‘-e-’ qo‘shiladi.",
    explanationUz: "er arbeit + e + t = er arbeitet.",
  },
  {
    id: "gd-14",
    topicId: "gram-verbs",
    type: "choice",
    promptUz: "‘sizlar’ (ihr) bilan ‘lernen’ fe’li qanday bo‘ladi?",
    sentenceDe: "Ihr ___ sehr schnell Deutsch!",
    options: ["lernt", "lernen", "lernst", "lerne"],
    correctAnswer: "lernt",
    audioText: "Ihr lernt sehr schnell Deutsch!",
    hintUz: "‘ihr’ qo‘shimchasi ‘er/sie/es’ bilan bir xil: -t.",
    explanationUz: "ihr lernt = sizlar o‘rganyapsizlar.",
  },
  {
    id: "gd-15",
    topicId: "gram-v2",
    type: "order",
    promptUz: "So‘zlarni V2 qoidasiga ko‘ra to‘g‘ri joylashtiring (‘Bugun men nemischa o‘rganyapman’):",
    orderedTokens: ["Heute", "lerne", "ich", "Deutsch."],
    correctAnswer: "Heute lerne ich Deutsch.",
    audioText: "Heute lerne ich Deutsch.",
    hintUz: "1-o‘rin ‘Heute’ bo‘lsa, 2-o‘rinda albatta FE’L turishi shart!",
    explanationUz: "Ajoyib! ‘Heute’ 1-o‘rinda bo‘lgani uchun ‘lerne’ 2-o‘rinda qoldi, ‘ich’ esa 3-o‘ringa o‘tdi.",
  },
  {
    id: "gd-16",
    topicId: "gram-v2",
    type: "order",
    promptUz: "So‘zlarni to‘g‘ri tartiblang (‘Kechqurun men kitob o‘qiyman’):",
    orderedTokens: ["Am Abend", "lese", "ich", "ein Buch."],
    correctAnswer: "Am Abend lese ich ein Buch.",
    audioText: "Am Abend lese ich ein Buch.",
    hintUz: "‘Am Abend’ birgalikda 1-o‘rin, undan keyin darhol fe’l!",
    explanationUz: "Fe’l (‘lese’) 2-o‘rinda! ‘Am Abend ich lese’ deb aytish xato bo‘ladi.",
  },
  {
    id: "gd-17",
    topicId: "gram-questions",
    type: "choice",
    promptUz: "‘Qayerdan kelgansiz?’ savolini qaysi so‘z bilan berasiz?",
    sentenceDe: "___ kommen Sie?",
    options: ["Wo", "Woher", "Wohin", "Wann"],
    correctAnswer: "Woher",
    audioText: "Woher kommen Sie?",
    hintUz: "Kelib chiqish manbaini (‘-dan’) so‘rayapmiz.",
    explanationUz: "Woher? = Qayerdan? (Woher kommen Sie? — Ich komme aus Usbekistan.)",
  },
  {
    id: "gd-18",
    topicId: "gram-questions",
    type: "order",
    promptUz: "Ha/Yo‘q savolini tuzing (‘Sen choy ichasanmi?’):",
    orderedTokens: ["Trinkst", "du", "gern", "Tee?"],
    correctAnswer: "Trinkst du gern Tee?",
    audioText: "Trinkst du gern Tee?",
    hintUz: "Ha/Yo‘q savolida tuslangan fe’l 1-o‘rinda keladi!",
    explanationUz: "Ja/Nein savolida doimo fe’l 1-o‘rinda turadi: Trinkst du gern Tee?",
  },
  {
    id: "gd-19",
    topicId: "gram-negation",
    type: "choice",
    promptUz: "To‘g‘ri inkor so‘zini tanlang (‘Menda vaqt yo‘q’):",
    sentenceDe: "Ich habe leider ___ Zeit.",
    options: ["nicht", "kein", "keine"],
    correctAnswer: "keine",
    audioText: "Ich habe leider keine Zeit.",
    hintUz: "‘die Zeit’ — ayol jinsidagi ot.",
    explanationUz: "‘Zeit’ ot bo‘lgani uchun ‘kein/keine’ ishlatiladi; ‘die Zeit’ bo‘lgani sababli ‘keine Zeit’.",
  },
  {
    id: "gd-20",
    topicId: "gram-negation",
    type: "choice",
    promptUz: "To‘g‘ri inkor so‘zini tanlang (‘Kofe issiq emas’):",
    sentenceDe: "Der Kaffee ist ___ heiß.",
    options: ["nicht", "kein", "keine"],
    correctAnswer: "nicht",
    audioText: "Der Kaffee ist nicht heiß.",
    hintUz: "‘heiß’ (issiq) — bu ot emas, sifat!",
    explanationUz: "Sifatlarni inkor qilish uchun har doim ‘nicht’ ishlatiladi: nicht heiß, nicht gut.",
  },
  {
    id: "gd-21",
    topicId: "gram-negation",
    type: "choice",
    promptUz: "‘Men buni tushunmadim / tushunmayapman’ — qaysi variant to‘g‘ri?",
    options: [
      "Ich verstehe das nicht.",
      "Ich verstehe das kein.",
      "Ich nicht verstehe das.",
    ],
    correctAnswer: "Ich verstehe das nicht.",
    audioText: "Ich verstehe das nicht.",
    hintUz: "Fe’l 2-o‘rinda, ‘nicht’ esa gap oxirida turadi.",
    explanationUz: "Harakat inkorida fe’l 2-o‘rinda turadi, ‘nicht’ esa to‘ldiruvchidan keyin keladi.",
  },
  {
    id: "gd-22",
    topicId: "gram-possessive-prep",
    type: "choice",
    promptUz: "‘Mening onam’ (die Mutter) qanday bo‘ladi?",
    sentenceDe: "___ Mutter heißt Dilbar.",
    options: ["Mein", "Meine", "Meinen"],
    correctAnswer: "Meine",
    audioText: "Meine Mutter heißt Dilbar.",
    hintUz: "‘Mutter’ ayol jinsida (‘die’).",
    explanationUz: "Ayol jinsi (die) va ko‘plik otlari oldida egalik olmoshi ‘-e’ oladi: meine Mutter.",
  },
  {
    id: "gd-23",
    topicId: "gram-possessive-prep",
    type: "choice",
    promptUz: "‘Men uyga ketyapman’ gapida qaysi predlog ishlatiladi?",
    sentenceDe: "Ich gehe jetzt ___ Hause.",
    options: ["zu", "nach", "aus", "in"],
    correctAnswer: "nach",
    audioText: "Ich gehe jetzt nach Hause.",
    hintUz: "Harakat yo‘nalishi (‘uyga’) uchun maxsus ibora.",
    explanationUz: "‘nach Hause’ = uyga (borish), ‘zu Hause’ = uyda (joylashuv).",
  },
  {
    id: "gd-24",
    topicId: "gram-possessive-prep",
    type: "choice",
    promptUz: "‘35’ soni nemischada qanday yoziladi va o‘qiladi?",
    options: ["dreißigfünf", "fünfunddreißig", "fünfdreißig"],
    correctAnswer: "fünfunddreißig",
    audioText: "fünfunddreißig",
    hintUz: "Avval birlik (5), keyin ‘und’, so‘ng o‘nlik (30)!",
    explanationUz: "35 = fünf-und-dreißig (‘besh va o‘ttiz’).",
  },
  {
    id: "gd-25",
    topicId: "gram-articles",
    type: "choice",
    promptUz: "‘Tisch’ (stol) va ‘Apfel’ (olma) so‘zlarining umumiy artikli qaysi?",
    sentenceDe: "___ Tisch und ___ Apfel.",
    options: ["das", "die", "der"],
    correctAnswer: "der",
    audioText: "Der Tisch und der Apfel.",
    hintUz: "Ikkalasi ham erkak jinsida (ko‘k kvadrat ■).",
    explanationUz: "der Tisch ■ va der Apfel ■ — ikkalasi ham maskulin (erkak jinsi).",
  },
];

export const A0_SECTION_GRAMMAR_GUIDE: Record<string, A0SectionGrammarRule> = {
  "a0-s01-alifbo": {
    titleUz: "Nemis alifbosi va maxsus tovushlar qoidasi",
    ruleUz:
      "Nemis tilida har bir harf bir xil qoidaga bo‘ysunadi: ei = ‘ay’, ie = cho‘ziq ‘i’, eu/äu = ‘oy’, v = ‘f’, w = ‘v’, z = ‘ts’, j = ‘y’. Umlautlar (ä, ö, ü) so‘z ma’nosini ham, ko‘plikni ham o‘zgartiradi!",
    formulaUz: "ä → ‘e’ · ö → yumshoq ‘o‘’ · ü → ingichka ‘u‘’ · ß → cho‘ziq unlidan keyin ‘ss’",
    trapUz: "‘Straße’ ni inglizcha/lotincha ‘B’ bilan emas, ‘ss’ deb o‘qing. ‘ie’ ni ‘iy’ emas, cho‘ziq ‘i’ deng.",
    checkQuestionUz: "‘Deutsch’ va ‘Freund’ so‘zlaridagi ‘eu’ qanday talaffuz qilinadi?",
    checkOptions: ["‘ev’ kabi", "‘oy’ kabi (Doych, Froynt)", "‘ey’ kabi"],
    checkCorrectIdx: 1,
    checkWhyUz: "‘eu’ va ‘äu’ har doim ‘oy’ tovushini beradi: Deutsch = Doych, Freund = Froynt.",
  },
  "a0-s02-salomlashish": {
    titleUz: "Rasmiy (Sie) va Norasmiy (du) salomlashuv",
    ruleUz:
      "Kun vaqtiga qarab Guten Morgen (tong), Guten Tag (kun), Guten Abend (kech) aytiladi. ‘Gute Nacht’ esa faqat uxlashdan oldin xayrlashganda ishlatiladi!",
    formulaUz: "Do‘stga: Hallo! Wie geht’s? / Tschüss!  |  Ustozga: Guten Tag! Wie geht es Ihnen? / Auf Wiedersehen!",
    trapUz: "Kechqurun uchrashuvga kirganda ‘Gute Nacht’ demang — ‘Guten Abend’ deng.",
    checkQuestionUz: "Kechqurun soat 19:00 da uchrashganda qaysi salom to‘g‘ri?",
    checkOptions: ["Gute Nacht!", "Guten Abend!", "Guten Morgen!"],
    checkCorrectIdx: 1,
    checkWhyUz: "Uchrashganda ‘Guten Abend!’ (Xayrli kech!), faqat uyquga ketishda ‘Gute Nacht!’ deyiladi.",
  },
  "a0-s03-tanishuv": {
    titleUz: "O‘zini tanishtirish: 3 ta asosiy fe’l",
    ruleUz:
      "Ism uchun ‘heißen’ yoki ‘sein’, kelib chiqish uchun ‘kommen + aus’, yashash joyi uchun ‘wohnen + in’ ishlatiladi. Shahar/mamlakat oldidan ‘aus’ (‘-dan’) qo‘yiladi.",
    formulaUz: "Ich heiße ... · Ich bin ... · Ich komme aus Usbekistan. · Ich wohne in Taschkent.",
    trapUz: "‘Ich aus Taschkent’ deb fe’lsiz gapirmang — 2-o‘rinda fe’l bo‘lishi shart (‘komme’ yoki ‘bin’).",
    checkQuestionUz: "‘Men O‘zbekistondanman’ gapining to‘g‘ri shakli qaysi?",
    checkOptions: [
      "Ich komme aus Usbekistan.",
      "Ich wohne aus Usbekistan.",
      "Ich aus Usbekistan komme.",
    ],
    checkCorrectIdx: 0,
    checkWhyUz: "Kelib chiqish ‘kommen + aus’ bilan ifodalanadi va fe’l 2-o‘rinda turadi.",
  },
  "a0-s04-sonlar-20": {
    titleUz: "0–20 sonlarining talaffuz va yozuv qoidasi",
    ruleUz:
      "13–19 sonlari birlik + zehn (‘o‘n’) dan yasaladi: dreizehn (13), vierzehn (14). EHTIYOT BO‘LING: 16 da ‘sechs’ ning ‘s’ i tushib ‘sechzehn’, 17 da ‘sieben’ qisqarib ‘siebzehn’ bo‘ladi!",
    formulaUz: "1 = eins · 6 = sechs (zeks) · 16 = sechzehn · 17 = siebzehn · 20 = zwanzig (-tsix)",
    trapUz: "‘sechszehn’ yoki ‘siebenzehn’ yozish xato! 6 -> sech-, 7 -> sieb- shakliga qisqaradi.",
    checkQuestionUz: "17 soni nemischada qanday yoziladi?",
    checkOptions: ["siebenzehn", "siebzehn", "siebzig"],
    checkCorrectIdx: 1,
    checkWhyUz: "17 = siebzehn (‘-en’ tushib qoladi). ‘siebzig’ esa 70!",
  },
  "a0-s05-sonlar-100": {
    titleUz: "21–99 teskari sonlar va o‘nliklar (-zig / -ßig)",
    ruleUz:
      "Barcha o‘nliklar ‘-zig’ bilan tugaydi (vierzig, fünfzig), FAQAT 30 da ‘dreißig’ (-ßig) yoziladi. Qo‘shma sonlar o‘ngdan chapga o‘qiladi: 25 = fünf-und-zwanzig!",
    formulaUz: "21 = einundzwanzig (‘eins’ ning ‘s’ i tushadi!) · 30 = dreißig · 60 = sechzig · 70 = siebzig",
    trapUz: "21 da ‘einsundzwanzig’ demang — ‘einundzwanzig’!",
    checkQuestionUz: "45 soni nemis tilida qanday aytiladi?",
    checkOptions: ["vierzigfünf", "fünfundvierzig", "fünfunddreißig"],
    checkCorrectIdx: 1,
    checkWhyUz: "Birlik + und + o‘nlik tartibida: 5 + und + 40 = fünfundvierzig.",
  },
  "a0-s06-artikllar": {
    titleUz: "Artikllar tizimi: der ■ / die ▲ / das ● va ko‘plik die",
    ruleUz:
      "Har bir otni boshidanoq artikli bilan yodlang: der Apfel, die Lampe, das Buch. Ko‘plikda hamma otlar ‘die’ oladi (die Äpfel, die Bücher). Noaniq shakli: ein (der/das), eine (die).",
    formulaUz: "der/das -> ein / kein  |  die (birlik) -> eine / keine  |  die (ko‘plik) -> keine",
    trapUz: "‘das’ jinsidagi ‘das Buch’ noaniqda ‘eine Buch’ bo‘lmaydi — ‘ein Buch’ bo‘ladi!",
    checkQuestionUz: "‘Bu bitta uy’ (das Haus) gapining to‘g‘ri shakli qaysi?",
    checkOptions: ["Das ist eine Haus.", "Das ist ein Haus.", "Das ist der Haus."],
    checkCorrectIdx: 1,
    checkWhyUz: "‘Haus’ — ‘das’ jinsida, shuning uchun noaniq artikli ‘ein’.",
  },
  "a0-s07-oila": {
    titleUz: "Oila so‘zlari va egalik qo‘shimchalari (mein / meine)",
    ruleUz:
      "Oila a’zolarini tanishtirganda erkak qarindoshlar uchun ‘mein’ (mein Vater, mein Bruder), ayollar va ko‘plik uchun esa ‘meine’ (meine Mutter, meine Eltern) ishlatiladi.",
    formulaUz: "der Vater -> mein Vater  |  die Mutter -> meine Mutter  |  die Eltern (Pl.) -> meine Eltern",
    trapUz: "‘die Eltern’ (ota-ona) va ‘die Geschwister’ (aka-uka/opa-singillar) faqat ko‘plikda keladi, shuning uchun ‘sind’ fe’lini oladi!",
    checkQuestionUz: "‘Mening ota-onam Samarqandda yashaydi’ gapida qaysi shakl to‘g‘ri?",
    checkOptions: [
      "Mein Eltern wohnt in Samarkand.",
      "Meine Eltern wohnen in Samarkand.",
      "Meine Eltern wohne in Samarkand.",
    ],
    checkCorrectIdx: 1,
    checkWhyUz: "‘die Eltern’ ko‘plik bo‘lgani uchun ‘meine’ va ko‘plik fe’li ‘wohnen’ kerak.",
  },
  "a0-s08-ranglar": {
    titleUz: "Sifatlar va ranglarning yozilishi",
    ruleUz:
      "Sifatlar (rot, blau, grün, schwarz) kichik harf bilan yoziladi. Gapda ot dan keyin kelsa (‘Der Apfel ist rot’), qo‘shimcha olmaydi!",
    formulaUz: "Ot (Bosh harf) + sein + sifat (kichik harf): Die Banane ist gelb.",
    trapUz: "‘Der Apfel ist rote’ deb oxiriga ‘-e’ qo‘shmang — kesim vazifasida sifat o‘zgarmaydi.",
    checkQuestionUz: "‘Mashina qora’ gapini to‘g‘ri yozing (das Auto):",
    checkOptions: ["Das Auto ist schwarz.", "Das Auto ist schwarze.", "Die Auto ist schwarz."],
    checkCorrectIdx: 0,
    checkWhyUz: "‘Auto’ — ‘das’, sifat kesimda qo‘shimchasiz ‘schwarz’ turadi.",
  },
  "a0-s09-kundalik": {
    titleUz: "Kundalik buyumlar va o‘rin-joy artikli (in der / auf dem)",
    ruleUz:
      "Buyum qayerda turganini aytish uchun ko‘pincha ‘in’ (ichida) va ‘auf’ (ustida) ishlatiladi. ‘Qayerda?’ (Wo?) savolida artikl Dativga o‘zgaradi: der/das -> dem, die -> der.",
    formulaUz: "auf dem Tisch (stol ustida) · in der Küche (oshxonada) · im (= in dem) Zimmer (xonada)",
    trapUz: "‘im’ = ‘in + dem’ qisqarmasi (der/das otlar uchun), ‘in der’ esa ‘die’ otlar uchun.",
    checkQuestionUz: "‘Oshxonada’ (die Küche) nemischada qanday aytiladi?",
    checkOptions: ["in dem Küche", "in der Küche", "in die Küche"],
    checkCorrectIdx: 1,
    checkWhyUz: "Joylashuv (Wo?) da ‘die Küche’ -> ‘in der Küche’ ga aylanadi.",
  },
  "a0-s10-ovqat": {
    titleUz: "Ovqatlanish: ‘essen’ va ‘trinken’ + Buyurtma",
    ruleUz:
      "‘essen’ (yemoq) fe’li du/er da o‘zgaradi: ich esse, du isst, er isst! Buyurtmada esa ‘Ich möchte ...’ yoki ‘Ich nehme ...’ ishlatiladi.",
    formulaUz: "ich esse · du isst · er isst  |  ich trinke · du trinkst · er trinkt",
    trapUz: "‘du esst’ EMAS — ‘e’ harfi ‘i’ ga o‘zgaradi: ‘du isst’!",
    checkQuestionUz: "‘U olma yeyapti’ gapining to‘g‘ri varianti qaysi?",
    checkOptions: ["Er esst einen Apfel.", "Er isst einen Apfel.", "Er esse einen Apfel."],
    checkCorrectIdx: 1,
    checkWhyUz: "‘essen’ kuchli fe’l bo‘lib, du/er shaxslarida e -> i ga o‘zgaradi: er isst.",
  },
  "a0-s11-kunlar": {
    titleUz: "Kunlar, oylar va fasllar artikli — Ajoyib oson qoida!",
    ruleUz:
      "DEYARLI BARCHA hafta kunlari (Montag..Sonntag), oylar (Januar..Dezember) va fasllar (Frühling..Winter) ERKAK JINSIDA (‘der’) bo‘ladi! Vaqt ko‘rsatishda ‘am Montag’, ‘im Januar’ ishlatiladi.",
    formulaUz: "Kunlar bilan: am Montag (dushanbada)  |  Oylar/fasllar bilan: im Sommer (yozda)",
    trapUz: "‘am’ kunlar/hafta oxiri uchun (am Wochenende), ‘im’ esa oylar va fasllar uchun (im Mai, im Winter).",
    checkQuestionUz: "‘Yozda ob-havo issiq’ gapini qaysi predlog bilan boshlaysiz?",
    checkOptions: ["am Sommer", "im Sommer", "um Sommer"],
    checkCorrectIdx: 1,
    checkWhyUz: "Fasllar va oylar bilan har doim ‘im’ ishlatiladi: im Sommer, im April.",
  },
  "a0-s12-vaqt": {
    titleUz: "Soat va vaqtni aytish: um + soat / halb",
    ruleUz:
      "Aniq soat uchun ‘um’ ishlatiladi (um 8 Uhr = soat 8 da). ‘halb neun’ — DIQQAT: ‘9:30’ EMAS, ‘8:30’ (to‘qqizga yarim = sakkiz yarim)! O‘zbekcha ‘sakkiz yarim’ = nemischa ‘halb neun’!",
    formulaUz: "um acht Uhr (8:00 da) · Viertel nach acht (8:15) · halb neun (8:30) · Viertel vor neun (8:45)",
    trapUz: "Eng mashhur tuzoq: ‘halb acht’ = 7:30, ‘halb neun’ = 8:30! Keyingi soatning yarmi aytiladi.",
    checkQuestionUz: "‘halb zehn’ soat nechchini bildiradi?",
    checkOptions: ["10:30", "09:30", "10:15"],
    checkCorrectIdx: 1,
    checkWhyUz: "‘halb zehn’ = o‘nga yarim soat qoldi, ya’ni 09:30!",
  },
  "a0-s13-fellar": {
    titleUz: "Asosiy fe’llar: sein, haben, können, wollen",
    ruleUz:
      "‘sein’ (bin/bist/ist/sind) va ‘haben’ (habe/hast/hat/haben) noto‘g‘ri tuslanadi. ‘können’ (qila olmoq) va ‘wollen’ (xohlamoq) modal fe’llarida esa ‘ich’ va ‘er’ shakllari bir xil (-t olmaydi): ich kann, er kann!",
    formulaUz: "Modal fe’l 2-o‘rinda + asosiy fe’l (-en shakli) GAP OXIRIDA: Ich kann gut Deutsch sprechen.",
    trapUz: "‘Er kannt’ demang! Modal fe’llarda ‘er/sie/es’ oxiriga ‘-t’ qo‘shilmaydi: er kann, er will, er mag.",
    checkQuestionUz: "‘U nemischa gapira oladi’ qanday bo‘ladi?",
    checkOptions: [
      "Er kann gut Deutsch sprechen.",
      "Er kannt gut Deutsch sprechen.",
      "Er kann sprechen gut Deutsch.",
    ],
    checkCorrectIdx: 0,
    checkWhyUz: "Modal fe’l ‘kann’ 2-o‘rinda (-t yo‘q), ‘sprechen’ esa -en shaklida gap oxirida turadi.",
  },
  "a0-s14-gaplar": {
    titleUz: "Darak gap (V2) va Inkor (nicht vs kein)",
    ruleUz:
      "Darak gapda fe’l 2-o‘rinda. Vaqt/joy boshiga chiqsa, ega fe’ldan keyin o‘tadi (Heute lerne ich). Otning yo‘qligini ‘kein/keine’, fe’l/sifat inkorini ‘nicht’ bildiradi.",
    formulaUz: "Vaqt/Joy (1) + FE’L (2) + Ega (3) + ...  |  kein + ot  vs  nicht + sifat/fe’l",
    trapUz: "‘Morgen ich arbeite’ noto‘g‘ri! To‘g‘risi: ‘Morgen arbeite ich’.",
    checkQuestionUz: "Qaysi gap grammatik jihatdan 100% to‘g‘ri?",
    checkOptions: [
      "Heute ich habe keine Zeit.",
      "Heute habe ich keine Zeit.",
      "Heute habe ich nicht Zeit.",
    ],
    checkCorrectIdx: 1,
    checkWhyUz: "Fe’l ‘habe’ 2-o‘rinda va ‘Zeit’ ot bo‘lgani uchun ‘keine Zeit’ ishlatilgan.",
  },
  "a0-s15-savollar": {
    titleUz: "Savol so‘zlari (W-Fragen) va A0 yakuniy qoidalar",
    ruleUz:
      "W-savollarda avval so‘roq so‘z (Wer, Was, Wo, Woher, Wohin, Wie, Wann, Warum), darhol 2-o‘rinda FE’L keladi. Sabab so‘ralganda ‘weil’ bilan ergash gap tuzilsa, fe’l oxiriga o‘tadi!",
    formulaUz: "W-Wort (1) + FE’L (2) + Ega (3) + ...?  |  Warum? → ..., weil ich in Deutschland arbeiten möchte.",
    trapUz: "‘Wo wohnst du?’ vs ‘Woher kommst du?’ — birinchi harflari o‘xshasa-da, ma’nosi butunlay boshqa (qayerda vs qayerdan).",
    checkQuestionUz: "‘Soat necha?’ / ‘Qancha turadi?’ savollarida qaysi so‘z ishlatiladi?",
    checkOptions: ["Wer?", "Wie viel?", "Wohin?"],
    checkCorrectIdx: 1,
    checkWhyUz: "‘Wie viel kostet das?’ (Qancha turadi?), ‘Wie spät ist es?’ (Soat necha?).",
  },
};
