export interface A0SyllabusWord {
  de: string;
  uz: string;
  article?: "der" | "die" | "das" | null;
  pronunciationUz: string;
  exampleDe: string;
  exampleUz: string;
}

export interface A0SyllabusGrammarRow {
  patternDe: string;
  uzbekMeaning: string;
  tipUz: string;
}

export interface A0SyllabusQuizItem {
  id: string;
  promptUz: string;
  audioText?: string;
  options: string[];
  correctAnswer: string;
  explanationUz: string;
}

export interface A0SyllabusModule {
  id: string;
  code: "A0.1" | "A0.2" | "A0.3" | "A0.4" | "A0.5" | "A0.6" | "A0.7" | "A0.8";
  titleDe: string;
  titleUz: string;
  hoursLabel: string;
  nutqVazifalariUz: string;
  summaryUz: string;
  grammarSummaryUz: string;
  amaliyIshTitleUz: string;
  amaliyIshDescUz: string;
  amaliyMode:
    | "buchstabieren"
    | "duzen_siezen"
    | "numbers_phone"
    | "kursraum_tpr"
    | "article_colors"
    | "wer_bin_ich"
    | "bag_items"
    | "visitenkarte";
  linkedSectionIds: string[];
  leksika: A0SyllabusWord[];
  grammarRows: A0SyllabusGrammarRow[];
  amaliyQuiz: A0SyllabusQuizItem[];
  canDoChecksUz: string[];
}

export interface CefrOverviewModule {
  code: string;
  titleDe: string;
  titleUz: string;
  hours: string;
  goalUz: string;
}

export interface GrammarProgressionRow {
  areaUz: string;
  a0Uz: string;
  a1Uz: string;
  a2Uz: string;
}

export const A0_SYLLABUS_MODULES: A0SyllabusModule[] = [
  {
    id: "a0-m1-alphabet",
    code: "A0.1",
    titleDe: "Das Alphabet und die Laute",
    titleUz: "Alifbo va tovushlar",
    hoursLabel: "3 soat",
    nutqVazifalariUz:
      "Nemis alifbosini aytish; ismni va familiyani harflab aytish (buchstabieren); oddiy va xalqaro so‘zlarni to‘g‘ri o‘qish.",
    summaryUz:
      "ABC, Name, Vorname, Buchstabe hamda xalqaro so‘zlar (Taxi, Hotel, Kaffee, Computer) orqali nemis talaffuziga yumshoq kirish.",
    grammarSummaryUz:
      "O‘qish qoidalari: ä, ö, ü, ß; ch (ich/ach), sch, sp-/st-, ei/ie, eu/äu, v, w, z; urg‘u va cho‘ziq/qisqa unlilar.",
    amaliyIshTitleUz: "Minimal juftliklar va ismni harflab aytish (Buchstabieren)",
    amaliyIshDescUz:
      "Cho‘ziq va qisqa unlilar farqini eshiting (Ofen vs offen, schon vs schön) hamda ismingizni nemischa harflab ayting.",
    amaliyMode: "buchstabieren",
    linkedSectionIds: ["a0-s01-alifbo"],
    leksika: [
      {
        de: "der Name",
        article: "der",
        uz: "ism / nom",
        pronunciationUz: "‘na:-me’ — ‘a’ cho‘ziq",
        exampleDe: "Wie ist Ihr Name?",
        exampleUz: "Ismingiz nima?",
      },
      {
        de: "der Vorname",
        article: "der",
        uz: "ism (shaxsiy ism)",
        pronunciationUz: "‘fo:r-na-me’ — v = ‘f’!",
        exampleDe: "Mein Vorname ist Jasur.",
        exampleUz: "Mening ismim Jasur.",
      },
      {
        de: "der Buchstabe",
        article: "der",
        uz: "harf",
        pronunciationUz: "‘bux-shta-be’ — st = ‘sht’",
        exampleDe: "Welcher Buchstabe ist das?",
        exampleUz: "Bu qaysi harf?",
      },
      {
        de: "das Taxi",
        article: "das",
        uz: "taksi",
        pronunciationUz: "‘tak-si’ — x = ‘ks’",
        exampleDe: "Das Taxi wartet draußen.",
        exampleUz: "Taksi tashqarida kutyapti.",
      },
      {
        de: "das Hotel",
        article: "das",
        uz: "mehmonxona",
        pronunciationUz: "‘ho-tel’ — urg‘u 2-bo‘g‘inda",
        exampleDe: "Das Hotel ist im Zentrum.",
        exampleUz: "Mehmonxona markazda.",
      },
      {
        de: "der Kaffee",
        article: "der",
        uz: "qahva",
        pronunciationUz: "‘ká-fe’ — urg‘u 1-bo‘g‘inda",
        exampleDe: "Ein Kaffee, bitte!",
        exampleUz: "Bitta qahva, iltimos!",
      },
      {
        de: "der Computer",
        article: "der",
        uz: "kompyuter",
        pronunciationUz: "‘kom-pyu-ta’ — oxiri yengil -a",
        exampleDe: "Mein Computer ist neu.",
        exampleUz: "Kompyuterim yangi.",
      },
      {
        de: "buchstabieren",
        uz: "harflab aytmoq",
        pronunciationUz: "‘bux-shta-bi:-ren’ — ie = cho‘ziq i",
        exampleDe: "Können Sie das bitte buchstabieren?",
        exampleUz: "Buni harflab ayta olasizmi, iltimos?",
      },
    ],
    grammarRows: [
      {
        patternDe: "Ofen (pech) vs offen (ochiq)",
        uzbekMeaning: "Cho‘ziq va qisqa unli",
        tipUz: "Bitta undoshdan oldin unli cho‘ziladi (Ofen), qo‘sh undoshdan oldin esa qisqa aytiladi (offen).",
      },
      {
        patternDe: "schon (allaqachon) vs schön (chiroyli)",
        uzbekMeaning: "Umlaut ma’noni o‘zgartiradi",
        tipUz: "‘o’ va ‘ö’ ni ajratish shart — ikki nuqta butunlay boshqa so‘z yasaydi.",
      },
      {
        patternDe: "V = ‘f’ (Vorname) · W = ‘v’ (Wie) · Z = ‘ts’ (Zehn)",
        uzbekMeaning: "O‘zbek tilidan farqli harflar",
        tipUz: "Eng muhim uchlik: V harfini ‘f’, W ni ‘v’, Z ni ‘ts’ deb o‘qing.",
      },
    ],
    amaliyQuiz: [
      {
        id: "m1-q1",
        promptUz: "Qaysi juftlikda birinchi so‘zdagi unli CHO‘ZIQ o‘qiladi?",
        audioText: "Ofen, offen",
        options: [
          "Ofen (cho‘ziq) — offen (qisqa)",
          "offen (cho‘ziq) — Ofen (qisqa)",
          "Ikkalasi ham bir xil",
        ],
        correctAnswer: "Ofen (cho‘ziq) — offen (qisqa)",
        explanationUz:
          "Nemis tilida ikkita bir xil undosh (‘ff’) oldidagi unli har doim qisqa, bitta undosh (‘f’) oldidagi esa cho‘ziq bo‘ladi.",
      },
      {
        id: "m1-q2",
        promptUz: "Telefonda «Z» harfini aniq aytmoqchisiz. Nemischada u qanday o‘qiladi?",
        audioText: "Zehn, Zug",
        options: ["ze", "tset (ts)", "zed"],
        correctAnswer: "tset (ts)",
        explanationUz:
          "Nemis alifbosida ‘Z’ harfining nomi «Tset» [tsɛt] bo‘lib, so‘zlarda «ts» deb talaffuz qilinadi.",
      },
      {
        id: "m1-q3",
        promptUz: "«Vorname» so‘zining boshidagi «V» qanday tovush beradi?",
        audioText: "Vorname",
        options: ["‘f’ (forname)", "‘v’ (vorname)", "‘u’ (uorname)"],
        correctAnswer: "‘f’ (forname)",
        explanationUz:
          "Tub nemis so‘zlarida (Vorname, Vater, vier, viel) «V» harfi «f» deb o‘qiladi.",
      },
    ],
    canDoChecksUz: [
      "Nemis alifbosidagi barcha 30 ta harfni (ä, ö, ü, ß bilan) to‘g‘ri talaffuz qila olaman.",
      "Ismim va familiyamni telefonda harflab (buchstabieren) ayta olaman.",
      "Minimal juftliklarni (Ofen/offen, schon/schön) eshitib ajrata olaman.",
    ],
  },
  {
    id: "a0-m2-greetings",
    code: "A0.2",
    titleDe: "Begrüßen und Verabschieden",
    titleUz: "Salomlashish va xayrlashish",
    hoursLabel: "3 soat",
    nutqVazifalariUz:
      "Kun vaqtiga qarab salomlashish; ahvol so‘rash va javob berish; xayrlashish; “siz” (Sie) va “sen” (du) shakllarini ajratish.",
    summaryUz:
      "Rasmiy va norasmiy muloqot chegarasini (Duzen vs Siezen) ilk darsdanoq to‘g‘ri qo‘llash.",
    grammarSummaryUz:
      "Duzen va Siezen (du / Sie) — kirish; so‘roq intonatsiyasi (ohangning gap oxirida ko‘tarilishi).",
    amaliyIshTitleUz: "Rolli o‘yin: Rasmiy (Sie) vs Norasmiy (du) tanlovchi",
    amaliyIshDescUz:
      "Vaziyatga qarab «du» yoki «Sie» shaklini tanlang hamda salom/xayr iboralarini tinglab takrorlang.",
    amaliyMode: "duzen_siezen",
    linkedSectionIds: ["a0-s02-salomlashish"],
    leksika: [
      {
        de: "Guten Morgen",
        uz: "Xayrli tong",
        pronunciationUz: "‘gu-ten mor-gen’ — 06:00–10:30",
        exampleDe: "Guten Morgen, Frau Klein!",
        exampleUz: "Xayrli tong, Klayn xonim!",
      },
      {
        de: "Guten Tag",
        uz: "Xayrli kun / Assalomu alaykum",
        pronunciationUz: "‘gu-ten tak’ — kunduzi rasmiy",
        exampleDe: "Guten Tag, Herr Weber!",
        exampleUz: "Xayrli kun, Veber janoblari!",
      },
      {
        de: "Guten Abend",
        uz: "Xayrli kech",
        pronunciationUz: "‘gu-ten a-bent’ — kechqurun ko‘rishganda",
        exampleDe: "Guten Abend zusammen!",
        exampleUz: "Hammaga xayrli kech!",
      },
      {
        de: "Gute Nacht",
        uz: "Xayrli tun (uyqudan oldin)",
        pronunciationUz: "‘gu-te naxt’ — faqat xayrlashishda!",
        exampleDe: "Gute Nacht, schlaf gut!",
        exampleUz: "Xayrli tun, yaxshi uxla!",
      },
      {
        de: "Wie geht es Ihnen?",
        uz: "Ishlaringiz qalay? (Rasmiy · Sie)",
        pronunciationUz: "‘vi get es i:-nen’",
        exampleDe: "Danke, gut. Und Ihnen?",
        exampleUz: "Rahmat, yaxshi. O‘zingiz-chi?",
      },
      {
        de: "Wie geht’s?",
        uz: "Qalaysan? (Norasmiy · du)",
        pronunciationUz: "‘vi gets’",
        exampleDe: "Super, danke! Und dir?",
        exampleUz: "Zo‘r, rahmat! O‘zing-chi?",
      },
      {
        de: "Auf Wiedersehen",
        uz: "Ko‘rishguncha (Rasmiy)",
        pronunciationUz: "‘auf vi-der-ze:-en’",
        exampleDe: "Auf Wiedersehen, bis nächste Woche!",
        exampleUz: "Ko‘rishguncha, kelasi haftagacha!",
      },
      {
        de: "Tschüss / Bis bald",
        uz: "Xayr / Tez orada ko‘rishguncha (Norasmiy)",
        pronunciationUz: "‘chyus’ / ‘bis balt’",
        exampleDe: "Tschüss, bis morgen!",
        exampleUz: "Xayr, ertagacha!",
      },
    ],
    grammarRows: [
      {
        patternDe: "Duzen: du / dir / Wie geht’s?",
        uzbekMeaning: "«Sen»lash (do‘stlar, bolalar, talabalar)",
        tipUz: "Yaqin do‘stlar, tengdoshlar va oilada «Hallo», «du», «Tschüss» ishlatiladi.",
      },
      {
        patternDe: "Siezen: Sie / Ihnen / Wie geht es Ihnen?",
        uzbekMeaning: "«Siz»lash (ustoz, shifokor, idora, notanishlar)",
        tipUz: "Hurmat shakli «Sie» va «Ihnen» har doim KATTA harf bilan yoziladi!",
      },
      {
        patternDe: "Intonatsiya: Wie geht es dir? (↗)",
        uzbekMeaning: "So‘roq ohangi",
        tipUz: "Ja/Nein savollarida gap oxirida ovoz ko‘tariladi; W-savollarda esa ohang tekis/pastroq tushadi.",
      },
    ],
    amaliyQuiz: [
      {
        id: "m2-q1",
        promptUz: "Yangi nemis tili o‘qituvchingizga birinchi darsda qanday murojaat qilasiz?",
        audioText: "Guten Tag! Wie geht es Ihnen?",
        options: [
          "Hallo, wie geht’s dir?",
          "Guten Tag! Wie geht es Ihnen?",
          "Tschüss, bis bald!",
        ],
        correctAnswer: "Guten Tag! Wie geht es Ihnen?",
        explanationUz:
          "Katta yoshli notanishlar va o‘qituvchiga rasmiy «Sie» (Ihnen) shaklida murojaat qilinadi.",
      },
      {
        id: "m2-q2",
        promptUz: "Kechqurun soat 20:00 da do‘stingiznikiga mehmonga kirdingiz. Qaysi salom to‘g‘ri?",
        audioText: "Guten Abend!",
        options: ["Gute Nacht!", "Guten Abend!", "Guten Morgen!"],
        correctAnswer: "Guten Abend!",
        explanationUz:
          "«Gute Nacht» faqat uyquga ketish oldidan xayrlashganda aytiladi; kechki uchrashuvda «Guten Abend»!",
      },
      {
        id: "m2-q3",
        promptUz: "Do‘stingiz «Danke, sehr gut. Und dir?» desa, bu qaysi shakl?",
        audioText: "Und dir?",
        options: ["Duzen (norasmiy «sen»)", "Siezen (rasmiy «siz»)"],
        correctAnswer: "Duzen (norasmiy «sen»)",
        explanationUz:
          "«dir» («du» olmoshining Dativ shakli) — do‘stona norasmiy muloqot belgisidir.",
      },
    ],
    canDoChecksUz: [
      "Kun vaqtiga qarab Guten Morgen / Tag / Abend va Gute Nacht ni to‘g‘ri ishlata olaman.",
      "Rasmiy (Sie/Ihnen) va norasmiy (du/dir) hol-ahvol so‘rashni ajrata olaman.",
      "Xayrlashishda Auf Wiedersehen va Tschüss / Bis bald ni o‘rinli qo‘llay olaman.",
    ],
  },
  {
    id: "a0-m3-numbers",
    code: "A0.3",
    titleDe: "Zahlen von 0 bis 100",
    titleUz: "Sonlar 0 dan 100 gacha",
    hoursLabel: "4 soat",
    nutqVazifalariUz:
      "Sonlarni aytish va yozish; telefon raqami, yosh va narxni bemalol aytish va tushunish.",
    summaryUz:
      "0–12 asosiy sonlar, 13–19 (-zehn), o‘nliklar (-zig/-ßig) va 21–99 teskari o‘qilish qoidasi.",
    grammarSummaryUz:
      "Sonlarning tuzilishi: birlik + und + o‘nlik (einundzwanzig = 21); 16 (sechzehn), 17 (siebzehn) va 30 (dreißig) istisnolari.",
    amaliyIshTitleUz: "Raqam diktanti va telefon raqami konstruktori",
    amaliyIshDescUz:
      "Audio diktantdagi sonlarni toping va o‘zingizning telefon raqamingizni nemischa juft-juft qilib o‘qing.",
    amaliyMode: "numbers_phone",
    linkedSectionIds: ["a0-s04-sonlar-20", "a0-s05-sonlar-100"],
    leksika: [
      {
        de: "null, eins, zwei, drei",
        uz: "0, 1, 2, 3",
        pronunciationUz: "nul, ayns, tsvay, dray",
        exampleDe: "Meine Nummer beginnt mit null eins.",
        exampleUz: "Raqamim nol bir bilan boshlanadi.",
      },
      {
        de: "vier, fünf, sechs, sieben",
        uz: "4, 5, 6, 7",
        pronunciationUz: "fi:a, fyunf, zeks, zi:ben",
        exampleDe: "Ich habe sieben Bücher.",
        exampleUz: "Menda yettita kitob bor.",
      },
      {
        de: "acht, neun, zehn, elf, zwölf",
        uz: "8, 9, 10, 11, 12",
        pronunciationUz: "axt, noyn, tse:n, elf, tsvo‘lf",
        exampleDe: "Es ist zwölf Uhr.",
        exampleUz: "Soat o‘n ikki.",
      },
      {
        de: "sechzehn (16) / siebzehn (17)",
        uz: "o‘n olti / o‘n yetti",
        pronunciationUz: "‘zeh-tse:n’ / ‘zib-tse:n’ (s/en tushadi!)",
        exampleDe: "Meine Schwester ist siebzehn Jahre alt.",
        exampleUz: "Singlim o‘n yetti yoshda.",
      },
      {
        de: "zwanzig (20) / dreißig (30)",
        uz: "yigirma / o‘ttiz",
        pronunciationUz: "‘tsvan-tsix’ / ‘dray-six’ (-zig emas -ßig!)",
        exampleDe: "Das Buch kostet zwanzig Euro.",
        exampleUz: "Kitob yigirma yevro turadi.",
      },
      {
        de: "einundzwanzig (21)",
        uz: "yigirma bir (1 + va + 20)",
        pronunciationUz: "‘ayn-unt-tsvan-tsix’ (‘eins’ dan ‘s’ tushadi)",
        exampleDe: "Ich bin einundzwanzig Jahre alt.",
        exampleUz: "Men yigirma bir yoshdaman.",
      },
      {
        de: "hundert (100)",
        uz: "yuz",
        pronunciationUz: "‘hun-dert’",
        exampleDe: "Hundert Prozent richtig!",
        exampleUz: "Yuz foiz to‘g‘ri!",
      },
      {
        de: "die Telefonnummer",
        article: "die",
        uz: "telefon raqami",
        pronunciationUz: "‘te-le-fo:n-nu-ma’",
        exampleDe: "Wie ist Ihre Telefonnummer?",
        exampleUz: "Telefon raqamingiz qanday?",
      },
    ],
    grammarRows: [
      {
        patternDe: "24 = vier + und + zwanzig",
        uzbekMeaning: "Teskari o‘qish (birlik + und + o‘nlik)",
        tipUz: "Avval oxirgi raqam (4), keyin «und», so‘ng o‘nlik (20) qo‘shib yoziladi — hammasi bitta so‘zda!",
      },
      {
        patternDe: "16 sechzehn · 17 siebzehn · 30 dreißig",
        uzbekMeaning: "3 ta majburiy imlo istisnosi",
        tipUz: "60 = sechzig, 70 = siebzig; 30 esa boshqalardan farqli ‘-ßig’ (dreißig) bilan yoziladi.",
      },
      {
        patternDe: "Narx: 4,50 € = vier Euro fünfzig",
        uzbekMeaning: "Narx va yosh aytish",
        tipUz: "«Euro» birlik ham, ko‘plik ham o‘zgarmaydi («vier Euro», «vier Euros» emas!).",
      },
    ],
    amaliyQuiz: [
      {
        id: "m3-q1",
        promptUz: "«Siebenundvierzig» soni raqamda nechchi?",
        audioText: "siebenundvierzig",
        options: ["74", "47", "17"],
        correctAnswer: "47",
        explanationUz:
          "Teskari o‘qish: sieben (7) + und + vierzig (40) = 47!",
      },
      {
        id: "m3-q2",
        promptUz: "Qaysi yozuv 100% to‘g‘ri?",
        audioText: "sechzehn, dreißig",
        options: [
          "sechszehn va dreizig",
          "sechzehn va dreißig",
          "sechzig va siebenzehn",
        ],
        correctAnswer: "sechzehn va dreißig",
        explanationUz:
          "16 = sechzehn (‘s’ tushadi), 30 = dreißig (‘-ßig’ bilan yoziladi).",
      },
      {
        id: "m3-q3",
        promptUz: "«12,90 €» narxi og‘zaki nutqda qanday aytiladi?",
        audioText: "zwölf Euro neunzig",
        options: [
          "zwölf Euro neunzig",
          "zwölf Euros neunzehn",
          "zweiundzehn Euro neun",
        ],
        correctAnswer: "zwölf Euro neunzig",
        explanationUz:
          "Yevro narxlarida «Euro» qo‘shimchasiz qoladi: zwölf Euro neunzig.",
      },
    ],
    canDoChecksUz: [
      "0 dan 100 gacha barcha sonlarni o‘qiy olaman va diktantda yoza olaman.",
      "Telefon raqamimni va yoshimni nemischa ayta olaman.",
      "Do‘kon va kafeda narxlarni (Masalan: 7 Euro 50) tushuna olaman.",
    ],
  },
  {
    id: "a0-m4-kursraum",
    code: "A0.4",
    titleDe: "Im Kursraum",
    titleUz: "Sinfxonada va dars ko‘rsatmalari",
    hoursLabel: "3 soat",
    nutqVazifalariUz:
      "O‘qituvchi ko‘rsatmalarini tushunish; takrorlashni va izohni so‘rash; «tushunmayapman» deya olish.",
    summaryUz:
      "Darsda eng ko‘p uchraydigan buyumlar (Buch, Heft, Stift, Tafel) hamda o‘qituvchi bilan jonli muloqot iboralari.",
    grammarSummaryUz:
      "Buyruq (Imperativ — rasmiy tayyor iboralar: Lesen Sie! Hören Sie!); oddiy so‘roq: Was ist das? — Das ist …",
    amaliyIshTitleUz: "TPR sinfxona topshirig‘i va ko‘rsatmalarni tushunish",
    amaliyIshDescUz:
      "O‘qituvchi buyruqlarini (Lesen Sie! Schreiben Sie! Wiederholen Sie bitte!) eshitib mos harakatni toping.",
    amaliyMode: "kursraum_tpr",
    linkedSectionIds: ["a0-s09-kundalik", "a0-s15-savollar"],
    leksika: [
      {
        de: "das Buch",
        article: "das",
        uz: "kitob",
        pronunciationUz: "‘das bux’ — ‘ch’ qattiq x",
        exampleDe: "Öffnen Sie bitte das Buch!",
        exampleUz: "Iltimos, kitobni oching!",
      },
      {
        de: "das Heft",
        article: "das",
        uz: "daftar",
        pronunciationUz: "‘das heft’",
        exampleDe: "Schreiben Sie das ins Heft.",
        exampleUz: "Buni daftarga yozing.",
      },
      {
        de: "der Stift",
        article: "der",
        uz: "ruchka / qalam",
        pronunciationUz: "‘der shtift’ — st = sht!",
        exampleDe: "Haben Sie einen Stift?",
        exampleUz: "Sizda ruchka bormi?",
      },
      {
        de: "die Tafel",
        article: "die",
        uz: "doska",
        pronunciationUz: "‘di ta:-fel’",
        exampleDe: "Schauen Sie an die Tafel.",
        exampleUz: "Doskaga qarang.",
      },
      {
        de: "die Tür / das Fenster",
        article: "die",
        uz: "eshik / deraza",
        pronunciationUz: "‘di tyur’ / ‘das fen-sta’",
        exampleDe: "Machen Sie bitte das Fenster auf!",
        exampleUz: "Iltimos, derazani oching!",
      },
      {
        de: "Lesen Sie! / Hören Sie! / Schreiben Sie!",
        uz: "O‘qing! / Eshiting! / Yozing!",
        pronunciationUz: "‘le:zen zi / ho‘:ren zi / shrayben zi’",
        exampleDe: "Hören Sie den Text und lesen Sie mit!",
        exampleUz: "Matnni eshiting va birga o‘qing!",
      },
      {
        de: "Wiederholen Sie bitte!",
        uz: "Iltimos, qaytaring!",
        pronunciationUz: "‘vi-der-ho:-len zi bi-te’",
        exampleDe: "Entschuldigung, wiederholen Sie bitte!",
        exampleUz: "Kechirasiz, yana bir marta qaytaring!",
      },
      {
        de: "Was bedeutet …?",
        uz: "… nimani anglatadi?",
        pronunciationUz: "‘vas be-doy-tet’ — eu = oy!",
        exampleDe: "Was bedeutet «Stift» auf Usbekisch?",
        exampleUz: "«Stift» o‘zbekchada nimani anglatadi?",
      },
    ],
    grammarRows: [
      {
        patternDe: "Lesen Sie! Hören Sie! Schreiben Sie!",
        uzbekMeaning: "Rasmiy buyruq / iltimos (Imperativ)",
        tipUz: "Fe’l 1-o‘ringa chiqadi, ketidan darhol «Sie» keladi. «bitte» qo‘shilsa yanada odobli bo‘ladi.",
      },
      {
        patternDe: "Was ist das? — Das ist ein Stift / eine Tafel.",
        uzbekMeaning: "Predmet so‘rash va javob berish",
        tipUz: "«Was ist das?» savoliga doim «Das ist ...» deb boshlang.",
      },
      {
        patternDe: "Ich verstehe das nicht. / Noch einmal, bitte.",
        uzbekMeaning: "Tushunmaganda yordam so‘rash",
        tipUz: "Darsda jim turmang — shu ikki ibora eng ko‘p kerak bo‘ladi!",
      },
    ],
    amaliyQuiz: [
      {
        id: "m4-q1",
        promptUz: "O‘qituvchi «Hören Sie zu und schreiben Sie!» desa, nima qilishingiz kerak?",
        audioText: "Hören Sie zu und schreiben Sie!",
        options: [
          "Eshiting va yozing",
          "O‘qing va eshikni oching",
          "Kitobni yoping va turing",
        ],
        correctAnswer: "Eshiting va yozing",
        explanationUz:
          "«hören» = eshitmoq, «schreiben» = yozmoq.",
      },
      {
        id: "m4-q2",
        promptUz: "Yangi so‘zning ma’nosini o‘qituvchidan so‘rash uchun qaysi savol to‘g‘ri?",
        audioText: "Was bedeutet das?",
        options: [
          "Woher kommen Sie?",
          "Was bedeutet das?",
          "Wie alt sind Sie?",
        ],
        correctAnswer: "Was bedeutet das?",
        explanationUz:
          "«Was bedeutet ...?» = «... nimani bildiradi / ma’nosi nima?».",
      },
      {
        id: "m4-q3",
        promptUz: "Biror gapni eshitmay qolsangiz, qaytarishni qanday so‘raysiz?",
        audioText: "Wiederholen Sie bitte!",
        options: [
          "Wiederholen Sie bitte!",
          "Lesen Sie bitte!",
          "Auf Wiedersehen!",
        ],
        correctAnswer: "Wiederholen Sie bitte!",
        explanationUz:
          "«wiederholen» = takrorlamoq -> «Wiederholen Sie bitte!» (Iltimos, qaytaring!).",
      },
    ],
    canDoChecksUz: [
      "Sinfxonadagi asosiy buyumlarni (Buch, Heft, Stift, Tisch, Tafel, Tür, Fenster) artikli bilan ayta olaman.",
      "Lesen Sie / Hören Sie / Schreiben Sie kabi dars ko‘rsatmalarini tushunaman.",
      "«Was bedeutet …?» va «Wiederholen Sie bitte!» deb bemalol so‘ray olaman.",
    ],
  },
  {
    id: "a0-m5-artikel",
    code: "A0.5",
    titleDe: "Der, die, das — Artikel und Genus",
    titleUz: "Artikl va grammatik jins",
    hoursLabel: "3 soat",
    nutqVazifalariUz:
      "Otni har doim artikli bilan birga yodlash odatini shakllantirish; predmetni aniq va noaniq shaklda nomlash.",
    summaryUz:
      "Rang-kodlash tizimi: der ■ (ko‘k), die ▲ (qizil), das ● (yashil) hamda ko‘plikda doimo die (Pl.).",
    grammarSummaryUz:
      "Bilgili artikl (der/die/das), noaniq artikl (ein/eine) va ko‘plik haqida dastlabki tushuncha (die Bücher, die Lampen).",
    amaliyIshTitleUz: "Rangli kartochkalar: der (ko‘k) · die (qizil) · das (yashil)",
    amaliyIshDescUz:
      "Har bir otning jinsini rang + shakl yordamida toping va noaniq artikl (ein/eine) ga aylantiring.",
    amaliyMode: "article_colors",
    linkedSectionIds: ["a0-s06-artikllar"],
    leksika: [
      {
        de: "der Tisch",
        article: "der",
        uz: "stol (ko‘k ■ — maskulin)",
        pronunciationUz: "‘der tish’",
        exampleDe: "Der Tisch ist braun. Das ist ein Tisch.",
        exampleUz: "Stol jigarrang. Bu bitta stol.",
      },
      {
        de: "der Apfel",
        article: "der",
        uz: "olma (ko‘k ■ — ko‘pligi: die Äpfel)",
        pronunciationUz: "‘der ap-fel’",
        exampleDe: "Der Apfel ist rot und süß.",
        exampleUz: "Olma qizil va shirin.",
      },
      {
        de: "die Lampe",
        article: "die",
        uz: "chiroq / lampa (qizil ▲ — feminin)",
        pronunciationUz: "‘di lam-pe’",
        exampleDe: "Die Lampe ist hell. Das ist eine Lampe.",
        exampleUz: "Chiroq yorug‘. Bu bitta chiroq.",
      },
      {
        de: "die Wohnung",
        article: "die",
        uz: "kvartira (-ung doimo die ▲)",
        pronunciationUz: "‘di vo:-nung’",
        exampleDe: "Die Wohnung hat drei Zimmer.",
        exampleUz: "Kvartirada uchta xona bor.",
      },
      {
        de: "das Mädchen",
        article: "das",
        uz: "qiz bola (-chen doimo das ●)",
        pronunciationUz: "‘das med-hen’",
        exampleDe: "Das Mädchen liest ein Buch.",
        exampleUz: "Qizcha kitob o‘qiyapti.",
      },
      {
        de: "das Auto",
        article: "das",
        uz: "avtomobil (yashil ● — neutrum)",
        pronunciationUz: "‘das au-to’",
        exampleDe: "Das Auto ist schnell.",
        exampleUz: "Mashina tez.",
      },
      {
        de: "die Bücher (Pl.)",
        article: "die",
        uz: "kitoblar (ko‘plikda hamma otlar = die!)",
        pronunciationUz: "‘di byu-her’",
        exampleDe: "Die Bücher liegen auf dem Tisch.",
        exampleUz: "Kitoblar stol ustida turibdi.",
      },
    ],
    grammarRows: [
      {
        patternDe: "der ■ (ko‘k) / das ● (yashil) → ein",
        uzbekMeaning: "Maskulin va Neutrum noaniq artikli",
        tipUz: "der Tisch -> ein Tisch; das Buch -> ein Buch (bir xil «ein»!).",
      },
      {
        patternDe: "die ▲ (qizil) → eine",
        uzbekMeaning: "Feminin noaniq artikli",
        tipUz: "die Lampe -> eine Lampe; qo‘shimcha -ung, -heit, -keit, -ie bilan tugagan otlar 100% «die».",
      },
      {
        patternDe: "Ko‘plik (Plural) → har doim die (ein yo‘q!)",
        uzbekMeaning: "Ko‘plik qoidasi",
        tipUz: "‘die Äpfel’ ayol jinsi emas — ko‘plik! Ko‘plikda ‘ein/eine’ ishlatilmaydi.",
      },
    ],
    amaliyQuiz: [
      {
        id: "m5-q1",
        promptUz: "«Die Lampe» so‘zini noaniq artikl bilan ayting: «Bu bitta chiroq.»",
        audioText: "Das ist eine Lampe.",
        options: [
          "Das ist ein Lampe.",
          "Das ist eine Lampe.",
          "Das ist einen Lampe.",
        ],
        correctAnswer: "Das ist eine Lampe.",
        explanationUz:
          "«die Lampe» — ayol jinsi (qizil ▲), shuning uchun «eine Lampe» bo‘ladi.",
      },
      {
        id: "m5-q2",
        promptUz: "Nima uchun «Mädchen» (qiz bola) so‘zining artikli «das ●»?",
        audioText: "Das Mädchen",
        options: [
          "Sababi bu istisno qoida emas: -chen qo‘shimchasi doim ‘das’ beradi",
          "Barcha odamlar ‘das’ bo‘ladi",
          "Ko‘plikda bo‘lgani uchun",
        ],
        correctAnswer:
          "Sababi bu istisno qoida emas: -chen qo‘shimchasi doim ‘das’ beradi",
        explanationUz:
          "Grammatik jins qo‘shimchaga bog‘liq: -chen va -lein kichraytirish qo‘shimchalari har doim «das» oladi.",
      },
      {
        id: "m5-q3",
        promptUz: "«der Apfel» ko‘plikda (olmalar) qaysi artikl bilan keladi?",
        audioText: "Die Äpfel",
        options: ["der Äpfel", "das Äpfel", "die Äpfel"],
        correctAnswer: "die Äpfel",
        explanationUz:
          "Jinsidan qat’i nazar barcha otlar ko‘plikda (Plural) faqat «die» artiklini oladi!",
      },
    ],
    canDoChecksUz: [
      "Har bir yangi nemis otini artikli bilan (der/die/das) yodlash qoidasini tushunaman.",
      "der/das uchun «ein», die uchun «eine» ni to‘g‘ri qo‘ya olaman.",
      "Ko‘plikdagi «die» bilan ayol jinsidagi «die» ni farqlay olaman.",
    ],
  },
  {
    id: "a0-m6-wer-bin-ich",
    code: "A0.6",
    titleDe: "Wer bin ich?",
    titleUz: "Men kimman? (Birinchi tanishuv)",
    hoursLabel: "4 soat",
    nutqVazifalariUz:
      "Ismini, kelib chiqishini va biladigan tillarini ayta olish; oddiy shaxsiy savollarga javob berish.",
    summaryUz:
      "O‘zini tanishtirishning 3 asosiy fe’li (heißen, kommen, sein), mamlakatlar, tillar va Wie?/Woher? savollari.",
    grammarSummaryUz:
      "ich / du / Sie bilan fe’llar tuslanishi: heißen, kommen, sein (ich bin, du bist, Sie sind); W-savol: Wie? Woher?",
    amaliyIshTitleUz: "«Kennenlern-Spiel» — Suhbatdosh bilan tanishish dialogi",
    amaliyIshDescUz:
      "Ismi, davlati va tilini so‘rab-javob berishda to‘g‘ri fe’l qo‘shimchasini (-e, -st, -en) tanlang.",
    amaliyMode: "wer_bin_ich",
    linkedSectionIds: ["a0-s03-tanishuv", "a0-s13-fellar"],
    leksika: [
      {
        de: "Ich heiße …",
        uz: "Mening ismim …",
        pronunciationUz: "‘ih hay-se’ — ß = ss",
        exampleDe: "Hallo! Ich heiße Aziz. Wie heißt du?",
        exampleUz: "Salom! Ismim Aziz. Sening isming nima?",
      },
      {
        de: "Ich komme aus Usbekistan",
        uz: "Men O‘zbekistondanman",
        pronunciationUz: "‘ih ko-me aus uz-be-kis-tan’",
        exampleDe: "Woher kommen Sie? — Aus Taschkent.",
        exampleUz: "Qayerdansiz? — Toshkentdan.",
      },
      {
        de: "Ich wohne in …",
        uz: "Men … da yashayman",
        pronunciationUz: "‘ih vo:-ne in’ — h soqov",
        exampleDe: "Ich wohne in Samarkand.",
        exampleUz: "Men Samarqandda yashayman.",
      },
      {
        de: "Ich spreche Usbekisch und Deutsch",
        uz: "Men o‘zbekcha va nemischa gapiraman",
        pronunciationUz: "‘ih shpre-he’ — sp = shp!",
        exampleDe: "Welche Sprachen sprichst du?",
        exampleUz: "Qaysi tillarda gapirasan?",
      },
      {
        de: "Deutschland / Österreich / die Schweiz",
        uz: "Germaniya / Avstriya / Shveytsariya (DACH)",
        pronunciationUz: "‘doych-land / o‘s-ter-rayh / di shvayts’",
        exampleDe: "In der Schweiz spricht man auch Deutsch.",
        exampleUz: "Shveytsariyada ham nemischa gaplashiladi.",
      },
      {
        de: "Woher? / Wie? / Wer?",
        uz: "Qayerdan? / Qanday? / Kim?",
        pronunciationUz: "‘vo-her / vi / ver’ — w = v",
        exampleDe: "Wer ist das? — Das ist meine Kollegin.",
        exampleUz: "Bu kim? — Bu mening hamkasbim.",
      },
    ],
    grammarRows: [
      {
        patternDe: "ich heiße · du heißt · Sie heißen",
        uzbekMeaning: "‘heißen’ (ismi bo‘lmoq)",
        tipUz: "‘ß’ dan keyin ‘du’ shaklida faqat ‘-t’ qo‘shiladi: du heißt (‘heißst’ emas!).",
      },
      {
        patternDe: "ich bin · du bist · Sie sind",
        uzbekMeaning: "‘sein’ (bo‘lmoq — eng muhim fe’l)",
        tipUz: "O‘zbekchada tushib qoladigan «-man/-san/-siz» qo‘shimchasi nemischada albatta ‘bin/bist/sind’ bo‘lib turadi.",
      },
      {
        patternDe: "Woher kommst du? (kelib chiqish) vs Wo wohnst du? (joy)",
        uzbekMeaning: "Woher + aus vs Wo + in",
        tipUz: "«Woher» -> «aus» bilan javob; «Wo» -> «in» bilan javob beriladi.",
      },
    ],
    amaliyQuiz: [
      {
        id: "m6-q1",
        promptUz: "«Men Buxorodanman» gapini to‘g‘ri tuzing:",
        audioText: "Ich komme aus Buchara.",
        options: [
          "Ich wohne aus Buchara.",
          "Ich komme aus Buchara.",
          "Ich bin in Buchara kommen.",
        ],
        correctAnswer: "Ich komme aus Buchara.",
        explanationUz:
          "Kelib chiqish shahri yoki mamlakati har doim «kommen + aus» bilan aytiladi.",
      },
      {
        id: "m6-q2",
        promptUz: "«Siz kim-siz?» va «Men Madinaman» juftligini toping:",
        audioText: "Wer sind Sie? Ich bin Madina.",
        options: [
          "Wer sind Sie? — Ich bin Madina.",
          "Wer bist Sie? — Ich ist Madina.",
          "Wo sind Sie? — Ich heiße Madina.",
        ],
        correctAnswer: "Wer sind Sie? — Ich bin Madina.",
        explanationUz:
          "‘Sie’ bilan ‘sind’, ‘ich’ bilan ‘bin’ keladi; «Kim?» so‘zi = «Wer?».",
      },
      {
        id: "m6-q3",
        promptUz: "Shveytsariyaning artikli bormi?",
        audioText: "die Schweiz",
        options: [
          "Ha — ‘die Schweiz’ (in der Schweiz)",
          "Yo‘q, hamma mamlakatlar artiklsiz",
        ],
        correctAnswer: "Ha — ‘die Schweiz’ (in der Schweiz)",
        explanationUz:
          "Ko‘p mamlakatlar (Usbekistan, Deutschland) artiklsiz, lekin ‘die Schweiz’ va ‘die Türkei’ kabi istisnolar ‘die’ artikli bilan keladi.",
      },
    ],
    canDoChecksUz: [
      "Ismimni, kelgan davlatimni va biladigan tillarimni nemischada ayta olaman.",
      "heißen, kommen, wohnen va sein fe’llarini ich, du, Sie bilan to‘g‘ri tuslay olaman.",
      "Wie?, Woher? va Wer? savollariga adashmay javob bera olaman.",
    ],
  },
  {
    id: "a0-m7-dinge-farben",
    code: "A0.7",
    titleDe: "Dinge und Farben",
    titleUz: "Narsalar va ranglar",
    hoursLabel: "3 soat",
    nutqVazifalariUz:
      "Atrofdagi narsalarni nomlash va rangini tasvirlash; «Bu nima? Bu …mi?» savollariga ijobiy yoki inkor javob berish.",
    summaryUz:
      "Sumkangizdagi va stol ustidagi buyumlar (Handy, Tasche, Schlüssel, Brille), asosiy ranglar hamda Ja/Nein savol va inkor.",
    grammarSummaryUz:
      "Ja/Nein-savol (Fe’l 1-o‘rinda: Ist das ein Handy?); inkor: nein, nicht / kein (tanishtiruv darajasida).",
    amaliyIshTitleUz: "“Sumkamdagi 5 narsa” — Interaktiv taqdimot konstruktori",
    amaliyIshDescUz:
      "Sumkangizdagi 3–5 ta buyum va uning rangini tanlang — dastur siz uchun to‘g‘ri 3 jumlali nemischa taqdimot va audio tuzib beradi!",
    amaliyMode: "bag_items",
    linkedSectionIds: ["a0-s08-ranglar", "a0-s14-gaplar"],
    leksika: [
      {
        de: "das Handy",
        article: "das",
        uz: "mobil telefon",
        pronunciationUz: "‘das hen-di’",
        exampleDe: "Ist das dein Handy? — Ja, das Handy ist schwarz.",
        exampleUz: "Bu sening telefoningmi? — Ha, telefon qora.",
      },
      {
        de: "die Tasche",
        article: "die",
        uz: "sumka",
        pronunciationUz: "‘di ta-she’ — sch = sh",
        exampleDe: "In meiner Tasche ist ein Buch.",
        exampleUz: "Sumkamda bitta kitob bor.",
      },
      {
        de: "der Schlüssel",
        article: "der",
        uz: "kalit",
        pronunciationUz: "‘der shlyu-sel’ — ü ingichka",
        exampleDe: "Wo ist mein Schlüssel?",
        exampleUz: "Kalitim qayerda?",
      },
      {
        de: "die Brille",
        article: "die",
        uz: "ko‘zoynak",
        pronunciationUz: "‘di bri-le’",
        exampleDe: "Die Brille ist modern.",
        exampleUz: "Ko‘zoynak zamonaviy.",
      },
      {
        de: "rot / blau / grün / gelb / schwarz / weiß",
        uz: "qizil / ko‘k / yashil / sariq / qora / oq",
        pronunciationUz: "‘rot / blau / gryun / gelp / shvarts / vays’",
        exampleDe: "Meine Tasche ist blau und groß.",
        exampleUz: "Sumkam ko‘k va katta.",
      },
      {
        de: "Nein, das ist nicht … / kein …",
        uz: "Yo‘q, bu … emas",
        pronunciationUz: "‘nayn, das ist niht / kayn’",
        exampleDe: "Nein, das ist nicht rot. Das ist kein Stift.",
        exampleUz: "Yo‘q, bu qizil emas. Bu ruchka emas.",
      },
    ],
    grammarRows: [
      {
        patternDe: "Ist das ein Buch? — Ja / Nein, das ist kein Buch.",
        uzbekMeaning: "Ja/Nein savol (Fe’l 1-o‘ringa chiqadi!)",
        tipUz: "O‘zbekchada «-mi?» oxiriga qo‘shilsa, nemischada fe’l gapning ENG BOSHIGA o‘tadi.",
      },
      {
        patternDe: "nicht + sifat (nicht rot)  vs  kein + ot (kein Buch)",
        uzbekMeaning: "Sifatni ‘nicht’, otni ‘kein’ inkor qiladi",
        tipUz: "‘Das ist nicht blau’ (rang — sifat), lekin ‘Das ist keine Tasche’ (sumka — ot).",
      },
    ],
    amaliyQuiz: [
      {
        id: "m7-q1",
        promptUz: "«Bu sening kalitingmi?» savolining to‘g‘ri nemischa tartibi qaysi?",
        audioText: "Ist das dein Schlüssel?",
        options: [
          "Das ist dein Schlüssel?",
          "Ist das dein Schlüssel?",
          "Was ist das dein Schlüssel?",
        ],
        correctAnswer: "Ist das dein Schlüssel?",
        explanationUz:
          "Ha/Yo‘q savollarida tuslangan fe’l (‘Ist’) 1-o‘rinda turadi.",
      },
      {
        id: "m7-q2",
        promptUz: "«Bu sumka qizil emas» gapida qaysi inkor ishlatiladi?",
        audioText: "Diese Tasche ist nicht rot.",
        options: ["kein rot", "nicht rot", "nein rot"],
        correctAnswer: "nicht rot",
        explanationUz:
          "‘rot’ rang-sifat bo‘lgani uchun ‘nicht’ bilan inkor qilinadi.",
      },
      {
        id: "m7-q3",
        promptUz: "«Schlüssel» so‘zining artikli va ma’nosi nima?",
        audioText: "der Schlüssel",
        options: [
          "die Schlüssel — ko‘zoynak",
          "der Schlüssel — kalit",
          "das Schlüssel — sumka",
        ],
        correctAnswer: "der Schlüssel — kalit",
        explanationUz:
          "der Schlüssel ■ (kalit) — erkak jinsida, ko‘pligi «die Schlüssel».",
      },
    ],
    canDoChecksUz: [
      "Handy, Tasche, Schlüssel, Brille va ranglarni bemalol ayta olaman.",
      "«Ist das …?» savolini tuzib, «Ja» yoki «Nein, nicht/kein» bilan javob bera olaman.",
      "Sumkamdagi 5 ta buyumni ranglari bilan 3 jumlada tasvirlay olaman.",
    ],
  },
  {
    id: "a0-m8-gespraech",
    code: "A0.8",
    titleDe: "Mein erstes Gespräch",
    titleUz: "Birinchi mustaqil suhbat (A1 ga ko‘prik)",
    hoursLabel: "3 soat",
    nutqVazifalariUz:
      "A1 ga o‘tish uchun yakuniy amaliy mashq: o‘zini to‘liq tanishtirish (ism, yosh, davlat, shahar, til, telefon raqami).",
    summaryUz:
      "A0.1–A0.7 barcha leksikasi va grammatikasini birlashtiruvchi mini-test hamda shaxsiy vizitka («Meine Visitenkarte») loyihasi.",
    grammarSummaryUz:
      "Yakuniy takrorlash: sein, heißen, kommen, sprechen; ich/du/Sie; artikl der/die/das; W-savollar va telefon raqamlari.",
    amaliyIshTitleUz: "“Meine Visitenkarte” — O‘z vizitkangizni tuzing va tinglang",
    amaliyIshDescUz:
      "Ma’lumotlaringizni kiriting — interaktiv nemischa vizitka tayyor bo‘ladi, uni audio qilib eshitishingiz va A0 yakuniy mini-testidan o‘tishingiz mumkin.",
    amaliyMode: "visitenkarte",
    linkedSectionIds: ["a0-s07-oila", "a0-s10-ovqat", "a0-s11-kunlar", "a0-s12-vaqt"],
    leksika: [
      {
        de: "die Visitenkarte",
        article: "die",
        uz: "tashrif qog‘ozi (vizitka)",
        pronunciationUz: "‘vi-zi-ten-kar-te’",
        exampleDe: "Hier ist meine Visitenkarte.",
        exampleUz: "Mana mening vizitkam.",
      },
      {
        de: "… Jahre alt sein",
        uz: "… yoshda bo‘lmoq",
        pronunciationUz: "‘ya:-re alt zayn’",
        exampleDe: "Ich bin dreiundzwanzig Jahre alt.",
        exampleUz: "Men yigirma uch yoshdaman.",
      },
      {
        de: "Ich lerne Deutsch",
        uz: "Men nemis tilini o‘rganyapman",
        pronunciationUz: "‘ih ler-ne doych’",
        exampleDe: "Ich lerne jetzt A1 Deutsch.",
        exampleUz: "Men hozir A1 nemis tilini o‘rganyapman.",
      },
      {
        de: "Geschafft! / Alles klar!",
        uz: "Uddaladim! / Hammasi tushunarli!",
        pronunciationUz: "‘ge-shaft / a-les klar’",
        exampleDe: "A0 geschafft — ich bin bereit für A1!",
        exampleUz: "A0 ni tugatdim — A1 ga tayyorman!",
      },
    ],
    grammarRows: [
      {
        patternDe: "Ism + Kelib chiqish + Yosh + Til + Raqam",
        uzbekMeaning: "A0 yakuniy 5 jumlali monolog formulasi",
        tipUz: "Hallo! Ich heiße … Ich komme aus … Ich bin … Jahre alt. Ich spreche … Meine Nummer ist …",
      },
      {
        patternDe: "80% Can-Do o‘z-o‘zini baholash mezoni",
        uzbekMeaning: "Keyingi bosqichga o‘tish sharti",
        tipUz: "Darslikka ko‘ra, moduldagi nutq vazifalarining kamida 80% ini mustaqil bajarsangiz A1.1 ga tayyorsiz!",
      },
    ],
    amaliyQuiz: [
      {
        id: "m8-q1",
        promptUz: "Yoshni aytishda qaysi fe’l ishlatiladi: «Men 22 yoshdaman»?",
        audioText: "Ich bin zweiundzwanzig Jahre alt.",
        options: [
          "Ich habe zweiundzwanzig Jahre.",
          "Ich bin zweiundzwanzig Jahre alt.",
          "Ich komme zweiundzwanzig Jahre.",
        ],
        correctAnswer: "Ich bin zweiundzwanzig Jahre alt.",
        explanationUz:
          "Nemischada yosh ‘haben’ bilan emas, doim ‘sein’ (bin/bist/ist) + «Jahre alt» bilan aytiladi!",
      },
      {
        id: "m8-q2",
        promptUz: "O‘zini tanishtirayotganda qaysi javob telefon raqamini so‘raydi?",
        audioText: "Wie ist Ihre Telefonnummer?",
        options: [
          "Woher kommen Sie?",
          "Wie ist Ihre Telefonnummer?",
          "Was bedeutet das?",
        ],
        correctAnswer: "Wie ist Ihre Telefonnummer?",
        explanationUz:
          "«Wie ist Ihre Telefonnummer?» (Rasmiy) / «Wie ist deine Nummer?» (Norasmiy).",
      },
      {
        id: "m8-q3",
        promptUz: "«Men o‘zbekcha, ruscha va biroz nemischa gapiraman» — to‘g‘ri variant:",
        audioText: "Ich spreche Usbekisch, Russisch und ein bisschen Deutsch.",
        options: [
          "Ich spreche Usbekisch, Russisch und ein bisschen Deutsch.",
          "Ich sprechen Usbekisch und Deutsch.",
          "Ich bin Usbekisch sprechen.",
        ],
        correctAnswer: "Ich spreche Usbekisch, Russisch und ein bisschen Deutsch.",
        explanationUz:
          "‘ich’ bilan fe’l ‘-e’ oladi: ich spreche.",
      },
    ],
    canDoChecksUz: [
      "Ismim, yoshim, davlatim, tillarim va telefon raqamimni qo‘shib 5 jumlali tanishtiruv ayta olaman.",
      "Shaxsiy «Meine Visitenkarte» ma’lumotlarimni nemischada to‘ldira olaman.",
      "Endi Start Deutsch A1.1 modulini boshlashga tayyorman!",
    ],
  },
];

export const LESSON_FIVE_STAGE_BLUEPRINT = [
  { num: 1, nameDe: "Aufwärmen", uz: "Oldingi mavzuni eslash va kichik suhbat" },
  { num: 2, nameDe: "Einführung", uz: "Yangi leksika va grammatika kontekstda" },
  { num: 3, nameDe: "Üben", uz: "To‘ldirish, moslashtirish va gap tuzish" },
  { num: 4, nameDe: "Anwenden", uz: "Rolli o‘yin, vizitka yoki harflab diktovka" },
  { num: 5, nameDe: "Abschluss", uz: "Xulosa va «Ich kann …» o‘z-o‘zini baholash" },
] as const;

export const A1_MODULE_OVERVIEW: CefrOverviewModule[] = [
  { code: "A1.1", titleDe: "Sich vorstellen", titleUz: "O‘zini tanishtirish", hours: "8 soat", goalUz: "Anketa, manzil, W-savollar" },
  { code: "A1.2", titleDe: "Familie und Freunde", titleUz: "Oila va do‘stlar", hours: "8 soat", goalUz: "Egalik olmoshi, ko‘plik, haben" },
  { code: "A1.3", titleDe: "Beruf und Arbeit", titleUz: "Kasb va ish", hours: "8 soat", goalUz: "-in qo‘shimchasi, nicht/kein" },
  { code: "A1.4", titleDe: "Uhrzeit, Tage und Termine", titleUz: "Soat, kunlar va uchrashuv", hours: "8 soat", goalUz: "um/am/im, tartib sonlar" },
  { code: "A1.5", titleDe: "Mein Tag", titleUz: "Mening kunim", hours: "8 soat", goalUz: "Ajraluvchi fe’llar (aufstehen)" },
  { code: "A1.6", titleDe: "Essen und Trinken", titleUz: "Ovqat va ichimliklar", hours: "8 soat", goalUz: "Akkusativ (der→den), Ich hätte gern" },
  { code: "A1.7", titleDe: "Einkaufen und Kleidung", titleUz: "Xarid va kiyim", hours: "8 soat", goalUz: "dieser/welch-, 1000+ sonlar" },
  { code: "A1.8", titleDe: "Wohnen", titleUz: "Turar joy", hours: "8 soat", goalUz: "Es gibt + Akk., Wo? + Dativ" },
  { code: "A1.9", titleDe: "In der Stadt unterwegs", titleUz: "Shaharda yo‘l topish", hours: "8 soat", goalUz: "mit/bei/nach/zu/aus, Imperativ" },
  { code: "A1.10", titleDe: "Freizeit und Hobbys", titleUz: "Bo‘sh vaqt va hobbilar", hours: "8 soat", goalUz: "Modal fe’llar va Satzklammer" },
  { code: "A1.11", titleDe: "Gesundheit und Körper", titleUz: "Salomatlik va tana", hours: "8 soat", goalUz: "sollen/müssen, mir/dir weh tun" },
  { code: "A1.12", titleDe: "Wochenende, Wetter und Urlaub", titleUz: "Dam olish va ob-havo", hours: "8 soat", goalUz: "Perfekt (haben/sein + Partizip II)" },
  { code: "A1.R", titleDe: "Prüfungsvorbereitung A1", titleUz: "Takrorlash va Start Deutsch 1", hours: "10 soat", goalUz: "650–800 so‘z va mock-test" },
];

export const A2_MODULE_OVERVIEW: CefrOverviewModule[] = [
  { code: "A2.1", titleDe: "Vergangenes erzählen", titleUz: "O‘tmishni hikoya qilish", hours: "9 soat", goalUz: "Perfekt, Präteritum, vor/seit/als" },
  { code: "A2.2", titleDe: "Wohnen und Nachbarschaft", titleUz: "Turar joy va qo‘shnichilik", hours: "9 soat", goalUz: "Wechselpräpositionen, weil/dass/denn" },
  { code: "A2.3", titleDe: "Beruf und Bewerbung", titleUz: "Kasb, ariza va mehnat", hours: "9 soat", goalUz: "dass/wenn/ob, Dativ olmoshlari" },
  { code: "A2.4", titleDe: "Gesundheit und Lebensweise", titleUz: "Salomatlik va turmush", hours: "9 soat", goalUz: "Qaytim fe’llar, sollte/könnte" },
  { code: "A2.5", titleDe: "Aussehen, Kleidung und Mode", titleUz: "Tashqi ko‘rinish va moda", hours: "9 soat", goalUz: "Sifat tuslanishi, Komparativ/Superlativ" },
  { code: "A2.6", titleDe: "Reisen und Verkehr", titleUz: "Sayohat va transport", hours: "9 soat", goalUz: "da(r)-, deshalb/trotzdem/obwohl" },
  { code: "A2.7", titleDe: "Stadt, Land und Umwelt", titleUz: "Shahar, qishloq va ekologiya", hours: "9 soat", goalUz: "Futur I, Genitiv kirish, fikr bildirish" },
  { code: "A2.8", titleDe: "Feste und Traditionen", titleUz: "Bayramlar va Navro‘z", hours: "9 soat", goalUz: "wenn/als, Konjunktiv II, sanalar" },
  { code: "A2.9", titleDe: "Medien und Technik", titleUz: "Media va texnologiya", hours: "9 soat", goalUz: "Bilvosita savol (ob/wo), wofür/worüber" },
  { code: "A2.10", titleDe: "Schule, Studium und Karriere", titleUz: "Ta’lim va rivojlanish", hours: "9 soat", goalUz: "damit / um…zu, während/bevor/nachdem" },
  { code: "A2.11", titleDe: "Dienstleistungen und Behörden", titleUz: "Xizmatlar va idoralar", hours: "9 soat", goalUz: "Rasmiy iltimos, Passiv kirish" },
  { code: "A2.12", titleDe: "Zukunft, Pläne und Träume", titleUz: "Kelajak, rejalar va orzular", hours: "9 soat", goalUz: "wäre/hätte/würde shartli gaplar" },
  { code: "A2.R", titleDe: "Prüfungsvorbereitung A2", titleUz: "Goethe-Zertifikat A2 tayyorgarlik", hours: "12 soat", goalUz: "1300–1500 so‘z va 2 ta mock-test" },
];

export const GRAMMAR_MAP_A0_TO_A2: GrammarProgressionRow[] = [
  {
    areaUz: "Tovushlar va imlo",
    a0Uz: "Alifbo, Umlaut, ß, ch/sch/sp/st",
    a1Uz: "Gap intonatsiyasi, urg‘u",
    a2Uz: "Ritm, ulangan nutq, uzun so‘zlar",
  },
  {
    areaUz: "Ot va artikl",
    a0Uz: "der/die/das; ein/eine",
    a1Uz: "Nominativ, Akkusativ; ko‘plik; kein",
    a2Uz: "Dativ, Genitiv (kirish); Adjektivdeklination",
  },
  {
    areaUz: "Olmosh",
    a0Uz: "ich, du, Sie",
    a1Uz: "Shaxs olmoshlari, mein/dein, dieser",
    a2Uz: "Dativ olmoshlari; Reflexivpronomen; da(r)-",
  },
  {
    areaUz: "Fe’l",
    a0Uz: "sein, heißen, kommen",
    a1Uz: "Präsens, trennbare Verben, Modalverben, Imperativ",
    a2Uz: "Perfekt, Präteritum (sein/haben/modal), Futur I, Konjunktiv II",
  },
  {
    areaUz: "Gap tuzilishi",
    a0Uz: "Ja/Nein-savol; W-savol",
    a1Uz: "Fe’l 2-o‘rinda; Satzklammer; inkor",
    a2Uz: "Nebensatz: weil, dass, wenn, als, ob, damit; um … zu",
  },
  {
    areaUz: "Predloglar",
    a0Uz: "— (tanishtiruv: aus, in)",
    a1Uz: "in, auf, an; mit, nach, zu, von, aus, bei",
    a2Uz: "Wechselpräpositionen; fe’l + predlog; vaqt predloglari",
  },
  {
    areaUz: "Sifat va ravish",
    a0Uz: "Ranglar (rot, blau, grün …)",
    a1Uz: "Predikativ sifat; gern/lieber",
    a2Uz: "Tuslanish; Komparativ/Superlativ; deshalb, trotzdem, obwohl",
  },
];

export interface A0FehlerItem {
  id: string;
  afterModule: "A0.3" | "A0.6" | "A0.8";
  wrongDe: string;
  correctDe: string;
  reasonUz: string;
}

export const A0_FEHLERANALYSE_ITEMS: A0FehlerItem[] = [
  {
    id: "feh-1",
    afterModule: "A0.3",
    wrongDe: "«Vorname» → «vorname» deb v bilan o‘qish",
    correctDe: "Vorname → «for-na-me» (V = f!)",
    reasonUz: "Tub nemis so‘zlarida (Vater, Vorname, vier, viel) «V» har doim «f» tovushini beradi.",
  },
  {
    id: "feh-2",
    afterModule: "A0.3",
    wrongDe: "Soat 19:00 da uchrashganda: «Gute Nacht!»",
    correctDe: "Guten Abend! (uyqudan oldingina: Gute Nacht!)",
    reasonUz: "«Guten Abend» — kechki salomlashish; «Gute Nacht» — faqat uxlashdan oldin xayrlashish.",
  },
  {
    id: "feh-3",
    afterModule: "A0.3",
    wrongDe: "25 sonini «zwanzigfünf» yoki 17 ni «siebenzehn» deyish",
    correctDe: "fünfundzwanzig (25) · siebzehn (17)",
    reasonUz: "Nemischada 21–99 sonlar teskari (birlik + und + o‘nlik) o‘qiladi; 16/17 da esa «sechzehn / siebzehn» qisqaradi.",
  },
  {
    id: "feh-4",
    afterModule: "A0.6",
    wrongDe: "«Ich Jasur.» (fe’lsiz) yoki «Das ist ein Lampe.»",
    correctDe: "Ich bin Jasur. · Das ist eine Lampe.",
    reasonUz: "O‘zbek tilida «man/san» qo‘shimchasi tushsa-da, nemischada «sein» (bin/bist/ist) shart. «die Lampe» ayol jinsida «eine» oladi!",
  },
  {
    id: "feh-5",
    afterModule: "A0.6",
    wrongDe: "«Ich wohne aus Taschkent.»",
    correctDe: "Ich komme aus Taschkent. · Ich wohne in Taschkent.",
    reasonUz: "Kelib chiqish = «kommen + aus»; hozir yashash joyi = «wohnen + in».",
  },
  {
    id: "feh-6",
    afterModule: "A0.6",
    wrongDe: "«Wie heißt Sie?» yoki «Sie sind» ni kichik ‘sie sind’ (ular) bilan aralashtirish",
    correctDe: "Wie heißen Sie? (Siz) · Wie heißt du? (sen)",
    reasonUz: "Rasmiy «Sie» har doim KATTA S bilan yoziladi va fe’lga «-en» oladi.",
  },
  {
    id: "feh-7",
    afterModule: "A0.8",
    wrongDe: "«Ich habe 22 Jahre.»",
    correctDe: "Ich bin zweiundzwanzig Jahre alt.",
    reasonUz: "Yoshni aytishda nemischada «haben» emas, «sein» (bin/bist/ist) + «Jahre alt» ishlatiladi!",
  },
  {
    id: "feh-8",
    afterModule: "A0.8",
    wrongDe: "«Das ist ein Buch?» (ohangi emas, so‘z tartibi darak)",
    correctDe: "Ist das ein Buch? — Nein, das ist kein Buch.",
    reasonUz: "Ha/Yo‘q savolida fe’l 1-o‘ringa chiqadi («Ist das...?»). Ot inkorida «nicht» emas «kein/keine» ishlatiladi.",
  },
];

export const A0_KURSRAUM_TPR_COMMANDS: Array<{
  de: string;
  uz: string;
  actionHintUz: string;
}> = [
  { de: "Lesen Sie bitte!", uz: "Iltimos, o‘qing!", actionHintUz: "Kitob/matnga qarab ovoz chiqarib o‘qing" },
  { de: "Hören Sie zu!", uz: "Diqqat bilan eshiting!", actionHintUz: "Audio yoki o‘qituvchi nutqiga quloq soling" },
  { de: "Schreiben Sie ins Heft!", uz: "Daftarga yozing!", actionHintUz: "Yangi so‘z va misollarni qayd eting" },
  { de: "Wiederholen Sie bitte!", uz: "Iltimos, yana bir marta qaytaring!", actionHintUz: "Tushunmay qolganda o‘qituvchidan so‘rang" },
  { de: "Öffnen Sie das Buch!", uz: "Kitobni oching!", actionHintUz: "Kerakli sahifani ochish harakati" },
  { de: "Was bedeutet das auf Usbekisch?", uz: "Bu o‘zbekchada nimani anglatadi?", actionHintUz: "Notanish so‘zning ma’nosini so‘rang" },
];

export const A0_ARTICLE_SORT_NOUNS: Array<{
  noun: string;
  article: "der" | "die" | "das";
  indefinite: "ein" | "eine";
  uz: string;
}> = [
  { noun: "Tisch", article: "der", indefinite: "ein", uz: "stol" },
  { noun: "Lampe", article: "die", indefinite: "eine", uz: "lampa / chiroq" },
  { noun: "Buch", article: "das", indefinite: "ein", uz: "kitob" },
  { noun: "Stift", article: "der", indefinite: "ein", uz: "ruchka / qalam" },
  { noun: "Tafel", article: "die", indefinite: "eine", uz: "doska" },
  { noun: "Fenster", article: "das", indefinite: "ein", uz: "deraza" },
  { noun: "Schlüssel", article: "der", indefinite: "ein", uz: "kalit" },
  { noun: "Tasche", article: "die", indefinite: "eine", uz: "sumka" },
  { noun: "Handy", article: "das", indefinite: "ein", uz: "telefon" },
];
