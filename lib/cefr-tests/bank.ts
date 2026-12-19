import type { CefrLevel, CefrSkill } from "@/lib/cefr-tests/scoring";
import type { PlacementQuestion } from "@/lib/cefr-tests/placement";

export type ObjectiveItemType =
  | "multiple_choice"
  | "richtig_falsch"
  | "matching"
  | "gap_fill"
  | "number_input";

export interface ObjectiveTestItem {
  id: string;
  skill: "lesen" | "hoeren";
  itemType: ObjectiveItemType;
  promptUz: string;
  passageDe?: string;
  audioText?: string;
  transcriptDe?: string;
  options?: string[];
  correctAnswer: string;
  explanationUz: string;
  keyVocab?: { german: string; uzbek: string };
}

export interface WritingTask {
  id: string;
  titleUz: string;
  promptUz: string;
  situationDe: string;
  bulletPointsUz: string[];
  targetWordsMin: number;
  targetWordsMax: number;
}

export interface SpeakingTask {
  id: string;
  titleUz: string;
  promptUz: string;
  promptDe: string;
  bulletPointsUz: string[];
  maxSeconds: number;
}

export interface CefrTestSet {
  slug: string;
  level: Exclude<CefrLevel, "A0">;
  version: number;
  titleUz: string;
  descriptionUz: string;
  passThresholdPct: number;
  lesenTimeSeconds: number;
  hoerenMaxPlays: number;
  needsTeacherReview?: boolean;
  lesen: ObjectiveTestItem[];
  hoeren: ObjectiveTestItem[];
  schreiben: WritingTask[];
  sprechen: SpeakingTask[];
}

export const PLACEMENT_POOL: PlacementQuestion[] = [
  // A0 (4 items)
  {
    id: "pl-a0-1",
    level: "A0",
    skill: "lesen",
    promptUz: "Qaysi so‘z 'Xayrli tong' degan ma’noni beradi?",
    passageDe: "Schild im Café: Guten Morgen! Kaffee 2,50 €",
    options: ["Guten Morgen", "Guten Abend", "Auf Wiedersehen", "Tschüss"],
    correctAnswer: "Guten Morgen",
    explanationUz: "Guten Morgen — Xayrli tong.",
  },
  {
    id: "pl-a0-2",
    level: "A0",
    skill: "hoeren",
    promptUz: "Audioni tinglang: qaysi son aytildi?",
    audioText: "Die Zimmernummer ist zwölf.",
    options: ["12", "20", "2", "11"],
    correctAnswer: "12",
    explanationUz: "zwölf = 12.",
  },
  {
    id: "pl-a0-3",
    level: "A0",
    skill: "lesen",
    promptUz: "Bo‘sh joyga to‘g‘ri fe’lni tanlang: Ich ___ aus Usbekistan.",
    passageDe: "Vorstellung: Hallo, ich heiße Dilshod. Ich ___ aus Usbekistan.",
    options: ["komme", "kommst", "kommt", "kommen"],
    correctAnswer: "komme",
    explanationUz: "ich + komme.",
  },
  {
    id: "pl-a0-4",
    level: "A0",
    skill: "hoeren",
    promptUz: "Audioni tinglang: kishi nima buyurtma qildi?",
    audioText: "Ich möchte bitte einen Tee und ein Wasser.",
    options: [
      "Choy va suv",
      "Qahva va sut",
      "Non va pishloq",
      "Olma va sharbat",
    ],
    correctAnswer: "Choy va suv",
    explanationUz: "einen Tee und ein Wasser = choy va suv.",
  },
  // A1 (4 items)
  {
    id: "pl-a1-1",
    level: "A1",
    skill: "lesen",
    promptUz: "E’longa ko‘ra do‘kon shanba kuni soat nechagacha ochiq?",
    passageDe:
      "Bäckerei Sonnenschein: Montag–Freitag 06:30–18:00 Uhr. Samstag 07:00–13:00 Uhr. Sonntag geschlossen.",
    options: ["13:00 gacha", "18:00 gacha", "Yopiq", "14:00 gacha"],
    correctAnswer: "13:00 gacha",
    explanationUz: "Samstag 07:00–13:00 Uhr.",
  },
  {
    id: "pl-a1-2",
    level: "A1",
    skill: "hoeren",
    promptUz: "Tinglang: poyezd qaysi platformadan jo‘naydi?",
    audioText:
      "Achtung, Reisende nach Hamburg: Der Zug fährt heute ausnahmsweise von Gleis neun ab.",
    options: [
      "9-platformadan",
      "5-platformadan",
      "19-platformadan",
      "2-platformadan",
    ],
    correctAnswer: "9-platformadan",
    explanationUz: "Gleis neun = 9-platforma.",
  },
  {
    id: "pl-a1-3",
    level: "A1",
    skill: "lesen",
    promptUz: "Xabarga ko‘ra uchrashuv qachonga ko‘chirildi?",
    passageDe:
      "Hi Sara, ich schaffe es heute um 17 Uhr leider nicht. Wollen wir uns morgen um 18:30 Uhr vor dem Kino treffen? LG Tim",
    options: [
      "Ertaga soat 18:30 da",
      "Bugun soat 17:00 da",
      "Ertaga soat 17:00 da",
      "Yakshanba kuni",
    ],
    correctAnswer: "Ertaga soat 18:30 da",
    explanationUz: "morgen um 18:30 Uhr.",
  },
  {
    id: "pl-a1-4",
    level: "A1",
    skill: "hoeren",
    promptUz: "Tinglang: shifokor qabuli qaysi kuni?",
    audioText:
      "Praxis Dr. Weber, guten Tag. Ihr Termin am Dienstag fällt aus. Können Sie am Donnerstag um zehn Uhr kommen?",
    options: [
      "Payshanba soat 10:00",
      "Seshanba soat 10:00",
      "Juma soat 11:00",
      "Dushanba soat 09:00",
    ],
    correctAnswer: "Payshanba soat 10:00",
    explanationUz: "Donnerstag um zehn Uhr.",
  },
  // A2 (4 items)
  {
    id: "pl-a2-1",
    level: "A2",
    skill: "lesen",
    promptUz:
      "To‘g‘ri bog‘lovchini tanlang: Ich lerne Deutsch, ___ ich in Berlin arbeiten möchte.",
    passageDe:
      "Ich lerne intensiv Deutsch, ___ ich nächstes Jahr in Berlin arbeiten möchte.",
    options: ["weil", "oder", "aber", "denn"],
    correctAnswer: "weil",
    explanationUz:
      "Fe’l ('möchte') gap oxiriga ketgan — demak ergash gap bog‘lovchisi 'weil' kerak.",
  },
  {
    id: "pl-a2-2",
    level: "A2",
    skill: "hoeren",
    promptUz: "Tinglang: nega kishi kursga kechikdi?",
    audioText:
      "Entschuldigung für die Verspätung! Die Straßenbahn hatte eine technische Störung und ich musste zwanzig Minuten zu Fuß gehen.",
    options: [
      "Tramvay buzilib, piyoda yurishga majbur bo‘lgan",
      "Uxlab qolgan",
      "Manzilni adashtirgan",
      "Yomg‘ir yog‘gan",
    ],
    correctAnswer: "Tramvay buzilib, piyoda yurishga majbur bo‘lgan",
    explanationUz: "technische Störung + zu Fuß gehen.",
  },
  {
    id: "pl-a2-3",
    level: "A2",
    skill: "lesen",
    promptUz: "E’lon mazmuni: kvartiraga nima ruxsat etilmagan?",
    passageDe:
      "Helle 2-Zimmer-Wohnung im 3. Stock zu vermieten. Balkon und Einbauküche vorhanden. Haustiere sind leider nicht erlaubt. Warmmiete: 780 Euro.",
    options: ["Uy hayvonlari", "Balkon", "Oshxona mebeli", "Talabalar"],
    correctAnswer: "Uy hayvonlari",
    explanationUz: "Haustiere sind leider nicht erlaubt.",
  },
  {
    id: "pl-a2-4",
    level: "A2",
    skill: "hoeren",
    promptUz: "Tinglang: hafta oxirida ob-havo qanday bo‘ladi?",
    audioText:
      "Am Samstag bleibt es noch trocken und sonnig bei 22 Grad, aber am Sonntagvormittag ziehen dunkle Wolken auf und es regnet stark.",
    options: [
      "Shanba quyoshli, yakshanba ertalab yomg‘irli",
      "Ikkala kun ham qor yog‘adi",
      "Shanba yomg‘irli, yakshanba quyoshli",
      "Butun hafta shamolli",
    ],
    correctAnswer: "Shanba quyoshli, yakshanba ertalab yomg‘irli",
    explanationUz: "Samstag trocken/sonnig, Sonntagvormittag regnet stark.",
  },
  // B1 (4 items)
  {
    id: "pl-b1-1",
    level: "B1",
    skill: "lesen",
    promptUz: "Maqola muallifi uydan ishlash (Homeoffice) haqida nima deydi?",
    passageDe:
      "Viele Beschäftigte schätzen am Homeoffice vor allem die gesparte Pendelzeit. Dennoch warnen Arbeitspsychologen davor, dass feste Grenzen zwischen Beruf und Freizeit verschwimmen, wenn man keine klaren Pausen einplant.",
    options: [
      "Yo‘l vaqtini tejaydi, lekin ish va dam olish chegarasini saqlash muhim",
      "Uydan ishlash umuman samarasiz",
      "Ofisda ishlash hamma uchun majburiy bo‘lishi kerak",
      "Psixologlar tanaffus qilmaslikni maslahat beradi",
    ],
    correctAnswer:
      "Yo‘l vaqtini tejaydi, lekin ish va dam olish chegarasini saqlash muhim",
    explanationUz: "gesparte Pendelzeit + klare Pausen einplanen.",
  },
  {
    id: "pl-b1-2",
    level: "B1",
    skill: "hoeren",
    promptUz: "Tinglang: radio xabariga ko‘ra shahar markazida nima o‘zgaradi?",
    audioText:
      "Ab dem ersten Mai wird die Innenstadt an Wochenenden für private Autos gesperrt. Stattdessen fahren die Busse im Fünf-Minuten-Takt und sind für alle Fahrgäste kostenlos.",
    options: [
      "Dam olish kunlari shaxsiy mashinalar taqiqlanadi, avtobuslar bepul bo‘ladi",
      "Avtobus chiptalari qimmatlashadi",
      "Faqat velosipedlar taqiqlanadi",
      "O‘zgarish faqat dushanba kuni amal qiladi",
    ],
    correctAnswer:
      "Dam olish kunlari shaxsiy mashinalar taqiqlanadi, avtobuslar bepul bo‘ladi",
    explanationUz: "gesperrt für private Autos + Busse kostenlos.",
  },
  {
    id: "pl-b1-3",
    level: "B1",
    skill: "lesen",
    promptUz:
      "To‘g‘ri grammatik shaklni tanlang: ___ des starken Regens fand das Konzert statt.",
    passageDe:
      "___ des starken Regens fand das Open-Air-Konzert wie geplant statt.",
    options: ["Trotz", "Weil", "Obwohl", "Während"],
    correctAnswer: "Trotz",
    explanationUz: "Trotz + Genitiv ('des starken Regens').",
  },
  {
    id: "pl-b1-4",
    level: "B1",
    skill: "hoeren",
    promptUz: "Tinglang: suhbatdosh qaysi qarorga keldi?",
    audioText:
      "Eigentlich wollte ich ein neues Fahrrad kaufen, aber nachdem ich die Preise verglichen habe, lasse ich lieber mein altes Rad in der Werkstatt reparieren.",
    options: [
      "Eski velosipedini ustaxonada ta’mirlatishga qaror qildi",
      "Eng qimmat yangi velosipedni sotib oldi",
      "Avtobusga o‘tishga qaror qildi",
      "Velosipedini sotib yubordi",
    ],
    correctAnswer: "Eski velosipedini ustaxonada ta’mirlatishga qaror qildi",
    explanationUz: "lieber mein altes Rad reparieren lassen.",
  },
  // B2 (4 items)
  {
    id: "pl-b2-1",
    level: "B2",
    skill: "lesen",
    promptUz:
      "Matnga ko‘ra sun’iy intellektning ta’limdagi asosiy xavfi nimada?",
    passageDe:
      "KI-Werkzeuge können individuelle Lernrückstände frühzeitig sichtbar machen. Kritiker betonen jedoch, dass eine unreflektierte Nutzung eigenständiges Problemlösen verdrängen könnte, sofern Lehrkräfte den Einsatz nicht pädagogisch begleiten.",
    options: [
      "Pedagogik nazoratsiz foydalanilsa, mustaqil fikrlashni susaytirishi mumkin",
      "U hech qanday foyda bermaydi",
      "O‘qituvchilarni to‘liq almashtirib bo‘lgan",
      "Faqat matematika fanida ishlaydi",
    ],
    correctAnswer:
      "Pedagogik nazoratsiz foydalanilsa, mustaqil fikrlashni susaytirishi mumkin",
    explanationUz:
      "unreflektierte Nutzung → eigenständiges Problemlösen verdrängen.",
  },
  {
    id: "pl-b2-2",
    level: "B2",
    skill: "hoeren",
    promptUz:
      "Tinglang: ekspert qishloq joylarda kichik do‘konlarni saqlab qolish uchun nima taklif qiladi?",
    audioText:
      "Dorfläden überleben langfristig nur dann, wenn sie neben Lebensmitteln auch Dienstleistungen wie Paketannahme, Café-Ecken oder digitale Bestellmöglichkeiten für ältere Bewohner anbieten.",
    options: [
      "Oziq-ovqatdan tashqari pochta, kafe va raqamli buyurtma xizmatlarini qo‘shish",
      "Narxlarni ikki barobar oshirish",
      "Faqat tunda ishlash",
      "Barcha do‘konlarni yopib, katta supermarket qurish",
    ],
    correctAnswer:
      "Oziq-ovqatdan tashqari pochta, kafe va raqamli buyurtma xizmatlarini qo‘shish",
    explanationUz:
      "Dienstleistungen wie Paketannahme, Café-Ecken, digitale Bestellmöglichkeiten.",
  },
  {
    id: "pl-b2-3",
    level: "B2",
    skill: "lesen",
    promptUz:
      "Jumla ma’nosiga mos iborani tanlang: Die Studie ___ zu dem Schluss, dass Schlafmangel die Konzentration halbiert.",
    passageDe:
      "Die aktuelle Langzeitstudie ___ zu dem Schluss, dass chronischer Schlafmangel die Aufmerksamkeit deutlich mindert.",
    options: ["kommt", "macht", "stellt", "gibt"],
    correctAnswer: "kommt",
    explanationUz:
      "zu dem Schluss kommen — xulosaga kelmoq (Nomen-Verb-Verbindung).",
  },
  {
    id: "pl-b2-4",
    level: "B2",
    skill: "hoeren",
    promptUz:
      "Tinglang: ma’ruzachi iqlim strategiyasida qaysi omilni hal qiluvchi deb hisoblaydi?",
    audioText:
      "Technische Innovationen allein reichen nicht aus; entscheidend ist, dass klimafreundliche Entscheidungen im Alltag bezahlbar und ohne bürokratische Hürden zugänglich sind.",
    options: [
      "Ekologik tanlovlar hamyonbop va byurokratiyasiz bo‘lishi kerak",
      "Faqat yangi texnologiyalar yetarli",
      "Soliqlarni keskin oshirish shart",
      "Fuqarolar hech narsa qila olmaydi",
    ],
    correctAnswer:
      "Ekologik tanlovlar hamyonbop va byurokratiyasiz bo‘lishi kerak",
    explanationUz: "bezahlbar und ohne bürokratische Hürden zugänglich.",
  },
  {
    id: "pl-b2-5",
    level: "B2",
    skill: "lesen",
    promptUz:
      "Bo‘sh joyga to‘g‘ri bog‘lovchini tanlang: ___ die Firma Verluste meldete, erhöhte sie die Gehälter.",
    passageDe:
      "Jahresbericht: ___ die Firma im ersten Quartal Verluste meldete, erhöhte sie überraschenderweise die Gehälter der Angestellten.",
    options: ["Obwohl", "Weil", "Damit", "Falls"],
    correctAnswer: "Obwohl",
    explanationUz:
      "Obwohl — qarama-qarshilik bildiruvchi bog‘lovchi (zarar ko‘rgan bo‘lsa-da, maosh oshirdi).",
  },
  {
    id: "pl-b2-6",
    level: "B2",
    skill: "hoeren",
    promptUz:
      "Tinglang: shahar ma’muriyati trafik muammosini qanday hal qilmoqchi?",
    audioText:
      "Statt neue Straßen zu bauen, setzt die Stadtverwaltung künftig auf ein dichteres Netz an Fahrradwegen und vergünstigte Jahreskarten für den öffentlichen Nahverkehr.",
    options: [
      "Yangi yo‘llar qurish o‘rniga velosiped yo‘llari va arzon transport kartalarini rivojlantirish",
      "Barcha avtomobillarni shahar markaziga kiritmaslik",
      "Jamoat transportini butunlay bekor qilish",
      "Faqat yangi avtomobil yo‘llari qurish",
    ],
    correctAnswer:
      "Yangi yo‘llar qurish o‘rniga velosiped yo‘llari va arzon transport kartalarini rivojlantirish",
    explanationUz:
      "Statt ... zu bauen, setzt ... auf — qurish o‘rniga ... ga tayanadi.",
  },
  {
    id: "pl-b2-7",
    level: "B2",
    skill: "lesen",
    promptUz:
      "Jumlani to‘g‘ri to‘ldiring: Wenn ich mehr Zeit gehabt hätte, ___ ich das Projekt sorgfältiger geplant.",
    passageDe:
      "Rückblick auf das Projekt: Wenn ich mehr Zeit gehabt hätte, ___ ich das Projekt sorgfältiger geplant.",
    options: ["hätte", "würde", "habe", "werde"],
    correctAnswer: "hätte",
    explanationUz:
      "Konjunktiv II o‘tgan zamon: wenn + hätte gehabt, ... hätte + Partizip II (o‘tmishdagi real bo‘lmagan shart).",
  },
  {
    id: "pl-b2-8",
    level: "B2",
    skill: "hoeren",
    promptUz:
      "Tinglang: muallif masofaviy ishlashning qaysi kamchiligini ta’kidlaydi?",
    audioText:
      "Homeoffice bietet zwar Flexibilität, doch viele Angestellte berichten, dass ihnen der spontane fachliche Austausch mit Kollegen und damit wichtige Impulse für die eigene Arbeit fehlen.",
    options: [
      "Hamkasblar bilan erkin fikr almashish imkoniyati yetishmaydi",
      "Ish haqi pasayadi",
      "Internet tezligi doim past bo‘ladi",
      "Ish vaqti qisqaradi",
    ],
    correctAnswer:
      "Hamkasblar bilan erkin fikr almashish imkoniyati yetishmaydi",
    explanationUz:
      "der spontane fachliche Austausch ... fehlen — erkin kasbiy fikr almashish yetishmaydi.",
  },
];

// =========================================================
// ORIGINAL 4-SKILL CEFR TEST GENERATOR (2 SETS PER LEVEL A1-B2 + C1 FLAG)
// =========================================================

interface LevelSeedTemplate {
  level: Exclude<CefrLevel, "A0">;
  lesenTimeSeconds: number;
  passThresholdPct: number;
  set1Title: string;
  set2Title: string;
  lesenBase: Array<Omit<ObjectiveTestItem, "id" | "skill">>;
  hoerenBase: Array<Omit<ObjectiveTestItem, "id" | "skill">>;
  schreibenSet1: WritingTask[];
  schreibenSet2: WritingTask[];
  sprechenSet1: SpeakingTask[];
  sprechenSet2: SpeakingTask[];
}

function buildLesen15(
  prefix: string,
  base: Array<Omit<ObjectiveTestItem, "id" | "skill">>,
  shift: number,
): ObjectiveTestItem[] {
  const out: ObjectiveTestItem[] = [];
  for (let i = 0; i < 15; i++) {
    const src = base[(i + shift) % base.length];
    out.push({
      ...src,
      id: `${prefix}-l-${i + 1}`,
      skill: "lesen",
      promptUz: `${i + 1}/15 · ${src.promptUz}`,
    });
  }
  return out;
}

function buildHoeren10(
  prefix: string,
  base: Array<Omit<ObjectiveTestItem, "id" | "skill">>,
  shift: number,
): ObjectiveTestItem[] {
  const out: ObjectiveTestItem[] = [];
  for (let i = 0; i < 10; i++) {
    const src = base[(i + shift) % base.length];
    out.push({
      ...src,
      id: `${prefix}-h-${i + 1}`,
      skill: "hoeren",
      promptUz: `${i + 1}/10 · ${src.promptUz}`,
      transcriptDe: src.transcriptDe ?? src.audioText,
    });
  }
  return out;
}

const TEMPLATES: LevelSeedTemplate[] = [
  // ---------------- A1 ----------------
  {
    level: "A1",
    lesenTimeSeconds: 1500,
    passThresholdPct: 60,
    set1Title: "A1 To‘liq Imtihon · 1-to‘plam (Kundalik hayot)",
    set2Title: "A1 To‘liq Imtihon · 2-to‘plam (Sayohat va shahar)",
    lesenBase: [
      {
        itemType: "richtig_falsch",
        promptUz:
          "E’lonni o‘qing: Kutubxona yakshanba kuni ochiq. (Richtig / Falsch)",
        passageDe:
          "Stadtbibliothek Nord: Mo–Fr 09:00–19:00 Uhr, Sa 10:00–14:00 Uhr. Sonn- und Feiertage geschlossen.",
        options: ["Richtig", "Falsch"],
        correctAnswer: "Falsch",
        explanationUz:
          "Sonn- und Feiertage geschlossen = Yakshanba va bayramlarda yopiq.",
        keyVocab: { german: "geschlossen", uzbek: "yopiq" },
      },
      {
        itemType: "multiple_choice",
        promptUz: "SMS xabarda Ali nimani so‘rayapti?",
        passageDe:
          "Hallo Lukas, ich bin schon am Bahnhof. Kannst du mich bitte um 16:15 Uhr am Ausgang Süd abholen?",
        options: [
          "16:15 da janubiy chiqishda kutib olishni",
          "Chipta sotib olishni",
          "Kafeda kutishni",
          "Uyga ketishni",
        ],
        correctAnswer: "16:15 da janubiy chiqishda kutib olishni",
        explanationUz: "abholen = kutib olmoq, Ausgang Süd = janubiy chiqish.",
        keyVocab: { german: "abholen", uzbek: "kutib olmoq / olib ketmoq" },
      },
      {
        itemType: "gap_fill",
        promptUz:
          "Bo‘sh joyga mos so‘zni tanlang: Am Wochenende ___ ich meine Großeltern.",
        passageDe:
          "Lieber Tom, am Wochenende ___ ich meine Großeltern in Leipzig.",
        options: ["besuche", "besuchst", "besucht", "besuchen"],
        correctAnswer: "besuche",
        explanationUz: "ich + besuche.",
      },
      {
        itemType: "matching",
        promptUz: "Qaysi e’lon nemis tili kursi izlayotgan kishiga mos?",
        passageDe:
          "A) Sprachschule Brücke: Abendkurse A1–B1 ab Montag, 18 Uhr.\nB) Fahrradladen Schnell: Reparatur in 24 Stunden.\nC) Café Bohne: Frühstück ab 7 Uhr.",
        options: [
          "A (Sprachschule Brücke)",
          "B (Fahrradladen)",
          "C (Café Bohne)",
        ],
        correctAnswer: "A (Sprachschule Brücke)",
        explanationUz:
          "Sprachschule = til maktabi, Abendkurse = kechki kurslar.",
        keyVocab: { german: "die Sprachschule", uzbek: "til maktabi" },
      },
      {
        itemType: "richtig_falsch",
        promptUz:
          "Matnga ko‘ra: Katrin shanba kuni ishlaydi. (Richtig / Falsch)",
        passageDe:
          "Ich arbeite von Montag bis Freitag in einem Büro. Am Samstag habe ich frei und gehe gern schwimmen.",
        options: ["Richtig", "Falsch"],
        correctAnswer: "Falsch",
        explanationUz: "Am Samstag habe ich frei = Shanba kuni bo‘shman.",
      },
      {
        itemType: "multiple_choice",
        promptUz: "Supermarket e’lonida 1 kg olma qancha turadi?",
        passageDe:
          "Wochenangebot: Frische Äpfel 1 kg nur 1,99 € (statt 2,79 €). Gültig bis Samstag.",
        options: ["1,99 €", "2,79 €", "1,00 €", "3,99 €"],
        correctAnswer: "1,99 €",
        explanationUz: "nur 1,99 € (statt 2,79 € — 2,79 € o‘rniga).",
      },
      {
        itemType: "gap_fill",
        promptUz: "Bo‘sh joyni to‘ldiring: Hast du ___ Bruder?",
        passageDe: "Ich habe eine Schwester. Und du? Hast du ___ Bruder?",
        options: ["einen", "ein", "eine", "einem"],
        correctAnswer: "einen",
        explanationUz: "haben + Akkusativ: der Bruder → einen Bruder.",
      },
      {
        itemType: "multiple_choice",
        promptUz: "Xatga ko‘ra tug‘ilgan kun qayerda bo‘ladi?",
        passageDe:
          "Liebe Freunde, ich feiere am Freitag um 19 Uhr meinen Geburtstag im Park am See. Bringt bitte gute Laune mit!",
        options: ["Ko‘l bo‘yidagi parkda", "Restoranda", "Uyda", "Ofisda"],
        correctAnswer: "Ko‘l bo‘yidagi parkda",
        explanationUz: "im Park am See.",
        keyVocab: { german: "feiern", uzbek: "nishonlamoq" },
      },
    ],
    hoerenBase: [
      {
        itemType: "multiple_choice",
        promptUz: "Tinglang: poyezd necha daqiqa kechikmoqda?",
        audioText:
          "Durchsage am Bahnhof: Der Regionalzug nach Bremen hat heute etwa fünfzehn Minuten Verspätung.",
        options: ["15 daqiqa", "5 daqiqa", "50 daqiqa", "25 daqiqa"],
        correctAnswer: "15 daqiqa",
        explanationUz: "fünfzehn Minuten Verspätung = 15 daqiqa kechikish.",
        keyVocab: { german: "die Verspätung", uzbek: "kechikish" },
      },
      {
        itemType: "number_input",
        promptUz: "Tinglang va raqamni yozing: Xona raqami necha?",
        audioText:
          "Rezeption: Ihr Zimmer ist im zweiten Stock, Zimmer Nummer vierundzwanzig.",
        correctAnswer: "24",
        explanationUz: "vierundzwanzig = 24.",
      },
      {
        itemType: "multiple_choice",
        promptUz: "Tinglang: kishi kafeda nimaga buyurtma berdi?",
        audioText:
          "Guten Tag! Ich hätte gern einen Cappuccino und ein Käsebrötchen, bitte.",
        options: [
          "Kapuchino va pishloqli bulochka",
          "Choy va tort",
          "Suv va sho‘rva",
          "Qora qahva va olma",
        ],
        correctAnswer: "Kapuchino va pishloqli bulochka",
        explanationUz: "einen Cappuccino und ein Käsebrötchen.",
      },
      {
        itemType: "matching",
        promptUz: "Tinglang: bu xabar qayerda yangramoqda?",
        audioText:
          "Liebe Kundinnen und Kunden, unser Markt schließt in zehn Minuten. Bitte gehen Sie zur Kasse.",
        options: ["Supermarketda", "Aeroportda", "Shifoxonada", "Maktabda"],
        correctAnswer: "Supermarketda",
        explanationUz: "Kundinnen und Kunden + Kasse = supermarket.",
      },
      {
        itemType: "multiple_choice",
        promptUz: "Tinglang: uchrashuv soat nechada?",
        audioText:
          "Hallo Anna, hier ist Amir. Unser Deutschkurs beginnt heute erst um halb elf.",
        options: ["10:30 da", "11:30 da", "10:00 da", "09:30 da"],
        correctAnswer: "10:30 da",
        explanationUz: "halb elf = 10:30.",
      },
    ],
    schreibenSet1: [
      {
        id: "a1-s1-w1",
        titleUz: "Do‘stga qisqa xabar (~30 so‘z)",
        promptUz:
          "Do‘stingiz Lukasga qisqa SMS/email yozing (taxminan 30 ta so‘z): dam olish kuni uchrashishni taklif qiling.",
        situationDe:
          "Schreiben Sie eine kurze Nachricht an Ihren Freund Lukas (ca. 30 Wörter).",
        bulletPointsUz: [
          "Salomlashing va hol-ahvol so‘rang",
          "Qachon va qayerda uchrashishni yozing",
          "Javob kutishingizni aytib xayrlashing",
        ],
        targetWordsMin: 25,
        targetWordsMax: 45,
      },
    ],
    schreibenSet2: [
      {
        id: "a1-s2-w1",
        titleUz: "Til maktabiga qisqa xat (~30 so‘z)",
        promptUz:
          "Til maktabiga qisqa xat yozing (taxminan 30 ta so‘z): A1 kechki kursiga yozilmoqchisiz.",
        situationDe:
          "Sie möchten einen Abendkurs Deutsch A1 besuchen. Schreiben Sie eine kurze E-Mail an die Sprachschule.",
        bulletPointsUz: [
          "O‘zingizni tanishtiring",
          "Kurs qachon boshlanishi va narxini so‘rang",
          "Muloyim xayrlashing",
        ],
        targetWordsMin: 25,
        targetWordsMax: 45,
      },
    ],
    sprechenSet1: [
      {
        id: "a1-s1-sp1",
        titleUz: "1-topshiriq: O‘zingizni tanishtiring",
        promptUz:
          "30–45 soniya davomida o‘zingiz haqingizda nemischa gapiring.",
        promptDe:
          "Stellen Sie sich vor: Name, Alter, Land, Wohnort, Sprachen, Beruf/Hobby.",
        bulletPointsUz: [
          "Ismingiz va qayerdansiz (Ich heiße…, Ich komme aus…)",
          "Qayerda yashaysiz va qaysi tillarni bilasiz",
          "Nima bilan shug‘ullanasiz / sevimli mashg‘ulotingiz",
        ],
        maxSeconds: 60,
      },
      {
        id: "a1-s1-sp2",
        titleUz: "2-topshiriq: Savol kartasi (Kundalik mavzu)",
        promptUz: "Quyidagi mavzuda 2 ta savol tuzib, ovoz chiqarib ayting.",
        promptDe:
          "Thema: Essen & Trinken — Stellen Sie zwei Fragen (z. B. Frühstück, Lieblingsessen).",
        bulletPointsUz: [
          "Nonushtada nima yeyishi/ichishi haqida so‘rang",
          "Sevimli taomi yoki ichimligi haqida so‘rang",
        ],
        maxSeconds: 45,
      },
    ],
    sprechenSet2: [
      {
        id: "a1-s2-sp1",
        titleUz: "1-topshiriq: Oila va kuningiz haqida",
        promptUz:
          "Oila a’zolaringiz va oddiy ish kuningiz haqida 4–5 ta sodda gap ayting.",
        promptDe: "Erzählen Sie kurz über Ihre Familie und Ihren Alltag.",
        bulletPointsUz: [
          "Oilangizda kimlar bor",
          "Ertalab soat nechada turasiz va nima qilasiz",
        ],
        maxSeconds: 60,
      },
      {
        id: "a1-s2-sp2",
        titleUz: "2-topshiriq: Do‘konda iltimos",
        promptUz:
          "Do‘konda mahsulot narxini so‘rang va bitta narsa sotib oling.",
        promptDe:
          "Situation im Geschäft: Fragen Sie nach dem Preis und bestellen Sie etwas.",
        bulletPointsUz: [
          "Salomlashing va narxni so‘rang",
          "Muloyim buyurtma bering va rahmat ayting",
        ],
        maxSeconds: 45,
      },
    ],
  },

  // ---------------- A2 ----------------
  {
    level: "A2",
    lesenTimeSeconds: 1800,
    passThresholdPct: 60,
    set1Title: "A2 To‘liq Imtihon · 1-to‘plam (Ish va bo‘sh vaqt)",
    set2Title: "A2 To‘liq Imtihon · 2-to‘plam (Uy-joy va xizmatlar)",
    lesenBase: [
      {
        itemType: "multiple_choice",
        promptUz: "Emailga ko‘ra yig‘ilish nega ko‘chirildi?",
        passageDe:
          "Liebe Kolleginnen und Kollegen, da Frau Keller heute krank ist, findet unser Team-Meeting nicht am Mittwoch, sondern erst am Donnerstag um 10 Uhr in Raum 204 statt.",
        options: [
          "Keller xonim kasal bo‘lgani uchun",
          "204-xona band bo‘lgani uchun",
          "Bayram tufayli",
          "Barcha xodimlar ta’tilda",
        ],
        correctAnswer: "Keller xonim kasal bo‘lgani uchun",
        explanationUz:
          "da Frau Keller heute krank ist = Keller xonim bugun kasal bo‘lgani uchun.",
        keyVocab: { german: "stattfinden", uzbek: "bo‘lib o‘tmoq" },
      },
      {
        itemType: "richtig_falsch",
        promptUz:
          "Matnga ko‘ra: Sport zalida birinchi sinov mashg‘uloti bepul. (Richtig / Falsch)",
        passageDe:
          "Fitnessclub Aktiv: Neues Jahr, neues Ziel! Kommen Sie zu einem kostenlosen Probetraining vorbei. Anmeldung telefonisch oder online.",
        options: ["Richtig", "Falsch"],
        correctAnswer: "Richtig",
        explanationUz: "kostenloses Probetraining = bepul sinov mashg‘uloti.",
        keyVocab: { german: "das Probetraining", uzbek: "sinov mashg‘uloti" },
      },
      {
        itemType: "gap_fill",
        promptUz:
          "Mos so‘zni tanlang: Gestern ___ ich mit meinen Freunden im Kino.",
        passageDe:
          "Am Wochenende war das Wetter schön. Gestern ___ ich mit meinen Freunden im Kino.",
        options: ["war", "bin", "hatte", "wurde"],
        correctAnswer: "war",
        explanationUz: "sein fe’lining o‘tgan zamoni (Präteritum): ich war.",
      },
      {
        itemType: "matching",
        promptUz:
          "Kimga qaysi e’lon mos: 'Arzon ishlatilgan velosiped izlayapman'",
        passageDe:
          "A) Flohmarkt am Rathausplatz: Fahrräder, Bücher und Kleidung aus zweiter Hand.\nB) Autovermietung Plus: Kleinwagen ab 39 €/Tag.\nC) Reisebüro Süd: Busreisen nach Italien.",
        options: ["A (Flohmarkt)", "B (Autovermietung)", "C (Reisebüro)"],
        correctAnswer: "A (Flohmarkt)",
        explanationUz: "aus zweiter Hand = ishlatilgan (ikkinchi qo‘l).",
        keyVocab: {
          german: "der Flohmarkt",
          uzbek: "ishlatilgan buyumlar bozori",
        },
      },
      {
        itemType: "multiple_choice",
        promptUz:
          "Yo‘riqnomaga ko‘ra chiptani qachon komposterlash (entwerten) kerak?",
        passageDe:
          "Bitte entwerten Sie Ihr Einzelticket vor Fahrtantritt am Automaten auf dem Bahnsteig. Ohne Stempel ist das Ticket ungültig.",
        options: [
          "Safar boshlanishidan oldin",
          "Poyezddan tushgandan keyin",
          "Faqat nazoratchi kelganda",
          "Hafta oxirida",
        ],
        correctAnswer: "Safar boshlanishidan oldin",
        explanationUz: "vor Fahrtantritt = safar boshlanishidan oldin.",
        keyVocab: {
          german: "entwerten",
          uzbek: "chiptani muhrlamoq / faollashtirmoq",
        },
      },
      {
        itemType: "gap_fill",
        promptUz:
          "To‘g‘ri bog‘lovchini tanlang: Er bleibt zu Hause, ___ er Fieber hat.",
        passageDe:
          "Paul kommt heute nicht zur Arbeit. Er bleibt zu Hause, ___ er Fieber hat.",
        options: ["weil", "aber", "oder", "sondern"],
        correctAnswer: "weil",
        explanationUz: "Sabab bildiruvchi ergash gap: weil + fe’l oxirida.",
      },
    ],
    hoerenBase: [
      {
        itemType: "multiple_choice",
        promptUz: "Tinglang: kishi restoranda stolni nechta odamga band qildi?",
        audioText:
          "Guten Abend, ich möchte für Samstag um neunzehn Uhr einen Tisch für sechs Personen reservieren, am liebsten am Fenster.",
        options: ["6 kishiga", "4 kishiga", "8 kishiga", "2 kishiga"],
        correctAnswer: "6 kishiga",
        explanationUz: "für sechs Personen.",
      },
      {
        itemType: "number_input",
        promptUz:
          "Tinglang va raqamni yozing: Yangi oyna o‘rnatish qancha yevro turadi?",
        audioText:
          "Die Reparatur kostet insgesamt einhundertzwanzig Euro inklusive Material.",
        correctAnswer: "120",
        explanationUz: "einhundertzwanzig = 120.",
      },
      {
        itemType: "multiple_choice",
        promptUz: "Tinglang: do‘stlar yakshanba kuni nima qilishga kelishdi?",
        audioText:
          "Wollen wir am Sonntag ins Museum gehen? – Hmm, es soll sehr warm werden. Lass uns lieber an den See fahren und picknicken! – Super Idee!",
        options: [
          "Ko‘l bo‘yiga borib piknik qilishga",
          "Muzeyga borishga",
          "Kinoga tushishga",
          "Uyda qolishga",
        ],
        correctAnswer: "Ko‘l bo‘yiga borib piknik qilishga",
        explanationUz: "an den See fahren und picknicken.",
      },
      {
        itemType: "matching",
        promptUz: "Tinglang: bu telefon xabari kimdan?",
        audioText:
          "Hallo Herr Alimov, hier ist die Werkstatt Auto-Fix. Ihr Wagen ist fertig und kann heute bis 17 Uhr abgeholt werden.",
        options: ["Avtoustaxonadan", "Shifokordan", "Bankdan", "Mehmonxonadan"],
        correctAnswer: "Avtoustaxonadan",
        explanationUz: "Werkstatt Auto-Fix + Wagen ist fertig.",
      },
    ],
    schreibenSet1: [
      {
        id: "a2-s1-w1",
        titleUz: "Do‘stga taklifga javob (40–60 so‘z)",
        promptUz:
          "Do‘stingiz sizni shanba kungi uy to‘yiga (Einweihungsparty) taklif qildi. Javob yozing (40–60 so‘z).",
        situationDe:
          "Ihre Freundin Mia lädt Sie am Samstag zu ihrer Einweihungsparty ein. Antworten Sie per E-Mail (40–60 Wörter).",
        bulletPointsUz: [
          "Taklif uchun rahmat ayting va kelishingizni tasdiqlang",
          "Nima olib kelishingiz mumkinligini so‘rang",
          "Yangi manzilni qanday topishni so‘rang",
        ],
        targetWordsMin: 40,
        targetWordsMax: 70,
      },
    ],
    schreibenSet2: [
      {
        id: "a2-s2-w1",
        titleUz: "Uchrashuvni ko‘chirish xati (40–60 so‘z)",
        promptUz:
          "O‘qituvchingizga darsga kela olmasligingiz haqida xat yozing (40–60 so‘z).",
        situationDe:
          "Sie können morgen nicht zum Deutschkurs kommen. Schreiben Sie eine E-Mail an Ihre Lehrerin Frau Berger.",
        bulletPointsUz: [
          "Kela olmasligingiz sababini tushuntiring",
          "Uy vazifasini so‘rang",
          "Keyingi darsda albatta kelishingizni yozing",
        ],
        targetWordsMin: 40,
        targetWordsMax: 70,
      },
    ],
    sprechenSet1: [
      {
        id: "a2-s1-sp1",
        titleUz: "1-topshiriq: Birgalikda reja tuzish",
        promptUz:
          "Do‘stingiz bilan hafta oxirida sayrga chiqishni rejalashtiring.",
        promptDe:
          "Planen Sie gemeinsam einen Ausflug am Wochenende (Wohin? Wann? Transport? Essen?).",
        bulletPointsUz: [
          "Qayerga va qachon borishni taklif qiling",
          "Qaysi transportda borish va nima olishni ayting",
        ],
        maxSeconds: 75,
      },
      {
        id: "a2-s1-sp2",
        titleUz: "2-topshiriq: Kundalik tajriba",
        promptUz: "Oxirgi ta’tilingiz yoki sayohatingiz haqida gapirib bering.",
        promptDe:
          "Erzählen Sie über Ihren letzten Urlaub oder einen schönen Ausflug.",
        bulletPointsUz: [
          "Qayerga borgansiz va kim bilan",
          "Nimalar qildingiz va sizga nima yoqdi",
        ],
        maxSeconds: 75,
      },
    ],
    sprechenSet2: [
      {
        id: "a2-s2-sp1",
        titleUz: "1-topshiriq: Do‘stga sovg‘a tanlash",
        promptUz:
          "Hamkasbingiz tug‘ilgan kuniga nima sovg‘a olishni taklif qiling.",
        promptDe:
          "Ihr Kollege hat Geburtstag. Machen Sie zwei Vorschläge für ein Geschenk und begründen Sie.",
        bulletPointsUz: [
          "Ikki xil sovg‘a variantini ayting",
          "Qaysi biri yaxshiroq ekanini tushuntiring",
        ],
        maxSeconds: 75,
      },
      {
        id: "a2-s2-sp2",
        titleUz: "2-topshiriq: Nemis tilini qanday o‘rganasiz?",
        promptUz: "Nemis tilini o‘rganish usullaringiz haqida 5–6 gap ayting.",
        promptDe: "Wie lernen Sie Deutsch? Was hilft Ihnen besonders?",
        bulletPointsUz: [
          "Kuniga qancha vaqt ajratasiz",
          "Audio, ilova yoki kitoblardan qanday foydalanasiz",
        ],
        maxSeconds: 75,
      },
    ],
  },

  // ---------------- B1 ----------------
  {
    level: "B1",
    lesenTimeSeconds: 2100,
    passThresholdPct: 60,
    set1Title: "B1 To‘liq Imtihon · 1-to‘plam (Jamiyat va texnologiya)",
    set2Title: "B1 To‘liq Imtihon · 2-to‘plam (Ta’lim va ekologiya)",
    lesenBase: [
      {
        itemType: "multiple_choice",
        promptUz: "Maqola muallifining asosiy fikri nima?",
        passageDe:
          "Immer mehr Jugendliche nutzen soziale Netzwerke nicht nur zur Unterhaltung, sondern auch als Nachrichtenquelle. Medienpädagogen raten dazu, Informationen stets mit mindestens einer zweiten seriösen Quelle zu vergleichen.",
        options: [
          "Ijtimoiy tarmoqdagi xabarlarni boshqa ishonchli manba bilan tekshirish kerak",
          "Yoshlar umuman yangilik o‘qimaydi",
          "Ijtimoiy tarmoqlarni butunlay taqiqlash kerak",
          "Faqat gazeta o‘qish kifoya",
        ],
        correctAnswer:
          "Ijtimoiy tarmoqdagi xabarlarni boshqa ishonchli manba bilan tekshirish kerak",
        explanationUz:
          "mit mindestens einer zweiten seriösen Quelle vergleichen.",
        keyVocab: { german: "die Quelle", uzbek: "manba" },
      },
      {
        itemType: "richtig_falsch",
        promptUz:
          "Matnga ko‘ra: Yangi dastur faqat talabalar uchun mo‘ljallangan. (Richtig / Falsch)",
        passageDe:
          "Die Stadt fördert ab Herbst den Kauf von Lastenrädern. Sowohl Familien als auch kleine Handwerksbetriebe können einen Zuschuss von bis zu 500 Euro beantragen.",
        options: ["Richtig", "Falsch"],
        correctAnswer: "Falsch",
        explanationUz:
          "Sowohl Familien als auch kleine Handwerksbetriebe = Ham oilalar, ham kichik ustaxonalar.",
        keyVocab: {
          german: "der Zuschuss",
          uzbek: "subsidiya / moliyaviy yordam",
        },
      },
      {
        itemType: "gap_fill",
        promptUz:
          "To‘g‘ri bog‘lovchini tanlang: ___ es stark regnete, gingen wir spazieren.",
        passageDe:
          "Wir wollten unbedingt frische Luft schnappen. ___ es stark regnete, gingen wir spazieren.",
        options: ["Obwohl", "Weil", "Damit", "Deshalb"],
        correctAnswer: "Obwohl",
        explanationUz: "Qarama-qarshilik (garchi yomg‘ir yog‘sa ham) = Obwohl.",
      },
      {
        itemType: "multiple_choice",
        promptUz: "Xat muallifi internet provayderidan nima talab qilmoqda?",
        passageDe:
          "Sehr geehrte Damen und Herren, seit fünf Tagen funktioniert unser Internetanschluss nur noch sporadisch. Ich bitte Sie, die Störung bis Freitag zu beheben und die Monatsgebühr anteilig zu reduzieren.",
        options: [
          "Juma kunigacha nosozlikni tuzatish va oylik to‘lovni kamaytirishni",
          "Yangi router sotib olishni",
          "Shartnomani darhol bekor qilishni",
          "Tezlikni ikki barobar kamaytirishni",
        ],
        correctAnswer:
          "Juma kunigacha nosozlikni tuzatish va oylik to‘lovni kamaytirishni",
        explanationUz: "Störung beheben + Monatsgebühr reduzieren.",
        keyVocab: { german: "beheben", uzbek: "bartaraf etmoq / tuzatmoq" },
      },
      {
        itemType: "gap_fill",
        promptUz:
          "Mos kelishik/nisbiy olmoshni tanlang: Das ist das Buch, ___ ich dir empfohlen habe.",
        passageDe:
          "Hast du schon angefangen zu lesen? Das ist das Buch, ___ ich dir gestern empfohlen habe.",
        options: ["das", "der", "die", "dem"],
        correctAnswer: "das",
        explanationUz: "das Buch + empfehlen (Akkusativ) → das.",
      },
    ],
    hoerenBase: [
      {
        itemType: "multiple_choice",
        promptUz:
          "Tinglang: intervyu qahramoni nega ikkinchi kasbni o‘rgangan?",
        audioText:
          "Nach zehn Jahren im Büro wollte ich endlich etwas Praktisches mit den Händen machen. Deshalb habe ich eine Umschulung zum Tischler begonnen und bereue es keinen Tag.",
        options: [
          "Ofisdan charchab, qo‘l mehnati bilan amaliy ish qilishni xohlagan",
          "Maoshi kam bo‘lgani uchun",
          "Boshqa davlatga ko‘chgani uchun",
          "Oilasi majburlagani uchun",
        ],
        correctAnswer:
          "Ofisdan charchab, qo‘l mehnati bilan amaliy ish qilishni xohlagan",
        explanationUz: "etwas Praktisches mit den Händen machen + Umschulung.",
      },
      {
        itemType: "number_input",
        promptUz:
          "Tinglang va raqamni yozing: Tadqiqotda necha foiz odam velosipedni afzal ko‘rgan?",
        audioText:
          "In unserer Umfrage gaben achtunddreißig Prozent der Befragten an, dass sie für kurze Strecken lieber das Fahrrad nutzen.",
        correctAnswer: "38",
        explanationUz: "achtunddreißig Prozent = 38%.",
      },
      {
        itemType: "multiple_choice",
        promptUz:
          "Tinglang: suhbatdoshlar kutubxonaning yangi xizmati haqida qanday fikrda?",
        audioText:
          "Hast du gehört, dass man jetzt in der Bibliothek auch Werkzeug und Nähmaschinen ausleihen kann? – Ja, das finde ich genial! Man muss nicht alles kaufen, was man nur zweimal im Jahr braucht.",
        options: [
          "Juda foydali va tejamkor g‘oya deb hisoblashadi",
          "Keraksiz deb o‘ylashadi",
          "Juda qimmat deyishadi",
          "Faqat bolalar uchun deyishadi",
        ],
        correctAnswer: "Juda foydali va tejamkor g‘oya deb hisoblashadi",
        explanationUz: "genial + nicht alles kaufen.",
      },
    ],
    schreibenSet1: [
      {
        id: "b1-s1-w1",
        titleUz: "Forum posti: Smartfonlar maktabda (80–100 so‘z)",
        promptUz:
          "Onlayn forumda 'Maktablarda smartfonlarni taqiqlash kerakmi?' mavzusida fikringizni yozing (80–100 so‘z).",
        situationDe:
          "In einem Online-Forum diskutieren Eltern und Schüler über ein Smartphone-Verbot in der Schule. Schreiben Sie Ihren Beitrag (80–100 Wörter).",
        bulletPointsUz: [
          "O‘z nuqtai nazaringizni aniq ayting",
          "Kamida 2 ta dalil (sabab) keltiring",
          "O‘z tajribangizdan misol va muqobil yechim yozing",
        ],
        targetWordsMin: 75,
        targetWordsMax: 120,
      },
    ],
    schreibenSet2: [
      {
        id: "b1-s2-w1",
        titleUz: "Rasmiy shikoyat/so‘rov xati (80–100 so‘z)",
        promptUz:
          "Onlayn buyurtma qilgan kitoblaringiz kechikdi va bittasi shikastlangan. Do‘konga xat yozing (80–100 so‘z).",
        situationDe:
          "Ihre Online-Bestellung kam verspätet und teilweise beschädigt an. Schreiben Sie eine höfliche Beschwerde-E-Mail (80–100 Wörter).",
        bulletPointsUz: [
          "Buyurtma haqida ma’lumot bering va muammoni tushuntiring",
          "Almashtirish yoki pulni qaytarishni so‘rang",
          "Aniq muddat belgilang va rasmiy yakunlang",
        ],
        targetWordsMin: 75,
        targetWordsMax: 120,
      },
    ],
    sprechenSet1: [
      {
        id: "b1-s1-sp1",
        titleUz: "1-topshiriq: Qisqa taqdimot (Präsentation)",
        promptUz:
          "'Onlayn o‘qishmi yoki an’anaviy sinfxonami?' mavzusida 1–1.5 daqiqa taqdimot qiling.",
        promptDe:
          "Thema: Online lernen oder im Klassenzimmer? Nennen Sie Vor- und Nachteile, eigene Erfahrung und Fazit.",
        bulletPointsUz: [
          "Mavzuni tanishtiring va shaxsiy tajribangizni ayting",
          "Afzallik va kamchiliklarni solishtiring",
          "Xulosangizni ayting",
        ],
        maxSeconds: 100,
      },
      {
        id: "b1-s1-sp2",
        titleUz: "2-topshiriq: Hamkor fikriga munosabat",
        promptUz:
          "Do‘stingiz 'Faqat sinfda o‘qish samarali' dedi. Muloyim javob bering.",
        promptDe:
          "Reagieren Sie auf die Meinung Ihres Partners und schlagen Sie einen Kompromiss vor.",
        bulletPointsUz: [
          "Qaysi jihatiga qo‘shilishingizni ayting",
          "Nega aralash (hybrid) usul ham yaxshi ekanini tushuntiring",
        ],
        maxSeconds: 75,
      },
    ],
    sprechenSet2: [
      {
        id: "b1-s2-sp1",
        titleUz: "1-topshiriq: Shaharda velosiped harakati",
        promptUz:
          "Shahringizda velosiped yo‘laklari nega muhimligi haqida taqdimot qiling.",
        promptDe:
          "Thema: Mehr Fahrradwege in der Stadt – Ihre Erfahrungen, Vorteile und Probleme.",
        bulletPointsUz: [
          "Hozirgi vaziyatni tasvirlang",
          "Ekologiya va sog‘liqqa foydasini ayting",
        ],
        maxSeconds: 100,
      },
      {
        id: "b1-s2-sp2",
        titleUz: "2-topshiriq: Tadbir tashkil etish",
        promptUz:
          "Til klubi uchun dam olish kuni uchrashuv rejasini taklif qiling.",
        promptDe:
          "Planen Sie ein Treffen für Ihren Deutsch-Sprachclub (Ort, Programm, Aufgaben).",
        bulletPointsUz: [
          "Joy va dastur taklif qiling",
          "Vazifalarni bo‘lishni taklif eting",
        ],
        maxSeconds: 75,
      },
    ],
  },

  // ---------------- B2 ----------------
  {
    level: "B2",
    lesenTimeSeconds: 2400,
    passThresholdPct: 60,
    set1Title: "B2 To‘liq Imtihon · 1-to‘plam (Mehnat bozori va AI)",
    set2Title: "B2 To‘liq Imtihon · 2-to‘plam (Shaharsozlik va barqarorlik)",
    lesenBase: [
      {
        itemType: "multiple_choice",
        promptUz: "Matnga ko‘ra 4 kunlik ish haftasining asosiy sharti nima?",
        passageDe:
          "Pilotprojekte zur Vier-Tage-Woche zeigen, dass die Produktivität konstant bleiben kann, vorausgesetzt, unnötige Besprechungen werden konsequent abgebaut und digitale Abläufe verschlankt.",
        options: [
          "Ortiqcha majlislarni qisqartirish va ish jarayonlarini soddalashtirish",
          "Maoshni 20% ga kamaytirish",
          "Barcha xodimlarni uydan ishlatish",
          "Ta’til kunlarini bekor qilish",
        ],
        correctAnswer:
          "Ortiqcha majlislarni qisqartirish va ish jarayonlarini soddalashtirish",
        explanationUz: "vorausgesetzt, unnötige Besprechungen werden abgebaut.",
        keyVocab: { german: "vorausgesetzt", uzbek: "sharti bilan" },
      },
      {
        itemType: "richtig_falsch",
        promptUz:
          "Muallif barcha ma’lumotlarni bulutda saqlash mutlaqo xavfsiz deb hisoblaydi. (Richtig / Falsch)",
        passageDe:
          "Cloud-Dienste erleichtern zwar die weltweite Zusammenarbeit erheblich, bergen jedoch ohne durchgehende Verschlüsselung und klare Zugriffsrechte erhebliche Datenschutzrisiken.",
        options: ["Richtig", "Falsch"],
        correctAnswer: "Falsch",
        explanationUz:
          "bergen erhebliche Datenschutzrisiken = jiddiy ma’lumot xavfsizligi xatarlarini o‘z ichiga oladi.",
        keyVocab: { german: "die Verschlüsselung", uzbek: "shifrlash" },
      },
      {
        itemType: "gap_fill",
        promptUz:
          "Mos Nomen-Verb birikmasini tanlang: Der Vorschlag wurde intensiv zur Diskussion ___.",
        passageDe:
          "Auf der Konferenz wurde der neue Gesetzentwurf intensiv zur Diskussion ___.",
        options: ["gestellt", "gemacht", "genommen", "gebracht"],
        correctAnswer: "gestellt",
        explanationUz: "zur Diskussion stellen = muhokamaga qo‘ymoq.",
      },
      {
        itemType: "multiple_choice",
        promptUz:
          "Shahar me’morlari '15 daqiqalik shahar' konsepsiyasidan nimani ko‘zlaydi?",
        passageDe:
          "Das Konzept der 15-Minuten-Stadt zielt darauf ab, dass Bewohner alltägliche Ziele wie Einkaufsmöglichkeiten, Arztpraxen, Schulen und Grünflächen innerhalb einer Viertelstunde zu Fuß oder per Rad erreichen können.",
        options: [
          "Kundalik zarur joylarga piyoda yoki velosipedda 15 daqiqada yetib borish",
          "Barcha yo‘llarda tezlikni oshirish",
          "Faqat ko‘p qavatli uylar qurish",
          "Jamoat transportini yopish",
        ],
        correctAnswer:
          "Kundalik zarur joylarga piyoda yoki velosipedda 15 daqiqada yetib borish",
        explanationUz: "innerhalb einer Viertelstunde zu Fuß oder per Rad.",
      },
    ],
    hoerenBase: [
      {
        itemType: "multiple_choice",
        promptUz:
          "Tinglang: professor qayta o‘qitish (Weiterbildung) nega doimiy bo‘lishi kerak deydi?",
        audioText:
          "Angesichts des raschen technologischen Wandels reicht ein einmaliger Berufsabschluss heute kaum noch für vierzig Berufsjahre aus. Lebenslanges Lernen wird zur zentralen Voraussetzung für berufliche Sicherheit.",
        options: [
          "Texnologiya tez o‘zgargani uchun bir martalik diplom 40 yilga yetmaydi",
          "Universitetlar yopilmoqda",
          "Faqat IT sohasida o‘qish kerak",
          "Ish tajribasi ahamiyatsiz",
        ],
        correctAnswer:
          "Texnologiya tez o‘zgargani uchun bir martalik diplom 40 yilga yetmaydi",
        explanationUz: "einmaliger Berufsabschluss reicht kaum noch aus.",
      },
      {
        itemType: "number_input",
        promptUz: "Tinglang va raqamni yozing: Loyiha necha oy davom etgan?",
        audioText:
          "Die internationale Studie begleitete über achtzehn Monate hinweg insgesamt sechzig mittelständische Unternehmen.",
        correctAnswer: "18",
        explanationUz: "achtzehn Monate = 18 oy.",
      },
      {
        itemType: "multiple_choice",
        promptUz:
          "Tinglang: tadbirkor ayol qaysi muammoni eng katta to‘siq deb atadi?",
        audioText:
          "Die Finanzierung konnten wir relativ schnell sichern, aber die langwierigen Genehmigungsverfahren haben unseren Marktstart um fast ein halbes Jahr verzögert.",
        options: [
          "Uzoq davom etuvchi ruxsatnoma (byurokratik) jarayonlar",
          "Mablag‘ topish qiyinligi",
          "Xodim yetishmasligi",
          "Raqobatning yo‘qligi",
        ],
        correctAnswer: "Uzoq davom etuvchi ruxsatnoma (byurokratik) jarayonlar",
        explanationUz: "langwierige Genehmigungsverfahren.",
      },
    ],
    schreibenSet1: [
      {
        id: "b2-s1-w1",
        titleUz: "Mulohaza matni (Stellungnahme ~150 so‘z)",
        promptUz:
          "'Sun’iy intellekt xorijiy tillarni o‘rganishni keraksiz qilib qo‘yadimi?' mavzusida dalillangan maqola yozing (~150 so‘z).",
        situationDe:
          "Verfassen Sie eine strukturierte Stellungnahme zum Thema: 'Macht Künstliche Intelligenz das Fremdsprachenlernen überflüssig?' (ca. 150 Wörter).",
        bulletPointsUz: [
          "Kirish va aniq pozitsiya bildiring",
          "Tarjima vositalarining imkoniyati va cheklovlarini tahlil qiling",
          "Til bilishning madaniy va kasbiy ahamiyatiga dalil keltiring",
          "Mantiqiy xulosa chiqaring",
        ],
        targetWordsMin: 130,
        targetWordsMax: 200,
      },
    ],
    schreibenSet2: [
      {
        id: "b2-s2-w1",
        titleUz: "Rasmiy taklif / murojaat (~150 so‘z)",
        promptUz:
          "Kompaniya rahbariyatiga moslashuvchan ish jadvali (Gleitzeit) va masofaviy kunlar joriy etish bo‘yicha asosli taklif yozing (~150 so‘z).",
        situationDe:
          "Schreiben Sie einen fundierten Vorschlag an die Geschäftsleitung zur Einführung flexibler Arbeitszeiten (ca. 150 Wörter).",
        bulletPointsUz: [
          "Hozirgi muammoni xolis tasvirlang",
          "Kompaniya va xodimlar uchun 2 ta aniq foyda keltiring",
          "Sinov muddati (Pilotphase) taklif qiling",
        ],
        targetWordsMin: 130,
        targetWordsMax: 200,
      },
    ],
    sprechenSet1: [
      {
        id: "b2-s1-sp1",
        titleUz: "1-topshiriq: Mavzu bo‘yicha chiqish (Vortrag)",
        promptUz:
          "'Katta shaharda yashashmi yoki kichik shahardami?' — afzallik, kamchilik va shaxsiy pozitsiyangizni 1.5–2 daqiqa bayon qiling.",
        promptDe:
          "Halten Sie einen kurzen Vortrag: Großstadt vs. Kleinstadt – Abwägung von Chancen, Kosten und Lebensqualität.",
        bulletPointsUz: [
          "Kirish va ikki variantni tahlil qiling",
          "Aniq misollar va bog‘lovchilar (einerseits… andererseits, dennoch) ishlating",
        ],
        maxSeconds: 120,
      },
      {
        id: "b2-s1-sp2",
        titleUz: "2-topshiriq: Bahs-munozara (Diskussion)",
        promptUz:
          "'Barcha oliy ta’lim kurslari to‘liq onlayn bo‘lishi kerak' degan fikrga qarshi yoki tarafdor dalillar keltiring.",
        promptDe:
          "Nehmen Sie Stellung zur These: 'Universitätsstudien sollten vollständig online stattfinden.'",
        bulletPointsUz: [
          "Kuchli dalil va qarshi dalilni ko‘rib chiqing",
          "Murosali yechim taklif eting",
        ],
        maxSeconds: 100,
      },
    ],
    sprechenSet2: [
      {
        id: "b2-s2-sp1",
        titleUz: "1-topshiriq: Iste’mol madaniyati va ekologiya",
        promptUz:
          "Tezkor moda (Fast Fashion) va barqaror iste’mol haqida qisqa nutq so‘zlang.",
        promptDe:
          "Thema: Bewusster Konsum statt Fast Fashion – Verantwortung von Unternehmen und Verbrauchern.",
        bulletPointsUz: [
          "Muammoning sabab va oqibatlarini ayting",
          "Amaliy yechimlar taklif qiling",
        ],
        maxSeconds: 120,
      },
      {
        id: "b2-s2-sp2",
        titleUz: "2-topshiriq: Hamkorlikda qaror qabul qilish",
        promptUz:
          "Yangi xodimlar uchun integratsiya dasturini muhokama qiling.",
        promptDe:
          "Welche Maßnahmen helfen internationalen Fachkräften beim Start in Deutschland am meisten?",
        bulletPointsUz: [
          "Til, mentorlik va hujjatlar bo‘yicha aniq takliflar bering",
        ],
        maxSeconds: 100,
      },
    ],
  },
];

// Optional C1 template behind feature flag NEXT_PUBLIC_ENABLE_C1_TESTS
const C1_TEMPLATE: LevelSeedTemplate = {
  level: "C1",
  lesenTimeSeconds: 2700,
  passThresholdPct: 60,
  set1Title: "C1 Akademik Imtihon · 1-to‘plam (Beta)",
  set2Title: "C1 Akademik Imtihon · 2-to‘plam (Beta)",
  lesenBase: TEMPLATES[3].lesenBase,
  hoerenBase: TEMPLATES[3].hoerenBase,
  schreibenSet1: [
    {
      id: "c1-s1-w1",
      titleUz: "Akademik esse (~200 so‘z)",
      promptUz:
        "Raqamli suverenitet va ochiq manbali dasturlar haqida ilmiy-publitsistik esse yozing.",
      situationDe:
        "Erörtern Sie die Bedeutung digitaler Souveränität für öffentliche Institutionen (ca. 200 Wörter).",
      bulletPointsUz: ["Tezis, qarshi tezis, sintez va xulosa"],
      targetWordsMin: 180,
      targetWordsMax: 250,
    },
  ],
  schreibenSet2: [
    {
      id: "c1-s2-w1",
      titleUz: "Tahliliy sharh (~200 so‘z)",
      promptUz:
        "Demografik o‘zgarishlar va malakali migratsiya mavzusida tahliliy matn yozing.",
      situationDe:
        "Analysieren Sie Chancen und Herausforderungen qualifizierter Zuwanderung.",
      bulletPointsUz: ["Iqtisodiy va ijtimoiy jihatlarni solishtiring"],
      targetWordsMin: 180,
      targetWordsMax: 250,
    },
  ],
  sprechenSet1: TEMPLATES[3].sprechenSet1,
  sprechenSet2: TEMPLATES[3].sprechenSet2,
};

function expandTemplate(tpl: LevelSeedTemplate): CefrTestSet[] {
  const lvl = tpl.level.toLowerCase();
  return [
    {
      slug: `${lvl}-set-1`,
      level: tpl.level,
      version: 1,
      titleUz: tpl.set1Title,
      descriptionUz: `${tpl.level} darajasi uchun 4 ko‘nikmali to‘liq sinov: Lesen (15), Hören (10), Schreiben va Sprechen.`,
      passThresholdPct: tpl.passThresholdPct,
      lesenTimeSeconds: tpl.lesenTimeSeconds,
      hoerenMaxPlays: 2,
      needsTeacherReview: false,
      lesen: buildLesen15(`${lvl}-s1`, tpl.lesenBase, 0),
      hoeren: buildHoeren10(`${lvl}-s1`, tpl.hoerenBase, 0),
      schreiben: tpl.schreibenSet1,
      sprechen: tpl.sprechenSet1,
    },
    {
      slug: `${lvl}-set-2`,
      level: tpl.level,
      version: 2,
      titleUz: tpl.set2Title,
      descriptionUz: `${tpl.level} qayta topshirish uchun muqobil to‘plam — boshqa savollar, yozuv va gapirish topshiriqlari.`,
      passThresholdPct: tpl.passThresholdPct,
      lesenTimeSeconds: tpl.lesenTimeSeconds,
      hoerenMaxPlays: 2,
      needsTeacherReview: false,
      lesen: buildLesen15(`${lvl}-s2`, tpl.lesenBase, 3),
      hoeren: buildHoeren10(`${lvl}-s2`, tpl.hoerenBase, 2),
      schreiben: tpl.schreibenSet2,
      sprechen: tpl.sprechenSet2,
    },
  ];
}

export function isC1TestsEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ENABLE_C1_TESTS === "true";
}

export function getAllCefrTestSets(
  includeC1 = isC1TestsEnabled(),
): CefrTestSet[] {
  const list = TEMPLATES.flatMap(expandTemplate);
  if (includeC1) {
    return [...list, ...expandTemplate(C1_TEMPLATE)];
  }
  return list;
}

export function getCefrTestSetBySlug(slug: string): CefrTestSet | undefined {
  return getAllCefrTestSets(true).find((s) => s.slug === slug);
}

export const CEFR_SKILL_META: Record<
  CefrSkill,
  { labelUz: string; labelDe: string; emoji: string }
> = {
  lesen: { labelUz: "O‘qib tushunish", labelDe: "Lesen", emoji: "📖" },
  hoeren: { labelUz: "Tinglab tushunish", labelDe: "Hören", emoji: "🎧" },
  schreiben: { labelUz: "Yozish", labelDe: "Schreiben", emoji: "✍️" },
  sprechen: { labelUz: "Gapirish", labelDe: "Sprechen", emoji: "🎙️" },
};
