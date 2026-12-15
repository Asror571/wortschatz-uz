import type {
  ListeningBlock,
  ReadingBlock,
} from "@/lib/roadmap/curriculum";
import type { MiniDialogBlock } from "./exercise-generator";

const TOPIC_ALIASES: Record<string, string> = {
  salomlashish: "kundalik",
  tanishuv: "kundalik",
  vaqt: "kundalik",
  "uy-rozgor": "uy",
  "bosh-vaqt": "hobbi",
  xarid: "kiyim",
  transport: "sayohat",
  "atrof-muhit": "ekologiya",
  texnologiya: "media",
  xizmat: "idora",
  xarakter: "moda",
  kasbiy: "ish",
};

export function normalizeLessonTopic(topic?: string): string {
  const key = (topic ?? "kundalik").trim().toLowerCase();
  return TOPIC_ALIASES[key] ?? key;
}

export const TOPIC_MINI_DIALOGS: Record<string, MiniDialogBlock> = {
  ovqat: {
    id: "dlg-shop",
    topic: "ovqat",
    titleUz: "Mini-dialog: Nonvoyxonada",
    situationUz: "Siz nonvoyxonada yangi non sotib olyapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Sotuvchi",
        textDe: "Guten Morgen! Was darf es heute sein?",
        textUz: "Xayrli tong! Bugun sizga nima beray?",
      },
    ],
    promptUz: "Qanday muloyim javob berasiz?",
    options: [
      { textDe: "Ich möchte bitte ein frisches Brot.", textUz: "Iltimos, bitta yangi non bering." },
      { textDe: "Der Zug fährt um acht Uhr ab.", textUz: "Poyezd soat sakkizda jo‘naydi." },
      { textDe: "Mein Kopf tut heute weh.", textUz: "Bugun boshim og‘riyapti." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Sotuvchi",
      textDe: "Sehr gerne! Das macht 2 Euro 50.",
      textUz: "Marhamat! Hammasi 2 yevro 50 sent.",
    },
  },
  oila: {
    id: "dlg-family",
    topic: "oila",
    titleUz: "Mini-dialog: Oila haqida suhbat",
    situationUz: "Kursdoshingiz sizning oilangiz haqida so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Jonas",
        textDe: "Hast du Geschwister, oder bist du ein Einzelkind?",
        textUz: "Aka-ukang yoki opa-singling bormi, yoki yolg‘iz farzandmisan?",
      },
    ],
    promptUz: "Oilangiz haqida to‘g‘ri javob bering:",
    options: [
      {
        textDe: "Ich habe einen Bruder und eine jüngere Schwester.",
        textUz: "Mening bitta akam va bitta singlim bor.",
      },
      {
        textDe: "Die Rechnung kommt sofort.",
        textUz: "Hisob hozir keladi.",
      },
      {
        textDe: "Der Termin ist um Viertel nach neun.",
        textUz: "Uchrashuv soat to‘qqizdan o‘n besh daqiqa o‘tganda.",
      },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Jonas",
      textDe: "Das ist schön! Eine große Familie ist toll.",
      textUz: "Qanday yaxshi! Katta oila ajoyib.",
    },
  },
  uy: {
    id: "dlg-housing",
    topic: "uy",
    titleUz: "Mini-dialog: Kvartira ijarasi",
    situationUz: "Siz uy egasidan kvartira va mebel haqida so‘rayapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Uy egasi",
        textDe: "Die Wohnung hat zwei Zimmer und einen kleinen Balkon.",
        textUz: "Kvartirada ikkita xona va kichkina balkon bor.",
      },
    ],
    promptUz: "Oshxona yoki mebel haqida mos savol bering:",
    options: [
      {
        textDe: "Gibt es in der Küche schon einen Tisch und einen Kühlschrank?",
        textUz: "Oshxonada stol va muzlatkich allaqachon bormi?",
      },
      {
        textDe: "Ich trinke gern grünen Tee mit Zitrone.",
        textUz: "Limonli ko‘k choyni yaxshi ko‘raman.",
      },
      {
        textDe: "Der Flug nach München hat Verspätung.",
        textUz: "Myunxenga parvoz kechikmoqda.",
      },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Uy egasi",
      textDe: "Ja, die Küche ist komplett eingerichtet.",
      textUz: "Ha, oshxona to‘liq jihozlangan.",
    },
  },
  sogliq: {
    id: "dlg-doctor",
    topic: "sogliq",
    titleUz: "Mini-dialog: Shifokor qabulida",
    situationUz: "Shifokor sizdan nima bezovta qilayotganini so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Shifokor",
        textDe: "Guten Tag! Was fehlt Ihnen heute?",
        textUz: "Xayrli kun! Bugun sizni nima bezovta qilyapti?",
      },
    ],
    promptUz: "Holatingizni to‘g‘ri tushuntiring:",
    options: [
      { textDe: "Ich habe Fieber und Husten.", textUz: "Menda isitma va yo‘tal bor." },
      { textDe: "Die Rechnung, bitte!", textUz: "Hisobni keltiring, iltimos!" },
      { textDe: "Ich möchte ein Doppelzimmer buchen.", textUz: "Ikki kishilik xona band qilmoqchiman." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Shifokor",
      textDe: "Alles klar, ich untersuche Sie gleich und schreibe ein Rezept.",
      textUz: "Tushunarli, hozir tekshiraman va retsept yozib beraman.",
    },
  },
  ish: {
    id: "dlg-job",
    topic: "ish",
    titleUz: "Mini-dialog: Ish suhbatida",
    situationUz: "Ish beruvchi sizning tajribangiz haqida so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "HR menejer",
        textDe: "Willkommen! Erzählen Sie bitte kurz über Ihre Erfahrung.",
        textUz: "Xush kelibsiz! Tajribangiz haqida qisqacha aytib bering.",
      },
    ],
    promptUz: "Mos javobni tanlang:",
    options: [
      { textDe: "Ich arbeite seit zwei Jahren im Team und lerne schnell.", textUz: "Ikki yildan beri jamoada ishlayman va tez o‘rganaman." },
      { textDe: "Das Wetter ist heute sehr sonnig.", textUz: "Bugun ob-havo juda quyoshli." },
      { textDe: "Wo ist die Umkleidekabine?", textUz: "Kiyib ko‘rish xonasi qayerda?" },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "HR menejer",
      textDe: "Das klingt sehr gut! Vielen Dank.",
      textUz: "Juda yaxshi eshitiladi! Katta rahmat.",
    },
  },
  hobbi: {
    id: "dlg-hobby",
    topic: "hobbi",
    titleUz: "Mini-dialog: Dam olish rejasi",
    situationUz: "Do‘stingiz shanba kuni bo‘sh vaqtingiz haqida so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Lukas",
        textDe: "Hast du am Samstag Zeit? Wollen wir ins Kino gehen?",
        textUz: "Shanba kuni vaqting bormi? Kinoga boramizmi?",
      },
    ],
    promptUz: "Taklifga iliq javob bering:",
    options: [
      {
        textDe: "Ja, sehr gern! Ich habe am Samstag ab 16 Uhr Zeit.",
        textUz: "Ha, bajonidil! Shanba kuni soat 16:00 dan keyin bo‘shman.",
      },
      {
        textDe: "Mein Reisepass liegt auf dem Schreibtisch.",
        textUz: "Pasportim yozuv stoli ustida turibdi.",
      },
      {
        textDe: "Der Müll wird jeden Dienstag abgeholt.",
        textUz: "Chiqindi har seshanba olib ketiladi.",
      },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Lukas",
      textDe: "Super! Dann treffen wir uns um 16 Uhr vor dem Kino.",
      textUz: "Zo‘r! Unda soat 16:00 da kinoteatr oldida ko‘rishamiz.",
    },
  },
  kiyim: {
    id: "dlg-clothes",
    topic: "kiyim",
    titleUz: "Mini-dialog: Kiyim do‘konida",
    situationUz: "Siz o‘zingizga yoqqan kurtkani kiyib ko‘rmoqchisiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Sotuvchi",
        textDe: "Kann ich Ihnen helfen? Welche Größe suchen Sie?",
        textUz: "Sizga yordam bera olamanmi? Qaysi o‘lchamni qidiryapsiz?",
      },
    ],
    promptUz: "O‘lcham aytib kiyib ko‘rishga ruxsat so‘rang:",
    options: [
      {
        textDe: "Ich brauche Größe M. Kann ich diese Jacke anprobieren?",
        textUz: "Menga M o‘lcham kerak. Bu kurtkani kiyib ko‘rsam bo‘ladimi?",
      },
      {
        textDe: "Ich studiere Informatik an der Universität.",
        textUz: "Universitetda informatika o‘qiyman.",
      },
      {
        textDe: "Das Paket wird am Freitag geliefert.",
        textUz: "Posilka juma kuni yetkaziladi.",
      },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Sotuvchi",
      textDe: "Natürlich! Die Umkleidekabinen sind gleich rechts.",
      textUz: "Albatta! Kiyib ko‘rish xonalari o‘ng tomonda.",
    },
  },
  shahar: {
    id: "dlg-city",
    topic: "shahar",
    titleUz: "Mini-dialog: Yo‘l so‘rash",
    situationUz: "Siz shaharda vokzalni qidiryapsiz.",
    turnsBefore: [
      {
        speaker: "B",
        name: "Siz",
        textDe: "Entschuldigung, wie komme ich zum Bahnhof?",
        textUz: "Kechirasiz, vokzalga qanday borsam bo‘ladi?",
      },
      {
        speaker: "A",
        name: "Yo‘lovchi",
        textDe: "Gehen Sie geradeaus und an der Ampel links.",
        textUz: "To‘g‘riga yuring va svetofordan chapga buriling.",
      },
    ],
    promptUz: "Qanday minnatdorchilik bildirasiz?",
    options: [
      { textDe: "Vielen Dank für Ihre Hilfe!", textUz: "Yordamingiz uchun katta rahmat!" },
      { textDe: "Ich habe großen Hunger.", textUz: "Qornim juda ochdi." },
      { textDe: "Die Jacke ist mir zu eng.", textUz: "Kurtka menga tor." },
    ],
    correctIndex: 0,
  },
  sayohat: {
    id: "dlg-hotel",
    topic: "sayohat",
    titleUz: "Mini-dialog: Mehmonxonada",
    situationUz: "Siz mehmonxona qabulxonasida xona so‘rayapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Qabulxona",
        textDe: "Guten Abend! Haben Sie eine Reservierung?",
        textUz: "Xayrli kech! Oldindan band qilganmisiz?",
      },
    ],
    promptUz: "To‘g‘ri javobni tanlang:",
    options: [
      { textDe: "Ja, ich habe ein Einzelzimmer für zwei Nächte gebucht.", textUz: "Ha, ikki kechaga bir kishilik xona band qilganman." },
      { textDe: "Ich putze morgens meine Zähne.", textUz: "Ertalab tishlarimni yuvaman." },
      { textDe: "Der Apfel ist rot.", textUz: "Olma qizil." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Qabulxona",
      textDe: "Perfekt! Hier ist Ihr Schlüssel für Zimmer 204.",
      textUz: "Ajoyib! Mana 204-xonaning kaliti.",
    },
  },
  otmish: {
    id: "dlg-past",
    topic: "otmish",
    titleUz: "Mini-dialog: O‘tmish haqida (Perfekt)",
    situationUz: "Hamkasbingiz kechagi kun va ta’tilingiz haqida so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Katrin",
        textDe: "Wo bist du aufgewachsen und wann bist du umgezogen?",
        textUz: "Qayerda katta bo‘lgansan va qachon ko‘chib o‘tgansan?",
      },
    ],
    promptUz: "Perfekt zamonda to‘g‘ri javob bering:",
    options: [
      {
        textDe: "Ich bin in Samarkand aufgewachsen und vor drei Jahren umgezogen.",
        textUz: "Men Samarqandda katta bo‘lganman va uch yil avval ko‘chib o‘tganman.",
      },
      {
        textDe: "Ich trinke morgens gern Kaffee.",
        textUz: "Ertalab qahva ichishni yoqtiraman.",
      },
      {
        textDe: "Bitte zahlen Sie mit Karte.",
        textUz: "Iltimos, karta bilan to‘lang.",
      },
    ],
    correctIndex: 0,
  },
  moda: {
    id: "dlg-fashion",
    topic: "moda",
    titleUz: "Mini-dialog: Onlayn buyurtma",
    situationUz: "Siz do‘stingizga yangi poyabzal haqida fikringizni aytyapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Sara",
        textDe: "Wie findest du die neuen Schuhe, die du online bestellt hast?",
        textUz: "Onlayn buyurtma qilgan yangi tuflilaring senga qanday yoqdi?",
      },
    ],
    promptUz: "Komparativ yoki taqqoslash bilan javob bering:",
    options: [
      {
        textDe: "Sie sind bequemer als meine alten Schuhe und passen genau.",
        textUz: "Ular eski tuflilarimdan qulayroq va aniq loyiq keldi.",
      },
      {
        textDe: "Das Rathaus liegt im Stadtzentrum.",
        textUz: "Shahar hokimiyati shahar markazida joylashgan.",
      },
      {
        textDe: "Ich warte auf den Zug nach Hamburg.",
        textUz: "Gamburg poyezdini kutyapman.",
      },
    ],
    correctIndex: 0,
  },
  ekologiya: {
    id: "dlg-eco",
    topic: "ekologiya",
    titleUz: "Mini-dialog: Atrof-muhit va shahar",
    situationUz: "Seminar darsida ekologik odatlar muhokama qilinyapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Tobias",
        textDe: "Was tust du im Alltag für die Umwelt?",
        textUz: "Kundalik hayotda atrof-muhit uchun nima qilasan?",
      },
    ],
    promptUz: "«Meiner Meinung nach / deshalb» bilan fikr bildiring:",
    options: [
      {
        textDe: "Ich trenne den Müll und fahre meistens mit dem Fahrrad.",
        textUz: "Chiqindini saralayman va ko‘pincha velosipedda yuraman.",
      },
      {
        textDe: "Ich möchte ein Kilo Äpfel kaufen.",
        textUz: "Bir kilo olma sotib olmoqchiman.",
      },
      {
        textDe: "Mein Familienname ist Alimov.",
        textUz: "Familiyam Alimov.",
      },
    ],
    correctIndex: 0,
  },
  bayram: {
    id: "dlg-festival",
    topic: "bayram",
    titleUz: "Mini-dialog: Navro‘z va taklif",
    situationUz: "Siz nemis do‘stingizni Navro‘z bayramiga taklif qilyapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Markus",
        textDe: "Danke für die Einladung! Wann feiert ihr Nawruz?",
        textUz: "Taklif uchun rahmat! Navro‘zni qachon nishonlaysizlar?",
      },
    ],
    promptUz: "Madaniyatlararo iliq javob bering:",
    options: [
      {
        textDe: "Wir feiern am 21. März und laden Freunde zum Sumalak ein.",
        textUz: "21-mart kuni nishonlaymiz va do‘stlarni sumalakka taklif qilamiz.",
      },
      {
        textDe: "Könnten Sie das Formular unterschreiben?",
        textUz: "Blankka imzo cheka olasizmi?",
      },
      {
        textDe: "Der Arzt hat um 10 Uhr geöffnet.",
        textUz: "Shifokor soat 10 da ochiladi.",
      },
    ],
    correctIndex: 0,
  },
  media: {
    id: "dlg-media",
    topic: "media",
    titleUz: "Mini-dialog: Raqamli xavfsizlik",
    situationUz: "Hamkasbingiz mobil ilova haqida fikringizni so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Lena",
        textDe: "Weißt du, ob diese Lern-App auch Datenschutz ernst nimmt?",
        textUz: "Bu o‘quv ilovasi ma’lumot xavfsizligiga jiddiy qarashini bilasanmi?",
      },
    ],
    promptUz: "«ob / darauf» bilan javob bering:",
    options: [
      {
        textDe: "Ja, ich achte immer auf ein sicheres Passwort und prüfe die Einstellungen.",
        textUz: "Ha, men doim xavfsiz parolga e’tibor beraman va sozlamalarni tekshiraman.",
      },
      {
        textDe: "Die Suppe schmeckt wirklich lecker.",
        textUz: "Sho‘rva haqiqatan ham mazali.",
      },
      {
        textDe: "Mein Bruder spielt gern Fußball.",
        textUz: "Akam futbol o‘ynashni yaxshi ko‘radi.",
      },
    ],
    correctIndex: 0,
  },
  talim: {
    id: "dlg-study",
    topic: "talim",
    titleUz: "Mini-dialog: O‘qish va maqsad",
    situationUz: "Siz nemis tili o‘qituvchisi bilan o‘qish rejangizni muhokama qilyapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "O‘qituvchi",
        textDe: "Warum lernen Sie so intensiv Deutsch?",
        textUz: "Nima uchun nemis tilini bunchalik faol o‘rganyapsiz?",
      },
    ],
    promptUz: "«um … zu» maqsad gapi bilan javob bering:",
    options: [
      {
        textDe: "Ich lerne jeden Tag, um die A2-Prüfung gut zu bestehen.",
        textUz: "A2 imtihonidan yaxshi o‘tish uchun har kuni o‘rganyapman.",
      },
      {
        textDe: "Die Jacke kostet fünfzig Euro.",
        textUz: "Kurtka ellik yevro turadi.",
      },
      {
        textDe: "Wir treffen uns vor dem Restaurant.",
        textUz: "Restoran oldida uchrashamiz.",
      },
    ],
    correctIndex: 0,
  },
  idora: {
    id: "dlg-office",
    topic: "idora",
    titleUz: "Mini-dialog: Rasmiy idorada",
    situationUz: "Siz fuqarolar idorasida (Bürgeramt) hujjat topshiryapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Xodim",
        textDe: "Guten Tag! Haben Sie Ihren Antrag schon ausgefüllt?",
        textUz: "Xayrli kun! Arizangizni allaqachon to‘ldirdingizmi?",
      },
    ],
    promptUz: "Konjunktiv II bilan rasmiy iltimos qiling:",
    options: [
      {
        textDe: "Ja, hier ist das Formular. Könnten Sie mir bitte eine Bestätigung geben?",
        textUz: "Ha, mana blank. Menga tasdiqnoma bera olasizmi, iltimos?",
      },
      {
        textDe: "Ich esse am liebsten Pizza.",
        textUz: "Eng ko‘p pitsa yeyishni yaxshi ko‘raman.",
      },
      {
        textDe: "Am Wochenende schneit es stark.",
        textUz: "Dam olish kuni qattiq qor yog‘adi.",
      },
    ],
    correctIndex: 0,
  },
  kelajak: {
    id: "dlg-future",
    topic: "kelajak",
    titleUz: "Mini-dialog: Kelajak rejalari",
    situationUz: "Do‘stingiz 5 yildan keyingi maqsadlaringiz haqida so‘rayapti.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Tim",
        textDe: "Was hast du nach deinem Sprachkurs vor?",
        textUz: "Til kursidan keyin nima qilishni rejalashtiryapsan?",
      },
    ],
    promptUz: "«vorhaben / würde» bilan kelajak haqida gapiring:",
    options: [
      {
        textDe: "Ich habe vor, in Deutschland zu arbeiten oder weiter zu studieren.",
        textUz: "Germaniyada ishlashni yoki o‘qishni davom ettirishni rejalashtiryapman.",
      },
      {
        textDe: "Gestern habe ich meine Großeltern besucht.",
        textUz: "Kecha buvi-bobomni ko‘rgani bordim.",
      },
      {
        textDe: "Entschuldigung, wie spät ist es?",
        textUz: "Kechirasiz, soat necha bo‘ldi?",
      },
    ],
    correctIndex: 0,
  },
  kundalik: {
    id: "dlg-intro",
    topic: "kundalik",
    titleUz: "Mini-dialog: Yangi tanishuv",
    situationUz: "Nemis tili kursida yangi do‘st bilan tanishyapsiz.",
    turnsBefore: [
      {
        speaker: "A",
        name: "Anna",
        textDe: "Hallo! Ich heiße Anna. Woher kommst du?",
        textUz: "Salom! Mening ismim Anna. Qayerdansan?",
      },
    ],
    promptUz: "O‘zingizni tanishtiring:",
    options: [
      { textDe: "Hallo Anna! Ich komme aus Usbekistan und lerne Deutsch.", textUz: "Salom Anna! Men O‘zbekistondanman va nemis tilini o‘rganyapman." },
      { textDe: "Die Suppe ist sehr heiß.", textUz: "Sho‘rva juda issiq." },
      { textDe: "Das Paket kommt morgen an.", textUz: "Posilka ertaga yetib keladi." },
    ],
    correctIndex: 0,
    closingTurn: {
      speaker: "A",
      name: "Anna",
      textDe: "Schön dich kennenzulernen!",
      textUz: "Tanishganimdan xursandman!",
    },
  },
};

export const A1_UNIT_SUITES: Record<
  string,
  { reading: ReadingBlock; listening: ListeningBlock }
> = {
  "a1-u2": {
    reading: {
      titleDe: "Meine Familie in Samarkand",
      titleUz: "Samarqanddagi oilam",
      textDe:
        "Hallo, ich bin Madina und 24 Jahre alt. Meine Familie wohnt in Samarkand. Mein Vater ist Lehrer und meine Mutter arbeitet im Krankenhaus. Ich habe einen Bruder, er heißt Bekzod und studiert Informatik. Am Sonntag kochen wir zusammen Plov und trinken Tee.",
      glossary: {
        Krankenhaus: "kasalxona (das Krankenhaus)",
        Bruder: "aka / uka (der Bruder)",
        zusammen: "birgalikda",
        kochen: "pishirmoq",
      },
      questions: [
        {
          id: "a1-u2-rq1",
          promptUz: "Madinaning onasi qayerda ishlaydi?",
          options: ["Maktabda", "Kasalxonada", "Do‘konda", "Ofisda"],
          correctIndex: 1,
        },
        {
          id: "a1-u2-rq2",
          promptUz: "Oila yakshanba kuni birgalikda nima qiladi?",
          options: [
            "Sayrga chiqadi",
            "Palov pishirib choy ichadi",
            "Kinoga boradi",
            "Sport bilan shug‘ullanadi",
          ],
          correctIndex: 1,
        },
      ],
    },
    listening: {
      titleUz: "Oila haqida dialog",
      transcriptDe:
        "Sag mal, Timur, hast du Geschwister? Ja, ich habe zwei Schwestern. Meine große Schwester ist verheiratet und hat schon ein Kind. Und meine kleine Schwester geht noch zur Schule.",
      transcriptUz:
        "Ayt-chi, Temur, opa-singling bormi? Ha, ikkita opam/singlim bor. Katta opam turmushga chiqqan va bitta farzandi bor. Kichik singlim esa hali maktabga boradi.",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u2-lq1",
          promptUz: "Temurning nechta opa-singlisi bor?",
          options: ["Bitta", "Ikkita", "Uchta", "Yo‘q"],
          correctIndex: 1,
        },
      ],
    },
  },
  "a1-u3": {
    reading: {
      titleDe: "Im Café am Nachmittag",
      titleUz: "Tushdan keyin kafeda",
      textDe:
        "Nach dem Deutschkurs gehen Ali und Sophie in ein kleines Café. Sophie bestellt eine Tasse Kaffee mit Milch und ein Stück Apfelkuchen. Ali trinkt lieber grünen Tee und isst ein Käsebrot. Zusammen bezahlen sie zwölf Euro und geben ein kleines Trinkgeld.",
      glossary: {
        bestellen: "buyurtma bermoq",
        Apfelkuchen: "olmali pirog (der Apfelkuchen)",
        bezahlen: "to‘lamoq",
        Trinkgeld: "choychaqa (das Trinkgeld)",
      },
      questions: [
        {
          id: "a1-u3-rq1",
          promptUz: "Ali kafeda nima ichadi?",
          options: ["Qora qahva", "Mineral suv", "Ko‘k choy", "Sut"],
          correctIndex: 2,
        },
        {
          id: "a1-u3-rq2",
          promptUz: "Ular birgalikda necha yevro to‘lashadi?",
          options: ["10 yevro", "12 yevro", "15 yevro", "20 yevro"],
          correctIndex: 1,
        },
      ],
    },
    listening: {
      titleUz: "Restoranda buyurtma berish",
      transcriptDe:
        "Guten Tag! Möchten Sie schon bestellen? Ja, ich hätte gern eine Gemüsesuppe und ein Glas Orangensaft. Und was kostet der gemischte Salat? Der Salat kostet sechs Euro fünfzig.",
      transcriptUz:
        "Xayrli kun! Buyurtma berishni xohlaysizmi? Ha, menga bitta sabzavotli sho‘rva va bir stakan apelsin sharbati bering. Aralash salat qancha turadi? Salat olti yevro ellik sent turadi.",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u3-lq1",
          promptUz: "Aralash salatning narxi qancha?",
          options: ["4,50 yevro", "5,50 yevro", "6,50 yevro", "8,00 yevro"],
          correctIndex: 2,
        },
      ],
    },
  },
  "a1-u4": {
    reading: {
      titleDe: "Mit der U-Bahn zum Kurs",
      titleUz: "Metroda kursga borish",
      textDe:
        "Jeden Morgen um acht Uhr gehe ich zur Haltestelle. Ich fahre mit der U-Bahn zehn Minuten bis zum Hauptbahnhof. Dort steige ich um und gehe zu Fuß drei Minuten geradeaus bis zur Sprachschule. Neben der Schule gibt es eine Apotheke und eine Bank.",
      glossary: {
        Haltestelle: "bekat (die Haltestelle)",
        umsteigen: "boshqa transportga o‘tmoq",
        geradeaus: "to‘g‘riga",
        neben: "yonida",
      },
      questions: [
        {
          id: "a1-u4-rq1",
          promptUz: "Metroda bosh vokzalgacha necha daqiqa ketadi?",
          options: ["3 daqiqa", "8 daqiqa", "10 daqiqa", "15 daqiqa"],
          correctIndex: 2,
        },
        {
          id: "a1-u4-rq2",
          promptUz: "Til maktabi yonida qaysi ikki bino bor?",
          options: [
            "Pochta va kino",
            "Dorixona va bank",
            "Bozor va bog‘",
            "Shifoxona va kafe",
          ],
          correctIndex: 1,
        },
      ],
    },
    listening: {
      titleUz: "Shaharda yo‘l so‘rash",
      transcriptDe:
        "Entschuldigung, wo ist hier die Post? Gehen Sie hier geradeaus bis zur Kreuzung, dann biegen Sie an der Ampel rechts ab. Die Post ist gleich gegenüber dem Rathaus.",
      transcriptUz:
        "Kechirasiz, bu yerda pochta qayerda? Shu yerdan chorrahagacha to‘g‘riga yuring, keyin svetofordan o‘ngga buriling. Pochta shahar hokimiyatining ro‘parasida joylashgan.",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u4-lq1",
          promptUz: "Svetofordan qaysi tomonga burilish kerak?",
          options: ["Chapga", "O‘ngga", "Orqaga", "To‘g‘riga"],
          correctIndex: 1,
        },
      ],
    },
  },
  "a1-u5": {
    reading: {
      titleDe: "Unsere neue Wohnung",
      titleUz: "Bizning yangi kvartiramiz",
      textDe:
        "Seit April wohnen wir in einer hellen Dreizimmerwohnung im zweiten Stock. Im Wohnzimmer stehen ein großes Sofa und ein Tisch. Die Küche ist klein, aber modern, und der Balkon ist sehr sonnig. Die Miete beträgt 650 Euro inklusive Nebenkosten.",
      glossary: {
        hell: "yorug‘",
        Stock: "qavat (der Stock)",
        Miete: "ijara haqi (die Miete)",
        Nebenkosten: "kommunal xarajatlar",
      },
      questions: [
        {
          id: "a1-u5-rq1",
          promptUz: "Yangi kvartira nechanchi qavatda joylashgan?",
          options: ["1-qavatda", "2-qavatda", "3-qavatda", "4-qavatda"],
          correctIndex: 1,
        },
        {
          id: "a1-u5-rq2",
          promptUz: "Kvartira ijarasi (kommunal to‘lovlar bilan) qancha?",
          options: ["550 yevro", "600 yevro", "650 yevro", "750 yevro"],
          correctIndex: 2,
        },
      ],
    },
    listening: {
      titleUz: "Xonalarni tasvirlash",
      transcriptDe:
        "Mein Schlafzimmer gefällt mir am besten. Das Bett steht links an der Wand, und mein Schreibtisch steht direkt am Fenster. Auf dem Schreibtisch liegt immer mein Laptop.",
      transcriptUz:
        "Menga yotoqxonam hammasidan ham ko‘proq yoqadi. Krovat chap tomonda devor yonida turadi, yozuv stolim esa to‘g‘ri deraza yonida. Stol ustida doim noutbukim turadi.",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u5-lq1",
          promptUz: "Yozuv stoli qayerda turadi?",
          options: ["Balkonda", "Oshxonada", "Deraza yonida", "Divan yonida"],
          correctIndex: 2,
        },
      ],
    },
  },
  "a1-u6": {
    reading: {
      titleDe: "Beim Arzt in Berlin",
      titleUz: "Berlinda shifokor qabulida",
      textDe:
        "Heute Morgen hat Jasur Halsschmerzen und leichtes Fieber. Er ruft die Arztpraxis an und bekommt um elf Uhr einen Termin. Die Ärztin untersucht ihn freundlich und verschreibt ihm Tabletten gegen die Erkältung. Er soll drei Tage zu Hause bleiben und viel warmen Tee trinken.",
      glossary: {
        Halsschmerzen: "tomoq og‘rig‘i",
        Fieber: "isitma (das Fieber)",
        verschreiben: "retsept yozib bermoq",
        Erkältung: "shamollash (die Erkältung)",
      },
      questions: [
        {
          id: "a1-u6-rq1",
          promptUz: "Jasurning qabuli soat nechaga belgilandi?",
          options: ["Soat 09:00 ga", "Soat 10:00 ga", "Soat 11:00 ga", "Soat 14:00 ga"],
          correctIndex: 2,
        },
        {
          id: "a1-u6-rq2",
          promptUz: "Shifokor Jasurga necha kun uyda qolishni maslahat berdi?",
          options: ["1 kun", "2 kun", "3 kun", "5 kun"],
          correctIndex: 2,
        },
      ],
    },
    listening: {
      titleUz: "Dorixonada maslahat",
      transcriptDe:
        "Guten Tag! Ich brauche bitte Hustensaft für meine Tochter. Nehmen Sie diese Tropfen dreimal täglich nach dem Essen. Gute Besserung!",
      transcriptUz:
        "Xayrli kun! Qizim uchun yo‘talga qarshi sirop kerak edi. Ushbu tomchini kuniga uch marta ovqatdan keyin iching. Tezroq sog‘ayib keting!",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u6-lq1",
          promptUz: "Dori kuniga necha marta ichilishi kerak?",
          options: ["Bir marta", "Ikki marta", "Uch marta", "Faqat kechqurun"],
          correctIndex: 2,
        },
      ],
    },
  },
  "a1-u7": {
    reading: {
      titleDe: "Mein Arbeitstag im Büro",
      titleUz: "Ofisdagi ish kunim",
      textDe:
        "Aziza arbeitet als Softwareentwicklerin bei einer IT-Firma. Ihr Arbeitstag beginnt um neun Uhr mit einem kurzen Team-Meeting. Danach programmiert sie am Computer und beantwortet E-Mails. Um dreizehn Uhr isst sie mit Kollegen in der Kantine zu Mittag.",
      glossary: {
        Softwareentwicklerin: "dasturchi ayol",
        Firma: "kompaniya / firma",
        danach: "undan so‘ng",
        Kantine: "oshxona (ishxonadagi)",
      },
      questions: [
        {
          id: "a1-u7-rq1",
          promptUz: "Azizaning ish kuni soat nechada va nima bilan boshlanadi?",
          options: [
            "08:00 da tushlik bilan",
            "09:00 da qisqa jamoa yig‘ilishi bilan",
            "10:00 da mijoz bilan",
            "13:00 da xat yozish bilan",
          ],
          correctIndex: 1,
        },
      ],
    },
    listening: {
      titleUz: "Kasb va o‘qish haqida suhbat",
      transcriptDe:
        "Was machen Sie beruflich? Ich bin Ingenieur und arbeite in einer Fabrik. Und meine Frau ist Deutschlehrerin an einem Gymnasium.",
      transcriptUz:
        "Kasbingiz nima? Men muhandisman va zavodda ishlayman. Rafiqam esa gimnaziyada nemis tili o‘qituvchisi.",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u7-lq1",
          promptUz: "Suhbatdoshning rafiqasi qanday kasbda ishlaydi?",
          options: ["Shifokor", "Muhandis", "Nemis tili o‘qituvchisi", "Hisobchi"],
          correctIndex: 2,
        },
      ],
    },
  },
  "a1-u8": {
    reading: {
      titleDe: "Am Wochenende mache ich Sport",
      titleUz: "Dam olish kunlari sport bilan shug‘ullanaman",
      textDe:
        "In meiner Freizeit spiele ich sehr gern Fußball mit meinen Freunden im Park. Samstags höre ich morgens Musik und lese ein deutsches Buch. Am liebsten koche ich abends für meine Familie, denn Kochen macht mir großen Spaß.",
      glossary: {
        Freizeit: "bo‘sh vaqt (die Freizeit)",
        "am liebsten": "hammasidan ham ko‘proq",
        "Spaß machen": "zavq bag‘ishlamoq",
      },
      questions: [
        {
          id: "a1-u8-rq1",
          promptUz: "Matn muallifi shanba kechqurun eng ko‘p nima qilishni yoqtiradi?",
          options: [
            "Futbol tomosha qilish",
            "Oila uchun ovqat pishirish",
            "Kinoga borish",
            "Suzishga borish",
          ],
          correctIndex: 1,
        },
      ],
    },
    listening: {
      titleUz: "Bo‘sh vaqt rejalari",
      transcriptDe:
        "Was ist dein Lieblingshobby, Sara? Ich fotografiere gern in der Natur und gehe zweimal pro Woche schwimmen.",
      transcriptUz:
        "Sening sevimli hobbing nima, Sara? Tabiatda suratga olishni yoqtiraman va haftasiga ikki marta suzishga boraman.",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u8-lq1",
          promptUz: "Sara haftasiga necha marta suzishga boradi?",
          options: ["Har kuni", "Bir marta", "Ikki marta", "Bormaydi"],
          correctIndex: 2,
        },
      ],
    },
  },
  "a1-u9": {
    reading: {
      titleDe: "Eine neue Jacke für den Herbst",
      titleUz: "Kuz uchun yangi kurtka",
      textDe:
        "Im Oktober wird das Wetter kühl und es regnet oft. Deshalb braucht Karim eine warme Jacke und feste Schuhe. Im Kaufhaus findet er eine dunkelblaue Jacke für 59 Euro. Sie ist nicht teuer und passt ihm sehr gut.",
      glossary: {
        kühl: "salqin",
        deshalb: "shuning uchun",
        Kaufhaus: "katta do‘kon / univermag",
        passen: "mos kelmoq / yarashmoq",
      },
      questions: [
        {
          id: "a1-u9-rq1",
          promptUz: "To‘q ko‘k kurtka necha yevro turadi?",
          options: ["39 yevro", "49 yevro", "59 yevro", "69 yevro"],
          correctIndex: 2,
        },
      ],
    },
    listening: {
      titleUz: "Ob-havo va kiyim tanlash",
      transcriptDe:
        "Wie ist das Wetter heute in Hamburg? Es ist windig und kühl bei elf Grad. Nimm besser einen Schal und einen Regenschirm mit!",
      transcriptUz:
        "Bugun Gamburgda ob-havo qanday? Shamolli va salqin, 11 daraja iliq. Yaxshisi sharf va soyabonni o‘zing bilan ol!",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u9-lq1",
          promptUz: "Gamburgda necha daraja harorat?",
          options: ["5 daraja", "11 daraja", "18 daraja", "22 daraja"],
          correctIndex: 1,
        },
      ],
    },
  },
  "a1-u10": {
    reading: {
      titleDe: "Eine Zugreise nach München",
      titleUz: "Myunxenga poyezd safari",
      textDe:
        "Im Sommer fahren wir mit dem Zug in den Urlaub nach München. Die Fahrt dauert vier Stunden. Wir haben zwei Fahrkarten mit Sitzplatzreservierung gekauft. Im Hotel übernachten wir drei Nächte und besuchen viele Museen.",
      glossary: {
        Fahrt: "safar / yo‘l (die Fahrt)",
        Fahrkarte: "yo‘l chiptasi (die Fahrkarte)",
        übernachten: "tunamoq",
      },
      questions: [
        {
          id: "a1-u10-rq1",
          promptUz: "Myunxenga poyezd safari necha soat davom etadi?",
          options: ["2 soat", "3 soat", "4 soat", "5 soat"],
          correctIndex: 2,
        },
        {
          id: "a1-u10-rq2",
          promptUz: "Ular mehmonxonada necha kecha qolishadi?",
          options: ["2 kecha", "3 kecha", "4 kecha", "7 kecha"],
          correctIndex: 1,
        },
      ],
    },
    listening: {
      titleUz: "Vokzaldagi e’lon",
      transcriptDe:
        "Achtung am Gleis vier: Der ICE nach München Hauptbahnhof fährt heute um vierzehn Uhr zwanzig ab. Bitte steigen Sie ein!",
      transcriptUz:
        "4-yo‘lga diqqat: Myunxen bosh vokzaliga boradigan tezyurar ICE poyezdi bugun soat 14:20 da jo‘naydi. Iltimos, poyezdga chiqing!",
      maxPlaysInTestMode: 2,
      questions: [
        {
          id: "a1-u10-lq1",
          promptUz: "Poyezd nechanchi yo‘ldan (Gleis) soat nechada jo‘naydi?",
          options: [
            "2-yo‘ldan soat 12:40 da",
            "4-yo‘ldan soat 14:20 da",
            "6-yo‘ldan soat 16:00 da",
            "8-yo‘ldan soat 14:00 da",
          ],
          correctIndex: 1,
        },
      ],
    },
  },
};

export const A2_LESSON_SUITES: Record<
  string,
  { reading?: ReadingBlock; listening?: ListeningBlock }
> = {
  "a2-u2-l1": {
    reading: {
      titleDe: "Umzug und neue Nachbarschaft",
      titleUz: "Ko‘chib o‘tish va yangi qo‘shnilar",
      textDe:
        "Letzte Woche bin ich in eine ruhige Wohnung gezogen. Ich habe den Schreibtisch ans Fenster gestellt, weil ich beim Lernen viel Tageslicht brauche. Über mir wohnt eine nette Familie, die mir gleich am ersten Tag geholfen hat. Nur die Hausordnung muss man ab 22 Uhr beachten, denn dann beginnt die Nachtruhe.",
      glossary: {
        umziehen: "ko‘chib o‘tmoq",
        Hausordnung: "uy ichki tartib qoidalari",
        Nachtruhe: "tungi tinchlik vaqti",
      },
      questions: [
        {
          id: "a2-u2-rq1",
          promptUz: "Nega muallif yozuv stolini deraza yoniga qo‘ydi?",
          options: [
            "Xona kichkina bo‘lgani uchun",
            "O‘qish paytida ko‘p tabiiy yorug‘lik kerak bo‘lgani uchun",
            "Qo‘shnilarni ko‘rish uchun",
            "Internet yaxshi ishlashi uchun",
          ],
          correctIndex: 1,
        },
      ],
    },
  },
  "a2-u3-l1": {
    reading: {
      titleDe: "Wie ich Deutsch gelernt habe",
      titleUz: "Nemis tilini qanday o‘rganganman",
      textDe:
        "Vor zwei Jahren habe ich in Taschkent einen Deutschkurs begonnen. Am Anfang war die Grammatik schwer, aber ich habe jeden Tag zwanzig Minuten neue Wörter wiederholt. Als ich zum ersten Mal einen kurzen Podcast verstanden habe, war ich sehr stolz. Letzten Sommer bin ich nach Leipzig geflogen und habe dort einen Intensivkurs besucht.",
      glossary: {
        "am Anfang": "boshida",
        stolz: "faxrlangan / g‘ururlangan",
        Intensivkurs: "intensiv kurs",
      },
      questions: [
        {
          id: "a2-u3-rq1",
          promptUz: "Muallif har kuni necha daqiqa yangi so‘zlarni takrorlagan?",
          options: ["10 daqiqa", "15 daqiqa", "20 daqiqa", "45 daqiqa"],
          correctIndex: 2,
        },
      ],
    },
  },
  "a2-u6-l2": {
    reading: {
      titleDe: "Mein Leben in zehn Jahren",
      titleUz: "O‘n yildan keyingi hayotim",
      textDe:
        "Nach meinem Abschluss möchte ich zuerst zwei Jahre Berufserfahrung sammeln. Wenn ich die Möglichkeit hätte, würde ich gern ein Masterstudium in Deutschland machen, um meine Fachkenntnisse zu vertiefen. In zehn Jahren sehe ich mich als Projektleiter, der regelmäßig zwischen Taschkent und Berlin arbeitet.",
      glossary: {
        Berufserfahrung: "ish tajribasi",
        vertiefen: "chuqurlashtirmoq",
        Projektleiter: "loyiha rahbari",
      },
      questions: [
        {
          id: "a2-u6-rq1",
          promptUz: "Muallif Germaniyada magistraturani nima maqsadda o‘qimoqchi?",
          options: [
            "Faqat sayohat qilish uchun",
            "Mutaxassislik bilimlarini chuqurlashtirish uchun",
            "Nemis tilini nol darajadan boshlash uchun",
            "Shahar almashtirish uchun",
          ],
          correctIndex: 1,
        },
      ],
    },
  },
};

const ESSAY_PROMPTS_BY_TOPIC: Record<string, { de: string; uz: string }> = {
  kundalik: {
    de: "Stellen Sie sich kurz vor: Name, Herkunft, Wohnort und Hobbys (3–4 Sätze).",
    uz: "O‘zingizni qisqacha tanishtiring: ism, kelib chiqish, yashash joyi va hobbilar (3–4 gap).",
  },
  oila: {
    de: "Beschreiben Sie Ihre Familie: Wer gehört dazu und was machen Ihre Eltern/Geschwister?",
    uz: "Oilangizni tasvirlang: oilada kimlar bor va ota-ona/aka-ukalaringiz nima qiladi?",
  },
  ovqat: {
    de: "Was essen und trinken Sie gern zum Frühstück oder im Restaurant?",
    uz: "Nonushtada yoki restoranda nima yeb-ichishni yoqtirasiz? (3–4 gap yozing).",
  },
  shahar: {
    de: "Wie fahren Sie zur Arbeit oder zum Kurs und was gibt es in Ihrer Straße?",
    uz: "Ishga yoki kursga qanday borasiz va ko‘changizda qanday binolar bor?",
  },
  uy: {
    de: "Beschreiben Sie Ihr Zimmer oder Ihre Wohnung (Es gibt …, neben dem Fenster …).",
    uz: "Xonangiz yoki kvartirangizni tasvirlang («Es gibt ...» va joylashuv predloglari bilan).",
  },
  sogliq: {
    de: "Was tun Sie, um gesund zu bleiben? Schreiben Sie 3–4 Sätze mit «sollen / müssen».",
    uz: "Sog‘lom bo‘lish uchun nima qilasiz? «sollen / müssen» bilan 3–4 gap yozing.",
  },
  ish: {
    de: "Schreiben Sie über Ihren Beruf oder Ihren Traumberuf und Ihren Arbeitstag.",
    uz: "Kasbingiz yoki orzuingizdagi kasb hamda ish kuningiz haqida 3–4 gap yozing.",
  },
  hobbi: {
    de: "Was machen Sie am liebsten in Ihrer Freizeit oder am Wochenende?",
    uz: "Bo‘sh vaqtingizda yoki dam olish kunlari nima qilishni yoqtirasiz?",
  },
  kiyim: {
    de: "Welche Kleidung tragen Sie gern und wie ist das Wetter heute bei Ihnen?",
    uz: "Qanday kiyim kiyishni yoqtirasiz va bugun sizda ob-havo qanday?",
  },
  sayohat: {
    de: "Wohin möchten Sie gern reisen und wie buchen Sie ein Hotel oder einen Zug?",
    uz: "Qayerga sayohat qilishni xohlaysiz va mehmonxona/poyezdni qanday band qilasiz?",
  },
  otmish: {
    de: "Erzählen Sie im Perfekt: Was haben Sie letztes Wochenende gemacht?",
    uz: "Perfekt zamonida o‘tgan dam olish kuni nima qilganingizni 3–4 gapda yozing.",
  },
  ekologiya: {
    de: "Stadt oder Land? Schreiben Sie Ihre Meinung mit «Meiner Meinung nach …» oder «weil».",
    uz: "Shahar yoki qishloq? «Meiner Meinung nach ...» yoki «weil» bilan fikringizni yozing.",
  },
  bayram: {
    de: "Wie feiern Sie Nawruz oder Ihren Geburtstag? Laden Sie einen Freund kurz ein.",
    uz: "Navro‘z yoki tug‘ilgan kuningizni qanday nishonlaysiz? Do‘stingizga qisqa taklif yozing.",
  },
  media: {
    de: "Wofür nutzen Sie Ihr Smartphone täglich und wie schützen Sie Ihre Daten?",
    uz: "Smartfondan har kuni nima uchun foydalanasiz va ma’lumotlaringizni qanday himoya qilasiz?",
  },
  talim: {
    de: "Warum lernen Sie Deutsch? Nutzen Sie «um … zu» oder «damit» in 3 Sätzen.",
    uz: "Nima uchun nemis tilini o‘rganyapsiz? «um ... zu» yoki «damit» bilan 3 gap yozing.",
  },
  idora: {
    de: "Schreiben Sie eine höfliche Bitte mit «Könnten Sie mir bitte …?» für ein Amt oder eine Bank.",
    uz: "Idora yoki bank uchun «Könnten Sie mir bitte ...?» bilan muloyim murojaat yozing.",
  },
  kelajak: {
    de: "Wo sehen Sie sich in 5 Jahren? Schreiben Sie 3 Sätze mit «würde / hätte / möchte».",
    uz: "O‘zingizni 5 yildan keyin qayerda ko‘rasiz? «würde / hätte / möchte» bilan 3 gap yozing.",
  },
};

export function getTopicEssayPrompt(topic?: string): { de: string; uz: string } {
  const norm = normalizeLessonTopic(topic);
  return ESSAY_PROMPTS_BY_TOPIC[norm] ?? ESSAY_PROMPTS_BY_TOPIC.kundalik;
}
