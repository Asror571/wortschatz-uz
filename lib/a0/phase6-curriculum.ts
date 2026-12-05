export interface A0AlphabetLetter {
  letter: string;
  special?: boolean;
  uzbekSound: string;
  mouthTipUz: string;
  exampleDe: string;
  exampleUz: string;
}

export interface A0GentleWord {
  id: string;
  lemma: string;
  article?: "der" | "die" | "das" | null;
  emoji: string;
  translationUz: string;
  explanationUz: string;
  hintUz: string;
}

export interface A0GentleLesson {
  id: string;
  phaseIndex: 1 | 2 | 3 | 4;
  titleUz: string;
  subtitleUz: string;
  words: A0GentleWord[]; // max 5 words per lesson!
}

export const A0_ALPHABET: A0AlphabetLetter[] = [
  { letter: "A a", uzbekSound: "a (ochiq)", mouthTipUz: "Og‘izni keng oching: Apfel", exampleDe: "Apfel", exampleUz: "olma" },
  { letter: "Ä ä", special: true, uzbekSound: "e (cho‘ziq)", mouthTipUz: "Lablar 'e' kabi, jag‘ biroz pastga: Äpfel", exampleDe: "Äpfel", exampleUz: "olmalar" },
  { letter: "B b", uzbekSound: "b", mouthTipUz: "Ikki labni yopib: Buch", exampleDe: "Buch", exampleUz: "kitob" },
  { letter: "C c", uzbekSound: "ts / k", mouthTipUz: "Ko‘pincha 'ch' yoki 'ck' birikmasida", exampleDe: "Café", exampleUz: "kafe" },
  { letter: "D d", uzbekSound: "d", mouthTipUz: "Til uchi yuqori tish orqasida: Danke", exampleDe: "Danke", exampleUz: "rahmat" },
  { letter: "E e", uzbekSound: "e", mouthTipUz: "O‘zbekcha 'e' ga yaqin: Essen", exampleDe: "Essen", exampleUz: "ovqat" },
  { letter: "F f", uzbekSound: "f", mouthTipUz: "Yuqori tish pastki labga tegadi: Familie", exampleDe: "Familie", exampleUz: "oila" },
  { letter: "G g", uzbekSound: "g", mouthTipUz: "Yumshoq 'g': Guten Tag", exampleDe: "Gut", exampleUz: "yaxshi" },
  { letter: "H h", uzbekSound: "h (yumshoq)", mouthTipUz: "Nafas chiqarib yumshoq 'h': Hallo", exampleDe: "Hallo", exampleUz: "salom" },
  { letter: "I i", uzbekSound: "i", mouthTipUz: "Lablarni biroz jilmaytiring: Ich", exampleDe: "Ich", exampleUz: "men" },
  { letter: "J j", uzbekSound: "y", mouthTipUz: "O‘zbekcha 'y' kabi o‘qiladi! Ja = Ya", exampleDe: "Ja", exampleUz: "ha" },
  { letter: "K k", uzbekSound: "k", mouthTipUz: "Aniq 'k': Kaffee", exampleDe: "Kaffee", exampleUz: "qahva" },
  { letter: "L l", uzbekSound: "l", mouthTipUz: "Yumshoq 'l': Lernen", exampleDe: "Lernen", exampleUz: "o‘rganmoq" },
  { letter: "M m", uzbekSound: "m", mouthTipUz: "Ikki lab yopiq: Mutter", exampleDe: "Mutter", exampleUz: "ona" },
  { letter: "N n", uzbekSound: "n", mouthTipUz: "Oddiy 'n': Name", exampleDe: "Name", exampleUz: "ism" },
  { letter: "O o", uzbekSound: "o (yumaloq)", mouthTipUz: "Lablarni doira qilib: Obst", exampleDe: "Obst", exampleUz: "meva" },
  { letter: "Ö ö", special: true, uzbekSound: "o‘ (yumshoq)", mouthTipUz: "Lablarni 'o' qilib, ichidan 'e' ayting: Öl", exampleDe: "Öl", exampleUz: "moy" },
  { letter: "P p", uzbekSound: "p", mouthTipUz: "Nafas bilan 'p': Park", exampleDe: "Park", exampleUz: "park" },
  { letter: "Q q", uzbekSound: "kv", mouthTipUz: "Doim 'qu' = 'kv' o‘qiladi: Quelle", exampleDe: "Quelle", exampleUz: "manba" },
  { letter: "R r", uzbekSound: "r (bo‘g‘izdan)", mouthTipUz: "Tomoqdan yumshoq 'r': Rot", exampleDe: "Rot", exampleUz: "qizil" },
  { letter: "S s", uzbekSound: "z / s", mouthTipUz: "Unli oldida 'z' (Sonne = Zonne)", exampleDe: "Sonne", exampleUz: "quyosh" },
  { letter: "ß", special: true, uzbekSound: "ss (jarangsiz)", mouthTipUz: "Cho‘ziq unlidan keyin aniq 'ss': Straße", exampleDe: "Straße", exampleUz: "ko‘cha" },
  { letter: "T t", uzbekSound: "t", mouthTipUz: "Aniq 't': Tisch", exampleDe: "Tisch", exampleUz: "stol" },
  { letter: "U u", uzbekSound: "u", mouthTipUz: "Lablarni oldinga cho‘zing: Uhr", exampleDe: "Uhr", exampleUz: "soat" },
  { letter: "Ü ü", special: true, uzbekSound: "u‘ (ingichka)", mouthTipUz: "Lablarni 'u' qilib, ichidan 'i' ayting: Über", exampleDe: "Über", exampleUz: "ustida" },
  { letter: "V v", uzbekSound: "f", mouthTipUz: "Ko‘pchilik nemis so‘zlarida 'f' o‘qiladi: Vater = Fater", exampleDe: "Vater", exampleUz: "ota" },
  { letter: "W w", uzbekSound: "v", mouthTipUz: "O‘zbekcha 'v' kabi: Wasser = Vasser", exampleDe: "Wasser", exampleUz: "suv" },
  { letter: "X x", uzbekSound: "ks", mouthTipUz: "'ks' tovushi: Taxi", exampleDe: "Taxi", exampleUz: "taksi" },
  { letter: "Y y", uzbekSound: "y / ü", mouthTipUz: "O‘zlashma so‘zlarda: Yoga", exampleDe: "Yoga", exampleUz: "yoga" },
  { letter: "Z z", uzbekSound: "ts", mouthTipUz: "Doim 'ts' o‘qiladi! Zug = Tsug", exampleDe: "Zug", exampleUz: "poyezd" },
];

export const A0_FOUR_PHASES = [
  {
    phaseIndex: 1 as const,
    titleUz: "1-bosqich: Alifbo va talaffuz",
    descUz: "30 ta harf, ä ö ü ß maxsus tovushlari, og‘iz holati va “Tovushni top” mashqi.",
    badge: "Alifbo",
  },
  {
    phaseIndex: 2 as const,
    titleUz: "2-bosqich: Eng kerakli 100 so‘z (Sonlar, vaqt, ranglar)",
    descUz: "Har darsda ko‘pi bilan 5 ta so‘z, katta rasmlar va doimiy o‘zbekcha izoh.",
    badge: "100 so‘z",
  },
  {
    phaseIndex: 3 as const,
    titleUz: "3-bosqich: Salomlashish va tanishuv",
    descUz: "Ilk suhbatlar: salomlashish, ism so‘rash va xayrlashish.",
    badge: "Suhbat",
  },
  {
    phaseIndex: 4 as const,
    titleUz: "4-bosqich: Artikllar asoslari (der / die / das)",
    descUz: "Rang + shakl (■ ▲ ●) orqali nemis otlarining jinsini oson tushuning.",
    badge: "Artikllar",
  },
];

export const A0_GENTLE_LESSONS: A0GentleLesson[] = [
  {
    id: "a0-p2-numbers",
    phaseIndex: 2,
    titleUz: "Sonlar (1–5)",
    subtitleUz: "Sanashni boshlaymiz · 5 ta so‘z",
    words: [
      { id: "n1", lemma: "eins", emoji: "1️⃣", translationUz: "bir", explanationUz: "'ei' birikmasi 'ay' deb o‘qiladi: ayns.", hintUz: "O‘qilishi: ayns" },
      { id: "n2", lemma: "zwei", emoji: "2️⃣", translationUz: "ikki", explanationUz: "'z' = ts, 'w' = v -> tsvay.", hintUz: "O‘qilishi: tsvay" },
      { id: "n3", lemma: "drei", emoji: "3️⃣", translationUz: "uch", explanationUz: "'ei' = ay -> dray.", hintUz: "O‘qilishi: dray" },
      { id: "n4", lemma: "vier", emoji: "4️⃣", translationUz: "to‘rt", explanationUz: "'v' = f, 'ie' = cho‘ziq i -> fi:r.", hintUz: "O‘qilishi: fi:r" },
      { id: "n5", lemma: "fünf", emoji: "5️⃣", translationUz: "besh", explanationUz: "Lablarni 'u' qilib 'i' ayting: fünf.", hintUz: "Umlaut ü bor" },
    ],
  },
  {
    id: "a0-p2-colors",
    phaseIndex: 2,
    titleUz: "Ranglar va Vaqt",
    subtitleUz: "Kundalik 5 ta asosiy so‘z",
    words: [
      { id: "c1", lemma: "rot", emoji: "🔴", translationUz: "qizil", explanationUz: "Sifatlar kichik harf bilan yoziladi.", hintUz: "Rang: qizil" },
      { id: "c2", lemma: "blau", emoji: "🔵", translationUz: "ko‘k", explanationUz: "'au' = au -> blau.", hintUz: "der rangi!" },
      { id: "c3", lemma: "grün", emoji: "🟢", translationUz: "yashil", explanationUz: "ü umlauti bilan: grün.", hintUz: "das rangi!" },
      { id: "c4", lemma: "heute", emoji: "📅", translationUz: "bugun", explanationUz: "'eu' = oy -> hoyte.", hintUz: "O‘qilishi: hoyte" },
      { id: "c5", lemma: "morgen", emoji: "🌅", translationUz: "ertaga", explanationUz: "Kichik 'm' = ertaga; katta 'Morgen' = tong.", hintUz: "Vaqt so‘zi" },
    ],
  },
  {
    id: "a0-p3-greetings",
    phaseIndex: 3,
    titleUz: "Salomlashish va rahmat",
    subtitleUz: "Har kuni ishlatiladigan 5 ta ibora",
    words: [
      { id: "g1", lemma: "Hallo", emoji: "👋", translationUz: "salom", explanationUz: "Do‘stlar va tengdoshlar uchun norasmiy salom.", hintUz: "Eng oson salom" },
      { id: "g2", lemma: "Guten Tag", emoji: "☀️", translationUz: "xayrli kun", explanationUz: "Rasmiy va hurmatli salomlashish.", hintUz: "Kun davomida" },
      { id: "g3", lemma: "Danke", emoji: "🙏", translationUz: "rahmat", explanationUz: "Minnatdorchilik bildirish.", hintUz: "Danke schön = katta rahmat" },
      { id: "g4", lemma: "Bitte", emoji: "😊", translationUz: "iltimos / arzimaydi", explanationUz: "Ham 'iltimos', ham 'arzimaydi' ma’nosida ishlatiladi.", hintUz: "2 ta ma’nosi bor" },
      { id: "g5", lemma: "Tschüss", emoji: "👋✨", translationUz: "xayr", explanationUz: "Do‘stona xayrlashish.", hintUz: "ü tovushi bor" },
    ],
  },
  {
    id: "a0-p4-articles",
    phaseIndex: 4,
    titleUz: "der ■ / die ▲ / das ● asoslari",
    subtitleUz: "5 ta eng mashhur ot va ularning artikllari",
    words: [
      { id: "a1", lemma: "Apfel", article: "der", emoji: "🍎", translationUz: "olma", explanationUz: "der = maskulin (ko‘k kvadrat ■).", hintUz: "der Apfel ■" },
      { id: "a2", lemma: "Familie", article: "die", emoji: "👨‍👩‍👧", translationUz: "oila", explanationUz: "'-ie' qo‘shimchali otlar doim die (▲).", hintUz: "die Familie ▲" },
      { id: "a3", lemma: "Haus", article: "das", emoji: "🏠", translationUz: "uy", explanationUz: "das = neutrum (yashil doira ●).", hintUz: "das Haus ●" },
      { id: "a4", lemma: "Buch", article: "das", emoji: "📖", translationUz: "kitob", explanationUz: "das Buch (ko‘pligi: die Bücher).", hintUz: "das Buch ●" },
      { id: "a5", lemma: "Straße", article: "die", emoji: "🛣️", translationUz: "ko‘cha", explanationUz: "'-e' bilan tugaydigan otlarning ko‘pi die (▲).", hintUz: "die Straße ▲" },
    ],
  },
];
