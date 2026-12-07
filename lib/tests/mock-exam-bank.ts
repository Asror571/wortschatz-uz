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

export const DIAGNOSTIC_TOPICS: Record<DiagnosticTopicId, DiagnosticTopicMeta> = {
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
  promptUz: string;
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
    situationUz: "O‘zingizni va qayerda yashashingizni aniq talaffuz qilib ayting:",
    targetDe: "Hallo, ich heiße Timur und ich wohne in Taschkent.",
  },
  A2: {
    level: "A2",
    situationUz: "Shifokor qabuliga yozilish haqidagi gapni ravon o‘qing yoki ayting:",
    targetDe: "Guten Tag, ich möchte bitte meinen Termin auf Freitag verschieben.",
  },
  B1: {
    level: "B1",
    situationUz: "Masofaviy ish bo‘yicha fikrni aniq urg‘u bilan ayting:",
    targetDe: "Meiner Meinung nach spart man im Homeoffice jeden Tag viel Zeit.",
  },
  B2: {
    level: "B2",
    situationUz: "Raqamli ta’lim haqidagi murakkab gapni ravon talaffuz qiling:",
    targetDe: "Je regelmäßiger man die Sprache im Alltag anwendet, desto sicherer spricht man.",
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
    promptUz: "Myunxenga poyezd bugun qaysi platformadan (Gleis) jo‘naydi?",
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
    promptUz: "Xaridor jami qancha to‘lashi kerak?",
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
    promptUz: "Nemis tili darsi ertaga qaysi xonada boshlanadi?",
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
    promptUz: "Yozgi bayramda ovqat va ichimliklar narxi qanday?",
    options: ["Bepul (kostenlos)", "16 yevro", "Faqat ichimlik bepul", "Har kim o‘zi to‘laydi"],
    correctIndex: 0,
    explanationUz: "Matnda 'Essen und Getränke sind für alle kostenlos' (barcha uchun bepul) deyilgan.",
  },
  {
    id: "a1-l2",
    skill: "lesen",
    level: "A1",
    topicId: "vaqt_transport",
    passageDe:
      "Stadtbibliothek Mitte: Geöffnet von Dienstag bis Samstag, 10:00 bis 18:00 Uhr. Am Montag und Sonntag bleibt die Bibliothek geschlossen.",
    promptUz: "Kutubxona qaysi kunlari yopiq bo‘ladi?",
    options: [
      "Seshanba va shanba",
      "Faqat yakshanba",
      "Juma va shanba",
      "Dushanba va yakshanba",
    ],
    correctIndex: 3,
    explanationUz: "'Am Montag und Sonntag bleibt die Bibliothek geschlossen' — dushanba va yakshanba yopiq.",
  },
  {
    id: "a1-l3",
    skill: "lesen",
    level: "A1",
    topicId: "xarid_kundalik",
    passageDe:
      "Kleinanzeige: Ich verkaufe mein gebrauchtes Stadtfahrrad für 80 Euro. Das Fahrrad ist blau und hat neues Licht. Abholung nur am Samstagvormittag.",
    promptUz: "Velosipedni qachon olib ketish mumkin?",
    options: [
      "Har kuni kechqurun",
      "Shanba kuni ertalab (tushgacha)",
      "Yakshanba kuni tushdan keyin",
      "Dushanba kuni ertalab",
    ],
    correctIndex: 1,
    explanationUz: "'am Samstagvormittag' = shanba kuni tushgacha (ertalab).",
  },

  /* ---------------------------------- A2 ---------------------------------- */
  {
    id: "a2-h1",
    skill: "hoeren",
    level: "A2",
    topicId: "vaqt_transport",
    audioTextDe:
      "Entschuldigung, das Stadtmuseum ist montags wegen Reinigung geschlossen. Ab Dienstag können Sie die Ausstellung täglich ab neun Uhr besuchen.",
    promptUz: "Nima sababdan muzey dushanba kunlari yopiq?",
    options: [
      "Tozalash ishlari tufayli (Reinigung)",
      "Ta’mirlash tufayli",
      "Bayram kuni bo‘lgani uchun",
      "Chiptalar tugagani uchun",
    ],
    correctIndex: 0,
    explanationUz: "'wegen Reinigung geschlossen' = tozalash ishlari sababli yopiq.",
  },
  {
    id: "a2-h2",
    skill: "hoeren",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Guten Tag, Praxis Doktor Lehmann. Herr Rahimov, Ihr Termin am Mittwoch fällt leider aus. Können Sie stattdessen am Donnerstag um elf Uhr kommen?",
    promptUz: "Shifokor qabulxonasi janob Rahimovga qaysi kunni taklif qilyapti?",
    options: ["Chorshanba 11:00", "Juma 09:00", "Payshanba 11:00", "Seshanba 14:00"],
    correctIndex: 2,
    explanationUz: "'stattdessen am Donnerstag um elf Uhr' = buning o‘rniga payshanba soat 11:00 da.",
  },
  {
    id: "a2-h3",
    skill: "hoeren",
    level: "A2",
    topicId: "xarid_kundalik",
    audioTextDe:
      "Sonderangebot im Supermarkt: Heute kosten alle Bio-Tomaten aus der Region zwanzig Prozent weniger, und beim Kauf von zwei Broten bekommen Sie ein Brötchen gratis.",
    promptUz: "Ikki dona non sotib olgan xaridorga nima bepul beriladi?",
    options: ["Bir kilo pomidor", "Bir shisha sut", "20 yevro kupon", "Bitta bulochka (Brötchen)"],
    correctIndex: 3,
    explanationUz: "'bekommen Sie ein Brötchen gratis' — bitta bulochka bepul beriladi.",
  },
  {
    id: "a2-l1",
    skill: "lesen",
    level: "A2",
    topicId: "ish_oqish",
    passageDe:
      "Hallo Sardor, unser Sportkurs findet diese Woche nicht in der Sporthalle statt, weil das Dach repariert wird. Wir treffen uns bei gutem Wetter direkt im Stadtpark am Nordeingang.",
    promptUz: "Nima uchun sport mashg‘uloti bu hafta zalda bo‘lmaydi?",
    options: [
      "Murabbiy ta’tilda bo‘lgani uchun",
      "Zal tomi ta’mirlanayotgani uchun",
      "Bog‘da musobaqa borligi uchun",
      "Zal juda kichik bo‘lgani uchun",
    ],
    correctIndex: 1,
    explanationUz: "'weil das Dach repariert wird' — chunki tom ta’mirlanmoqda.",
  },
  {
    id: "a2-l2",
    skill: "lesen",
    level: "A2",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Mitteilung für Mieter: Bitte stellen Sie im Treppenhaus keine Fahrräder oder Kinderwagen ab, damit der Fluchtweg im Notfall immer frei bleibt.",
    promptUz: "Yo‘lakda velosiped qoldirmaslik nega talab qilinmoqda?",
    options: [
      "Yo‘lak kichik ko‘rinmasligi uchun",
      "Qo‘shnilar shovqin qilmasligi uchun",
      "Favqulodda holatda chiqish yo‘li ochiq turishi uchun",
      "Velosipedlar o‘g‘irlanmasligi uchun",
    ],
    correctIndex: 2,
    explanationUz: "'damit der Fluchtweg im Notfall immer frei bleibt' — favqulodda chiqish yo‘li bo‘sh qolishi uchun.",
  },
  {
    id: "a2-l3",
    skill: "lesen",
    level: "A2",
    topicId: "sogliq_uchrashuv",
    passageDe:
      "Apotheken-Hinweis: Nehmen Sie diese Tabletten dreimal täglich nach dem Essen mit einem großen Glas Wasser ein. Bitte fahren Sie danach kein Auto, denn das Medikament kann müde machen.",
    promptUz: "Dorini ichgandan keyin nima qilish man etiladi?",
    options: [
      "Avtomobil haydash",
      "Ko‘p suv ichish",
      "Ovqatlanish",
      "Uxlash",
    ],
    correctIndex: 0,
    explanationUz: "'fahren Sie danach kein Auto, denn das Medikament kann müde machen' — charchoq chaqirishi sababli mashina haydamang.",
  },

  /* ---------------------------------- B1 ---------------------------------- */
  {
    id: "b1-h1",
    skill: "hoeren",
    level: "B1",
    topicId: "vaqt_transport",
    audioTextDe:
      "Reisende nach Hamburg bitte beachten: Wegen einer Stellwerkstörung endet dieser Zug heute in Hannover. Für die Weiterfahrt nutzen Sie bitte den Ersatzbus vor dem Haupteingang.",
    promptUz: "Yo‘lovchilar Gannoverdan keyin yo‘lni qanday davom ettirishadi?",
    options: [
      "Keyingi tezyurar poyezd bilan",
      "Metro orqali",
      "Bosh kirish oldidagi maxsus avtobus (Ersatzbus) bilan",
      "Safar ertangi kunga qoldiriladi",
    ],
    correctIndex: 2,
    explanationUz: "'nutzen Sie bitte den Ersatzbus vor dem Haupteingang' — bosh kirish oldidagi avtobusdan foydalaning.",
  },
  {
    id: "b1-h2",
    skill: "hoeren",
    level: "B1",
    topicId: "ish_oqish",
    audioTextDe:
      "In unserer Firma dürfen Mitarbeitende seit diesem Jahr zwei Tage pro Woche von zu Hause aus arbeiten, vorausgesetzt, sie nehmen montags an der gemeinsamen Teambesprechung im Büro teil.",
    promptUz: "Uydan ishlashga ruxsat olish uchun qanday shart qo‘yilgan?",
    options: [
      "Dushanba kungi ofis yig‘ilishida qatnashish",
      "Har kuni hisobot yozish",
      "Kamida 5 yil ishlagan bo‘lish",
      "Ish vaqtini 1 soatga uzaytirish",
    ],
    correctIndex: 0,
    explanationUz: "'vorausgesetzt, sie nehmen montags an der gemeinsamen Teambesprechung im Büro teil'.",
  },
  {
    id: "b1-h3",
    skill: "hoeren",
    level: "B1",
    topicId: "grammatika_boglovchi",
    audioTextDe:
      "Obwohl der Eintritt zum Open-Air-Konzert frei ist, muss man sich vorher online registrieren, weil die Besucherzahl aus Sicherheitsgründen begrenzt wurde.",
    promptUz: "Konsert bepul bo‘lsa-da, nega oldindan onlayn ro‘yxatdan o‘tish kerak?",
    options: [
      "Joy tanlash pullik bo‘lgani uchun",
      "Yomg‘ir yog‘ishi kutilayotgani uchun",
      "Konsert dasturi pochta orqali yuborilgani uchun",
      "Xavfsizlik sababli tashrif buyuruvchilar soni cheklangani uchun",
    ],
    correctIndex: 3,
    explanationUz: "'weil die Besucherzahl aus Sicherheitsgründen begrenzt wurde'.",
  },
  {
    id: "b1-l1",
    skill: "lesen",
    level: "B1",
    topicId: "ish_oqish",
    passageDe:
      "Immer mehr junge Menschen in Deutschland entscheiden sich für eine duale Ausbildung, weil sie dabei schon ab dem ersten Jahr ein festes Gehalt bekommen und gleichzeitig praktische Berufserfahrung im Betrieb sammeln.",
    promptUz: "Nima uchun ko‘plab yoshlar dual Ausbildung tizimini tanlamoqda?",
    options: [
      "Darslar faqat onlayn bo‘lgani uchun",
      "Birinchi yildan maosh olib, korxonada amaliy tajriba orttirgani uchun",
      "Imtihonsiz diplom berilgani uchun",
      "O‘qish atigi uch oy davom etgani uchun",
    ],
    correctIndex: 1,
    explanationUz: "'ein festes Gehalt bekommen und gleichzeitig praktische Berufserfahrung sammeln'.",
  },
  {
    id: "b1-l2",
    skill: "lesen",
    level: "B1",
    topicId: "xarid_kundalik",
    passageDe:
      "Reparatur-Cafés werden in vielen Städten immer beliebter: Ehrenamtliche Fachleute helfen Besucherinnen und Besuchern kostenlos dabei, defekte Haushaltsgeräte selbst zu reparieren, statt sie sofort wegzuwerfen.",
    promptUz: "Reparatur-Café larning asosiy maqsadi nima?",
    options: [
      "Yangi maishiy texnikalarni arzon sotish",
      "Faqat qahva va shirinlik sotish",
      "Buzilgan jihozlarni tashlab yubormasdan, birgalikda bepul tuzatish",
      "Eski jihozlarni qayta ishlash zavodiga topshirish",
    ],
    correctIndex: 2,
    explanationUz: "'defekte Haushaltsgeräte selbst zu reparieren, statt sie sofort wegzuwerfen'.",
  },
  {
    id: "b1-l3",
    skill: "lesen",
    level: "B1",
    topicId: "grammatika_boglovchi",
    passageDe:
      "Wer sein Monatsticket bis zum zehnten Werktag des Monats kündigt, erhält den Restbetrag zurück; andernfalls verlängert sich das Abonnement automatisch um einen weiteren Monat.",
    promptUz: "Agar oylik chipta 10-ish kunigacha bekor qilinmasa, nima sodir bo‘ladi?",
    options: [
      "Obuna avtomatik yana bir oyga uzayadi",
      "Chipta darhol bloklanadi",
      "Jarima yoziladi",
      "Pul to‘liq qaytariladi",
    ],
    correctIndex: 0,
    explanationUz: "'andernfalls verlängert sich das Abonnement automatisch um einen weiteren Monat'.",
  },

  /* ---------------------------------- B2 ---------------------------------- */
  {
    id: "b2-h1",
    skill: "hoeren",
    level: "B2",
    topicId: "ish_oqish",
    audioTextDe:
      "Laut einer aktuellen Arbeitsmarktstudie legen Bewerberinnen und Bewerber heute fast ebenso großen Wert auf flexible Arbeitszeiten und Weiterbildungsmöglichkeiten wie auf die Höhe des Einstiegsgehalts.",
    promptUz: "Tadqiqotga ko‘ra, nomzodlar boshlang‘ich maosh bilan bir qatorda nimani yuqori baholaydilar?",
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
    promptUz: "Mutaxassislar energiya sarfi 12% ga kamayganini qanday baholashmoqda?",
    options: [
      "Muammo to‘liq hal bo‘ldi deb hisoblashadi",
      "Natija bor, biroq uzoq muddatda bu choralar hali yetarli emas",
      "Raqamlar noto‘g‘ri hisoblangan deyishadi",
      "Kelasi yili choralarni to‘xtatishni taklif qilishadi",
    ],
    correctIndex: 1,
    explanationUz: "'Zwar ... gesenkt werden, dennoch reichen diese Maßnahmen langfristig noch nicht aus'.",
  },
  {
    id: "b2-h3",
    skill: "hoeren",
    level: "B2",
    topicId: "sogliq_uchrashuv",
    audioTextDe:
      "Schlafmediziner weisen darauf hin, dass nicht allein die Schlafdauer entscheidend ist, sondern vor allem ein regelmäßiger Schlafrhythmus die Konzentrationsfähigkeit spürbar verbessert.",
    promptUz: "Shifokorlarning ta’kidlashicha, diqqatni jamlashga eng ko‘p nima ijobiy ta’sir qiladi?",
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
    promptUz: "Matnga ko‘ra, auditoriyadagi jonli seminarlar nima uchun o‘rnini bosib bo‘lmas hisoblanadi?",
    options: [
      "Tanqidiy muhokama va jonli fikr almashish uchun",
      "Imtihonlarni tezroq topshirish uchun",
      "Texnik xarajatlarni kamaytirish uchun",
      "Davomatni tekshirish oson bo‘lgani uchun",
    ],
    correctIndex: 0,
    explanationUz: "'bleibt das Präsenzseminar für kritische Diskussionen unverzichtbar'.",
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
    explanationUz: "'Je früher ... einbeziehen, desto höher fällt ... die spätere Akzeptanz aus'.",
  },
  {
    id: "b2-l3",
    skill: "lesen",
    level: "B2",
    topicId: "xarid_kundalik",
    passageDe:
      "Verbraucherzentralen raten dazu, bei kostenlosen Probeabonnements unmittelbar nach der Anmeldung die Kündigungsfrist im Kalender zu notieren, da sich zahlreiche Verträge nach Ablauf der Testphase stillschweigend in kostenpflichtige Jahresverträge umwandeln.",
    promptUz: "Bepul sinov obunalarida nimadan ehtiyot bo‘lish tavsiya etiladi?",
    options: [
      "Parolni tez-tez almashtirishdan",
      "Sinov muddati tugagach shartnoma avtomatik pullik yillik obunaga aylanib ketishidan",
      "Xizmat sifati pasayib ketishidan",
      "Reklama xatlari kelishidan",
    ],
    correctIndex: 1,
    explanationUz: "'da sich zahlreiche Verträge ... stillschweigend in kostenpflichtige Jahresverträge umwandeln'.",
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

  if (params.activeSkills.includes("schreiben") && typeof params.schreibenScore === "number") {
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

  if (params.activeSkills.includes("sprechen") && typeof params.sprechenScore === "number") {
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
