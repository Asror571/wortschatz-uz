export interface A0AlphabetLetter {
  letter: string;
  special?: boolean;
  uzbekSound: string;
  ipa?: string;
  mouthTipUz: string;
  pitfallUz?: string;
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
  { letter: "A a", ipa: "/aː/, /a/", uzbekSound: "a (ochiq)", mouthTipUz: "Og‘izni keng oching — qisqa (Apfel) va cho‘ziq (Abend) shakli bor.", exampleDe: "Apfel", exampleUz: "olma" },
  { letter: "Ä ä", special: true, ipa: "/ɛː/, /ɛ/", uzbekSound: "e (yumshoq / ochiq)", mouthTipUz: "Til 'e' holatida, jag‘ biroz pastroq tushadi: Äpfel (qisqa), Käse (cho‘ziq).", pitfallUz: "‘a’ deb o‘qimang! ‘Äpfel’ -> ‘epfel’, ‘Käse’ -> ‘ke:ze’.", exampleDe: "Äpfel", exampleUz: "olmalar" },
  { letter: "B b", ipa: "/b/, /p/", uzbekSound: "b (oxirida p)", mouthTipUz: "Boshida aniq 'b' (Buch), lekin so‘z oxirida jarangsiz 'p' ga yaqinlashadi (ab = ap).", pitfallUz: "‘halb’ yoki ‘lieb’ oxirida ‘p’ kabi talaffuz qilinadi (Auslautverhärtung).", exampleDe: "Buch", exampleUz: "kitob" },
  { letter: "C c", ipa: "/ts/, /k/", uzbekSound: "ts / k", mouthTipUz: "Mustaqil kam uchraydi; ko‘pincha 'ch', 'ck' (=kk) va o‘zlashma so‘zlarda keladi.", exampleDe: "Café", exampleUz: "kafe" },
  { letter: "D d", ipa: "/d/, /t/", uzbekSound: "d (oxirida t)", mouthTipUz: "Til uchi yuqori tish ortiga tegadi: Danke. So‘z oxirida 't' bo‘ladi: Hund = Hunt.", pitfallUz: "‘Abend’ oxirida yumshoq ‘d’ emas, ‘t’ eshitiladi.", exampleDe: "Danke", exampleUz: "rahmat" },
  { letter: "E e", ipa: "/eː/, /ɛ/, /ə/", uzbekSound: "e (urg‘usizda qisqa)", mouthTipUz: "Urg‘uli bo‘g‘inda toza 'e' (Essen), so‘z oxirida esa yengil kuchsiz 'e' (Name).", exampleDe: "Essen", exampleUz: "ovqat" },
  { letter: "F f", ipa: "/f/", uzbekSound: "f", mouthTipUz: "Yuqori tishlar pastki labga yengil tegadi: Familie.", exampleDe: "Familie", exampleUz: "oila" },
  { letter: "G g", ipa: "/ɡ/, /k/", uzbekSound: "g (oxirida k)", mouthTipUz: "Yumshoq 'g' (Gut), so‘z oxirida esa qattiqroq 'k' (Tag = Tak), '-ig' oxiri esa '-ix' (richtig = rixtix).", pitfallUz: "‘Tag’ so‘zida oxirgi harf ‘k’ ga moyil aytiladi; ‘zwanzig’ oxiri esa yumshoq ‘x’ (-ix).", exampleDe: "Gut", exampleUz: "yaxshi" },
  { letter: "H h", ipa: "/h/ yoki cho‘zuvchi", uzbekSound: "h (yumshoq / soqov)", mouthTipUz: "So‘z boshida yengil nafas 'h' (Hallo), unlidan keyin esa o‘qilmaydi, faqat unlini cho‘zadi (Jahr, gehen).", pitfallUz: "‘Jahr’, ‘Uhr’, ‘Wohnung’ so‘zlarida ‘h’ talaffuz qilinmaydi — faqat oldingi unli cho‘ziladi!", exampleDe: "Hallo", exampleUz: "salom" },
  { letter: "I i", ipa: "/iː/, /ɪ/", uzbekSound: "i", mouthTipUz: "Lablarni biroz jilmaytiring: Ich (qisqa), Igel (cho‘ziq).", exampleDe: "Ich", exampleUz: "men" },
  { letter: "J j", ipa: "/j/", uzbekSound: "y", mouthTipUz: "O‘zbekcha 'y' kabi o‘qiladi! Ja = Ya, Jahr = Ya:r, Januar = Yanuar.", pitfallUz: "Ingliz tilidagi ‘dj’ (‘j’) emas! ‘Ja’ hech qachon ‘dja’ bo‘lmaydi.", exampleDe: "Ja", exampleUz: "ha" },
  { letter: "K k", ipa: "/kʰ/", uzbekSound: "k (nafas bilan)", mouthTipUz: "Havo chiqarib aniq 'k' ayting: Kaffee, Kind.", exampleDe: "Kaffee", exampleUz: "qahva" },
  { letter: "L l", ipa: "/l/", uzbekSound: "l (yumshoq)", mouthTipUz: "O‘zbekcha ‘l’ dan biroz yumshoqroq, til uchi yuqori milkda: Lernen.", exampleDe: "Lernen", exampleUz: "o‘rganmoq" },
  { letter: "M m", ipa: "/m/", uzbekSound: "m", mouthTipUz: "Ikki labni yopib oddiy 'm': Mutter, Morgen.", exampleDe: "Mutter", exampleUz: "ona" },
  { letter: "N n", ipa: "/n/", uzbekSound: "n", mouthTipUz: "Oddiy 'n': Name, Nein.", exampleDe: "Name", exampleUz: "ism" },
  { letter: "O o", ipa: "/oː/, /ɔ/", uzbekSound: "o (to‘la yumaloq)", mouthTipUz: "Lablarni doira shaklida oldinga chiqaring: Obst, Morgen.", pitfallUz: "O‘zbekcha ‘o‘’ emas, sof ‘o’ (ruscha/yevropacha ‘o’) tovushi.", exampleDe: "Obst", exampleUz: "meva" },
  { letter: "Ö ö", special: true, ipa: "/øː/, /œ/", uzbekSound: "o‘ (yumshoq, lab yumaloq)", mouthTipUz: "Lablarni 'o' qiling, lekin tilni 'e' aytadigan joyga qo‘ying: Öl, schön.", pitfallUz: "Oddiy ‘o’ bilan adashtirmang: ‘schon’ (allaqachon) va ‘schön’ (chiroyli) butunlay boshqa so‘zlar!", exampleDe: "Öl", exampleUz: "moy" },
  { letter: "P p", ipa: "/pʰ/", uzbekSound: "p (nafas bilan)", mouthTipUz: "Nafas bilan kuchliroq 'p': Park, Papier.", exampleDe: "Park", exampleUz: "park" },
  { letter: "Q q", ipa: "/kv/", uzbekSound: "kv", mouthTipUz: "Devarli har doim 'qu' juftligi keladi va 'kv' deb o‘qiladi: Quelle = Kvelle, Quadrat.", pitfallUz: "‘q’ tovushi nemischada yo‘q — doim ‘kv’ o‘qing.", exampleDe: "Quelle", exampleUz: "manba" },
  { letter: "R r", ipa: "/ʁ/, /ɐ/", uzbekSound: "r (bo‘g‘izdan / oxirida -a)", mouthTipUz: "So‘z boshida tomoqdan yumshoq 'r' (Rot). Bo‘g‘in oxirida esa yumshoq '-a' kabi eshitiladi (Mutter = Mutta, wir = vi:a).", pitfallUz: "‘Vater’, ‘Schwester’, ‘der’, ‘vier’ oxirida qattiq ‘r’ aytmasdan yengillashtiring.", exampleDe: "Rot", exampleUz: "qizil" },
  { letter: "S s", ipa: "/z/, /s/", uzbekSound: "z / s", mouthTipUz: "Unli oldida 'z' (Sonne = Zonne, sein = zayn); oxirida yoki 'ss' bo‘lsa jarangsiz 's' (Haus, essen).", pitfallUz: "‘Sonne’, ‘Sie’, ‘sehr’ so‘zlarini ‘s’ bilan emas, jarangli ‘z’ bilan ayting!", exampleDe: "Sonne", exampleUz: "quyosh" },
  { letter: "ß", special: true, ipa: "/s/", uzbekSound: "ss (jarangsiz)", mouthTipUz: "Cho‘ziq unli yoki diftongdan keyin jarangsiz 'ss': Straße, groß, heißen.", pitfallUz: "‘ß’ harfi ‘B’ harfi emas! Bu Eszett (ss). Katta yozuvda SS yoki ẞ bo‘ladi.", exampleDe: "Straße", exampleUz: "ko‘cha" },
  { letter: "T t", ipa: "/tʰ/", uzbekSound: "t (nafas bilan)", mouthTipUz: "Aniq va nafasli 't': Tisch, Tag.", exampleDe: "Tisch", exampleUz: "stol" },
  { letter: "U u", ipa: "/uː/, /ʊ/", uzbekSound: "u", mouthTipUz: "Lablarni oldinga cho‘zib aniq 'u': Uhr, Buch.", exampleDe: "Uhr", exampleUz: "soat" },
  { letter: "Ü ü", special: true, ipa: "/yː/, /ʏ/", uzbekSound: "u‘ (ingichka yumaloq)", mouthTipUz: "Lablarni 'u' holatida ushlab, ichkaridan 'i' tovushini ayting: über, grün, fünf.", pitfallUz: "Oddiy ‘u’ bilan farqlang: ‘Bruder’ (aka/uka) vs ‘Brüder’ (aka-ukalar).", exampleDe: "Über", exampleUz: "ustida" },
  { letter: "V v", ipa: "/f/, /v/", uzbekSound: "f (o‘zlashmada v)", mouthTipUz: "Tub nemis so‘zlarida 'f' (Vater = Fater, viel = fil, vier = fir); o‘zlashmalarda 'v' (Vase, Verb).", pitfallUz: "‘viel’ va ‘vier’ ni ‘vil/vir’ emas, ‘fil/fir’ deb o‘qing!", exampleDe: "Vater", exampleUz: "ota" },
  { letter: "W w", ipa: "/v/", uzbekSound: "v", mouthTipUz: "Doimo aniq 'v' kabi o‘qiladi! Wasser = Vasser, wir = vir, wo = vo.", pitfallUz: "Inglizcha lab yumaloqlangan ‘w’ emas — yuqori tish pastki labga tegadigan oddiy ‘v’.", exampleDe: "Wasser", exampleUz: "suv" },
  { letter: "X x", ipa: "/ks/", uzbekSound: "ks", mouthTipUz: "'ks' tovushi: Taxi, Text.", exampleDe: "Taxi", exampleUz: "taksi" },
  { letter: "Y y", ipa: "/yː/, /j/", uzbekSound: "ü / y", mouthTipUz: "O‘zlashma so‘zlarda uchraydi: Yoga (‘yo-ga’), System (‘züs-tem’).", exampleDe: "Yoga", exampleUz: "yoga" },
  { letter: "Z z", ipa: "/ts/", uzbekSound: "ts", mouthTipUz: "Har doim aniq 'ts' o‘qiladi! Zug = Tsug, Zeit = Tsayt, zwanzig = tsvantsix.", pitfallUz: "‘z’ ni o‘zbekcha ‘z’ deb o‘qimang! ‘Zahl’ = ‘Tsa:l’, ‘zwei’ = ‘tsvay’.", exampleDe: "Zug", exampleUz: "poyezd" },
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
