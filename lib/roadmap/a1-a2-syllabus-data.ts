export interface CefrSyllabusModuleDetail {
  code: string;
  level: "A1" | "A2";
  titleDe: string;
  titleUz: string;
  hours: string;
  nutqVazifalariUz: string;
  leksikaKeywords: string[];
  grammatikaUz: string;
  amaliyIshUz: string;
  culturalTipUz?: string;
  audioExampleDe: string;
  audioExampleUz: string;
  linkedLessonId: string;
  canDoChecksUz: string[];
}

export interface CefrFehlerItem {
  id: string;
  level: "A1" | "A2";
  checkpointLabel: string;
  wrongDe: string;
  correctDe: string;
  reasonUz: string;
}

export const A1_SYLLABUS_DETAILS: CefrSyllabusModuleDetail[] = [
  {
    code: "A1.1",
    level: "A1",
    titleDe: "Sich vorstellen",
    titleUz: "O‘zini tanishtirish",
    hours: "8 soat",
    nutqVazifalariUz:
      "O‘zi haqida ma’lumot berish va so‘rash; formani to‘ldirish (ism, manzil, telefon, e-mail); oddiy tanishuv dialogi.",
    leksikaKeywords: [
      "Familienname",
      "Adresse",
      "Straße",
      "Hausnummer",
      "PLZ",
      "Wohnort",
      "Nationalität",
      "Hobby",
    ],
    grammatikaUz:
      "Hozirgi zamon (Präsens): sein, haben, heißen, kommen, wohnen, sprechen; shaxs olmoshlari; W-savollar va Ja/Nein-savol; fe’l 2-o‘rinda.",
    amaliyIshUz: "Anketa to‘ldirish; 5–6 jumlali «Das bin ich» matni; diktant.",
    audioExampleDe: "Mein Familienname ist Karimov und meine Postleitzahl ist 100000.",
    audioExampleUz: "Familiyam Karimov va pochta indeksim 100000.",
    linkedLessonId: "a1-u1-l1",
    canDoChecksUz: [
      "Anketada ism, manzil (Straße, Hausnummer, PLZ) va telefonni to‘g‘ri yoza olaman.",
      "«Das bin ich» mavzusida 5–6 jumlali tanishtiruv ayta olaman.",
    ],
  },
  {
    code: "A1.2",
    level: "A1",
    titleDe: "Familie und Freunde",
    titleUz: "Oila va do‘stlar",
    hours: "8 soat",
    nutqVazifalariUz:
      "Oilasi va yaqinlarini tasvirlash; yosh va munosabatlar haqida gapirish; oila rasmini izohlash.",
    leksikaKeywords: [
      "Mutter",
      "Vater",
      "Bruder",
      "Schwester",
      "Oma",
      "Opa",
      "verheiratet",
      "ledig",
    ],
    grammatikaUz:
      "Egalik olmoshlari (mein, dein, sein, ihr, unser) — Nominativ; haben; ko‘plik shakllari (-e, -er, -n, -s, Umlaut).",
    amaliyIshUz: "«Meine Familie» — oila daraxti va 6–8 jumlali matn; juftlikda intervyu.",
    audioExampleDe: "Meine Eltern sind verheiratet, aber mein Bruder ist noch ledig.",
    audioExampleUz: "Ota-onam turmush qurishgan, lekin akam hali bo‘ydoq.",
    linkedLessonId: "a1-u2-l1",
    canDoChecksUz: [
      "Oila a’zolarim haqida mein/meine va haben bilan 6–8 jumla tuza olaman.",
      "100 dan 1000 gacha bo‘lgan yillar va sonlarni ayta olaman.",
    ],
  },
  {
    code: "A1.3",
    level: "A1",
    titleDe: "Beruf und Arbeit",
    titleUz: "Kasb va ish",
    hours: "8 soat",
    nutqVazifalariUz:
      "Kasbi va ish joyi haqida gapirish; boshqa odamlarning kasbini so‘rash; ish kunini umumiy tasvirlash.",
    leksikaKeywords: [
      "Lehrer/in",
      "Arzt/Ärztin",
      "Student/in",
      "Ingenieur/in",
      "Firma",
      "Büro",
      "Kollege",
      "verdienen",
    ],
    grammatikaUz:
      "Kasb nomlarida -in qo‘shimchasi; inkor: nicht va kein; kasbda artiklsiz ifoda (Ich bin Lehrer); Ja/Nein-savolga inkor javob.",
    amaliyIshUz: "Vizitka va qisqa tanishuv e-maili; «Beruf raten» o‘yini.",
    audioExampleDe: "Ich arbeite als Ingenieur bei einer Firma im Büro.",
    audioExampleUz: "Men bir firmada ofisda muhandis bo‘lib ishlayman.",
    linkedLessonId: "a1-u3-l1",
    canDoChecksUz: [
      "Kasbni artiklsiz ayta olaman («Ich bin Studentin / Lehrer») va -in shaklini qo‘llay olaman.",
      "nicht va kein inkorlarini to‘g‘ri ajrata olaman.",
    ],
  },
  {
    code: "A1.4",
    level: "A1",
    titleDe: "Uhrzeit, Tage und Termine",
    titleUz: "Soat, kunlar va uchrashuvlar",
    hours: "8 soat",
    nutqVazifalariUz:
      "Soatni rasmiy va norasmiy aytish; hafta kunlari va oylar; uchrashuv belgilash, kechikish haqida xabar berish.",
    leksikaKeywords: [
      "Wochentage",
      "Monate",
      "Viertel nach",
      "halb",
      "Viertel vor",
      "Termin",
      "pünktlich",
      "spät",
    ],
    grammatikaUz:
      "Vaqt predloglari: um, am, im, von … bis, ab; tartib sonlar (der erste, der zweite …); Zeit–Ort tartibi.",
    amaliyIshUz: "O‘quv jadvali va haftalik rejani yozish; telefon orqali uchrashuv kelishish.",
    culturalTipUz:
      "DACH madaniyati: Germaniyada 5 daqiqa ham kechikish «kechikish» hisoblanadi — albatta oldindan SMS/qo‘ng‘iroq bilan xabar bering.",
    audioExampleDe: "Unser Termin ist am Montag um Viertel nach neun.",
    audioExampleUz: "Uchrashuvimiz dushanba kuni soat 09:15 da.",
    linkedLessonId: "a1-u4-l1",
    canDoChecksUz: [
      "Vaqtni «um», kunni «am», oyni «im» bilan to‘g‘ri bog‘lay olaman.",
      "Uchrashuv belgilab, kechikish haqida qisqa xabar yoza olaman.",
    ],
  },
  {
    code: "A1.5",
    level: "A1",
    titleDe: "Mein Tag",
    titleUz: "Mening kunim",
    hours: "8 soat",
    nutqVazifalariUz:
      "Kundalik tartibni tasvirlash; odatlar va chastotani ifodalash; boshqalarning kun tartibi haqida so‘rash.",
    leksikaKeywords: [
      "aufstehen",
      "frühstücken",
      "kochen",
      "einkaufen",
      "immer",
      "oft",
      "manchmal",
      "nie",
    ],
    grammatikaUz:
      "Ajraluvchi fe’llar (aufstehen → Ich stehe um 7 Uhr auf); unli o‘zgaradigan fe’llar (schlafen, fahren, lesen, sehen, essen); fe’l 2-o‘rinda.",
    amaliyIshUz: "«Ein Tag in meinem Leben» (8–10 jumla); kunlik dialoglarni tinglash.",
    audioExampleDe: "Ich stehe um sieben Uhr auf und kaufe abends frisch ein.",
    audioExampleUz: "Men soat 7 da uyg‘onaman va kechqurun yangi mahsulot xarid qilaman.",
    linkedLessonId: "a1-u5-l1",
    canDoChecksUz: [
      "aufstehen, einkaufen kabi ajraluvchi fe’llarda old qo‘shimchani gap oxiriga qo‘ya olaman.",
      "«Ein Tag in meinem Leben» haqida 8–10 jumla yozib bera olaman.",
    ],
  },
  {
    code: "A1.6",
    level: "A1",
    titleDe: "Essen und Trinken",
    titleUz: "Ovqat va ichimliklar",
    hours: "8 soat",
    nutqVazifalariUz:
      "Ovqatlarni nomlash; didini bildirish; restoran yoki kafeda buyurtma berish; taom narxini so‘rash.",
    leksikaKeywords: [
      "Lebensmittel",
      "Getränke",
      "Speisekarte",
      "bestellen",
      "Rechnung",
      "Trinkgeld",
      "ein Kilo",
      "eine Flasche",
    ],
    grammatikaUz:
      "Akkusativ (der → den; ein → einen); bestimmt/unbestimmt va kein/keine; möchten, mögen, nehmen; Ich hätte gern …",
    amaliyIshUz: "Restoran dialogi (rol o‘yini); ovqat menyusi; haftalik xarid ro‘yxati.",
    audioExampleDe: "Ich hätte gern einen Salat und eine Flasche Mineralwasser, bitte.",
    audioExampleUz: "Menga bitta salat va bir shisha mineral suv bering, iltimos.",
    linkedLessonId: "a1-u6-l1",
    canDoChecksUz: [
      "Buyurtmada «der» ni Akkusativga («einen Kaffee / den Salat») o‘zgartira olaman.",
      "Restoranda hisob so‘rab («Die Rechnung, bitte!»), to‘lov qila olaman.",
    ],
  },
  {
    code: "A1.7",
    level: "A1",
    titleDe: "Einkaufen und Kleidung",
    titleUz: "Xarid va kiyim",
    hours: "8 soat",
    nutqVazifalariUz:
      "Do‘konda so‘rash va tanlash; narxni muhokama qilish; kiyim rangi va o‘lchamini aytish.",
    leksikaKeywords: [
      "Hose",
      "Jacke",
      "Hemd",
      "Schuhe",
      "Größe",
      "billig",
      "teuer",
      "anprobieren",
    ],
    grammatikaUz:
      "Akkusativ (davomi); olmoshlar ihn, sie, es; dieser/diese/dieses; predikativ sifat; welch-?; 1000+ sonlar.",
    amaliyIshUz: "Onlayn do‘kon sahifasini o‘qish; «Verkäufer–Kunde» rol o‘yini.",
    audioExampleDe: "Diese blaue Jacke gefällt mir. Kann ich sie kurz anprobieren?",
    audioExampleUz: "Bu ko‘k kurtka menga yoqdi. Uni kiyib ko‘rsam bo‘ladimi?",
    linkedLessonId: "a1-u7-l1",
    canDoChecksUz: [
      "«ihn, sie, es» olmoshlarini otning jinsiga qarab Akkusativda qo‘llay olaman.",
      "Do‘konda o‘lcham so‘rab kiyib ko‘rishga ruxsat so‘ray olaman.",
    ],
  },
  {
    code: "A1.8",
    level: "A1",
    titleDe: "Wohnen",
    titleUz: "Turar joy",
    hours: "8 soat",
    nutqVazifalariUz:
      "Uyi va xonalarini tasvirlash; e’lonni o‘qish; mebel va uskunalar haqida gapirish; ijaraga uy so‘rash.",
    leksikaKeywords: [
      "Wohnung",
      "Küche",
      "Bad",
      "Balkon",
      "Möbel",
      "Miete",
      "Nebenkosten",
      "Vermieter",
    ],
    grammatikaUz:
      "Es gibt + Akkusativ; joylashuv predloglari (in, auf, unter, neben, vor, hinter, zwischen) — «Wo?» savoliga Dativ.",
    amaliyIshUz:
      "Uyi rejasini tasvirlash; kvartira e’lonini tahlil qilish; «Ich interessiere mich für die Wohnung» xati.",
    audioExampleDe: "In meinem Zimmer gibt es einen Schreibtisch neben dem Fenster.",
    audioExampleUz: "Xonamda deraza yonida yozuv stoli bor.",
    linkedLessonId: "a1-u8-l1",
    canDoChecksUz: [
      "«Es gibt einen Balkon» kabi Akkusativli tasvir gaplarini tuza olaman.",
      "«Wo?» savoliga in/auf/neben + Dativ bilan javob bera olaman.",
    ],
  },
  {
    code: "A1.9",
    level: "A1",
    titleDe: "In der Stadt unterwegs",
    titleUz: "Shaharda yo‘l topish",
    hours: "8 soat",
    nutqVazifalariUz:
      "Yo‘l so‘rash va yo‘l-yoʻriq berish; jamoat transportidan foydalanish; chipta xarid qilish.",
    leksikaKeywords: [
      "Bahnhof",
      "Apotheke",
      "Rathaus",
      "Fahrkarte",
      "Haltestelle",
      "geradeaus",
      "links",
      "Ampel",
    ],
    grammatikaUz:
      "Dativ predloglari: mit, bei, nach, von, zu, aus, seit; zum/zur/im/am qisqarishlar; Imperativ (Gehen Sie! Fahr!).",
    amaliyIshUz: "Xarita asosida yo‘l tasvirlash; stansiyadagi dialog va e’lonlarni tinglash.",
    audioExampleDe: "Gehen Sie geradeaus bis zur Ampel und fahren Sie dann mit der U-Bahn.",
    audioExampleUz: "Svetoforgacha to‘g‘riga yuring va keyin metroda boring.",
    linkedLessonId: "a1-u9-l1",
    canDoChecksUz: [
      "mit dem Bus, zur Apotheke, zum Bahnhof kabi Dativ birikmalarini to‘g‘ri ishlata olaman.",
      "Shaharda yo‘l so‘rab, «links / rechts / geradeaus» ko‘rsatmalarini tushuna olaman.",
    ],
  },
  {
    code: "A1.10",
    level: "A1",
    titleDe: "Freizeit und Hobbys",
    titleUz: "Bo‘sh vaqt va hobbilar",
    hours: "8 soat",
    nutqVazifalariUz:
      "Qiziqishlarini aytish; uchrashuvga taklif qilish, qabul qilish va rad etish; rejalar tuzish.",
    leksikaKeywords: [
      "Sport",
      "Kino",
      "Reisen",
      "Fußball",
      "gern",
      "lieber",
      "am liebsten",
      "Lust haben",
    ],
    grammatikaUz:
      "Modal fe’llar: können, wollen, müssen, dürfen; gap ramkasi (Satzklammer); taklif (Wollen wir…? Hast du Lust…?); gern/lieber/am liebsten.",
    amaliyIshUz: "WhatsApp xabari: taklif va javob; «Mein Traumwochenende» kichik taqdimoti.",
    audioExampleDe: "Hast du am Samstag Lust? Wollen wir zusammen ins Kino gehen?",
    audioExampleUz: "Shanba kuni xohishing bormi? Birga kinoga boramizmi?",
    linkedLessonId: "a1-u10-l1",
    canDoChecksUz: [
      "können, wollen, müssen, dürfen bilan Satzklammer (asosiy fe’l oxirida) gaplar tuza olaman.",
      "Do‘stimga uchrashuv taklif qila olaman yoki muloyim rad eta olaman.",
    ],
  },
  {
    code: "A1.11",
    level: "A1",
    titleDe: "Gesundheit und Körper",
    titleUz: "Salomatlik va tana",
    hours: "8 soat",
    nutqVazifalariUz:
      "Shifokorga murojaat qilish; shikoyatni aytish; tavsiyalarni tushunish; qabulga yozilish.",
    leksikaKeywords: [
      "Kopfschmerzen",
      "Husten",
      "Fieber",
      "Erkältung",
      "Arzt",
      "Apotheke",
      "Tablette",
      "Krankenschein",
    ],
    grammatikaUz:
      "Modal fe’llar: sollen, müssen; buyruq (Trinken Sie viel Wasser!); Dativ olmoshlari (mir, dir — Wie geht es dir?); weh tun.",
    amaliyIshUz: "Shifokor qabulidagi rol o‘yini; dori yo‘riqnomasini o‘qish; «Gesunder Tag» plakati.",
    audioExampleDe: "Mein Hals tut mir weh. Der Arzt sagt, ich soll viel Tee trinken.",
    audioExampleUz: "Tomog‘im og‘riyapti. Shifokor ko‘p choy ichishim kerakligini aytdi.",
    linkedLessonId: "a1-u10-l2",
    canDoChecksUz: [
      "Qayerim og‘riyotganini («Mein Kopf tut weh / Ich habe Fieber») ayta olaman.",
      "Shifokor tavsiyalarini («Sie müssen / sollen ...») tushuna olaman.",
    ],
  },
  {
    code: "A1.12",
    level: "A1",
    titleDe: "Wochenende, Wetter und Urlaub",
    titleUz: "Dam olish, ob-havo va ta’til",
    hours: "8 soat",
    nutqVazifalariUz:
      "Ob-havo haqida gapirish; o‘tgan dam olish kunlarini hikoya qilish; ochiq xat (Postkarte) yozish; tabriklash.",
    leksikaKeywords: [
      "Sonne",
      "Regen",
      "Schnee",
      "Wind",
      "Urlaub",
      "Reise",
      "Geburtstag",
      "Glückwunschformeln",
    ],
    grammatikaUz:
      "Perfekt — kirish: haben/sein + Partizip II (gemacht, gespielt, gegangen, gefahren); Präteritum: war, hatte.",
    amaliyIshUz: "Ochiq xat/SMS yozish (30–40 so‘z); «Mein letztes Wochenende» hikoyasi.",
    audioExampleDe: "Am Wochenende war das Wetter schön und wir sind in die Berge gefahren.",
    audioExampleUz: "Dam olish kuni ob-havo chiroyli edi va biz tog‘larga bordik.",
    linkedLessonId: "a1-u10-l3",
    canDoChecksUz: [
      "O‘tgan dam olish kunim haqida Perfekt (habe gemacht / bin gefahren) va war/hatte bilan gapira olaman.",
      "30–40 so‘zli oddiy Postkarte yoki tabrik xabarini yoza olaman.",
    ],
  },
  {
    code: "A1.R",
    level: "A1",
    titleDe: "Wiederholung und Prüfungsvorbereitung (A1)",
    titleUz: "Takrorlash va Start Deutsch 1 imtihoniga tayyorgarlik",
    hours: "10 soat",
    nutqVazifalariUz:
      "Barcha 4 ko‘nikma bo‘yicha (Hören, Lesen, Schreiben, Sprechen) imtihon formatida mashq qilish.",
    leksikaKeywords: [
      "650–800 so‘z",
      "Start Deutsch 1",
      "ÖSD A1",
      "telc A1",
      "Formular",
      "Brief",
    ],
    grammatikaUz:
      "A1 grammatika xaritasini takrorlash: Präsens, Akkusativ, modal fe’llar, ajraluvchi fe’llar, inkor, Perfekt tanishtiruv.",
    amaliyIshUz:
      "To‘liq mock-test; yozma forma va xat tekshirish; og‘zaki: o‘zini tanishtirish, savol-javob, iltimos.",
    audioExampleDe: "Könnten Sie mir bitte helfen? Ich habe eine Frage zum Formular.",
    audioExampleUz: "Menga yordam bera olasizmi, iltimos? Blank bo‘yicha savolim bor edi.",
    linkedLessonId: "a1-u10-l5",
    canDoChecksUz: [
      "Goethe Start Deutsch 1 formatidagi tinglash va o‘qish topshiriqlarini yecha olaman.",
      "30 so‘zli rasmiy/norasmiy qisqa xat va imtihon blankini xatosiz to‘ldira olaman.",
    ],
  },
];

export const A2_SYLLABUS_DETAILS: CefrSyllabusModuleDetail[] = [
  {
    code: "A2.1",
    level: "A2",
    titleDe: "Vergangenes erzählen",
    titleUz: "O‘tmishni hikoya qilish",
    hours: "9 soat",
    nutqVazifalariUz:
      "Kecha va o‘tgan haftada nima bo‘lganini hikoya qilish; hayotidagi muhim voqealarni aytish; qisqa tarjimai hol.",
    leksikaKeywords: [
      "Lebenslauf",
      "geboren",
      "aufwachsen",
      "umziehen",
      "heiraten",
      "vor zwei Jahren",
      "damals",
    ],
    grammatikaUz:
      "Perfekt (haben/sein; tartibsiz va ajraluvchi/ajralmas fe’llarning Partizip II); Präteritum: sein, haben, modal fe’llar; vor, seit, als.",
    amaliyIshUz: "«Mein Leben in Stichpunkten» → yaxlit matn; rasmli kartochkalar bilan hikoya.",
    audioExampleDe: "Als ich zehn Jahre alt war, sind wir nach Taschkent umgezogen.",
    audioExampleUz: "O‘n yoshga to‘lganimda biz Toshkentga ko‘chib o‘tganmiz.",
    linkedLessonId: "a2-u3-l1",
    canDoChecksUz: [
      "Hayotim voqealarini Perfekt (haben/sein) va Präteritum (war, hatte, konnte) bilan bog‘lab ayta olaman.",
      "vor (avval), seit (beri) va als (paytida) vaqt so‘zlarini to‘g‘ri qo‘llay olaman.",
    ],
  },
  {
    code: "A2.2",
    level: "A2",
    titleDe: "Wohnen und Nachbarschaft",
    titleUz: "Turar joy va qo‘shnichilik",
    hours: "9 soat",
    nutqVazifalariUz:
      "Uy qidirish, tavsiflash va ijara masalalarini kelishish; qo‘shni bilan muammoni hal qilish; shikoyat xati.",
    leksikaKeywords: [
      "Wohnungssuche",
      "Mietvertrag",
      "Kaution",
      "Hausordnung",
      "Lärm",
      "Reparatur",
    ],
    grammatikaUz:
      "Wechselpräpositionen: Wohin? (Akkusativ) va Wo? (Dativ); stellen/stehen, legen/liegen, hängen; weil, dass, denn farqi.",
    amaliyIshUz: "Rasmiy shikoyat e-maili; uy tanlash bo‘yicha muzokara dialogi.",
    audioExampleDe: "Ich stelle den Tisch ans Fenster, denn dort steht er viel besser.",
    audioExampleUz: "Stolni deraza yoniga qo‘yyapman, chunki u yerda u ancha yaxshi turadi.",
    linkedLessonId: "a2-u2-l1",
    canDoChecksUz: [
      "Wohin? (Akkusativ: stelle auf den Tisch) va Wo? (Dativ: steht auf dem Tisch) ni ajrata olaman.",
      "weil (fe’l oxirida) va denn (fe’l 2-o‘rinda) farqini to‘g‘ri qo‘llay olaman.",
    ],
  },
  {
    code: "A2.3",
    level: "A2",
    titleDe: "Beruf, Bewerbung und Arbeitswelt",
    titleUz: "Kasb, ishga ariza va mehnat dunyosi",
    hours: "9 soat",
    nutqVazifalariUz:
      "Ishga ariza yozish; intervyuda o‘zini tanishtirish; ish sharoitlarini muhokama qilish; ish uchun xabar yozish.",
    leksikaKeywords: [
      "Stellenanzeige",
      "Bewerbung",
      "Lebenslauf",
      "Vorstellungsgespräch",
      "Gehalt",
      "Vertrag",
      "Überstunden",
    ],
    grammatikaUz:
      "Qaramoq gaplar: dass, wenn, ob; Präteritum modal fe’llar; Dativ shaxs olmoshlari (mir, dir, ihm, ihr, uns, euch, ihnen).",
    amaliyIshUz: "Motivatsion xat (Anschreiben) + Lebenslauf; intervyu rol o‘yini.",
    audioExampleDe: "Ich möchte fragen, ob Sie mir den Arbeitsvertrag zusenden könnten.",
    audioExampleUz: "Mehnat shartnomasini menga yubora olasizmi, deb so‘ramoqchi edim.",
    linkedLessonId: "a2-u1-l1",
    canDoChecksUz: [
      "dass, wenn va ob bilan to‘g‘ri ergash gap (fe’l oxirida) tuza olaman.",
      "Ish suhbatida tajribam va shartlar haqida gapira olaman.",
    ],
  },
  {
    code: "A2.4",
    level: "A2",
    titleDe: "Gesundheit und gesunde Lebensweise",
    titleUz: "Salomatlik va sog‘lom turmush",
    hours: "9 soat",
    nutqVazifalariUz:
      "Salomatlik, ovqatlanish va sport haqida suhbatlashish; maslahat berish; shifokor qabulida batafsil gapirish.",
    leksikaKeywords: [
      "Ernährung",
      "Fitness",
      "Schlaf",
      "Stress",
      "Allergie",
      "Medikamente",
      "Krankenversicherung",
    ],
    grammatikaUz:
      "Qaytim fe’llar (sich waschen, sich freuen, sich fühlen); maslahat: sollte, könnte (Konjunktiv II — kirish); wenn-Sätze; Komparativ.",
    amaliyIshUz: "«Gesund leben» bo‘yicha matn va ogʻzaki mini-debat; sog‘lom turmush anketasi.",
    audioExampleDe: "Wenn du oft Stress hast, solltest du dich abends besser entspannen.",
    audioExampleUz: "Agar tez-tez stressga tushsang, kechqurun yaxshiroq dam olishing kerak.",
    linkedLessonId: "a2-u1-l2",
    canDoChecksUz: [
      "sich fühlen, sich entspannen kabi qaytim fe’llarni (mich/dich/sich) to‘g‘ri ishlata olaman.",
      "sollte va könnte bilan muloyim maslahat bera olaman.",
    ],
  },
  {
    code: "A2.5",
    level: "A2",
    titleDe: "Aussehen, Kleidung und Mode",
    titleUz: "Tashqi ko‘rinish, kiyim va moda",
    hours: "9 soat",
    nutqVazifalariUz:
      "Shaxslarni tasvirlash; taqqoslash; sovg‘a yoki kiyimni tanlash; mahsulotni onlayn sotib olish.",
    leksikaKeywords: [
      "Aussehen",
      "schlank",
      "Bart",
      "ehrlich",
      "Mode",
      "online bestellen",
      "Umtausch",
    ],
    grammatikaUz:
      "Sifat tuslanishi (Nominativ, Akkusativ, Dativ): bilgili/noaniq artikl bilan; Komparativ va Superlativ (schneller als, am schnellsten); so … wie.",
    amaliyIshUz: "Shaxs tasvirlash va «kim ekanini toping»; mahsulot sharhi (Bewertung) yozish.",
    audioExampleDe: "Der neue Mantel ist wärmer als die alte Jacke und passt am besten.",
    audioExampleUz: "Yangi palto eski kurtkadan issiqroq va hammasi dan ham yaxshi yarashdi.",
    linkedLessonId: "a2-u3-l2",
    canDoChecksUz: [
      "Sifat tuslanishi (ein neuer Mantel / einen neuen Mantel) ni qo‘llay olaman.",
      "Komparativ (als) va so … wie bilan ikkita narsani taqqoslay olaman.",
    ],
  },
  {
    code: "A2.6",
    level: "A2",
    titleDe: "Reisen und Verkehr",
    titleUz: "Sayohat va transport",
    hours: "9 soat",
    nutqVazifalariUz:
      "Sayohatni rejalashtirish; mehmonxona va chipta band qilish; shikoyat qilish; sayohat xotiralarini aytish.",
    leksikaKeywords: [
      "Flug",
      "Gepäck",
      "Verspätung",
      "Hotel buchen",
      "Reservierung",
      "Sehenswürdigkeiten",
      "Zoll",
    ],
    grammatikaUz:
      "Fe’l + predlog (warten auf, sich freuen auf/über, fragen nach); da(r)- olmosh-ravishlar (darauf, damit); deshalb, trotzdem, obwohl.",
    amaliyIshUz: "Mehmonxona bilan yozishma; «Traumreise» taqdimoti; e’lonlarni tinglash.",
    audioExampleDe: "Obwohl der Zug Verspätung hatte, haben wir uns sehr auf den Urlaub gefreut.",
    audioExampleUz: "Garchi poyezd kechikkan bo‘lsa ham, biz ta’tildan juda xursand edik.",
    linkedLessonId: "a2-u1-l2",
    canDoChecksUz: [
      "deshalb, trotzdem (asosiy gap tartibi) va obwohl (ergash gap tartibi) ni adashtirmayman.",
      "warten auf, sich freuen auf/über + darauf iboralarini ishlata olaman.",
    ],
  },
  {
    code: "A2.7",
    level: "A2",
    titleDe: "Stadt, Land und Umwelt",
    titleUz: "Shahar, qishloq va atrof-muhit",
    hours: "9 soat",
    nutqVazifalariUz:
      "Yashash joylarini taqqoslash; atrof-muhit muammolari haqida fikr bildirish; kundalik ekologik odatlar.",
    leksikaKeywords: [
      "Stadtleben",
      "Landleben",
      "Müll trennen",
      "Recycling",
      "Klima",
      "Energie sparen",
      "Verkehrsmittel",
    ],
    grammatikaUz:
      "Ehtimol va taxmin: wahrscheinlich, vielleicht, bestimmt; Futur I; fikr bildirish: Ich finde, dass …; Meiner Meinung nach …; Genitiv kirish.",
    amaliyIshUz: "Forum-Beitrag yozish; «Stadt oder Land?» — juftlikda muhokama.",
    audioExampleDe: "Meiner Meinung nach sollten mehr Menschen öffentliche Verkehrsmittel nutzen.",
    audioExampleUz: "Mening fikrimcha, ko‘proq odamlar jamoat transportidan foydalanishi kerak.",
    linkedLessonId: "a2-u4-l1",
    canDoChecksUz: [
      "Shahar va qishloq hayotining ustunlik hamda kamchiliklarini solishtira olaman.",
      "«Meiner Meinung nach …» va «Ich finde, dass …» bilan o‘z fikrimni bildira olaman.",
    ],
  },
  {
    code: "A2.8",
    level: "A2",
    titleDe: "Feste, Traditionen und Einladungen",
    titleUz: "Bayramlar, an’analar va takliflar",
    hours: "9 soat",
    nutqVazifalariUz:
      "Bayramlarni tasvirlash; Navro‘z va nemis bayramlarini taqqoslash; taklif va javob yozish; sovg‘a tanlash.",
    leksikaKeywords: [
      "Geburtstag",
      "Hochzeit",
      "Weihnachten",
      "Ostern",
      "Nawruz",
      "Einladung",
      "Tradition",
    ],
    grammatikaUz:
      "wenn (takroriy/hozirgi) va als (o‘tmishdagi bir martalik voqea); Konjunktiv II: istak va iltimos; Ordinalzahlen va sana.",
    amaliyIshUz: "Taklifnoma va javob xati; madaniyatlararo taqqos: «Bei uns in Usbekistan …».",
    culturalTipUz:
      "Madaniy kompetensiya: Germaniyada tug‘ilgan kunga taklif qilinganda mezbon oldindan taklifnoma beradi; sovg‘a sifatida gul yoki kichik esdalik olib borish odobli.",
    audioExampleDe: "Bei uns in Usbekistan feiern wir am 21. März traditionell Nawruz.",
    audioExampleUz: "Bizda O‘zbekistonda 21-mart kuni an’anaviy tarzda Navro‘z nishonlanadi.",
    linkedLessonId: "a2-u4-l2",
    canDoChecksUz: [
      "O‘tmishdagi bir martalik voqeada «als», takroriy/shart holatda «wenn» ishlata olaman.",
      "Navro‘z va DACH bayramlarini nemischa solishtirib gapira olaman.",
    ],
  },
  {
    code: "A2.9",
    level: "A2",
    titleDe: "Medien und Technik",
    titleUz: "Ommaviy axborot vositalari va texnologiya",
    hours: "9 soat",
    nutqVazifalariUz:
      "Internet, ijtimoiy tarmoq va texnologiya haqida gapirish; xabar yozish; media odatlarini muhokama qilish.",
    leksikaKeywords: [
      "Smartphone",
      "soziale Medien",
      "Nachrichten",
      "Werbung",
      "Passwort",
      "Datenschutz",
      "streamen",
      "herunterladen",
    ],
    grammatikaUz:
      "Bilvosita savollar: ob, wo, wann …; fe’l + predlog (sich interessieren für, sich ärgern über); infinitiv + zu; wofür/worüber.",
    amaliyIshUz: "Forum yozuvi: «Handy im Unterricht — ja oder nein?»; radio xabarini tinglash.",
    audioExampleDe: "Ich interessiere mich dafür, wie man ein sicheres Passwort wählt.",
    audioExampleUz: "Xavfsiz parolni qanday tanlashga qiziqaman.",
    linkedLessonId: "a2-u5-l1",
    canDoChecksUz: [
      "Bilvosita savollarni («Weißt du, ob ... / wann ...?») to‘g‘ri tuza olaman.",
      "«Handy im Unterricht» mavzusida dalilli forum fikrini yoza olaman.",
    ],
  },
  {
    code: "A2.10",
    level: "A2",
    titleDe: "Schule, Studium und Weiterbildung",
    titleUz: "Maktab, oliy ta’lim va kasbiy rivojlanish",
    hours: "9 soat",
    nutqVazifalariUz:
      "Ta’lim tizimlarini tasvirlash; o‘qish va kurslar haqida gapirish; maqsadlarni ifodalash; kursga yozilish.",
    leksikaKeywords: [
      "Schulsystem",
      "Prüfung",
      "Note",
      "Studium",
      "Lernstrategie",
      "Stipendium",
      "Abschluss",
    ],
    grammatikaUz:
      "damit va um … zu (maqsad); während, bevor, nachdem (kirish); fe’l + Dativ (helfen, gefallen, gehören).",
    amaliyIshUz: "Kursga yozilish xati; «Mein Lernplan» — maqsadlar va qadamlar.",
    audioExampleDe: "Ich lerne jeden Tag, um die Prüfung mit einer guten Note zu bestehen.",
    audioExampleUz: "Imtihondan yaxshi baho bilan o‘tish uchun har kuni o‘rganyapman.",
    linkedLessonId: "a2-u5-l2",
    canDoChecksUz: [
      "Maqsadni «um ... zu + Infinitiv» va «damit» bilan farqlab qo‘llay olaman.",
      "helfen, gefallen, gehören fe’llaridan keyin Dativ ishlata olaman.",
    ],
  },
  {
    code: "A2.11",
    level: "A2",
    titleDe: "Dienstleistungen und Behörden",
    titleUz: "Xizmatlar va rasmiy idoralar",
    hours: "9 soat",
    nutqVazifalariUz:
      "Postxona, bank, ma’muriyat va xizmat ko‘rsatish joylarida muomala; telefonda gaplashish; murojaat yozish.",
    leksikaKeywords: [
      "Post",
      "Bank",
      "Amt",
      "Formular",
      "Antrag",
      "Anmeldung",
      "Reklamation",
      "Rückerstattung",
    ],
    grammatikaUz:
      "Rasmiy iltimos (Konjunktiv II: Könnten Sie …? Würden Sie …?); Dativ va Akkusativ olmoshlari bir gapda; Passiv tanishtiruv (wird geliefert).",
    amaliyIshUz: "Formani to‘ldirish; telefondagi rol o‘yini; rasmiy e-mail (qaytarish/shikoyat).",
    audioExampleDe: "Könnten Sie mir bitte sagen, wann mein Antrag bearbeitet wird?",
    audioExampleUz: "Arizam qachon ko‘rib chiqilishini ayta olasizmi, iltimos?",
    linkedLessonId: "a2-u6-l1",
    canDoChecksUz: [
      "Idorada va bankda «Könnten Sie / Würden Sie ...?» bilan rasmiy iltimos qila olaman.",
      "Reklamation yoki qaytarish bo‘yicha rasmiy elektron xat yoza olaman.",
    ],
  },
  {
    code: "A2.12",
    level: "A2",
    titleDe: "Zukunft, Pläne und Träume",
    titleUz: "Kelajak, rejalar va orzular",
    hours: "9 soat",
    nutqVazifalariUz:
      "Rejalarni va orzularni ifodalash; bashorat qilish; imkoniyatlarni muhokama qilish; motivatsion xat.",
    leksikaKeywords: [
      "Zukunft",
      "Plan",
      "Ziel",
      "Traum",
      "Karriere",
      "Erfolg",
      "vorhaben",
      "sich entscheiden",
    ],
    grammatikaUz:
      "Futur I; Konjunktiv II: wäre, hätte, würde; shartli gaplar (Wenn ich Zeit hätte, würde ich …); wollen va vorhaben farqi.",
    amaliyIshUz: "«Mein Leben in 10 Jahren» inshosi; 2–3 daqiqalik monolog.",
    audioExampleDe: "Wenn ich ein Stipendium hätte, würde ich in München studieren.",
    audioExampleUz: "Agar stipendiyam bo‘lganda edi, Myunxenda o‘qigan bo‘lardim.",
    linkedLessonId: "a2-u6-l2",
    canDoChecksUz: [
      "wäre, hätte, würde bilan shartli orzu-reja gaplarini («Wenn ich ..., würde ich ...») tuza olaman.",
      "«Mein Leben in 10 Jahren» mavzusida 2 daqiqalik monolog gapira olaman.",
    ],
  },
  {
    code: "A2.R",
    level: "A2",
    titleDe: "Wiederholung und Prüfungsvorbereitung (A2)",
    titleUz: "Takrorlash va Goethe-Zertifikat A2 tayyorgarligi",
    hours: "12 soat",
    nutqVazifalariUz:
      "Barcha ko‘nikmalar bo‘yicha imtihon formati (Lesen, Hören, Schreiben, Sprechen) va vaqtni boshqarish.",
    leksikaKeywords: [
      "1300–1500 so‘z",
      "Goethe-Zertifikat A2",
      "telc A2",
      "ÖSD A2",
      "Fehleranalyse",
    ],
    grammatikaUz:
      "A2 grammatikasining to‘liq takrori: Perfekt/Präteritum, Nebensätze, Adjektivdeklination, Konjunktiv II, Präpositionen.",
    amaliyIshUz:
      "Ikki to‘liq mock-test; xatolar tahlili; «Sprechen» — suhbat, monolog va iltimos-javob.",
    audioExampleDe: "Am Ende dieses Kurses bin ich bereit für das Goethe-Zertifikat A2.",
    audioExampleUz: "Ushbu kurs yakunida men Goethe-Zertifikat A2 imtihoniga tayyorman.",
    linkedLessonId: "a2-u6-cp",
    canDoChecksUz: [
      "A2 imtihoni uchun 1300–1500 so‘z doirasida Lesen va Hören savollarini yecha olaman.",
      "Sprechen (tanishuv, rasm/mavzu monologi, birgalikda reja tuzish) qismini mustaqil bajara olaman.",
    ],
  },
];

export const CEFR_FEHLERANALYSE_ITEMS: CefrFehlerItem[] = [
  {
    id: "a1-feh-1",
    level: "A1",
    checkpointLabel: "A1.1–A1.3 tahlili",
    wrongDe: "«Ich bin ein Ingenieur.» / «Ich wohne keine Adresse.»",
    correctDe: "Ich bin Ingenieur. · Ich habe keine Adresse.",
    reasonUz: "Kasb va millat aytilganda «ein/eine» qo‘yilmaydi; «bor/yo‘q» uchun «haben + kein/keine» ishlatiladi.",
  },
  {
    id: "a1-feh-2",
    level: "A1",
    checkpointLabel: "A1.4–A1.6 tahlili",
    wrongDe: "«Ich aufstehe um 7 Uhr.» / «Ich möchte ein Kaffee.»",
    correctDe: "Ich stehe um 7 Uhr auf. · Ich möchte einen Kaffee.",
    reasonUz: "«aufstehen» ajraluvchi fe’l — «auf» gap oxiriga ketadi! «der Kaffee» Akkusativda «einen» bo‘ladi.",
  },
  {
    id: "a1-feh-3",
    level: "A1",
    checkpointLabel: "A1.7–A1.9 tahlili",
    wrongDe: "«Ich fahre mit die U-Bahn nach Hause.»",
    correctDe: "Ich fahre mit der U-Bahn nach Hause.",
    reasonUz: "«mit» har doim Dativ boshqaradi: «die U-Bahn» Dativda «der U-Bahn» ga aylanadi!",
  },
  {
    id: "a1-feh-4",
    level: "A1",
    checkpointLabel: "A1.10–A1.12 tahlili",
    wrongDe: "«Ich habe nach Berlin gefahren.» / «Ich will spielen Fußball.»",
    correctDe: "Ich bin nach Berlin gefahren. · Ich will Fußball spielen.",
    reasonUz: "Harakat/yo‘nalish fe’llari (fahren, gehen, fliegen) Perfektda «sein» bilan keladi; modal fe’lda asosiy fe’l eng oxirida turadi.",
  },
  {
    id: "a2-feh-1",
    level: "A2",
    checkpointLabel: "A2.1–A2.3 tahlili",
    wrongDe: "«Ich lerne Deutsch, weil ich brauche das für den Job.»",
    correctDe: "Ich lerne Deutsch, weil ich das für den Job brauche.",
    reasonUz: "«weil», «dass», «wenn», «ob» ergash gaplarida tuslangan fe’l («brauche») verguldan keyin oxiriga tushishi shart!",
  },
  {
    id: "a2-feh-2",
    level: "A2",
    checkpointLabel: "A2.4–A2.6 tahlili",
    wrongDe: "«Ich lege das Buch auf dem Tisch.» / «Ich warte für den Bus.»",
    correctDe: "Ich lege das Buch auf den Tisch. · Ich warte auf den Bus.",
    reasonUz: "Harakat (Wohin?) = Akkusativ («auf den Tisch»)! «kutmoq» fe’li nemischada «warten auf + Akk.» bilan keladi.",
  },
  {
    id: "a2-feh-3",
    level: "A2",
    checkpointLabel: "A2.7–A2.9 tahlili",
    wrongDe: "«Wenn ich in Taschkent war (2018), feierte ich Nawruz.»",
    correctDe: "Als ich 2018 in Taschkent war, habe ich Nawruz gefeiert.",
    reasonUz: "O‘tmishdagi bir martalik voqea uchun «wenn» emas, «als» ishlatiladi!",
  },
  {
    id: "a2-feh-4",
    level: "A2",
    checkpointLabel: "A2.10–A2.12 tahlili",
    wrongDe: "«Wenn ich mehr Zeit haben würde, ich würde mehr lesen.»",
    correctDe: "Wenn ich mehr Zeit hätte, würde ich mehr lesen.",
    reasonUz: "«haben» uchun «haben würde» o‘rniga qisqa «hätte» ishlatiladi va asosiy gap fe’li («würde») verguldan darhol keyin 2-o‘rinda turadi!",
  },
];
