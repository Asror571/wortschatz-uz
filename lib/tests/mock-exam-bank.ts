import { ESSAY_TOPICS, type EssayTopic } from "@/lib/essay/topics";

export type MockExamLevel = "A1" | "A2" | "B1" | "B2";
export type MockSkillKind = "hoeren" | "lesen" | "schreiben" | "sprechen";

export type DiagnosticTopicId =
  | "vaqt_transport"
  | "xarid_kundalik"
  | "ish_oqish"
  | "sogliq_uchrashuv"
  | "grammatika_boglovchi"
  | "yozma_ifoda"
  | "ogzaki_talaffuz";

export interface DiagnosticTopicMeta {
  id: DiagnosticTopicId;
  titleUz: string;
  adviceUz: string;
  reviewHref: string;
  reviewCtaUz: string;
}

export const DIAGNOSTIC_TOPICS: Record<DiagnosticTopicId, DiagnosticTopicMeta> =
  {
    vaqt_transport: {
      id: "vaqt_transport",
      titleUz: "Vaqt, soat va transport",
      adviceUz:
        "Soat ko‘rsatkichlari (Uhr, Gleis, Abfahrt) va hafta kunlarini tez ilg‘ash ustida mashq qiling.",
      reviewHref: "/a0",
      reviewCtaUz: "Vaqt va sonlar darsiga o‘tish",
    },
    xarid_kundalik: {
      id: "xarid_kundalik",
      titleUz: "Xarid, ovqatlanish va narxlar",
      adviceUz:
        "Kundalik e’lonlar, narxlar, chegirmalar va do‘kon muloqotidagi kalit so‘zlarni takrorlang.",
      reviewHref: "/tutor",
      reviewCtaUz: "AI Repetitor: Do‘konda suhbat",
    },
    ish_oqish: {
      id: "ish_oqish",
      titleUz: "Ish, o‘qish va xizmat xabarlari",
      adviceUz:
        "Ish jadvali, kurs e’lonlari va kasbiy leksikani Yo‘l xaritasidagi mavzularda mustahkamlang.",
      reviewHref: "/roadmap",
      reviewCtaUz: "Yo‘l xaritasi darslarini ochish",
    },
    sogliq_uchrashuv: {
      id: "sogliq_uchrashuv",
      titleUz: "Sog‘liq va rasmiy uchrashuvlar (Termin)",
      adviceUz:
        "Qabul vaqti, ko‘chirish (verschieben) va shifokor qabulidagi iboralarni mashq qiling.",
      reviewHref: "/tutor",
      reviewCtaUz: "AI Repetitor: Shifokorda suhbat",
    },
    grammatika_boglovchi: {
      id: "grammatika_boglovchi",
      titleUz: "Bog‘lovchilar va mantiqiy aloqalar",
      adviceUz:
        "Sabab va zidlik bog‘lovchilari (weil, obwohl, trotzdem, je...desto) gap ma’nosini qanday o‘zgartirishiga e’tibor bering.",
      reviewHref: "/tutor",
      reviewCtaUz: "AI Repetitordan grammatikani so‘rash",
    },
    yozma_ifoda: {
      id: "yozma_ifoda",
      titleUz: "Yozma ifoda va xat tuzilishi (Schreiben)",
      adviceUz:
        "Kirish salomi, barcha savollarga javob va yakuniy xayrlashuv iboralarini to‘liq yozishni mashq qiling.",
      reviewHref: "/ai-essay",
      reviewCtaUz: "AI Insho mashqiga o‘tish",
    },
    ogzaki_talaffuz: {
      id: "ogzaki_talaffuz",
      titleUz: "Og‘zaki nutq va talaffuz (Sprechen)",
      adviceUz:
        "Gaplarni ravon, to‘liq va umlaut tovushlarini (ä, ö, ü) aniq talaffuz qilib aytishni mashq qiling.",
      reviewHref: "/speaking",
      reviewCtaUz: "Sprechen talaffuz mashqi",
    },
  };

export interface MockObjectiveQuestion {
  id: string;
  skill: "hoeren" | "lesen";
  level: MockExamLevel;
  topicId: DiagnosticTopicId;
  passageDe?: string;
  audioTextDe?: string;
  /** German prompt shown during the live exam (Goethe/telc authenticity). Optional only for B2 entries, which keep the legacy Uzbek-only shape. */
  promptDe?: string;
  promptUz: string;
  /** German answer options shown during the live exam. Optional only for B2 entries. */
  optionsDe?: string[];
  options: string[];
  correctIndex: number;
  explanationUz: string;
}

export interface MockSpeakingTask {
  level: MockExamLevel;
  situationUz: string;
  targetDe: string;
}

export const MOCK_SPEAKING_TASKS: Record<MockExamLevel, MockSpeakingTask> = {
  A1: {
    level: "A1",
    situationUz:
      "O‘zingizni va qayerda yashashingizni aniq talaffuz qilib ayting:",
    targetDe: "Hallo, ich heiße Timur und ich wohne in Taschkent.",
  },
  A2: {
    level: "A2",
    situationUz:
      "Shifokor qabuliga yozilish haqidagi gapni ravon o‘qing yoki ayting:",
    targetDe:
      "Guten Tag, ich möchte bitte meinen Termin auf Freitag verschieben.",
  },
  B1: {
    level: "B1",
    situationUz: "Masofaviy ish bo‘yicha fikrni aniq urg‘u bilan ayting:",
    targetDe:
      "Meiner Meinung nach spart man im Homeoffice jeden Tag viel Zeit.",
  },
  B2: {
    level: "B2",
    situationUz:
      "Raqamli ta’lim haqidagi murakkab gapni ravon talaffuz qiling:",
    targetDe:
      "Je regelmäßiger man die Sprache im Alltag anwendet, desto sicherer spricht man.",
  },
};

export const MOCK_OBJECTIVE_QUESTIONS: MockObjectiveQuestion[] = [
  /* ---------------------------------- A1 ---------------------------------- */
  {
    id: "a1-h1",
    skill: "hoeren",
    level: "A1",
    topicId: "vaqt_transport",
    audioTextDe:
      "Achtung am Bahnhof: Der Regionalzug nach München fährt heute nicht von Gleis 2, sondern von Gleis 4 um zehn Uhr ab.",
    promptDe: "Von welchem Gleis fährt der Zug nach München heute ab?",
    promptUz: "Myunxenga poyezd bugun qaysi platformadan (Gleis) jo‘naydi?",
    optionsDe: ["Gleis 2", "Gleis 4", "Gleis 6", "Gleis 10"],
    options: ["Gleis 2", "Gleis 4", "Gleis 6", "Gleis 10"],
    correctIndex: 1,
    explanationUz:
      "E’londa 'nicht von Gleis 2, sondern von Gleis 4' (2-emas, balki 4-platformadan) deyildi.",
  },
  {
    id: "a1-h2",
    skill: "hoeren",
    level: "A1",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Guten Tag! Ich möchte bitte ein Kilo Äpfel und zwei Flaschen Mineralwasser. Was kostet das zusammen? — Das macht vier Euro fünfzig.",
    promptDe: "Wie viel muss der Kunde insgesamt bezahlen?",
    promptUz: "Xaridor jami qancha to‘lashi kerak?",
    optionsDe: ["2,50 Euro", "3,40 Euro", "4,50 Euro", "5,40 Euro"],
    options: ["2,50 yevro", "3,40 yevro", "4,50 yevro", "5,40 yevro"],
    correctIndex: 2,
    explanationUz: "'vier Euro fünfzig' = 4,50 yevro.",
  },
  {
    id: "a1-h3",
    skill: "hoeren",
    level: "A1",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Hallo Kamola, hier ist die Sprachschule. Dein Deutschkurs beginnt morgen um neun Uhr im Raum zwölf.",
    promptDe: "In welchem Raum beginnt der Deutschkurs morgen?",
    promptUz: "Nemis tili darsi ertaga qaysi xonada boshlanadi?",
    optionsDe: ["Raum 9", "Raum 10", "Raum 12", "Raum 20"],
    options: ["9-xonada", "10-xonada", "12-xonada", "20-xonada"],
    correctIndex: 2,
    explanationUz: "'im Raum zwölf' = 12-xonada (soat 9:00 da).",
  },
  {
    id: "a1-l1",
    skill: "lesen",
    level: "A1",
    topicId: "ish_oqish",
    passageDe:
      "Liebe Kolleginnen und Kollegen, am Freitag feiern wir ab 16 Uhr im Café Zentrum unser Sommerfest. Essen und Getränke sind für alle kostenlos.",
    promptDe: "Was kosten Essen und Getränke beim Sommerfest?",
    promptUz: "Yozgi bayramda ovqat va ichimliklar narxi qanday?",
    optionsDe: [
      "Kostenlos",
      "16 Euro",
      "Nur Getränke sind kostenlos",
      "Jeder zahlt selbst",
    ],
    options: [
      "Bepul (kostenlos)",
      "16 yevro",
      "Faqat ichimlik bepul",
      "Har kim o‘zi to‘laydi",
    ],
    correctIndex: 0,
    explanationUz:
      "Matnda 'Essen und Getränke sind für alle kostenlos' (barcha uchun bepul) deyilgan.",
  },
  {
    id: "a1-l2",
    skill: "lesen",
    level: "A1",
    topicId: "vaqt_transport",
    passageDe:
      "Stadtbibliothek Mitte: Geöffnet von Dienstag bis Samstag, 10:00 bis 18:00 Uhr. Am Montag und Sonntag bleibt die Bibliothek geschlossen.",
    promptDe: "An welchen Tagen ist die Bibliothek geschlossen?",
    promptUz: "Kutubxona qaysi kunlari yopiq bo‘ladi?",
    optionsDe: [
      "Dienstag und Samstag",
      "Nur Sonntag",
      "Freitag und Samstag",
      "Montag und Sonntag",
    ],
    options: [
      "Seshanba va shanba",
      "Faqat yakshanba",
      "Juma va shanba",
      "Dushanba va yakshanba",
    ],
    correctIndex: 3,
    explanationUz:
      "'Am Montag und Sonntag bleibt die Bibliothek geschlossen' — dushanba va yakshanba yopiq.",
  },
  {
    id: "a1-l3",
    skill: "lesen",
    level: "A1",
    topicId: "xarid_kundalik",
    passageDe:
      "Kleinanzeige: Ich verkaufe mein gebrauchtes Stadtfahrrad für 80 Euro. Das Fahrrad ist blau und hat neues Licht. Abholung nur am Samstagvormittag.",
    promptDe: "Wann kann man das Fahrrad abholen?",
    promptUz: "Velosipedni qachon olib ketish mumkin?",
    optionsDe: [
      "Jeden Abend",
      "Samstagvormittag",
      "Sonntagnachmittag",
      "Montagmorgen",
    ],
    options: [
      "Har kuni kechqurun",
      "Shanba kuni ertalab (tushgacha)",
      "Yakshanba kuni tushdan keyin",
      "Dushanba kuni ertalab",
    ],
    correctIndex: 1,
    explanationUz: "'am Samstagvormittag' = shanba kuni tushgacha (ertalab).",
  },
  {
    id: "a1-h4",
    skill: "hoeren",
    level: "A1",
    topicId: "ish_oqish",
    audioTextDe:
      "Hallo, hier ist Frau Schulz von der Deutschschule. Der Kurs am Montag ist abgesagt, Sie können stattdessen am Mittwoch um achtzehn Uhr kommen.",
    promptDe:
      "Der Kurs am Montag ist abgesagt — wann kann man stattdessen kommen?",
    promptUz:
      "Dushanba kungi dars bekor qilindi, buning o‘rniga qaysi kuni kelish mumkin?",
    optionsDe: [
      "Dienstag 18:00",
      "Mittwoch 18:00",
      "Donnerstag 09:00",
      "Freitag 18:00",
    ],
    options: [
      "Seshanba 18:00",
      "Chorshanba 18:00",
      "Payshanba 09:00",
      "Juma 18:00",
    ],
    correctIndex: 1,
    explanationUz:
      "'stattdessen am Mittwoch um achtzehn Uhr' — buning o‘rniga chorshanba kuni soat 18:00 da.",
  },
  {
    id: "a1-h5",
    skill: "hoeren",
    level: "A1",
    topicId: "vaqt_transport",
    audioTextDe:
      "Der Bus Nummer sieben kommt heute später. Er fährt nicht um acht Uhr, sondern um Viertel nach acht.",
    promptDe: "Wann kommt der Bus Nummer sieben heute?",
    promptUz: "7-avtobus bugun soat nechida keladi?",
    optionsDe: ["Um 8:00 Uhr", "Um 8:15 Uhr", "Um 7:45 Uhr", "Um 9:00 Uhr"],
    options: ["Soat 8:00 da", "Soat 8:15 da", "Soat 7:45 da", "Soat 9:00 da"],
    correctIndex: 1,
    explanationUz:
      "'nicht um acht Uhr, sondern um Viertel nach acht' = 8:00 emas, 8:15 da.",
  },
  {
    id: "a1-h6",
    skill: "hoeren",
    level: "A1",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Guten Morgen! Ich möchte zwei Brötchen und einen Kaffee, bitte. — Das macht zusammen drei Euro zwanzig.",
    promptDe: "Wie viel muss der Kunde insgesamt bezahlen?",
    promptUz: "Xaridor jami qancha to‘lashi kerak?",
    optionsDe: ["2,20 Euro", "3,20 Euro", "3,80 Euro", "4,20 Euro"],
    options: ["2,20 yevro", "3,20 yevro", "3,80 yevro", "4,20 yevro"],
    correctIndex: 1,
    explanationUz: "'drei Euro zwanzig' = 3,20 yevro.",
  },
  {
    id: "a1-l4",
    skill: "lesen",
    level: "A1",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Zahnarztpraxis Dr. Berger: Ihr Termin ist am Donnerstag um 14:30 Uhr. Bitte kommen Sie zehn Minuten früher und bringen Sie Ihre Versichertenkarte mit.",
    promptDe: "Was soll man vor dem Termin tun?",
    promptUz: "Qabulga kelishdan oldin nima qilish so‘ralmoqda?",
    optionsDe: [
      "Zehn Minuten früher kommen und die Versichertenkarte mitbringen",
      "Sich online anmelden",
      "Im Voraus bezahlen",
      "Den Arzt anrufen",
    ],
    options: [
      "O‘n daqiqa oldin kelish va sug‘urta kartasini olib kelish",
      "Onlayn ro‘yxatdan o‘tish",
      "Pulni oldindan to‘lash",
      "Shifokorga qo‘ng‘iroq qilish",
    ],
    correctIndex: 0,
    explanationUz:
      "'kommen Sie zehn Minuten früher und bringen Sie Ihre Versichertenkarte mit'.",
  },
  {
    id: "a1-l5",
    skill: "lesen",
    level: "A1",
    topicId: "ish_oqish",
    passageDe:
      "Liebe Studierende, die Bibliothek ist in den Semesterferien nur von Montag bis Mittwoch geöffnet. An den anderen Tagen bleibt sie geschlossen.",
    promptDe:
      "An welchen Tagen ist die Bibliothek in den Semesterferien geöffnet?",
    promptUz: "Semester ta'tilida kutubxona qaysi kunlari ochiq?",
    optionsDe: [
      "Von Montag bis Mittwoch",
      "Jeden Tag",
      "Nur Freitag",
      "Nur am Wochenende",
    ],
    options: [
      "Dushanbadan chorshanbagacha",
      "Har kuni",
      "Faqat juma",
      "Faqat dam olish kunlari",
    ],
    correctIndex: 0,
    explanationUz:
      "'nur von Montag bis Mittwoch geöffnet' = faqat dushanbadan chorshanbagacha ochiq.",
  },
  {
    id: "a1-l6",
    skill: "lesen",
    level: "A1",
    topicId: "xarid_kundalik",
    passageDe:
      "Second-Hand-Laden: Kinderkleidung in gutem Zustand, Größe 98–104, für zusammen fünfzehn Euro. Nur Abholung, kein Versand.",
    promptDe: "Welcher Service wird in dieser Anzeige NICHT angeboten?",
    promptUz: "Bu e'londa qanday xizmat taklif qilinmaydi?",
    optionsDe: [
      "Versand per Post",
      "Selbstabholung",
      "Verkauf von Kinderkleidung",
      "Günstiger Preis",
    ],
    options: [
      "Pochta orqali yuborish (Versand)",
      "Shaxsan olib ketish",
      "Bolalar kiyimi sotish",
      "Arzon narx",
    ],
    correctIndex: 0,
    explanationUz:
      "'Nur Abholung, kein Versand' — faqat shaxsan olib ketish, pochta yo‘q.",
  },

  /* ---------------------------------- A2 ---------------------------------- */
  {
    id: "a2-h1",
    skill: "hoeren",
    level: "A2",
    topicId: "vaqt_transport",
    audioTextDe:
      "Entschuldigung, das Stadtmuseum ist montags wegen Reinigung geschlossen. Ab Dienstag können Sie die Ausstellung täglich ab neun Uhr besuchen.",
    promptDe: "Warum ist das Museum montags geschlossen?",
    promptUz: "Nima sababdan muzey dushanba kunlari yopiq?",
    optionsDe: [
      "Wegen Reinigung",
      "Wegen Renovierung",
      "Wegen eines Feiertags",
      "Weil die Karten ausverkauft sind",
    ],
    options: [
      "Tozalash ishlari tufayli (Reinigung)",
      "Ta’mirlash tufayli",
      "Bayram kuni bo‘lgani uchun",
      "Chiptalar tugagani uchun",
    ],
    correctIndex: 0,
    explanationUz:
      "'wegen Reinigung geschlossen' = tozalash ishlari sababli yopiq.",
  },
  {
    id: "a2-h2",
    skill: "hoeren",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Guten Tag, Praxis Doktor Lehmann. Herr Rahimov, Ihr Termin am Mittwoch fällt leider aus. Können Sie stattdessen am Donnerstag um elf Uhr kommen?",
    promptDe: "Welchen Termin bietet die Arztpraxis Herrn Rahimov an?",
    promptUz:
      "Shifokor qabulxonasi janob Rahimovga qaysi kunni taklif qilyapti?",
    optionsDe: [
      "Mittwoch 11:00",
      "Freitag 09:00",
      "Donnerstag 11:00",
      "Dienstag 14:00",
    ],
    options: [
      "Chorshanba 11:00",
      "Juma 09:00",
      "Payshanba 11:00",
      "Seshanba 14:00",
    ],
    correctIndex: 2,
    explanationUz:
      "'stattdessen am Donnerstag um elf Uhr' = buning o‘rniga payshanba soat 11:00 da.",
  },
  {
    id: "a2-h3",
    skill: "hoeren",
    level: "A2",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Sonderangebot im Supermarkt: Heute kosten alle Bio-Tomaten aus der Region zwanzig Prozent weniger, und beim Kauf von zwei Broten bekommen Sie ein Brötchen gratis.",
    promptDe: "Was bekommt man gratis, wenn man zwei Brote kauft?",
    promptUz: "Ikki dona non sotib olgan xaridorga nima bepul beriladi?",
    optionsDe: [
      "Ein Kilo Tomaten",
      "Eine Flasche Milch",
      "Einen 20-Euro-Gutschein",
      "Ein Brötchen",
    ],
    options: [
      "Bir kilo pomidor",
      "Bir shisha sut",
      "20 yevro kupon",
      "Bitta bulochka (Brötchen)",
    ],
    correctIndex: 3,
    explanationUz:
      "'bekommen Sie ein Brötchen gratis' — bitta bulochka bepul beriladi.",
  },
  {
    id: "a2-l1",
    skill: "lesen",
    level: "A2",
    topicId: "ish_oqish",
    passageDe:
      "Hallo Sardor, unser Sportkurs findet diese Woche nicht in der Sporthalle statt, weil das Dach repariert wird. Wir treffen uns bei gutem Wetter direkt im Stadtpark am Nordeingang.",
    promptDe:
      "Warum findet der Sportkurs diese Woche nicht in der Halle statt?",
    promptUz: "Nima uchun sport mashg‘uloti bu hafta zalda bo‘lmaydi?",
    optionsDe: [
      "Weil der Trainer im Urlaub ist",
      "Weil das Dach repariert wird",
      "Weil im Park ein Wettkampf stattfindet",
      "Weil die Halle zu klein ist",
    ],
    options: [
      "Murabbiy ta’tilda bo‘lgani uchun",
      "Zal tomi ta’mirlanayotgani uchun",
      "Bog‘da musobaqa borligi uchun",
      "Zal juda kichik bo‘lgani uchun",
    ],
    correctIndex: 1,
    explanationUz:
      "'weil das Dach repariert wird' — chunki tom ta’mirlanmoqda.",
  },
  {
    id: "a2-l2",
    skill: "lesen",
    level: "A2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Mitteilung für Mieter: Bitte stellen Sie im Treppenhaus keine Fahrräder oder Kinderwagen ab, damit der Fluchtweg im Notfall immer frei bleibt.",
    promptDe: "Warum sollen im Treppenhaus keine Fahrräder stehen?",
    promptUz: "Yo‘lakda velosiped qoldirmaslik nega talab qilinmoqda?",
    optionsDe: [
      "Damit der Flur nicht klein wirkt",
      "Damit die Nachbarn keinen Lärm hören",
      "Damit der Fluchtweg im Notfall frei bleibt",
      "Damit die Fahrräder nicht gestohlen werden",
    ],
    options: [
      "Yo‘lak kichik ko‘rinmasligi uchun",
      "Qo‘shnilar shovqin qilmasligi uchun",
      "Favqulodda holatda chiqish yo‘li ochiq turishi uchun",
      "Velosipedlar o‘g‘irlanmasligi uchun",
    ],
    correctIndex: 2,
    explanationUz:
      "'damit der Fluchtweg im Notfall immer frei bleibt' — favqulodda chiqish yo‘li bo‘sh qolishi uchun.",
  },
  {
    id: "a2-l3",
    skill: "lesen",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Apotheken-Hinweis: Nehmen Sie diese Tabletten dreimal täglich nach dem Essen mit einem großen Glas Wasser ein. Bitte fahren Sie danach kein Auto, denn das Medikament kann müde machen.",
    promptDe: "Was ist nach der Einnahme der Tabletten verboten?",
    promptUz: "Dorini ichgandan keyin nima qilish man etiladi?",
    optionsDe: ["Auto fahren", "Viel Wasser trinken", "Essen", "Schlafen"],
    options: ["Avtomobil haydash", "Ko‘p suv ichish", "Ovqatlanish", "Uxlash"],
    correctIndex: 0,
    explanationUz:
      "'fahren Sie danach kein Auto, denn das Medikament kann müde machen' — charchoq chaqirishi sababli mashina haydamang.",
  },
  {
    id: "a2-h4",
    skill: "hoeren",
    level: "A2",
    topicId: "ish_oqish",
    audioTextDe:
      "Liebe Teilnehmer, der Deutschkurs B1 beginnt eine Woche später als geplant, weil der Klassenraum noch renoviert wird. Der neue Starttermin ist der zwölfte September.",
    promptDe: "Warum verzögert sich der B1-Kurs um eine Woche?",
    promptUz: "B1 kursi nega bir hafta kechiktirildi?",
    optionsDe: [
      "Weil der Lehrer krank ist",
      "Weil der Klassenraum noch renoviert wird",
      "Weil zu wenige Teilnehmer da sind",
      "Weil die Bücher nicht angekommen sind",
    ],
    options: [
      "O‘qituvchi kasal bo‘lgani uchun",
      "Xona hali ta'mirlanayotgani uchun",
      "Talabalar kam bo‘lgani uchun",
      "Kitoblar yetib kelmagani uchun",
    ],
    correctIndex: 1,
    explanationUz:
      "'weil der Klassenraum noch renoviert wird' — xona hali ta'mirlanmoqda.",
  },
  {
    id: "a2-h5",
    skill: "hoeren",
    level: "A2",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Obwohl es heute regnet, findet das Fußballspiel im Stadion statt, denn das Spielfeld hat ein neues Drainagesystem.",
    promptDe: "Warum findet das Fußballspiel trotz Regen statt?",
    promptUz: "Bugun yomg‘ir yog‘sa ham, futbol o‘yini nega o‘tkaziladi?",
    optionsDe: [
      "Weil das Stadion überdacht ist",
      "Weil das Spielfeld ein neues Drainagesystem hat",
      "Weil das Spiel verschoben wurde",
      "Weil es nur wenige Fans gibt",
    ],
    options: [
      "Stadion yopiq bo‘lgani uchun",
      "Maydonda yangi drenaj tizimi bo‘lgani uchun",
      "O‘yin boshqa kunga ko‘chirilgani uchun",
      "Muxlislar kam bo‘lgani uchun",
    ],
    correctIndex: 1,
    explanationUz:
      "'denn das Spielfeld hat ein neues Drainagesystem' — maydonda yangi drenaj tizimi bor.",
  },
  {
    id: "a2-h6",
    skill: "hoeren",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Guten Tag, hier ist die Physiotherapie-Praxis. Ihre nächste Behandlung ist am Freitag um halb elf, nicht um elf, wie vorher gesagt.",
    promptDe: "Um wie viel Uhr ist die nächste Behandlung wirklich?",
    promptUz: "Keyingi davolanish seansi aslida soat nechada?",
    optionsDe: ["Um 10:30 Uhr", "Um 11:00 Uhr", "Um 10:00 Uhr", "Um 11:30 Uhr"],
    options: ["10:30 da", "11:00 da", "10:00 da", "11:30 da"],
    correctIndex: 0,
    explanationUz: "'um halb elf' = 10:30 da (11:00 emas, avval aytilganidek).",
  },
  {
    id: "a2-l4",
    skill: "lesen",
    level: "A2",
    topicId: "xarid_kundalik",
    passageDe:
      "Online-Bestellung: Ihr Paket wurde heute versendet und kommt voraussichtlich in drei bis fünf Werktagen an. Bei Rückfragen nutzen Sie bitte unser Kontaktformular, nicht die Telefonnummer.",
    promptDe: "Was soll der Kunde bei Rückfragen tun?",
    promptUz: "Savol tug‘ilsa, xaridor nima qilishi kerak?",
    optionsDe: [
      "Anrufen",
      "Das Kontaktformular benutzen",
      "In den Laden gehen",
      "Keine E-Mail schreiben",
    ],
    options: [
      "Telefon qilishi kerak",
      "Kontakt formasidan foydalanishi kerak",
      "Do‘konga borishi kerak",
      "Email yozmasligi kerak",
    ],
    correctIndex: 1,
    explanationUz:
      "'nutzen Sie bitte unser Kontaktformular, nicht die Telefonnummer'.",
  },
  {
    id: "a2-l5",
    skill: "lesen",
    level: "A2",
    topicId: "ish_oqish",
    passageDe:
      "Praktikumsangebot: Wir suchen eine motivierte Praktikantin oder einen motivierten Praktikanten für drei Monate. Gute Deutschkenntnisse sind erforderlich, Berufserfahrung ist jedoch nicht notwendig.",
    promptDe: "Welche Voraussetzung gibt es für das Praktikum?",
    promptUz: "Amaliyot uchun qanday talab qo‘yilgan?",
    optionsDe: [
      "Mindestens zwei Jahre Erfahrung",
      "Gute Deutschkenntnisse",
      "Ein Hochschulabschluss",
      "Einen Führerschein",
    ],
    options: [
      "Kamida 2 yillik tajriba",
      "Yaxshi nemis tili bilimi",
      "Oliy ma'lumot",
      "Haydovchilik guvohnomasi",
    ],
    correctIndex: 1,
    explanationUz:
      "'Gute Deutschkenntnisse sind erforderlich' — yaxshi nemis tili bilimi talab qilinadi.",
  },
  {
    id: "a2-l6",
    skill: "lesen",
    level: "A2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Hausordnung: Nach 22 Uhr muss es im Gebäude ruhig sein, damit alle Bewohnerinnen und Bewohner gut schlafen können.",
    promptDe: "Was wird nach 22 Uhr im Gebäude verlangt?",
    promptUz: "Soat 22:00dan keyin bino ichida nima talab qilinadi?",
    optionsDe: ["Lautere Musik", "Ruhe", "Gäste empfangen", "Offene Türen"],
    options: [
      "Musiqa balandroq qo‘yilishi",
      "Jim-jit bo‘lishi",
      "Mehmon kutib olish",
      "Eshiklar ochiq qolishi",
    ],
    correctIndex: 1,
    explanationUz:
      "'muss es im Gebäude ruhig sein' — bino ichida jimjitlik bo‘lishi kerak.",
  },

  /* ---------------------------------- B1 ---------------------------------- */
  {
    id: "b1-h1",
    skill: "hoeren",
    level: "B1",
    topicId: "vaqt_transport",
    audioTextDe:
      "Reisende nach Hamburg bitte beachten: Wegen einer Stellwerkstörung endet dieser Zug heute in Hannover. Für die Weiterfahrt nutzen Sie bitte den Ersatzbus vor dem Haupteingang.",
    promptDe: "Wie setzen die Reisenden ihre Fahrt nach Hannover fort?",
    promptUz: "Yo‘lovchilar Gannoverdan keyin yo‘lni qanday davom ettirishadi?",
    optionsDe: [
      "Mit dem nächsten ICE",
      "Mit der U-Bahn",
      "Mit dem Ersatzbus vor dem Haupteingang",
      "Die Reise wird auf morgen verschoben",
    ],
    options: [
      "Keyingi tezyurar poyezd bilan",
      "Metro orqali",
      "Bosh kirish oldidagi maxsus avtobus (Ersatzbus) bilan",
      "Safar ertangi kunga qoldiriladi",
    ],
    correctIndex: 2,
    explanationUz:
      "'nutzen Sie bitte den Ersatzbus vor dem Haupteingang' — bosh kirish oldidagi avtobusdan foydalaning.",
  },
  {
    id: "b1-h2",
    skill: "hoeren",
    level: "B1",
    topicId: "ish_oqish",
    audioTextDe:
      "In unserer Firma dürfen Mitarbeitende seit diesem Jahr zwei Tage pro Woche von zu Hause aus arbeiten, vorausgesetzt, sie nehmen montags an der gemeinsamen Teambesprechung im Büro teil.",
    promptDe: "Welche Bedingung gibt es für die Arbeit im Homeoffice?",
    promptUz: "Uydan ishlashga ruxsat olish uchun qanday shart qo‘yilgan?",
    optionsDe: [
      "An der Teambesprechung montags im Büro teilnehmen",
      "Jeden Tag einen Bericht schreiben",
      "Mindestens fünf Jahre im Unternehmen sein",
      "Die Arbeitszeit um eine Stunde verlängern",
    ],
    options: [
      "Dushanba kungi ofis yig‘ilishida qatnashish",
      "Har kuni hisobot yozish",
      "Kamida 5 yil ishlagan bo‘lish",
      "Ish vaqtini 1 soatga uzaytirish",
    ],
    correctIndex: 0,
    explanationUz:
      "'vorausgesetzt, sie nehmen montags an der gemeinsamen Teambesprechung im Büro teil'.",
  },
  {
    id: "b1-h3",
    skill: "hoeren",
    level: "B1",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Obwohl der Eintritt zum Open-Air-Konzert frei ist, muss man sich vorher online registrieren, weil die Besucherzahl aus Sicherheitsgründen begrenzt wurde.",
    promptDe: "Warum muss man sich trotz freiem Eintritt online registrieren?",
    promptUz:
      "Konsert bepul bo‘lsa-da, nega oldindan onlayn ro‘yxatdan o‘tish kerak?",
    optionsDe: [
      "Weil die Platzwahl kostenpflichtig ist",
      "Weil Regen erwartet wird",
      "Weil das Programm per Post verschickt wird",
      "Weil die Besucherzahl aus Sicherheitsgründen begrenzt ist",
    ],
    options: [
      "Joy tanlash pullik bo‘lgani uchun",
      "Yomg‘ir yog‘ishi kutilayotgani uchun",
      "Konsert dasturi pochta orqali yuborilgani uchun",
      "Xavfsizlik sababli tashrif buyuruvchilar soni cheklangani uchun",
    ],
    correctIndex: 3,
    explanationUz:
      "'weil die Besucherzahl aus Sicherheitsgründen begrenzt wurde'.",
  },
  {
    id: "b1-l1",
    skill: "lesen",
    level: "B1",
    topicId: "ish_oqish",
    passageDe:
      "Immer mehr junge Menschen in Deutschland entscheiden sich für eine duale Ausbildung, weil sie dabei schon ab dem ersten Jahr ein festes Gehalt bekommen und gleichzeitig praktische Berufserfahrung im Betrieb sammeln.",
    promptDe:
      "Warum entscheiden sich viele junge Leute für eine duale Ausbildung?",
    promptUz: "Nima uchun ko‘plab yoshlar dual Ausbildung tizimini tanlamoqda?",
    optionsDe: [
      "Weil der Unterricht nur online ist",
      "Weil sie ab dem ersten Jahr Gehalt bekommen und praktische Erfahrung sammeln",
      "Weil es kein Examen gibt",
      "Weil die Ausbildung nur drei Monate dauert",
    ],
    options: [
      "Darslar faqat onlayn bo‘lgani uchun",
      "Birinchi yildan maosh olib, korxonada amaliy tajriba orttirgani uchun",
      "Imtihonsiz diplom berilgani uchun",
      "O‘qish atigi uch oy davom etgani uchun",
    ],
    correctIndex: 1,
    explanationUz:
      "'ein festes Gehalt bekommen und gleichzeitig praktische Berufserfahrung sammeln'.",
  },
  {
    id: "b1-l2",
    skill: "lesen",
    level: "B1",
    topicId: "xarid_kundalik",
    passageDe:
      "Reparatur-Cafés werden in vielen Städten immer beliebter: Ehrenamtliche Fachleute helfen Besucherinnen und Besuchern kostenlos dabei, defekte Haushaltsgeräte selbst zu reparieren, statt sie sofort wegzuwerfen.",
    promptDe: "Was ist das Hauptziel von Reparatur-Cafés?",
    promptUz: "Reparatur-Café larning asosiy maqsadi nima?",
    optionsDe: [
      "Günstig neue Haushaltsgeräte verkaufen",
      "Nur Kaffee und Kuchen verkaufen",
      "Defekte Geräte gemeinsam kostenlos reparieren, statt sie wegzuwerfen",
      "Alte Geräte an ein Recyclingwerk abgeben",
    ],
    options: [
      "Yangi maishiy texnikalarni arzon sotish",
      "Faqat qahva va shirinlik sotish",
      "Buzilgan jihozlarni tashlab yubormasdan, birgalikda bepul tuzatish",
      "Eski jihozlarni qayta ishlash zavodiga topshirish",
    ],
    correctIndex: 2,
    explanationUz:
      "'defekte Haushaltsgeräte selbst zu reparieren, statt sie sofort wegzuwerfen'.",
  },
  {
    id: "b1-l3",
    skill: "lesen",
    level: "B1",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Wer sein Monatsticket bis zum zehnten Werktag des Monats kündigt, erhält den Restbetrag zurück; andernfalls verlängert sich das Abonnement automatisch um einen weiteren Monat.",
    promptDe:
      "Was passiert, wenn das Monatsticket nicht bis zum zehnten Werktag gekündigt wird?",
    promptUz:
      "Agar oylik chipta 10-ish kunigacha bekor qilinmasa, nima sodir bo‘ladi?",
    optionsDe: [
      "Das Abonnement verlängert sich automatisch um einen Monat",
      "Das Ticket wird sofort gesperrt",
      "Es wird eine Strafe berechnet",
      "Das Geld wird vollständig zurückerstattet",
    ],
    options: [
      "Obuna avtomatik yana bir oyga uzayadi",
      "Chipta darhol bloklanadi",
      "Jarima yoziladi",
      "Pul to‘liq qaytariladi",
    ],
    correctIndex: 0,
    explanationUz:
      "'andernfalls verlängert sich das Abonnement automatisch um einen weiteren Monat'.",
  },
  {
    id: "b1-h4",
    skill: "hoeren",
    level: "B1",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Kundinnen und Kunden, die ihre Mitgliedskarte vorzeigen, erhalten diese Woche fünfzehn Prozent Rabatt auf alle Haushaltsgeräte, allerdings nicht auf bereits reduzierte Artikel.",
    promptDe: "Für welche Artikel gilt der 15-Prozent-Rabatt nicht?",
    promptUz: "15% chegirma qaysi mahsulotlarga tegishli emas?",
    optionsDe: [
      "Für bereits reduzierte Artikel",
      "Für alle Haushaltsgeräte",
      "Nur für neue Produkte",
      "Nur für Online-Käufe",
    ],
    options: [
      "Allaqachon arzonlashtirilgan mahsulotlarga",
      "Barcha maishiy texnikaga",
      "Faqat yangi mahsulotlarga",
      "Faqat onlayn xaridlarga",
    ],
    correctIndex: 0,
    explanationUz:
      "'allerdings nicht auf bereits reduzierte Artikel' — allaqachon arzonlashtirilgan mahsulotlarga tegishli emas.",
  },
  {
    id: "b1-h5",
    skill: "hoeren",
    level: "B1",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Falls Sie Ihren Termin nicht wahrnehmen können, informieren Sie uns bitte spätestens vierundzwanzig Stunden vorher, sonst wird eine Ausfallgebühr von zwanzig Euro berechnet.",
    promptDe: "Was soll ein Patient tun, der nicht zum Termin kommen kann?",
    promptUz: "Qabulga kelolmaydigan bemor nima qilishi kerak?",
    optionsDe: [
      "Nichts unternehmen",
      "Mindestens 24 Stunden vorher Bescheid geben",
      "Nur die Gebühr bezahlen",
      "Einen anderen Arzt aufsuchen",
    ],
    options: [
      "Hech narsa qilmasligi mumkin",
      "Kamida 24 soat oldin xabar berishi kerak",
      "Faqat jarimani to‘lashi kerak",
      "Boshqa shifokorga murojaat qilishi kerak",
    ],
    correctIndex: 1,
    explanationUz:
      "'informieren Sie uns bitte spätestens vierundzwanzig Stunden vorher' — kamida 24 soat oldin xabar bering, aks holda 20 yevro jarima.",
  },
  {
    id: "b1-h6",
    skill: "hoeren",
    level: "B1",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Nachdem die Baustelle in der Hauptstraße abgeschlossen wurde, fahren die Straßenbahnen wieder nach dem normalen Fahrplan, sodass es ab morgen keine Verspätungen mehr geben sollte.",
    promptDe:
      "Was hat sich geändert, nachdem die Baustelle abgeschlossen wurde?",
    promptUz: "Qurilish ishlari tugagach, nima o‘zgardi?",
    optionsDe: [
      "Die Straßenbahnen fahren eine neue Route",
      "Die Straßenbahnen fahren wieder nach dem normalen Fahrplan",
      "Die Straßenbahnen wurden ganz eingestellt",
      "Der Fahrpreis ist gestiegen",
    ],
    options: [
      "Tramvaylar yangi marshrut bo‘yicha yuradi",
      "Tramvaylar odatdagi jadval bo‘yicha yuradi",
      "Tramvaylar butunlay to‘xtatildi",
      "Chipta narxi oshdi",
    ],
    correctIndex: 1,
    explanationUz:
      "'fahren die Straßenbahnen wieder nach dem normalen Fahrplan' — tramvaylar yana odatdagi jadval bo‘yicha yuradi.",
  },
  {
    id: "b1-l4",
    skill: "lesen",
    level: "B1",
    topicId: "vaqt_transport",
    passageDe:
      "Fahrgastinformation: Aufgrund von Bauarbeiten verkehrt die Linie 12 bis Ende des Monats nur zwischen Hauptbahnhof und Stadtpark. Für die restliche Strecke setzen Sie bitte auf die Linie 14 um.",
    promptDe:
      "Zwischen welchen Haltestellen verkehrt die Linie 12 bis Monatsende?",
    promptUz: "12-marshrut oy oxirigacha qayerlar orasida yuradi?",
    optionsDe: [
      "Nur zwischen Hauptbahnhof und Stadtpark",
      "In der ganzen Stadt",
      "Nur im Zentrum",
      "Nur nachts",
    ],
    options: [
      "Faqat Bosh vokzal va Shahar bog‘i orasida",
      "Butun shahar bo‘ylab",
      "Faqat markazda",
      "Faqat tungi vaqtda",
    ],
    correctIndex: 0,
    explanationUz:
      "'verkehrt die Linie 12 ... nur zwischen Hauptbahnhof und Stadtpark'.",
  },
  {
    id: "b1-l5",
    skill: "lesen",
    level: "B1",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Gesundheitstipp der Woche: Studien zeigen, dass bereits dreißig Minuten zügiges Gehen pro Tag das Risiko für Herz-Kreislauf-Erkrankungen deutlich senken können, sofern man dabei regelmäßig bleibt.",
    promptDe:
      "Was wird empfohlen, um das Risiko für Herz-Kreislauf-Erkrankungen zu senken?",
    promptUz:
      "Yurak-qon tomir kasalliklari xavfini kamaytirish uchun nima tavsiya etiladi?",
    optionsDe: [
      "Täglich 30 Minuten zügig gehen",
      "Einmal pro Woche lange laufen",
      "Nur am Wochenende Sport treiben",
      "Intensive Workouts machen",
    ],
    options: [
      "Kuniga 30 daqiqa tez yurish",
      "Haftada bir marta uzoq yugurish",
      "Faqat dam olish kunlari sport",
      "Og‘ir mashqlar qilish",
    ],
    correctIndex: 0,
    explanationUz:
      "'dreißig Minuten zügiges Gehen pro Tag' — kuniga 30 daqiqa tez yurish, muntazam bo‘lishi sharti bilan.",
  },
  {
    id: "b1-l6",
    skill: "lesen",
    level: "B1",
    topicId: "ish_oqish",
    passageDe:
      "Stellenanzeige: Wir bieten flexible Arbeitszeiten und die Möglichkeit, bis zu drei Tage pro Woche im Homeoffice zu arbeiten. Voraussetzung ist mindestens ein Jahr Berufserfahrung in einer ähnlichen Position.",
    promptDe: "Welche Voraussetzung nennt die Stellenanzeige?",
    promptUz: "Ish e'lonida qanday shart qo‘yilgan?",
    optionsDe: [
      "Mindestens ein Jahr relevante Berufserfahrung",
      "Keine Deutschkenntnisse",
      "Tägliche Anwesenheit im Büro",
      "Kein Hochschulabschluss",
    ],
    options: [
      "Kamida bir yillik tegishli tajriba",
      "Nemis tilini bilmaslik",
      "Har kuni ofisga kelish",
      "Oliy ma'lumot bo‘lmasligi",
    ],
    correctIndex: 0,
    explanationUz:
      "'Voraussetzung ist mindestens ein Jahr Berufserfahrung in einer ähnlichen Position'.",
  },

  /* ---------------------------------- B2 ---------------------------------- */
  {
    id: "b2-h1",
    skill: "hoeren",
    level: "B2",
    topicId: "ish_oqish",
    audioTextDe:
      "Laut einer aktuellen Arbeitsmarktstudie legen Bewerberinnen und Bewerber heute fast ebenso großen Wert auf flexible Arbeitszeiten und Weiterbildungsmöglichkeiten wie auf die Höhe des Einstiegsgehalts.",
    promptUz:
      "Tadqiqotga ko‘ra, nomzodlar boshlang‘ich maosh bilan bir qatorda nimani yuqori baholaydilar?",
    options: [
      "Xizmat avtomobili berilishini",
      "Shahar markazidagi ofisni",
      "Qisqa sinov muddatini",
      "Moslashuvchan ish vaqti va malaka oshirish imkoniyatlarini",
    ],
    correctIndex: 3,
    explanationUz: "'flexible Arbeitszeiten und Weiterbildungsmöglichkeiten'.",
  },
  {
    id: "b2-h2",
    skill: "hoeren",
    level: "B2",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Zwar konnte der Energieverbrauch in öffentlichen Gebäuden im vergangenen Jahr um zwölf Prozent gesenkt werden, dennoch reichen diese Maßnahmen nach Ansicht von Fachleuten langfristig noch nicht aus.",
    promptUz:
      "Mutaxassislar energiya sarfi 12% ga kamayganini qanday baholashmoqda?",
    options: [
      "Muammo to‘liq hal bo‘ldi deb hisoblashadi",
      "Natija bor, biroq uzoq muddatda bu choralar hali yetarli emas",
      "Raqamlar noto‘g‘ri hisoblangan deyishadi",
      "Kelasi yili choralarni to‘xtatishni taklif qilishadi",
    ],
    correctIndex: 1,
    explanationUz:
      "'Zwar ... gesenkt werden, dennoch reichen diese Maßnahmen langfristig noch nicht aus'.",
  },
  {
    id: "b2-h3",
    skill: "hoeren",
    level: "B2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Schlafmediziner weisen darauf hin, dass nicht allein die Schlafdauer entscheidend ist, sondern vor allem ein regelmäßiger Schlafrhythmus die Konzentrationsfähigkeit spürbar verbessert.",
    promptUz:
      "Shifokorlarning ta’kidlashicha, diqqatni jamlashga eng ko‘p nima ijobiy ta’sir qiladi?",
    options: [
      "Dam olish kunlari 12 soat uxlash",
      "Kechki payt ko‘p sport bilan shug‘ullanish",
      "Muntazam (bir vaqtdagi) uyqu tartibi",
      "Kunduzi ikki marta uxlash",
    ],
    correctIndex: 2,
    explanationUz: "'vor allem ein regelmäßiger Schlafrhythmus'.",
  },
  {
    id: "b2-l1",
    skill: "lesen",
    level: "B2",
    topicId: "ish_oqish",
    passageDe:
      "Viele Hochschulen setzen verstärkt auf hybride Lehrformate. Während aufgezeichnete Vorlesungen den Studierenden ermöglichen, komplexe Inhalte im eigenen Tempo nachzuarbeiten, bleibt das Präsenzseminar für kritische Diskussionen unverzichtbar.",
    promptUz:
      "Matnga ko‘ra, auditoriyadagi jonli seminarlar nima uchun o‘rnini bosib bo‘lmas hisoblanadi?",
    options: [
      "Tanqidiy muhokama va jonli fikr almashish uchun",
      "Imtihonlarni tezroq topshirish uchun",
      "Texnik xarajatlarni kamaytirish uchun",
      "Davomatni tekshirish oson bo‘lgani uchun",
    ],
    correctIndex: 0,
    explanationUz:
      "'bleibt das Präsenzseminar für kritische Diskussionen unverzichtbar'.",
  },
  {
    id: "b2-l2",
    skill: "lesen",
    level: "B2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Je früher Kommunen Bürgerinnen und Bürger in die Planung neuer Verkehrsprojekte einbeziehen, desto höher fällt in der Regel die spätere Akzeptanz der beschlossenen Maßnahmen aus.",
    promptUz: "Matndagi 'je ... desto' tuzilmasining asosiy xulosasi qaysi?",
    options: [
      "Loyihalar qancha qimmat bo‘lsa, shuncha uzoq quriladi",
      "Transport loyihalarini faqat mutaxassislar hal qilishi kerak",
      "Yangi yo‘llar tirbandlikni darhol kamaytiradi",
      "Aholi rejalashtirishga qancha erta jalb etilsa, qarorlar shuncha yaxshi qabul qilinadi",
    ],
    correctIndex: 3,
    explanationUz:
      "'Je früher ... einbeziehen, desto höher fällt ... die spätere Akzeptanz aus'.",
  },
  {
    id: "b2-l3",
    skill: "lesen",
    level: "B2",
    topicId: "xarid_kundalik",
    passageDe:
      "Verbraucherzentralen raten dazu, bei kostenlosen Probeabonnements unmittelbar nach der Anmeldung die Kündigungsfrist im Kalender zu notieren, da sich zahlreiche Verträge nach Ablauf der Testphase stillschweigend in kostenpflichtige Jahresverträge umwandeln.",
    promptUz:
      "Bepul sinov obunalarida nimadan ehtiyot bo‘lish tavsiya etiladi?",
    options: [
      "Parolni tez-tez almashtirishdan",
      "Sinov muddati tugagach shartnoma avtomatik pullik yillik obunaga aylanib ketishidan",
      "Xizmat sifati pasayib ketishidan",
      "Reklama xatlari kelishidan",
    ],
    correctIndex: 1,
    explanationUz:
      "'da sich zahlreiche Verträge ... stillschweigend in kostenpflichtige Jahresverträge umwandeln'.",
  },
  {
    id: "b2-h4",
    skill: "hoeren",
    level: "B2",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Verbraucherschützer kritisieren, dass bei vielen Online-Shops die tatsächlichen Versandkosten erst im letzten Schritt des Bestellvorgangs angezeigt werden, wodurch Kundinnen und Kunden ihre Entscheidung oft nicht rechtzeitig überdenken können.",
    promptUz: "Iste'molchilar himoyachilari nimani tanqid qilmoqda?",
    options: [
      "Yetkazib berish narxi faqat buyurtmaning oxirgi bosqichida ko‘rsatilishini",
      "Mahsulotlar sifatining pastligini",
      "Onlayn to‘lovlarning xavfsiz emasligini",
      "Yetkazib berish juda tez bo‘lishini",
    ],
    correctIndex: 0,
    explanationUz:
      "'die tatsächlichen Versandkosten erst im letzten Schritt ... angezeigt werden'.",
  },
  {
    id: "b2-h5",
    skill: "hoeren",
    level: "B2",
    topicId: "vaqt_transport",
    audioTextDe:
      "Verkehrsplaner weisen darauf hin, dass der Ausbau des Radwegenetzes allein die Staus in der Innenstadt kaum reduzieren wird, solange gleichzeitig nicht auch die Taktung des öffentlichen Nahverkehrs verbessert wird.",
    promptUz:
      "Transport rejalashtiruvchilarga ko‘ra, nima bo‘lmasa, velosiped yo‘llarini ko‘paytirish tirbandlikni kamaytirmaydi?",
    options: [
      "Avtoturargohlar soni oshmasa",
      "Jamoat transportining qatnov chastotasi yaxshilanmasa",
      "Benzin narxi tushmasa",
      "Yangi yo‘l belgilari o‘rnatilmasa",
    ],
    correctIndex: 1,
    explanationUz:
      "'solange gleichzeitig nicht auch die Taktung des öffentlichen Nahverkehrs verbessert wird'.",
  },
  {
    id: "b2-h6",
    skill: "hoeren",
    level: "B2",
    topicId: "ish_oqish",
    audioTextDe:
      "Personalverantwortliche berichten zunehmend, dass Bewerbungsgespräche heute weniger nach formalen Abschlüssen fragen, sondern verstärkt darauf abzielen, die Problemlösungsfähigkeit der Kandidatinnen und Kandidaten in realistischen Szenarien einzuschätzen.",
    promptUz: "Zamonaviy suhbatlarda nimaga ko‘proq e'tibor qaratilmoqda?",
    options: [
      "Rasmiy diplomlarga",
      "Nomzodlarning real vaziyatlarda masala yecha olish qobiliyatiga",
      "Nomzodning yoshiga",
      "Ilgari ishlagan kompaniyalar soniga",
    ],
    correctIndex: 1,
    explanationUz:
      "'verstärkt darauf abzielen, die Problemlösungsfähigkeit ... einzuschätzen'.",
  },
  {
    id: "b2-l4",
    skill: "lesen",
    level: "B2",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Mediziner warnen davor, Schlafmangel durch Koffein dauerhaft kompensieren zu wollen, da dies die zugrunde liegende Erschöpfung lediglich verschleiert, anstatt sie tatsächlich zu beheben.",
    promptUz: "Shifokorlar kofein haqida nimadan ogohlantirishadi?",
    options: [
      "Kofein uyqusizlikni butunlay davolaydi",
      "Kofein faqat charchoqni yashiradi, uni bartaraf etmaydi",
      "Kofein ichish umuman zararsiz",
      "Kofein uyquni yaxshilaydi",
    ],
    correctIndex: 1,
    explanationUz:
      "'dies die zugrunde liegende Erschöpfung lediglich verschleiert, anstatt sie tatsächlich zu beheben'.",
  },
  {
    id: "b2-l5",
    skill: "lesen",
    level: "B2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Je transparenter Unternehmen ihre Lieferketten offenlegen, desto eher sind Verbraucherinnen und Verbraucher bereit, für nachhaltig produzierte Produkte einen höheren Preis zu zahlen.",
    promptUz:
      "Matndagi 'je ... desto' tuzilmasi qanday bog‘liqlikni ko‘rsatadi?",
    options: [
      "Kompaniyalar qanchalik shaffof bo‘lsa, narx shunchalik tushadi",
      "Ta'minot zanjiri qanchalik ochiq bo‘lsa, xaridorlar shunchalik ko‘proq to‘lashga tayyor",
      "Mahsulot qanchalik arzon bo‘lsa, sifat shunchalik yaxshi",
      "Reklama qanchalik ko‘p bo‘lsa, savdo shunchalik oshadi",
    ],
    correctIndex: 1,
    explanationUz:
      "'Je transparenter ... desto eher sind Verbraucher bereit, einen höheren Preis zu zahlen'.",
  },
  {
    id: "b2-l6",
    skill: "lesen",
    level: "B2",
    topicId: "xarid_kundalik",
    passageDe:
      "Eine aktuelle Untersuchung zeigt, dass Gütesiegel auf Lebensmitteln das Kaufverhalten nur dann nachhaltig beeinflussen, wenn Verbraucherinnen und Verbraucher zuvor verstanden haben, wofür das jeweilige Siegel tatsächlich steht.",
    promptUz:
      "Sifat belgilari (Gütesiegel) xaridorlar xatti-harakatiga qachon ta'sir qiladi?",
    options: [
      "Faqat narx past bo‘lganda",
      "Faqat belgi qizil rangda bo‘lganda",
      "Xaridorlar belgining ma'nosini avvaldan tushunganda",
      "Mahsulot import qilingan bo‘lsa",
    ],
    correctIndex: 2,
    explanationUz:
      "'wenn Verbraucher zuvor verstanden haben, wofür das jeweilige Siegel tatsächlich steht'.",
  },
];

import {
  MOCK_PACK_LIST,
  OFFICIAL_LEVEL_FORMAT_GUIDE,
  UZBEK_ESSAY_TOPICS,
  UZBEK_OBJECTIVE_QUESTIONS,
  UZBEK_SPEAKING_TASKS,
  type MockPackMeta,
  type MockScenarioPackId,
} from "./uzbek-mock-packs";

export {
  MOCK_PACK_LIST,
  OFFICIAL_LEVEL_FORMAT_GUIDE,
  type MockPackMeta,
  type MockScenarioPackId,
};

export const ALL_MOCK_OBJECTIVE_QUESTIONS: MockObjectiveQuestion[] = [
  ...MOCK_OBJECTIVE_QUESTIONS,
  ...UZBEK_OBJECTIVE_QUESTIONS,
];

export function getMockQuestionsForLevel(
  level: MockExamLevel,
  skills: MockSkillKind[],
  pack: MockScenarioPackId = "core",
): MockObjectiveQuestion[] {
  let pool: MockObjectiveQuestion[];
  if (pack === "core") {
    pool = MOCK_OBJECTIVE_QUESTIONS;
  } else if (pack === "all") {
    pool = ALL_MOCK_OBJECTIVE_QUESTIONS;
  } else {
    pool = UZBEK_OBJECTIVE_QUESTIONS.filter((q) => q.pack === pack);
  }
  return pool.filter(
    (q) => q.level === level && skills.includes(q.skill as MockSkillKind),
  );
}

export function getEssayTopicForLevel(
  level: MockExamLevel,
  pack: MockScenarioPackId = "core",
): EssayTopic {
  if (pack === "ausbildung_ish" || pack === "hayot_viza") {
    return UZBEK_ESSAY_TOPICS[pack][level];
  }
  if (pack === "all") {
    return UZBEK_ESSAY_TOPICS.ausbildung_ish[level];
  }
  return ESSAY_TOPICS.find((t) => t.level === level) ?? ESSAY_TOPICS[0];
}

export function getMockSpeakingTask(
  level: MockExamLevel,
  pack: MockScenarioPackId = "core",
): MockSpeakingTask {
  if (pack === "ausbildung_ish" || pack === "hayot_viza") {
    return UZBEK_SPEAKING_TASKS[pack][level];
  }
  if (pack === "all") {
    return UZBEK_SPEAKING_TASKS.hayot_viza[level];
  }
  return MOCK_SPEAKING_TASKS[level];
}

export interface TopicDiagnosticItem {
  topicId: DiagnosticTopicId;
  titleUz: string;
  accuracyPct: number;
  correctCount: number;
  totalCount: number;
  adviceUz: string;
  reviewHref: string;
  reviewCtaUz: string;
}

export interface MockDiagnosticSummary {
  weakTopics: TopicDiagnosticItem[];
  strongTopics: TopicDiagnosticItem[];
}

export function analyzeMockWeakTopics(params: {
  questions: MockObjectiveQuestion[];
  answers: Record<string, number>;
  activeSkills: MockSkillKind[];
  schreibenScore?: number;
  sprechenScore?: number;
}): MockDiagnosticSummary {
  const buckets = new Map<
    DiagnosticTopicId,
    { correct: number; total: number; weightedPctSum?: number }
  >();

  for (const q of params.questions) {
    const cur = buckets.get(q.topicId) ?? { correct: 0, total: 0 };
    cur.total += 1;
    if (params.answers[q.id] === q.correctIndex) {
      cur.correct += 1;
    }
    buckets.set(q.topicId, cur);
  }

  const items: TopicDiagnosticItem[] = [];

  for (const [topicId, stat] of buckets.entries()) {
    const meta = DIAGNOSTIC_TOPICS[topicId];
    const accuracyPct =
      stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;
    items.push({
      topicId,
      titleUz: meta.titleUz,
      accuracyPct,
      correctCount: stat.correct,
      totalCount: stat.total,
      adviceUz: meta.adviceUz,
      reviewHref: meta.reviewHref,
      reviewCtaUz: meta.reviewCtaUz,
    });
  }

  if (
    params.activeSkills.includes("schreiben") &&
    typeof params.schreibenScore === "number"
  ) {
    const meta = DIAGNOSTIC_TOPICS.yozma_ifoda;
    items.push({
      topicId: "yozma_ifoda",
      titleUz: meta.titleUz,
      accuracyPct: Math.round(params.schreibenScore),
      correctCount: params.schreibenScore >= 70 ? 1 : 0,
      totalCount: 1,
      adviceUz: meta.adviceUz,
      reviewHref: meta.reviewHref,
      reviewCtaUz: meta.reviewCtaUz,
    });
  }

  if (
    params.activeSkills.includes("sprechen") &&
    typeof params.sprechenScore === "number"
  ) {
    const meta = DIAGNOSTIC_TOPICS.ogzaki_talaffuz;
    items.push({
      topicId: "ogzaki_talaffuz",
      titleUz: meta.titleUz,
      accuracyPct: Math.round(params.sprechenScore),
      correctCount: params.sprechenScore >= 70 ? 1 : 0,
      totalCount: 1,
      adviceUz: meta.adviceUz,
      reviewHref: meta.reviewHref,
      reviewCtaUz: meta.reviewCtaUz,
    });
  }

  items.sort((a, b) => a.accuracyPct - b.accuracyPct);

  return {
    weakTopics: items.filter((i) => i.accuracyPct < 70),
    strongTopics: items.filter((i) => i.accuracyPct >= 70),
  };
}
