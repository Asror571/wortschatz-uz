import type { EssayTopic } from "@/lib/essay/topics";
import type {
  DiagnosticTopicId,
  MockExamLevel,
  MockObjectiveQuestion,
  MockSpeakingTask,
} from "./mock-exam-bank";

export type MockScenarioPackId =
  "core" | "ausbildung_ish" | "hayot_viza" | "all";

export interface MockPackMeta {
  id: MockScenarioPackId;
  badgeUz: string;
  titleUz: string;
  subtitleUz: string;
  targetAudienceUz: string;
  officialFormatUz: string;
  objectivePerLevel: number;
  icon: "clipboard" | "graduation" | "globe" | "trophy";
}

export const MOCK_PACK_LIST: MockPackMeta[] = [
  {
    id: "core",
    badgeUz: "Asosiy to‘plam",
    titleUz: "Umumiy Imtihon (Goethe / telc)",
    subtitleUz: "Kundalik dialoglar, e’lonlar, matn va og‘zaki nutq",
    targetAudienceUz: "Barcha o‘quvchilar uchun",
    officialFormatUz: "Goethe-Zertifikat / Start Deutsch",
    objectivePerLevel: 6,
    icon: "clipboard",
  },
  {
    id: "ausbildung_ish",
    badgeUz: "O‘zbek nomzodlar · Yangi",
    titleUz: "Ausbildung · Pflege · IT · Ish",
    subtitleUz: "Shifoxona, HR suhbati, IT jamoa, shartnoma va kurslar",
    targetAudienceUz: "Ausbildung / Werkstudent / Mutaxassislar",
    officialFormatUz: "telc Beruf / Pflege uslubida",
    objectivePerLevel: 6,
    icon: "graduation",
  },
  {
    id: "hayot_viza",
    badgeUz: "Amaliy hayot · Yangi",
    titleUz: "Germaniyada hayot · Viza · Uy-joy",
    subtitleUz: "Ausländerbehörde, Sperrkonto, WG-uy, poyezd va dorixona",
    targetAudienceUz: "Safarga chiqayotgan talaba va yoshlar",
    officialFormatUz: "Goethe / telc Hayotiy modellar",
    objectivePerLevel: 6,
    icon: "globe",
  },
  {
    id: "all",
    badgeUz: "To‘liq sinov",
    titleUz: "Katta Imtihon Marafoni (18 savol)",
    subtitleUz: "Barcha 3 to‘plam birlashtirilgan to‘liq imtihon mashqi",
    targetAudienceUz: "Imtihondan oldingi yakuniy tekshiruv",
    officialFormatUz: "To‘liq simulyatsiya (9 Hören + 9 Lesen)",
    objectivePerLevel: 18,
    icon: "trophy",
  },
];

export const OFFICIAL_LEVEL_FORMAT_GUIDE: Record<
  MockExamLevel,
  {
    examsUz: string;
    timingUz: string;
    passRuleUz: string;
    focusUz: string;
  }
> = {
  A1: {
    examsUz: "Goethe-Zertifikat A1: Start Deutsch 1 / telc A1",
    timingUz: "Hören 20 daq · Lesen + Schreiben 45 daq · Sprechen 15 daq",
    passRuleUz: "O‘tish chegarasi: kamida 60% (60/100 ball)",
    focusUz:
      "So‘rov anketasi to‘ldirish, 30 so‘zli xat, raqam/narx va qisqa e’lonlar.",
  },
  A2: {
    examsUz: "Goethe-Zertifikat A2 / telc Deutsch A2",
    timingUz:
      "Hören 30 daq · Lesen 30 daq · Schreiben 30 daq · Sprechen 15 daq",
    passRuleUz: "O‘tish chegarasi: 60% (yozma va og‘zaki bo‘limlardan)",
    focusUz:
      "SMS + yarim rasmiy e-mail, uchrashuv (Termin) belgilash, Perfekt va weil/dass.",
  },
  B1: {
    examsUz: "Goethe-Zertifikat B1 (Modulli) / telc Deutsch B1",
    timingUz:
      "Lesen 65 daq · Hören 40 daq · Schreiben 60 daq · Sprechen 15 daq",
    passRuleUz: "Har bir modul alohida kamida 60% ball talab qiladi",
    focusUz:
      "3 ta yozma vazifa (80+80+40 so‘z), qo‘shma rejalashtirish va 5 slayd taqdimot.",
  },
  B2: {
    examsUz: "Goethe B2 / telc B2 / Pflege B1·B2 / Beruf B2",
    timingUz:
      "Lesen 65 daq · Hören 40 daq · Schreiben 75 daq · Sprechen 15 daq",
    passRuleUz: "Kasbiy va akademik muloqotda 60%+ aniq argumentatsiya",
    focusUz:
      "Forum post (150 so‘z), rasmiy murojaat/shikoyat (100 so‘z) va bahs-munozara.",
  },
};

export interface TaggedMockObjectiveQuestion extends MockObjectiveQuestion {
  pack: "ausbildung_ish" | "hayot_viza";
  topicId: DiagnosticTopicId;
}

export const UZBEK_OBJECTIVE_QUESTIONS: TaggedMockObjectiveQuestion[] = [
  /* ======================= A1 · AUSBILDUNG & ISH ======================= */
  {
    id: "a1-aus-h1",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "A1",
    topicId: "ish_oqish",
    audioTextDe:
      "Guten Tag, Frau Karimova. Ihre Ausbildung im Krankenhaus beginnt am Montag pünktlich um sieben Uhr dreißig auf Station drei.",
    promptDe:
      "Um wie viel Uhr beginnt Frau Karimovas Ausbildung im Krankenhaus?",
    promptUz:
      "Karimova xonimning shifoxonadagi amaliyoti soat nechada boshlanadi?",
    optionsDe: ["Um 07:00 Uhr", "Um 07:30 Uhr", "Um 08:30 Uhr", "Um 09:00 Uhr"],
    options: ["07:00 da", "07:30 da", "08:30 da", "09:00 da"],
    correctIndex: 1,
    explanationUz: "'um sieben Uhr dreißig' = 07:30 da (3-bo‘limda).",
  },
  {
    id: "a1-aus-h2",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "A1",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Hallo Aziz, hier ist das IT-Büro. Die Mittagspause ist heute von zwölf bis dreizehn Uhr. Im Mitarbeiter-Café gibt es Suppe und Reis.",
    promptDe: "Bis wie viel Uhr dauert die Mittagspause für die Mitarbeiter?",
    promptUz: "Xodimlar uchun tushlik tanaffusi soat nechagacha davom etadi?",
    optionsDe: [
      "Bis 12:00 Uhr",
      "Bis 14:00 Uhr",
      "Bis 13:00 Uhr",
      "Bis 12:30 Uhr",
    ],
    options: ["12:00 gacha", "14:00 gacha", "13:00 gacha", "12:30 gacha"],
    correctIndex: 2,
    explanationUz: "'von zwölf bis dreizehn Uhr' = 12:00 dan 13:00 gacha.",
  },
  {
    id: "a1-aus-h3",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "A1",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Bitte bringen Sie zum Vorstellungsgespräch am Donnerstag Ihren Reisepass und das Zertifikat mit. Der Termin ist im ersten Stock.",
    promptDe: "Welche Dokumente soll der Bewerber zum Gespräch mitbringen?",
    promptUz: "Nomzod suhbatga qaysi hujjatlarni olib kelishi kerak?",
    optionsDe: [
      "Nur den Studentenausweis",
      "Bankkarte und Schlüssel",
      "Foto und Busfahrkarte",
      "Reisepass und Zertifikat",
    ],
    options: [
      "Faqat talaba guvohnomasini",
      "Bank kartasi va kalitni",
      "Surat va avtobus chiptasini",
      "Pasport va sertifikatni",
    ],
    correctIndex: 3,
    explanationUz:
      "'Ihren Reisepass und das Zertifikat mit' = pasport va sertifikatni.",
  },
  {
    id: "a1-aus-l1",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "A1",
    topicId: "ish_oqish",
    passageDe:
      "Anzeige Sprachschule: Neuer Deutschkurs für Pflegekräfte! Montags, mittwochs und freitags von 18:00 bis 20:00 Uhr. Preis: 90 Euro im Monat. Lehrbuch ist inklusive.",
    promptDe:
      "Wie viele Tage pro Woche findet der Deutschkurs für Pflegekräfte statt?",
    promptUz: "Hamshiralar uchun nemis tili kursi haftada necha kun bo‘ladi?",
    optionsDe: [
      "3 Tage (Montag, Mittwoch, Freitag)",
      "Jeden Tag",
      "Nur am Wochenende",
      "2 Tage",
    ],
    options: [
      "3 kun (dushanba, chorshanba, juma)",
      "Har kuni",
      "Faqat dam olish kunlari",
      "2 kun",
    ],
    correctIndex: 0,
    explanationUz: "'Montags, mittwochs und freitags' — haftasiga 3 kun.",
  },
  {
    id: "a1-aus-l2",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "A1",
    topicId: "vaqt_transport",
    passageDe:
      "E-Mail vom Betrieb: Hallo Dilshod, am Dienstag haben alle neuen Azubis keinen Unterricht in der Schule. Wir treffen uns um 08:30 Uhr direkt in der Firma im Raum A2.",
    promptDe: "Wo treffen sich die neuen Azubis am Dienstag?",
    promptUz: "Seshanba kuni yangi o‘quvchilar (Azubis) qayerda uchrashishadi?",
    optionsDe: [
      "In der Schule",
      "Direkt in der Firma im Raum A2",
      "Am Hauptbahnhof",
      "Online per Zoom",
    ],
    options: [
      "Maktab binosida",
      "To‘g‘ridan-to‘g‘ri firmadagi A2 xonasida",
      "Shahar vokzalida",
      "Onlayn Zoom orqali",
    ],
    correctIndex: 1,
    explanationUz:
      "'direkt in der Firma im Raum A2' — bevosita firmadagi A2 xonada.",
  },
  {
    id: "a1-aus-l3",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "A1",
    topicId: "xarid_kundalik",
    passageDe:
      "Hinweis in der Kantine: Mitarbeiter zahlen für ein Menü 3,50 Euro, Gäste zahlen 6,50 Euro. Kartenzahlung und Barzahlung sind möglich.",
    promptDe: "Welche Zahlungsmethoden werden in der Kantine akzeptiert?",
    promptUz: "Oshxonada qanday to‘lov usullari qabul qilinadi?",
    optionsDe: [
      "Nur Bargeld",
      "Nur Überweisung",
      "Karten- und Barzahlung sind möglich",
      "Nur per Gutschein",
    ],
    options: [
      "Faqat naqd pul",
      "Faqat bank o‘tkazmasi",
      "Karta va naqd pul bilan to‘lash mumkin",
      "Kupon orqali",
    ],
    correctIndex: 2,
    explanationUz:
      "'Kartenzahlung und Barzahlung sind möglich' — karta ham, naqd ham o‘tadi.",
  },

  /* ======================== A1 · HAYOT & VIZA ========================== */
  {
    id: "a1-hay-h1",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "A1",
    topicId: "vaqt_transport",
    audioTextDe:
      "Durchsage im Hauptbahnhof: Der ICE 592 nach Berlin hat heute zwanzig Minuten Verspätung und fährt um elf Uhr fünfzehn ab.",
    promptDe: "Wie viele Minuten Verspätung hat der ICE 592 nach Berlin?",
    promptUz: "Berlinga boradigan ICE 592 poyezdi necha daqiqaga kechikmoqda?",
    optionsDe: ["10 Minuten", "15 Minuten", "20 Minuten", "30 Minuten"],
    options: ["10 daqiqa", "15 daqiqa", "20 daqiqa", "30 daqiqa"],
    correctIndex: 2,
    explanationUz:
      "'hat heute zwanzig Minuten Verspätung' = 20 daqiqa kechikish.",
  },
  {
    id: "a1-hay-h2",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "A1",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Willkommen bei der Bank! Für ein neues Bankkonto brauchen wir Ihren Pass und die Meldebestätigung vom Bürgeramt.",
    promptDe: "Was muss der Kunde für ein neues Bankkonto vorzeigen?",
    promptUz: "Bank hisobi ochish uchun mijoz nimalarni ko‘rsatishi shart?",
    optionsDe: [
      "Reisepass und Meldebestätigung",
      "Nur den Führerschein",
      "Arbeitsvertrag und Foto",
      "Ein elektronisches Ticket",
    ],
    options: [
      "Pasport va yashash joyi ro‘yxati (Meldebestätigung)",
      "Faqat haydovchilik guvohnomasi",
      "Ish shartnomasi va surat",
      "Elektron chipta",
    ],
    correctIndex: 0,
    explanationUz:
      "'Ihren Pass und die Meldebestätigung' — pasport va propiska hujjati.",
  },
  {
    id: "a1-hay-h3",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "A1",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Telefonansage Apotheke Nord: Am Samstag sind wir bis vierzehn Uhr geöffnet. Am Sonntag haben wir leider geschlossen.",
    promptDe: "Bis wie viel Uhr ist die Apotheke am Samstag geöffnet?",
    promptUz: "Dorixona shanba kuni soat nechagacha ochiq?",
    optionsDe: [
      "Bis 12:00 Uhr",
      "Bis 14:00 Uhr",
      "Bis 18:00 Uhr",
      "Bis 20:00 Uhr",
    ],
    options: ["12:00 gacha", "14:00 gacha", "18:00 gacha", "20:00 gacha"],
    correctIndex: 1,
    explanationUz:
      "'Am Samstag sind wir bis vierzehn Uhr geöffnet' = soat 14:00 gacha.",
  },
  {
    id: "a1-hay-l1",
    pack: "hayot_viza",
    skill: "lesen",
    level: "A1",
    topicId: "ish_oqish",
    passageDe:
      "Zimmer im Studentenwohnheim Leipzig: Einzelzimmer 290 Euro pro Monat, inklusive Internet und Strom. Die Küche teilt man mit drei Studierenden. Frei ab 1. Oktober.",
    promptDe: "Was ist im Mietpreis von 290 Euro zusätzlich enthalten?",
    promptUz: "290 yevro ijara narxi ichiga yana nimalar kiradi?",
    optionsDe: [
      "Nur das Zimmer, alles andere separat",
      "Frühstück und Wäsche",
      "Ein Zugticket",
      "Internet und Strom",
    ],
    options: [
      "Faqat xona, qolgani alohida",
      "Nonushta va kir yuvish",
      "Poyezd chiptasi",
      "Internet va elektr energiyasi (Strom)",
    ],
    correctIndex: 3,
    explanationUz:
      "'inklusive Internet und Strom' = internet va elektr narx ichida.",
  },
  {
    id: "a1-hay-l2",
    pack: "hayot_viza",
    skill: "lesen",
    level: "A1",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Schild an der Post: Pakete abholen nur mit Ausweis oder Reisepass. Abholzeit: Montag bis Freitag 09:00–17:30 Uhr.",
    promptDe: "Was braucht man, um ein Paket bei der Post abzuholen?",
    promptUz: "Pochtadan posilka olish uchun nima talab qilinadi?",
    optionsDe: [
      "Ausweis oder Reisepass",
      "Nur eine Telefonnummer",
      "Ein Pfand von 5 Euro",
      "Vorherigen Anruf",
    ],
    options: [
      "Guvohnoma (Ausweis) yoki pasport",
      "Faqat telefon raqami",
      "5 yevro garov",
      "Oldindan qo‘ng‘iroq qilish",
    ],
    correctIndex: 0,
    explanationUz:
      "'nur mit Ausweis oder Reisepass' — shaxsni tasdiqlovchi hujjat shart.",
  },
  {
    id: "a1-hay-l3",
    pack: "hayot_viza",
    skill: "lesen",
    level: "A1",
    topicId: "vaqt_transport",
    passageDe:
      "SMS von Malika: Hallo! Mein Zug kommt um 16:40 Uhr in Frankfurt auf Gleis 9 an. Wir treffen uns direkt vor der Bäckerei im Bahnhof, okay?",
    promptDe: "Wo möchte sich Malika mit ihrem Freund treffen?",
    promptUz: "Malika do‘sti bilan qayerda uchrashmoqchi?",
    optionsDe: [
      "Direkt auf Gleis 9",
      "Vor der Bäckerei im Bahnhof",
      "An der Bushaltestelle",
      "Im Park in der Innenstadt",
    ],
    options: [
      "9-platforma ichida",
      "Vokzaldagi novvoyxona (Bäckerei) oldida",
      "Avtobus bekatida",
      "Shahar markazidagi bog‘da",
    ],
    correctIndex: 1,
    explanationUz:
      "'direkt vor der Bäckerei im Bahnhof' = vokzaldagi novvoyxona oldida.",
  },

  /* ======================= A2 · AUSBILDUNG & ISH ======================= */
  {
    id: "a2-aus-h1",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "A2",
    topicId: "ish_oqish",
    audioTextDe:
      "Hallo zusammen! Ich heiße Jasur und komme aus Samarkand. Seit sechs Monaten mache ich ein Freiwilliges Soziales Jahr in einem Pflegeheim in Köln. Die Arbeit macht mir viel Spaß, weil das Team sehr freundlich ist.",
    promptDe: "Warum ist Jasur mit seiner Arbeit in Köln zufrieden?",
    promptUz: "Jasur nega Kölndagi ishidan mamnun?",
    optionsDe: [
      "Weil die Arbeitszeit nur zwei Stunden beträgt",
      "Weil das Team sehr freundlich ist",
      "Weil es nah an seiner Wohnung liegt",
      "Weil das Gehalt sehr hoch ist",
    ],
    options: [
      "Ish vaqti atigi ikki soat bo‘lgani uchun",
      "Jamoasi juda samimiy bo‘lgani uchun",
      "Uyiga yaqin bo‘lgani uchun",
      "Maoshi juda katta bo‘lgani uchun",
    ],
    correctIndex: 1,
    explanationUz:
      "'weil das Team sehr freundlich ist' — jamoa juda do‘stona ekani uchun.",
  },
  {
    id: "a2-aus-h2",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Frau Tursunova, können Sie bitte nächste Woche den Frühdienst übernehmen? Frau Klein hat Urlaub, deshalb brauchen wir ab Montag um sechs Uhr Unterstützung auf Station B.",
    promptDe:
      "Warum wird Frau Tursunova gebeten, den Frühdienst zu übernehmen?",
    promptUz:
      "Nima uchun Tursunova xonimdan ertalabki smenaga chiqish so‘ralmoqda?",
    optionsDe: [
      "Weil die Klinik umzieht",
      "Weil ein neuer Computer installiert wird",
      "Weil Frau Klein im Urlaub ist",
      "Weil eine Feier stattfindet",
    ],
    options: [
      "Klinika ko‘chayotgani uchun",
      "Yangi kompyuter o‘rnatilayotgani uchun",
      "Klein xonim ta’tilga chiqqani uchun",
      "Bayram tadbiri borligi uchun",
    ],
    correctIndex: 2,
    explanationUz:
      "'Frau Klein hat Urlaub, deshalb brauchen wir ... Unterstützung'.",
  },
  {
    id: "a2-aus-h3",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "A2",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Für das IT-Praktikum müssen Sie keine eigene Software kaufen, aber Sie sollten Ihren eigenen Laptop zu den ersten Treffen mitbringen.",
    promptDe: "Was muss der Bewerber zum IT-Praktikum mitbringen?",
    promptUz: "IT amaliyotiga keladigan nomzod nima olib kelishi kerak?",
    optionsDe: [
      "Eine kostenpflichtige Softwarelizenz",
      "Ein Papierwörterbuch",
      "Einen speziellen Drucker",
      "Seinen eigenen Laptop",
    ],
    options: [
      "Pullik dastur litsenziyasini",
      "Qog‘oz lug‘atni",
      "Maxsus printer",
      "O‘zining noutbukini (Laptop)",
    ],
    correctIndex: 3,
    explanationUz: "'Sie sollten Ihren eigenen Laptop ... mitbringen'.",
  },
  {
    id: "a2-aus-l1",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "A2",
    topicId: "ish_oqish",
    passageDe:
      "Porträt: Bekzod (22) lernt in Hamburg Mechatronik. Am Anfang verstand er im Betrieb nicht alle Fachwörter, doch seine Ausbilderin erklärte alles geduldig. Heute repariert er schon selbstständig große Maschinen.",
    promptDe: "Wer half Bekzod am Anfang, als er Schwierigkeiten hatte?",
    promptUz: "Boshida qiyinchilik bo‘lganida Bekzodga kim yordam bergan?",
    optionsDe: [
      "Seine Ausbilderin",
      "Der Universitätsrektor",
      "Die Kunden",
      "Der Verkäufer im Laden",
    ],
    options: [
      "Ustozi / yo‘riqchisi (Ausbilderin)",
      "Universitet rektori",
      "Mijozlar",
      "Do‘kondagi sotuvchi",
    ],
    correctIndex: 0,
    explanationUz:
      "'doch seine Ausbilderin erklärte alles geduldig' — ustozi sabr bilan tushuntirgan.",
  },
  {
    id: "a2-aus-l2",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Orientierungstafel Krankenhaus: Erdgeschoss — Notaufnahme & Anmeldung. 1. Stock — Radiologie & Labor. 2. Stock — Innere Medizin. 3. Stock — Personalbüro und Kantine.",
    promptDe:
      "In welches Stockwerk müssen neue Mitarbeiter für den Vertrag gehen?",
    promptUz:
      "Yangi xodimlar shartnoma uchun qaysi qavatga (Personalbüro) chiqishlari kerak?",
    optionsDe: [
      "In den 1. Stock",
      "In den 3. Stock",
      "Ins Erdgeschoss",
      "In den 2. Stock",
    ],
    options: [
      "1-qavatga",
      "3-qavatga",
      "Birinchi qavat (Erdgeschoss)",
      "2-qavatga",
    ],
    correctIndex: 1,
    explanationUz: "'3. Stock — Personalbüro und Kantine'.",
  },
  {
    id: "a2-aus-l3",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "A2",
    topicId: "xarid_kundalik",
    passageDe:
      "Anzeige Jobbörse: Bäckerei am Bahnhof sucht Aushilfe für Samstag und Sonntag (7 bis 12 Uhr). Stundenlohn 14 Euro, kostenloses Frühstück inklusive.",
    promptDe: "Für welche Tage ist der Nebenjob in der Bäckerei?",
    promptUz: "Novvoyxonadagi qo‘shimcha ish qay kunlari uchun?",
    optionsDe: [
      "Montag bis Freitag",
      "Nur Nachtschicht",
      "Samstag und Sonntag",
      "Nur Mittwoch",
    ],
    options: [
      "Dushanbadan jumagacha",
      "Faqat tungi smena",
      "Shanba va yakshanba kunlari",
      "Faqat chorshanba kuni",
    ],
    correctIndex: 2,
    explanationUz:
      "'sucht Aushilfe für Samstag und Sonntag' = dam olish kunlari uchun.",
  },

  /* ========================== A2 · HAYOT & VIZA ========================== */
  {
    id: "a2-hay-h1",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Guten Tag! Ich möchte meine neue Adresse im Bürgeramt anmelden. — Gerne, haben Sie die Wohnungsgeberbestätigung von Ihrem Vermieter dabei? Ohne dieses Papier geht es leider nicht.",
    promptDe:
      "Welches Dokument vom Vermieter braucht man zur Anmeldung der Adresse?",
    promptUz:
      "Yashash manzilini ro‘yxatga qo‘yish uchun uy egasidan qaysi hujjat kerak?",
    optionsDe: [
      "Einen Screenshot per E-Mail",
      "Einen Bankscheck",
      "Die Wohnungsgeberbestätigung",
      "Einen Studentenausweis",
    ],
    options: [
      "Elektron pochtadan skrinshot",
      "Bank cheki",
      "Uy egasining yashash tasdiqnomasi (Wohnungsgeberbestätigung)",
      "Talabalik bileti",
    ],
    correctIndex: 2,
    explanationUz:
      "'Wohnungsgeberbestätigung von Ihrem Vermieter' — bu hujjatsiz ro‘yxatdan o‘tib bo‘lmaydi.",
  },
  {
    id: "a2-hay-h2",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "A2",
    topicId: "vaqt_transport",
    audioTextDe:
      "Achtung Fahrgäste: Ab nächster Woche gilt das Deutschlandticket auch in unseren regionalen Straßenbahnen. Sie müssen die digitale Karte einfach beim Einsteigen bereithalten.",
    promptDe: "Wo gilt das Deutschlandticket ab nächster Woche auch?",
    promptUz: "Kelasi haftadan boshlab Deutschlandticket qayerda ham o‘tadi?",
    optionsDe: [
      "In den städtischen Straßenbahnen",
      "In internationalen Flugzeugen",
      "In Taxis",
      "Nur in der ersten Klasse im Zug",
    ],
    options: [
      "Shahar tramvaylarida (Straßenbahnen)",
      "Xalqaro samolyotlarda",
      "Takslarda",
      "Faqat birinchi klass kupe vagonlarida",
    ],
    correctIndex: 0,
    explanationUz:
      "'gilt das Deutschlandticket auch in unseren regionalen Straßenbahnen'.",
  },
  {
    id: "a2-hay-h3",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "A2",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Hallo Farrukh! Wir kochen heute Abend in der WG-Küche zusammen Plov. Kannst du bitte zwei Kilo Karotten und frischen Koriander vom türkischen Laden mitbringen?",
    promptDe: "Was soll Farrukh aus dem türkischen Laden mitbringen?",
    promptUz: "Farruxdan turk do‘konidan nima olib kelish so‘raldi?",
    optionsDe: [
      "Brot und Käse",
      "2 Kilo Karotten und frischen Koriander",
      "Zwei Liter Saft",
      "Ein Kilo Zucker und Tee",
    ],
    options: [
      "Non va pishloq",
      "2 kilo sabzi va yangi kashnich",
      "Ikki litr sharbat",
      "Bir kilo shakar va choy",
    ],
    correctIndex: 1,
    explanationUz: "'zwei Kilo Karotten und frischen Koriander'.",
  },
  {
    id: "a2-hay-l1",
    pack: "hayot_viza",
    skill: "lesen",
    level: "A2",
    topicId: "ish_oqish",
    passageDe:
      "E-Mail aus Dresden: Liebe Eltern, meine ersten Wochen im Studentenwohnheim sind super! Ich teile die Küche mit einer Studentin aus der Türkei und einem Studenten aus Brasilien. Jeden Dienstag gehen wir zusammen zum Sprachcafé.",
    promptDe:
      "Wohin geht die Briefschreiberin jeden Dienstag mit ihren Freunden?",
    promptUz: "Xat muallifi seshanba kunlari do‘stlari bilan qayerga boradi?",
    optionsDe: [
      "Zum Rathaus",
      "Ins Fitnessstudio",
      "In die Klinik",
      "Ins Sprachcafé",
    ],
    options: [
      "Shahar hokimiyatiga",
      "Sport zaliga",
      "Klinikaga",
      "Til kafesiga (Sprachcafé)",
    ],
    correctIndex: 3,
    explanationUz: "'Jeden Dienstag gehen wir zusammen zum Sprachcafé'.",
  },
  {
    id: "a2-hay-l2",
    pack: "hayot_viza",
    skill: "lesen",
    level: "A2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Wohnungsanzeige WG-Gesucht: Möbliertes Zimmer (16 m²) in Uninähe ab sofort frei. Warmmiete 380 Euro. Wichtig: Wir suchen jemanden, der abends nicht zu laut telefoniert, weil zwei Mitbewohner früh aufstehen.",
    promptDe: "Worum bitten die Mitbewohner die künftige Zimmerperson?",
    promptUz: "Uydoshlar kelajakdagi xona egasidan nimani so‘rashmoqda?",
    optionsDe: [
      "Abends nicht zu laut zu telefonieren",
      "Jeden Tag zu kochen",
      "Kein Haustier zu halten",
      "Die Miete für 3 Monate bar zu zahlen",
    ],
    options: [
      "Kechqurun baland ovozda telefonlashmaslikni",
      "Har kuni kechki ovqat pishirishni",
      "It boqishni",
      "3 oylik ijara pulini naqd to‘lashni",
    ],
    correctIndex: 0,
    explanationUz:
      "'abends nicht zu laut telefoniert, weil zwei Mitbewohner früh aufstehen'.",
  },
  {
    id: "a2-hay-l3",
    pack: "hayot_viza",
    skill: "lesen",
    level: "A2",
    topicId: "vaqt_transport",
    passageDe:
      "Bahnhofs-Info: Der letzte Bus zum Wohnheim Campus Nord fährt montags bis freitags um 23:45 Uhr. Am Wochenende gibt es einen Nachtbus jede Stunde.",
    promptDe: "Wie kann man am Wochenende nachts zum Wohnheim kommen?",
    promptUz: "Dam olish kunlari tunda yotoqxonaga qanday borish mumkin?",
    optionsDe: [
      "Der Bus fährt gar nicht mehr",
      "Jede Stunde fährt ein Nachtbus",
      "Nur zu Fuß",
      "Der letzte Bus fährt um 21:00 Uhr",
    ],
    options: [
      "Avtobus umuman yurmaydi",
      "Har soatda tungi avtobus (Nachtbus) qatnaydi",
      "Faqat piyoda",
      "Soat 21:00 da oxirgi avtobus ketadi",
    ],
    correctIndex: 1,
    explanationUz: "'Am Wochenende gibt es einen Nachtbus jede Stunde'.",
  },

  /* ======================= B1 · AUSBILDUNG & ISH ======================= */
  {
    id: "b1-aus-h1",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "B1",
    topicId: "ish_oqish",
    audioTextDe:
      "Willkommen am Klinikum! In den ersten vier Wochen der Ausbildung arbeiten Sie niemals allein, sondern werden Schritt für Schritt von einer erfahrenen Praxisanleiterin begleitet.",
    promptDe: "Wie wird neuen Azubis in den ersten vier Wochen geholfen?",
    promptUz:
      "Yangi kelgan o‘quvchilarga birinchi to‘rt haftada qanday yordam beriladi?",
    optionsDe: [
      "Sie bekommen sofort Nachtschichten",
      "Eine erfahrene Praxisanleiterin begleitet sie Schritt für Schritt",
      "Nur Theoriebücher werden unterrichtet",
      "Sie dürfen erst nach einer Prüfung in die Abteilung",
    ],
    options: [
      "Ularga darhol tungi navbatchilik beriladi",
      "Tajribali ustoz (Praxisanleiterin) bosqichma-bosqich birga ishlaydi",
      "Faqat nazariy kitob o‘qitiladi",
      "Imtihon topshirmaguncha bo‘limga kiritilmaydi",
    ],
    correctIndex: 1,
    explanationUz:
      "'werden Schritt für Schritt von einer erfahrenen Praxisanleiterin begleitet'.",
  },
  {
    id: "b1-aus-h2",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "B1",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Im Vorstellungsgespräch ist es weniger entscheidend, dass Sie jedes schwierige deutsche Fachwort sofort kennen, sondern vielmehr, dass Sie motiviert wirken und im Zweifelsfall höflich nachfragen.",
    promptDe: "Was ist laut dem Experten im Vorstellungsgespräch wichtiger?",
    promptUz: "Ish suhbatida mutaxassis nima muhimroq ekanini aytmoqda?",
    optionsDe: [
      "Alle Fachbegriffe fehlerfrei auswendig zu kennen",
      "Schweigsam und ernst zu wirken",
      "Nur über das frühere Gehalt zu sprechen",
      "Motiviert zu wirken und höflich nachzufragen",
    ],
    options: [
      "Barcha murakkab atamalarni xatosiz yodlash",
      "Kamgap va jiddiy ko‘rinish",
      "Faqat oldingi maosh haqida gapirish",
      "Qiziqish bildirish va tushunmaganda muloyim qayta so‘rash",
    ],
    correctIndex: 3,
    explanationUz:
      "'dass Sie motiviert wirken und im Zweifelsfall höflich nachfragen'.",
  },
  {
    id: "b1-aus-h3",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "B1",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Bitte denken Sie daran, Ihre Krankmeldung spätestens am dritten Tag im Sekretariat einzureichen, auch wenn Sie den Teamleiter schon telefonisch informiert haben.",
    promptDe:
      "Was muss ein Mitarbeiter tun, auch wenn er den Teamleiter schon telefonisch informiert hat?",
    promptUz:
      "Rahbar telefon orqali ogohlantirilgan bo‘lsa ham, xodim nima qilishi shart?",
    optionsDe: [
      "Die Krankmeldung spätestens am dritten Tag im Sekretariat einreichen",
      "Nicht zum Arzt gehen",
      "Einen neuen Antrag schreiben",
      "Geld von einem Kollegen leihen",
    ],
    options: [
      "Kasallik varaqasini (Krankmeldung) ko‘pi bilan 3-kungacha kotibiyatga topshirish",
      "Shifokorga bormaslik",
      "Qaytadan ariza yozish",
      "Hamkasbidan pul qarz olish",
    ],
    correctIndex: 0,
    explanationUz: "'spätestens am dritten Tag im Sekretariat einzureichen'.",
  },
  {
    id: "b1-aus-l1",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "B1",
    topicId: "ish_oqish",
    passageDe:
      "Stellenanzeige IT-Support: Wir suchen Werkstudierende (bis zu 20 Stunden pro Woche), die gerne technische Fragen lösen. Vorkenntnisse sind hilfreich, aber nicht zwingend erforderlich, da wir eine intensive Einarbeitung anbieten.",
    promptDe: "Warum kann man sich auch ohne tiefe Vorkenntnisse bewerben?",
    promptUz:
      "Nima uchun oldindan chuqur tajriba bo‘lmasa ham ariza topshirish mumkin?",
    optionsDe: [
      "Weil kein Gehalt gezahlt wird",
      "Weil das Unternehmen eine intensive Einarbeitung bietet",
      "Weil nur am Wochenende gearbeitet wird",
      "Weil die Stelle nur für Dolmetscher ist",
    ],
    options: [
      "Ish haqi to‘lanmagani uchun",
      "Kompaniya boshida jadal o‘rgatish (Einarbeitung) bergani uchun",
      "Faqat hafta oxirida ishlangani uchun",
      "Bu ish faqat tarjimonlar uchun bo‘lgani uchun",
    ],
    correctIndex: 1,
    explanationUz:
      "'da wir eine intensive Einarbeitung anbieten' — kompaniya o‘zi puxta o‘rgatadi.",
  },
  {
    id: "b1-aus-l2",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "B1",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Viele internationale Bewerber fragen, ob man während einer Ausbildung eine Wohnung finanziert bekommt. Zwar erhält man ein monatliches Ausbildungsgehalt, dennoch muss man Miete und Lebensmittel in den meisten Städten selbst bezahlen.",
    promptDe: "Was stimmt über Gehalt und Wohnkosten während der Ausbildung?",
    promptUz:
      "Ausbildung paytidagi maosh va turar joy xarajatlari bo‘yicha nima to‘g‘ri?",
    optionsDe: [
      "Alle Studierenden bekommen eine kostenlose eigene Wohnung",
      "Im ersten Jahr wird gar kein Gehalt gezahlt",
      "Man bekommt ein Gehalt, muss Miete und Lebensmittel aber meist selbst zahlen",
      "Nur Studierende an staatlichen Universitäten bekommen Mietzuschuss",
    ],
    options: [
      "Barcha talabalarga bepul alohida kvartira beriladi",
      "Birinchi yili umuman maosh berilmaydi",
      "Oylik maosh to‘lanadi, lekin ijara va oziq-ovqatni odatda o‘zi qoplaydi",
      "Faqat davlat universiteti talabalariga ijara to‘lanadi",
    ],
    correctIndex: 2,
    explanationUz:
      "'Zwar erhält man ein monatliches Ausbildungsgehalt, dennoch muss man Miete ... selbst bezahlen'.",
  },
  {
    id: "b1-aus-l3",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "B1",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Stationsordnung Pflege: Aus hygienischen Gründen dürfen während der Arbeit am Patienten keine Ringe oder Armbanduhren getragen werden. Dienstkleidung stellt das Krankenhaus kostenlos zur Verfügung.",
    promptDe: "Welche Regel gilt für Mitarbeiter in der Krankenhausabteilung?",
    promptUz: "Shifoxona bo‘limida xodimlar uchun qaysi qoida amal qiladi?",
    optionsDe: [
      "Ringe und Armbanduhren dürfen bei Patienten nicht getragen werden",
      "Die Dienstkleidung kauft jeder selbst",
      "Man darf nur in Privatkleidung arbeiten",
      "Eine Uhr zu tragen ist Pflicht",
    ],
    options: [
      "Bemorlar oldida uzuk va qo‘l soati taqish taqiqlanadi",
      "Ish kiyimini hamma o‘z puliga sotib oladi",
      "Faqat shaxsiy kiyimda yurish mumkin",
      "Soat taqish majburiy",
    ],
    correctIndex: 0,
    explanationUz:
      "'dürfen während der Arbeit am Patienten keine Ringe oder Armbanduhren getragen werden'.",
  },

  /* ========================== B1 · HAYOT & VIZA ========================== */
  {
    id: "b1-hay-h1",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "B1",
    topicId: "ish_oqish",
    audioTextDe:
      "Bei unserem Studierendenwerk können Sie schon drei Monate vor der Einreise einen Antrag auf ein Wohnheimzimmer stellen, auch wenn Ihr deutsches Visum noch nicht gedruckt ist.",
    promptDe:
      "Muss man auf das Visum warten, um einen Wohnheimantrag zu stellen?",
    promptUz:
      "Yotoqxonaga ariza topshirish uchun viza tayyor bo‘lishini kutish shartmi?",
    optionsDe: [
      "Ja, man muss unbedingt auf das Visum warten",
      "Nein, man kann schon 3 Monate vorher ohne Visum beantragen",
      "Nur nach der Ankunft in Deutschland möglich",
      "Zuerst muss man 1000 Euro Strafe zahlen",
    ],
    options: [
      "Ha, albatta vizani kutish shart",
      "Yo‘q, kelishdan 3 oy oldin vizasiz ham ariza berish mumkin",
      "Faqat Germaniyaga kelgandan keyin mumkin",
      "Avval 1000 yevro jarima to‘lanadi",
    ],
    correctIndex: 1,
    explanationUz:
      "'schon drei Monate vor der Einreise ..., auch wenn Ihr deutsches Visum noch nicht gedruckt ist'.",
  },
  {
    id: "b1-hay-h2",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "B1",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Obwohl immer mehr Geschäfte in Deutschland Kartenzahlung akzeptieren, empfiehlt es sich besonders in kleinen Bäckereien und auf dem Wochenmarkt, etwas Bargeld dabeizuhaben.",
    promptDe: "Warum wird empfohlen, etwas Bargeld dabeizuhaben?",
    promptUz:
      "Tinglovchiga nima sababdan ozroq naqd pul olib yurish maslahat berildi?",
    optionsDe: [
      "Geldautomaten funktionieren gar nicht",
      "Kartenzahlung ist teurer",
      "In kleinen Bäckereien und auf dem Wochenmarkt kann Bargeld nötig sein",
      "Mit Bargeld gibt es einen Rabatt",
    ],
    options: [
      "Bankomatlar umuman ishlamaydi",
      "Karta bilan to‘lash qimmatroq",
      "Kichik novvoyxona va bozorlarda naqd pul kerak bo‘lishi mumkin",
      "Naqd pul bilan chegirma beriladi",
    ],
    correctIndex: 2,
    explanationUz:
      "'besonders in kleinen Bäckereien und auf dem Wochenmarkt, etwas Bargeld dabeizuhaben'.",
  },
  {
    id: "b1-hay-h3",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "B1",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Für das Sperrkonto benötigen internationale Studierende aktuell rund zwölftausend Euro für das erste Jahr, wovon jeden Monat ein fester Betrag automatisch überwiesen wird.",
    promptDe: "Wie funktioniert das Sperrkonto?",
    promptUz: "Sperrkonto (bloklangan hisob) qanday ishlaydi?",
    optionsDe: [
      "Das ganze Geld wird am ersten Tag abgehoben",
      "Das Geld wird erst nach dem Studium zurückgegeben",
      "Höchstens 100 Euro kommen pro Monat an",
      "Jeden Monat wird ein fester Betrag automatisch überwiesen",
    ],
    options: [
      "Barcha pul birinchi kunda yechib olinadi",
      "Pul faqat o‘qish bitganda qaytariladi",
      "Har oy ko‘pi bilan 100 yevro tushadi",
      "Har oy hisobdan belgilangan qism avtomatik o‘tkazib beriladi",
    ],
    correctIndex: 3,
    explanationUz:
      "'wovon jeden Monat ein fester Betrag automatisch überwiesen wird'.",
  },
  {
    id: "b1-hay-l1",
    pack: "hayot_viza",
    skill: "lesen",
    level: "B1",
    topicId: "ish_oqish",
    passageDe:
      "Blogbeitrag München: Bei der Wohnungssuche sollte man alle Unterlagen — also Reisepass, Einkommensnachweis und eine kurze Selbstauskunft — schon vor dem Besichtigungstermin ordentlich in einer PDF-Datei sammeln.",
    promptDe: "Was wird vor dem Besichtigungstermin in München empfohlen?",
    promptUz:
      "Myunxenda uy ko‘rishga borishdan oldin nima qilish maslahat berilgan?",
    optionsDe: [
      "Alle Unterlagen ordentlich in einer PDF-Datei sammeln",
      "Dem Vermieter Bargeld im Voraus geben",
      "Sich nur mündlich einigen",
      "Die Nachbarn kennenlernen",
    ],
    options: [
      "Barcha hujjatlarni bitta tartibli PDF faylga yig‘ib qo‘yish",
      "Uy egasiga naqd pul berib qo‘yish",
      "Faqat og‘zaki kelishib olish",
      "Qo‘shnilar bilan tanishish",
    ],
    correctIndex: 0,
    explanationUz:
      "'alle Unterlagen ... schon vor dem Besichtigungstermin ordentlich in einer PDF-Datei sammeln'.",
  },
  {
    id: "b1-hay-l2",
    pack: "hayot_viza",
    skill: "lesen",
    level: "B1",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Hausordnung Wohnheim: Zwischen 22:00 und 06:00 Uhr gilt Nachtruhe. Falls Sie am Wochenende eine kleine Feier planen, informieren Sie Ihre Nachbarn bitte mindestens zwei Tage im Voraus.",
    promptDe: "Welche Bedingung gilt, wenn man am Wochenende feiern möchte?",
    promptUz:
      "Agar dam olish kuni kichik bayram qilmoqchi bo‘lsangiz, qanday shart bor?",
    optionsDe: [
      "Eine Erlaubnis von der Polizei einholen",
      "Die Nachbarn mindestens zwei Tage vorher informieren",
      "Spätestens um 20:00 Uhr aufhören",
      "Zusätzliche Miete bezahlen",
    ],
    options: [
      "Politsiyadan ruxsat olish",
      "Kamida ikki kun oldin qo‘shnilarni ogohlantirish",
      "So‘nggi soat 20:00 gacha tugatish",
      "Qo‘shimcha ijara to‘lash",
    ],
    correctIndex: 1,
    explanationUz:
      "'informieren Sie Ihre Nachbarn bitte mindestens zwei Tage im Voraus'.",
  },
  {
    id: "b1-hay-l3",
    pack: "hayot_viza",
    skill: "lesen",
    level: "B1",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Hinweis Ausländerbehörde: Wenn Ihr Aufenthaltstitel abläuft, bevor die neue Plastikkarte fertig ist, erhalten Sie auf Antrag eine sogenannte Fiktionsbescheinigung, mit der Sie weiter arbeiten dürfen.",
    promptDe:
      "Was ermöglicht die Fiktionsbescheinigung, wenn die neue Karte sich verzögert?",
    promptUz:
      "Yangi plastik karta kechiksa, Fiktionsbescheinigung hujjati nima imkoniyat beradi?",
    optionsDe: [
      "Ein Visum für ein anderes Land zu bekommen",
      "Einen kostenlosen Flug",
      "Legal weiterzuarbeiten, bis die neue Karte fertig ist",
      "Einen zweiten Reisepass zu erhalten",
    ],
    options: [
      "Boshqa davlatga viza olishni",
      "Bepul samolyot chiptasini",
      "Yangi karta chiqquncha qonuniy ishlashda davom etishni",
      "Ikkinchi pasport berilishini",
    ],
    correctIndex: 2,
    explanationUz:
      "'mit der Sie weiter arbeiten dürfen' — ishlash huquqini saqlab qoladi.",
  },

  /* ======================= B2 · AUSBILDUNG & ISH ======================= */
  {
    id: "b2-aus-h1",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "B2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Pflegedienstleitung bei der Übergabe: Bei Herrn Weber auf Zimmer 14 muss der Blutdruck heute alle vier Stunden kontrolliert werden, weil wir gestern die Dosierung seiner Tabletten angepasst haben.",
    promptUz:
      "14-xonadagi bemorning qon bosimini nega har 4 soatda o‘lchash kerak?",
    options: [
      "Bemor bugun uyga ketayotgani uchun",
      "Kecha dori dozasi o‘zgartirilgani uchun",
      "Laboratoriya natijasi yo‘qolgani uchun",
      "Yangi apparat sinovdan o‘tkazilayotgani uchun",
    ],
    correctIndex: 1,
    explanationUz:
      "'weil wir gestern die Dosierung seiner Tabletten angepasst haben'.",
  },
  {
    id: "b2-aus-h2",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "B2",
    topicId: "ish_oqish",
    audioTextDe:
      "Interview mit einer IT-Leiterin: Entscheidend für die Integration internationaler Kolleginnen und Kollegen ist nicht nur ein B2-Kurs vor der Ankunft, sondern ein strukturiertes Mentoring-Programm in den ersten sechs Monaten im Unternehmen.",
    promptUz:
      "IT rahbariga ko‘ra, xorijiy mutaxassislar moslashuvida B2 kursidan tashqari nima hal qiluvchi ahamiyatga ega?",
    options: [
      "Kompaniyada birinchi 6 oylik tizimli mentorlik dasturi",
      "Har hafta imtihon olish",
      "Faqat ingliz tilida yozish",
      "Birinchi yil ta’til bermaslik",
    ],
    correctIndex: 0,
    explanationUz:
      "'sondern ein strukturiertes Mentoring-Programm in den ersten sechs Monaten'.",
  },
  {
    id: "b2-aus-h3",
    pack: "ausbildung_ish",
    skill: "hoeren",
    level: "B2",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Obwohl viele Kliniken bereits digitale Dokumentationssysteme eingeführt haben, klagen Pflegekräfte weiterhin über Zeitdruck, solange die Personalbesetzung im Spätdienst knapp bleibt.",
    promptUz:
      "Raqamli tizim joriy etilganiga qaramay, xodimlar nega hali ham vaqt yetishmovchiligidan shikoyat qilmoqdalar?",
    options: [
      "Tizim faqat nemis tilida bo‘lgani uchun",
      "Kompyuterlar tez buzilgani uchun",
      "Kechki smenada kadrlar yetishmayotgani uchun",
      "Bemorlar soni ikki barobar kamaygani uchun",
    ],
    correctIndex: 2,
    explanationUz:
      "'solange die Personalbesetzung im Spätdienst knapp bleibt'.",
  },
  {
    id: "b2-aus-l1",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "B2",
    topicId: "ish_oqish",
    passageDe:
      "Fachartikel Berufsanerkennung: Durch das beschleunigte Fachkräfteverfahren können Arbeitgeber in Deutschland die Gleichwertigkeitsprüfung eines ausländischen Abschlusses bereits vor der Visumserteilung anstoßen, was die Wartezeit oft um mehrere Monate verkürzt.",
    promptUz:
      "Tezlashtirilgan mutaxassis tartibi (beschleunigtes Verfahren) qanday foyda beradi?",
    options: [
      "Diplomni tekshirish viza berishdan oldin boshlanib, kutish vaqtini qisqartiradi",
      "Til imtihonidan butunlay ozod qiladi",
      "Bepul aviabilet ajratiladi",
      "Faqat IT sohasi uchun ishlaydi",
    ],
    correctIndex: 0,
    explanationUz:
      "'bereits vor der Visumserteilung anstoßen, was die Wartezeit oft um mehrere Monate verkürzt'.",
  },
  {
    id: "b2-aus-l2",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "B2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Ausbildungsverordnung (§ 14): Wird ein Auszubildender für den Besuch der Berufsschule freigestellt, darf ihm dadurch weder ein Verdienstausfall entstehen noch muss er die Unterrichtszeit anschließend im Betrieb nacharbeiten.",
    promptUz:
      "Kasb-hunar maktabiga (Berufsschule) qatnaganda qonun o‘quvchiga qanday kafolat beradi?",
    options: [
      "Dars soatlarini dam olish kuni ishlab berishi shart",
      "O‘sha soatlar uchun maoshi kesiladi",
      "Maosh kamaytirilmaydi va dars vaqtini keyin korxonada ishlab berish talab qilinmaydi",
      "Faqat tungi smena o‘quvchilariga amal qiladi",
    ],
    correctIndex: 2,
    explanationUz:
      "'darf ihm dadurch weder ein Verdienstausfall entstehen noch muss er ... nacharbeiten'.",
  },
  {
    id: "b2-aus-l3",
    pack: "ausbildung_ish",
    skill: "lesen",
    level: "B2",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Team-Rundschreiben Softwarefirma: Um Überlastungen während der Release-Woche zu vermeiden, bitten wir darum, absehbare Überstunden frühzeitig mit der Projektleitung abzusprechen, damit Aufgaben fair umverteilt werden können.",
    promptUz:
      "Ortiqcha ish yuklamasini oldini olish uchun rahbariyat nimani so‘ramoqda?",
    options: [
      "Dam olish kunlari ham javob berishni",
      "Kutilayotgan qo‘shimcha ish soatlarini loyiha rahbari bilan oldindan kelishishni",
      "Loyihani bir oyga kechiktirishni",
      "Yangi xodimlarni ishdan bo‘shatishni",
    ],
    correctIndex: 1,
    explanationUz:
      "'absehbare Überstunden frühzeitig mit der Projektleitung abzusprechen'.",
  },

  /* ========================== B2 · HAYOT & VIZA ========================== */
  {
    id: "b2-hay-h1",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "B2",
    topicId: "ish_oqish",
    audioTextDe:
      "Diskussion Wohnungsmarkt: Zwar soll die Mietpreisbremse starke Mieterhöhungen bei Neuverträgen begrenzen, Kritiker betonen jedoch, dass langfristig nur der Bau neuer Wohnungen den Markt wirklich entlastet.",
    promptUz:
      "Tanqidchilar uy-joy bozoridagi tanglikni uzoq muddatda nima hal qiladi deb hisoblaydi?",
    options: [
      "Barcha shartnomalarni bir yillik qilish",
      "Talabalarga kredit taqiqlash",
      "Yotoqxonalarni yopish",
      "Faqat yangi uy-joylar qurish bozordagi bosimni haqiqatdan yumshatadi",
    ],
    correctIndex: 3,
    explanationUz:
      "'dass langfristig nur der Bau neuer Wohnungen den Markt wirklich entlastet'.",
  },
  {
    id: "b2-hay-h2",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "B2",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Wer ein Stipendium für ein Masterstudium in Deutschland beantragt, sollte neben hervorragenden Noten vor allem ein überzeugendes Motivationsschreiben vorlegen, aus dem der gesellschaftliche Nutzen des geplanten Projekts hervorgeht.",
    promptUz:
      "Stipendiya olishda yaxshi baholar bilan birga motivatsiya xatida nima yaqqol ko‘rinishi lozim?",
    options: [
      "Rejalashtirilgan loyihaning ijtimoiy foydasi",
      "Necha marta sayohat qilgani",
      "Oila a’zolarining kasbi",
      "Kafolatlangan ish o‘rni",
    ],
    correctIndex: 0,
    explanationUz:
      "'aus dem der gesellschaftliche Nutzen des geplanten Projekts hervorgeht'.",
  },
  {
    id: "b2-hay-h3",
    pack: "hayot_viza",
    skill: "hoeren",
    level: "B2",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Verbrauchertipp: Bevor Sie einen Mietvertrag unterschreiben, sollten Sie gemeinsam mit dem Vermieter ein Übergabeprotokoll anfertigen und vorhandene Mängel schriftlich festhalten, damit es beim Auszug keinen Streit um die Kaution gibt.",
    promptUz:
      "Uyga ko‘chib kirishda topshirish dalolatnomasi (Übergabeprotokoll) nima uchun muhim?",
    options: [
      "Elektr narxini arzonlashtirish uchun",
      "Chiqib ketishda garov puli (Kaution) bo‘yicha nizo chiqmasligi uchun",
      "Internet tezligini oshirish uchun",
      "Propiskaga navbatsiz kirish uchun",
    ],
    correctIndex: 1,
    explanationUz: "'damit es beim Auszug keinen Streit um die Kaution gibt'.",
  },
  {
    id: "b2-hay-l1",
    pack: "hayot_viza",
    skill: "lesen",
    level: "B2",
    topicId: "ish_oqish",
    passageDe:
      "Kommentar Hochschulpolitik: Immer mehr deutsche Universitäten prüfen, ob digitale Antragsportale für ausländische Studierende die langen Bearbeitungszeiten bei der Einschreibung und Visumsverlängerung verkürzen können.",
    promptUz: "Raqamli ariza portallaridan ko‘zlangan asosiy maqsad nima?",
    options: [
      "O‘qishga qabul va viza uzaytirish jarayonidagi uzoq kutish vaqtini qisqartirish",
      "Imtihonlarni butunlay bekor qilish",
      "Xorijiy talabalarni sonini kamaytirish",
      "Qog‘oz pochta xizmatini qimmatlashtirish",
    ],
    correctIndex: 0,
    explanationUz:
      "'die langen Bearbeitungszeiten bei der Einschreibung und Visumsverlängerung verkürzen'.",
  },
  {
    id: "b2-hay-l2",
    pack: "hayot_viza",
    skill: "lesen",
    level: "B2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Mietrecht kompakt: Fällt die Heizung im Winter länger als 48 Stunden vollständig aus und reagiert die Hausverwaltung trotz schriftlicher Fristsetzung nicht, kann eine angemessene Mietminderung zulässig sein.",
    promptUz:
      "Qishda isitish tizimi 48 soatdan ortiq ishlamasa va uy boshqarmasi javob bermasa, ijarachi nima qilish huquqiga ega?",
    options: [
      "Qulflarni almashtirib qo‘yish",
      "Ijara haqini asosli ravishda kamaytirish (Mietminderung)",
      "Politsiyaga shikoyat qilib uyni tortib olish",
      "Ikki barobar jarima undirish",
    ],
    correctIndex: 1,
    explanationUz: "'kann eine angemessene Mietminderung zulässig sein'.",
  },
  {
    id: "b2-hay-l3",
    pack: "hayot_viza",
    skill: "lesen",
    level: "B2",
    topicId: "xarid_kundalik",
    passageDe:
      "Finanztipp für Studierende: Zwar bieten manche Direktbanken kostenlose Girokonten an, allerdings gilt diese Gebührenfreiheit häufig nur bei einem monatlichen Geldeingang ab siebenhundert Euro oder für Personen unter achtundzwanzig Jahren.",
    promptUz:
      "Bepul bank hisobi (Girokonto) takliflarida qanday yashirin shart uchrashi mumkin?",
    options: [
      "Faqat naqd pul qo‘yilganda ishlaydi",
      "Har oyda kamida 5 ta chet el o‘tkazmasi bo‘lishi kerak",
      "Bepullik ko‘pincha oyiga 700+ yevro tushum yoki 28 yoshdan kichiklar uchungina amal qiladi",
      "Bir oydan keyin avtomatik yopiladi",
    ],
    correctIndex: 2,
    explanationUz:
      "'häufig nur bei einem monatlichen Geldeingang ab siebenhundert Euro oder für Personen unter achtundzwanzig Jahren'.",
  },
];

export const UZBEK_SPEAKING_TASKS: Record<
  "ausbildung_ish" | "hayot_viza",
  Record<MockExamLevel, MockSpeakingTask>
> = {
  ausbildung_ish: {
    A1: {
      level: "A1",
      situationUz:
        "Ausbildung suhbatida o‘zingizni qisqa tanishtiring (Goethe A1 Teil 1):",
      targetDe:
        "Hallo, ich heiße Dilnoza, ich komme aus Usbekistan und möchte in Deutschland eine Ausbildung machen.",
    },
    A2: {
      level: "A2",
      situationUz:
        "Bo‘lim boshlig‘idan smena vaqtini o‘zgartirishni muloyim so‘rang:",
      targetDe:
        "Entschuldigung, könnte ich am Freitag bitte die Spätschicht statt der Frühschicht übernehmen?",
    },
    B1: {
      level: "B1",
      situationUz:
        "Dual ta’lim (Ausbildung) afzalligi haqida fikringizni ayting:",
      targetDe:
        "Meiner Meinung nach ist eine duale Ausbildung ideal, weil man Theorie und Praxis direkt verbindet.",
    },
    B2: {
      level: "B2",
      situationUz:
        "Shifoxona smenasi topshirilishida (Übergabe) hamkasbingizga aniq ma’lumot bering:",
      targetDe:
        "Herr Weber hat gut geschlafen, allerdings müssen wir heute seinen Blutdruck regelmäßig kontrollieren.",
    },
  },
  hayot_viza: {
    A1: {
      level: "A1",
      situationUz:
        "Vokzalda yoki bankda muloyim iltimos bildiring (Start Deutsch 1 Teil 3):",
      targetDe:
        "Entschuldigung, von welchem Gleis fährt der Zug nach Berlin ab?",
    },
    A2: {
      level: "A2",
      situationUz:
        "Do‘stingiz bilan WG uy ko‘rish uchun uchrashuv vaqtini kelishib oling:",
      targetDe:
        "Hast du am Donnerstag um sechzehn Uhr Zeit, damit wir uns das Zimmer zusammen ansehen können?",
    },
    B1: {
      level: "B1",
      situationUz:
        "Germaniyada uy topish va hujjatlarni tayyorlash bo‘yicha maslahat bering:",
      targetDe:
        "Je früher man alle wichtigen Unterlagen vorbereitet, desto leichter findet man eine gute Wohnung.",
    },
    B2: {
      level: "B2",
      situationUz:
        "Germaniyada o‘qishni moliyalashtirish usullari haqida taqdimot fikri bildiring:",
      targetDe:
        "Ein Werkstudentenjob ermöglicht es nicht nur, Geld zu verdienen, sondern auch wertvolle Kontakte zu knüpfen.",
    },
  },
};

export const UZBEK_ESSAY_TOPICS: Record<
  "ausbildung_ish" | "hayot_viza",
  Record<MockExamLevel, EssayTopic>
> = {
  ausbildung_ish: {
    A1: {
      id: "a1-aus-schreiben",
      level: "A1",
      taskType: "Task 2",
      titleUz: "Til kursiga / Ausbildung guruhiga yozilish (30+ so‘z)",
      promptDe:
        "Sie möchten einen Deutschkurs für Pflege oder IT besuchen. Schreiben Sie eine kurze E-Mail an die Schule: Wann beginnt der Kurs, was kostet er und brauchen Sie ein Buch?",
      promptUz:
        "Til maktabiga qisqa xat yozing: kurs qachon boshlanadi, narxi qancha va kitob olish kerakmi?",
      minChars: 20,
      targetMinWords: 30,
      targetMaxWords: 50,
      hintWords: [
        "Sehr geehrte Damen und Herren",
        "Deutschkurs",
        "Wann beginnt",
        "Wie viel kostet",
        "Viele Grüße",
      ],
      sampleAnswerDe:
        "Sehr geehrte Damen und Herren, ich heiße Aziz und möchte einen Deutschkurs besuchen. Wann beginnt der nächste Kurs am Abend und wie viel kostet er pro Monat? Muss ich selbst ein Buch kaufen? Mit freundlichen Grüßen, Aziz.",
    },
    A2: {
      id: "a2-aus-schreiben",
      level: "A2",
      taskType: "Task 2",
      titleUz: "Ishga / Amaliyotga kechikish haqida xabar",
      promptDe:
        "Sie fahren zum Praktikum, aber Ihr Zug hat 20 Minuten Verspätung. Schreiben Sie Ihrem Chef eine Nachricht: Entschuldigen Sie sich, nennen Sie den Grund und sagen Sie, wann Sie ankommen.",
      promptUz:
        "Amaliyotga ketayotganda poyezdingiz 20 daqiqa kechikdi. Rahbaringizga uzr so‘rab, sababini va soat nechada yetib borishingizni yozing.",
      minChars: 25,
      targetMinWords: 35,
      targetMaxWords: 60,
      hintWords: [
        "Sehr geehrter Herr",
        "Es tut mir leid",
        "Verspätung",
        "deshalb komme ich",
        "Mit freundlichen Grüßen",
      ],
      sampleAnswerDe:
        "Sehr geehrter Herr Müller, es tut mir sehr leid, aber mein Zug hat heute zwanzig Minuten Verspätung. Deshalb komme ich leider erst um 08:20 Uhr ins Büro. Ich arbeite die Zeit am Abend gern nach. Mit freundlichen Grüßen, Jasur.",
    },
    B1: {
      id: "b1-aus-schreiben",
      level: "B1",
      taskType: "Task 1",
      titleUz: "Ausbildung ish suhbati haqida do‘stga xat",
      promptDe:
        "Sie hatten gestern ein Vorstellungsgespräch für eine Ausbildung (Pflege oder IT). Schreiben Sie einem Freund in Usbekistan: Wie war das Gespräch, was war wichtig und wann fangen Sie an?",
      promptUz:
        "Kecha Ausbildung uchun suhbatdan o‘tdingiz. O‘zbekistondagi do‘stingizga suhbat qanday o‘tgani, nima muhim bo‘lgani va qachon ish boshlashingizni yozing.",
      minChars: 40,
      targetMinWords: 75,
      targetMaxWords: 110,
      hintWords: [
        "Lieber",
        "Vorstellungsgespräch",
        "Am Anfang war ich",
        "Ausbilderin",
        "Ich freue mich",
      ],
      sampleAnswerDe:
        "Lieber Sardor, gestern hatte ich endlich mein Vorstellungsgespräch für die Ausbildung in Hamburg. Am Anfang war ich ziemlich nervös, aber das Team war sehr freundlich und geduldig. Besonders wichtig waren meine B1-Deutschkenntnisse und meine Motivation. Nächsten Monat fange ich schon an! Wann sehen wir uns? Viele Grüße, Bekzod.",
    },
    B2: {
      id: "b2-aus-schreiben",
      level: "B2",
      taskType: "Task 2",
      titleUz: "Rahbariyatga smena va o‘quv vaqti bo‘yicha rasmiy murojaat",
      promptDe:
        "In Ihrer Ausbildungsabteilung fallen zurzeit viele Kolleginnen krankheitsbedingt aus, sodass Ihre Einarbeitung zu kurz kommt. Schreiben Sie eine höfliche E-Mail an die Teamleitung: Bitten Sie um Verständnis, erklären Sie die Lage und schlagen Sie eine Lösung vor.",
      promptUz:
        "Bo‘limingizda ko‘plab hamkasblar kasal bo‘lgani sababli o‘rganish (Einarbeitung) vaqtingiz qisqaryapti. Jamoa rahbariga vaziyatni tushuntirib, yechim taklif qiling.",
      minChars: 60,
      targetMinWords: 95,
      targetMaxWords: 140,
      hintWords: [
        "Sehr geehrte Frau",
        "aufgrund der aktuellen Situation",
        "Einarbeitung",
        "Ich möchte vorschlagen",
        "Vielen Dank für Ihr Verständnis",
      ],
      sampleAnswerDe:
        "Sehr geehrte Frau Weber, ich hoffe, es geht Ihnen gut. Aufgrund der aktuellen Krankheitsausfälle ist auf unserer Station viel zu tun, weshalb meine geplante Einarbeitung in den letzten Tagen leider oft verschoben werden musste. Da ich mir bei den neuen Aufgaben noch mehr Sicherheit wünsche, möchte ich vorschlagen, zweimal pro Woche dreißig Minuten fest für meine Fragen einzuplanen. Vielen Dank für Ihr Verständnis. Mit freundlichen Grüßen, Madina Karimova.",
    },
  },
  hayot_viza: {
    A1: {
      id: "a1-hay-schreiben",
      level: "A1",
      taskType: "Task 2",
      titleUz: "Yotoqxona / WG xonasi haqida so‘rov",
      promptDe:
        "Sie suchen ein Zimmer in Leipzig ab Oktober. Schreiben Sie eine kurze E-Mail an den Vermieter: Stellen Sie sich vor, fragen Sie nach der Miete und bitten Sie um einen Besichtigungstermin.",
      promptUz:
        "Oktabrdan Leyptsigda xona qidiryapsiz. Uy egasiga o‘zingizni tanishtirib, ijara narxini va xonani ko‘rish vaqtini so‘rab yozing.",
      minChars: 20,
      targetMinWords: 30,
      targetMaxWords: 50,
      hintWords: [
        "Sehr geehrter Herr",
        "ab Oktober",
        "ein Zimmer",
        "Wie hoch ist die Miete",
        "Wann kann ich",
      ],
      sampleAnswerDe:
        "Sehr geehrte Damen und Herren, ich heiße Malika und studiere ab Oktober in Leipzig. Ich suche ein möbliertes Zimmer. Wie hoch ist die monatliche Miete inklusive Nebenkosten und wann kann ich das Zimmer ansehen? Viele Grüße, Malika.",
    },
    A2: {
      id: "a2-hay-schreiben",
      level: "A2",
      taskType: "Task 1",
      titleUz: "Ausländerbehörde / Burgeramt qabulini ko‘chirish",
      promptDe:
        "Sie haben einen Termin beim Bürgeramt, aber an diesem Tag schreiben Sie eine wichtige Prüfung. Schreiben Sie eine höfliche E-Mail: Sagen Sie den Termin ab, nennen Sie den Grund und bitten Sie um einen neuen Termin nächste Woche.",
      promptUz:
        "Bürgeramt qabuliga belgilangan kunda muhim imtihoningiz bor. Qabulni bekor qilib, sababini ayting va kelasi haftaga yangi vaqt so‘rang.",
      minChars: 25,
      targetMinWords: 35,
      targetMaxWords: 60,
      hintWords: [
        "Sehr geehrte Damen und Herren",
        "Termin absagen",
        "weil ich eine Prüfung habe",
        "nächste Woche",
        "Mit freundlichen Grüßen",
      ],
      sampleAnswerDe:
        "Sehr geehrte Damen und Herren, leider muss ich meinen Termin am Mittwoch um 10:00 Uhr absagen, weil ich an diesem Tag eine wichtige Deutschprüfung habe. Könnte ich bitte nächste Woche einen neuen Termin bekommen? Vielen Dank im Voraus und mit freundlichen Grüßen, Farrukh Alimov.",
    },
    B1: {
      id: "b1-hay-schreiben",
      level: "B1",
      taskType: "Task 2",
      titleUz: "Forum: WG-da yashashmi yoki yolg‘iz yashashmi?",
      promptDe:
        "In einem Studierendenforum diskutiert man über 'Wohnen in der WG oder allein wohnen'. Schreiben Sie Ihre Meinung: Welche Vor- und Nachteile gibt es und wie möchten Sie am liebsten wohnen?",
      promptUz:
        "Talabalar forumida WG (birgalikda kvartirada) yashash yoki yolg‘iz yashash haqida o‘z fikringizni yozing.",
      minChars: 40,
      targetMinWords: 75,
      targetMaxWords: 115,
      hintWords: [
        "Meiner Ansicht nach",
        "Einerseits",
        "andererseits",
        "Miete sparen",
        "Deutsch sprechen",
      ],
      sampleAnswerDe:
        "Meiner Ansicht nach hat das Wohnen in einer WG besonders am Anfang viele Vorteile. Einerseits spart man viel Miete und Nebenkosten, andererseits lernt man schnell neue Leute kennen und spricht im Alltag mehr Deutsch. Natürlich hat man weniger Ruhe als in einer eigenen Wohnung. Trotzdem wohne ich im ersten Jahr lieber in einer WG, weil man sich in einer fremden Stadt nicht allein fühlt.",
    },
    B2: {
      id: "b2-hay-schreiben",
      level: "B2",
      taskType: "Task 2",
      titleUz:
        "Uy boshqarmasiga isitish / ta’mir bo‘yicha rasmiy shikoyat (Beschwerde)",
      promptDe:
        "In Ihrer Mietwohnung funktioniert die Heizung seit drei Tagen nicht richtig. Schreiben Sie eine formelle Beschwerde an die Hausverwaltung: Beschreiben Sie das Problem, weisen Sie auf frühere Meldungen hin und setzen Sie eine Frist.",
      promptUz:
        "Ijaradagi uyingizda isitish tizimi 3 kundan beri yaxshi ishlamayapti. Uy boshqarmasiga muammoni tushuntirib, aniq muddat belgilab rasmiy shikoyat xati yozing.",
      minChars: 60,
      targetMinWords: 100,
      targetMaxWords: 150,
      hintWords: [
        "Sehr geehrte Damen und Herren",
        "Heizung",
        "Bereits am",
        "bis spätestens",
        "Mietminderung",
      ],
      sampleAnswerDe:
        "Sehr geehrte Damen und Herren, ich wende mich heute schriftlich an Sie, da die Heizung in meiner Wohnung (Wohnung 12) seit drei Tagen trotz voll aufgedrehter Ventile kalt bleibt. Bereits am Montag habe ich diesen Mangel telefonisch gemeldet, bisher hat sich jedoch kein Techniker gemeldet. Da die Temperaturen nachts unter fünf Grad sinken, bitte ich Sie dringend, das Problem bis spätestens Freitag beheben zu lassen. Sollte dies nicht geschehen, behalte ich mir eine angemessene Mietminderung vor. Mit freundlichen Grüßen, Timur Rakhimov.",
    },
  },
};
