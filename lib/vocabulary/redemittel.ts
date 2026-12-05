export interface RedemittelPhrase {
  de: string;
  uz: string;
  exampleDe: string;
  exampleUz: string;
  level: "A2" | "B1" | "B2";
}

export interface RedemittelSection {
  id: string;
  titleDe: string;
  titleUz: string;
  examTags: Array<"Goethe" | "ÖSD" | "telc">;
  theoryUz: string;
  phrases: RedemittelPhrase[];
}

export const REDEMITTEL_SECTIONS: RedemittelSection[] = [
  {
    id: "meinung-aeussern",
    titleDe: "Meinung äußern",
    titleUz: "Shaxsiy fikr bildirish",
    examTags: ["Goethe", "ÖSD", "telc"],
    theoryUz:
      "B1/B2 yozma (Schreiben) va og‘zaki (Sprechen) qismlarida fikringizni aniq iboralar bilan boshlash yuqori ball olib keladi. 'Ich bin der Meinung, dass...' dan keyin fe’l gap oxiriga tushadi.",
    phrases: [
      {
        de: "Meiner Meinung nach ...",
        uz: "Mening fikrimcha ...",
        exampleDe: "Meiner Meinung nach ist Deutsch sehr wichtig für die Karriere.",
        exampleUz: "Mening fikrimcha, nemis tili karyera uchun juda muhim.",
        level: "B1",
      },
      {
        de: "Ich bin der Ansicht, dass ...",
        uz: "Men shunday fikrdamanki, ...",
        exampleDe: "Ich bin der Ansicht, dass man jeden Tag üben sollte.",
        exampleUz: "Men har kuni mashq qilish kerak degan fikrdaman.",
        level: "B2",
      },
      {
        de: "Ich vertrete den Standpunkt, dass ...",
        uz: "Men shu nuqtai nazarni qo‘llab-quvvatlaymanki, ...",
        exampleDe: "Ich vertrete den Standpunkt, dass Bildung kostenlos sein muss.",
        exampleUz: "Men ta’lim bepul bo‘lishi kerak degan nuqtai nazardaman.",
        level: "B2",
      },
    ],
  },
  {
    id: "einleitung",
    titleDe: "Einleitung",
    titleUz: "Kirish qismi (Mavzuni ochish)",
    examTags: ["Goethe", "telc"],
    theoryUz:
      "Insho yoki taqdimotning birinchi jumlasida mavzuning dolzarbligini ko‘rsating va o‘quvchini mavzuga olib kiring.",
    phrases: [
      {
        de: "In der heutigen Zeit wird oft über ... diskutiert.",
        uz: "Bugungi kunda ... haqida ko‘p bahs-munozara qilinmoqda.",
        exampleDe: "In der heutigen Zeit wird oft über Homeoffice diskutiert.",
        exampleUz: "Bugungi kunda masofaviy ish haqida ko‘p bahs qilinmoqda.",
        level: "B1",
      },
      {
        de: "In meinem Vortrag möchte ich auf das Thema ... eingehen.",
        uz: "Taqdimotimda ... mavzusiga to‘xtalib o‘tmoqchiman.",
        exampleDe: "In meinem Vortrag möchte ich auf das Thema Umweltschutz eingehen.",
        exampleUz: "Taqdimotimda atrof-muhitni muhofaza qilish mavzusiga to‘xtalmoqchiman.",
        level: "B1",
      },
    ],
  },
  {
    id: "argumente-nennen",
    titleDe: "Argumente nennen",
    titleUz: "Dalil va sabab keltirish",
    examTags: ["Goethe", "ÖSD", "telc"],
    theoryUz:
      "Ijobiy va salbiy tomonlarni 'Einerseits ... andererseits ...' (Bir tomondan ... boshqa tomondan ...) juftligi bilan bog‘lash matnni mantiqiy qiladi.",
    phrases: [
      {
        de: "Einerseits ..., andererseits ...",
        uz: "Bir tomondan ..., boshqa tomondan ...",
        exampleDe: "Einerseits spart man Zeit, andererseits fehlt der persönliche Kontakt.",
        exampleUz: "Bir tomondan vaqt tejaladi, boshqa tomondan jonli muloqot yetishmaydi.",
        level: "B1",
      },
      {
        de: "Ein wichtiger Vorteil ist, dass ...",
        uz: "Muhim afzalliklardan biri shundaki, ...",
        exampleDe: "Ein wichtiger Vorteil ist, dass man flexibel lernen kann.",
        exampleUz: "Muhim afzalliklardan biri shundaki, moslashuvchan o‘rganish mumkin.",
        level: "B1",
      },
      {
        de: "Darüber hinaus sollte man berücksichtigen, dass ...",
        uz: "Bundan tashqari, shuni ham hisobga olish kerakki, ...",
        exampleDe: "Darüber hinaus sollte man berücksichtigen, dass die Kosten steigen.",
        exampleUz: "Bundan tashqari, xarajatlar oshayotganini ham hisobga olish kerak.",
        level: "B2",
      },
    ],
  },
  {
    id: "beispiele-geben",
    titleDe: "Beispiele geben",
    titleUz: "Misol keltirish",
    examTags: ["Goethe", "ÖSD", "telc"],
    theoryUz:
      "Har bir asosiy dalildan keyin hayotiy misol keltirish Goethe va telc imtihonlarida mazmun (Inhalt) mezonini to‘liq qoplaydi.",
    phrases: [
      {
        de: "Ein gutes Beispiel dafür ist ...",
        uz: "Bunga yaxshi misol sifatida ... ni keltirish mumkin.",
        exampleDe: "Ein gutes Beispiel dafür ist der öffentliche Nahverkehr in Berlin.",
        exampleUz: "Bunga yaxshi misol sifatida Berlindagi jamoat transportini keltirish mumkin.",
        level: "B1",
      },
      {
        de: "Aus eigener Erfahrung weiß ich, dass ...",
        uz: "O‘z tajribamdan bilamanki, ...",
        exampleDe: "Aus eigener Erfahrung weiß ich, dass tägliches Hören sehr hilft.",
        exampleUz: "O‘z tajribamdan bilamanki, har kuni tinglash juda yordam beradi.",
        level: "B1",
      },
    ],
  },
  {
    id: "schlussfolgerung",
    titleDe: "Schlussfolgerung",
    titleUz: "Xulosa qilish",
    examTags: ["Goethe", "ÖSD", "telc"],
    theoryUz:
      "Xulosa qismida yangi dalil qo‘shmang — asosiy fikringizni 1–2 aniq jumla bilan yakunlang.",
    phrases: [
      {
        de: "Zusammenfassend lässt sich sagen, dass ...",
        uz: "Xulosa qilib aytganda, ...",
        exampleDe: "Zusammenfassend lässt sich sagen, dass Sprachkenntnisse viele Türen öffnen.",
        exampleUz: "Xulosa qilib aytganda, til bilish ko‘plab eshiklarni ochadi.",
        level: "B2",
      },
      {
        de: "Alles in allem bin ich überzeugt, dass ...",
        uz: "Umuman olganda, men aminmanki, ...",
        exampleDe: "Alles in allem bin ich überzeugt, dass sich die Mühe lohnt.",
        exampleUz: "Umuman olganda, men bu mehnat o‘zini oqlashiga aminman.",
        level: "B1",
      },
    ],
  },
];
