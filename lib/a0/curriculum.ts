export type A0ExerciseType =
  | "listen_pick"
  | "picture_word"
  | "word_translation"
  | "build_sentence"
  | "type_hear"
  | "match_pairs"
  | "article_drag"
  | "speak_compare"
  | "flashcard_review";

export interface A0LessonItem {
  key: string;
  german: string;
  uzbek: string;
  article?: "der" | "die" | "das";
  emoji?: string;
  phoneticHint?: string;
  mouthTipUz?: string;
  pitfallUz?: string;
  examples?: Array<{ de: string; uz: string }>;
}

export interface A0Exercise {
  id: string;
  type: A0ExerciseType;
  unitSlug: string;
  promptUz: string;
  audioText?: string;
  emoji?: string;
  germanDisplay?: string;
  options?: string[];
  /** For build_sentence: ordered correct words; UI shuffles them */
  sentenceWords?: string[];
  /** For match_pairs: pairs of German -> Uzbek */
  pairs?: Array<{ de: string; uz: string }>;
  /** For article_drag: noun without article */
  noun?: string;
  correctAnswer: string;
  hintUz: string;
  whyUz: string;
}

export interface A0Lesson {
  slug: string;
  lessonNumber: number;
  titleDe: string;
  titleUz: string;
  estimatedMinutes: number;
  xpReward: number;
  hookUz: string;
  explanationUz: string;
  items: A0LessonItem[];
  exercises: A0Exercise[];
}

export interface A0Unit {
  slug: string;
  unitNumber: number;
  titleDe: string;
  titleUz: string;
  descriptionUz: string;
  iconEmoji: string;
  estimatedMinutes: number;
  isFinalCheck?: boolean;
  lessons: A0Lesson[];
}

function ex(
  id: string,
  unitSlug: string,
  type: A0ExerciseType,
  rest: Omit<A0Exercise, "id" | "unitSlug" | "type">,
): A0Exercise {
  return { id, unitSlug, type, ...rest };
}

export const A0_UNITS: A0Unit[] = [
  // =========================================================
  // UNIT 1: DAS ALPHABET UND DIE AUSSPRACHE
  // =========================================================
  {
    slug: "unit-1-aussprache",
    unitNumber: 1,
    titleDe: "Das Alphabet und die Aussprache",
    titleUz: "Alifbo va to‘g‘ri talaffuz",
    descriptionUz:
      "Nemis harflari, umlautlar (ä, ö, ü), diftonglar va o‘zbek o‘quvchilari uchun eng muhim talaffuz qoidalari.",
    iconEmoji: "🔤",
    estimatedMinutes: 30,
    lessons: [
      {
        slug: "u1-l1-alphabet",
        lessonNumber: 1,
        titleDe: "Das deutsche Alphabet (A–Z)",
        titleUz: "Nemis alifbosi (A–Z)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Nemis alifbosida 26 ta asosiy harf bor — aksariyati o‘zbek lotiniga o‘xshaydi!",
        explanationUz:
          "Nemis tilida so‘zlar deyarli yozilganidek o‘qiladi. Faqat bir nechta harflar (J = y, Y = yu/i, Q = kv) o‘zbekchadan farq qiladi.",
        items: [
          {
            key: "a0-u1-a-g",
            german: "A, B, C, D, E, F, G",
            uzbek: "a, be, tse, de, e, ef, ge",
            emoji: "🔤",
            mouthTipUz: "A va E harflarini aniq, qisqa va ravon ayting.",
            examples: [
              { de: "Apfel", uz: "olma" },
              { de: "Buch", uz: "kitob" },
              { de: "Deutsch", uz: "nemis tili" },
              { de: "Essen", uz: "ovqat" },
              { de: "Freund", uz: "do‘st" },
            ],
          },
          {
            key: "a0-u1-h-n",
            german: "H, I, J, K, L, M, N",
            uzbek: "ha, i, yot, ka, el, em, en",
            emoji: "🗣️",
            pitfallUz:
              "J harfi nemis tilida 'j' emas, doim 'y' deb o‘qiladi: Ja = Ya!",
            mouthTipUz:
              "J ni o‘zbekcha 'y' (yaxshi so‘zidagidek) talaffuz qiling.",
            examples: [
              { de: "Ja", uz: "ha" },
              { de: "Jahr", uz: "yil" },
              { de: "jung", uz: "yosh" },
              { de: "Jacke", uz: "kurtka" },
              { de: "Juli", uz: "iyul" },
            ],
          },
          {
            key: "a0-u1-o-z",
            german: "O, P, Q, R, S, T, U, V, W, X, Y, Z",
            uzbek: "o, pe, ku, er, es, te, u, fau, ve, iks, ipsilon, tset",
            emoji: "✨",
            pitfallUz: "Z harfi 'z' emas, 'ts' (tset) deb o‘qiladi!",
            examples: [
              { de: "Name", uz: "ism" },
              { de: "Pause", uz: "tanaffus" },
              { de: "Tisch", uz: "stol" },
              { de: "Uhr", uz: "soat" },
              { de: "Zug", uz: "poyezd" },
            ],
          },
        ],
        exercises: [
          ex("u1-l1-e1", "unit-1-aussprache", "listen_pick", {
            promptUz: "Audioni tinglang va to‘g‘ri so‘zni tanlang",
            audioText: "Ja",
            options: ["Ja", "Da", "Na", "Sa"],
            correctAnswer: "Ja",
            hintUz: "Nemis tilida J harfi 'y' deb o‘qiladi.",
            whyUz:
              "Ja ('ya') — 'ha' degani. J harfi nemischada doim 'y' tovushini beradi.",
          }),
          ex("u1-l1-e2", "unit-1-aussprache", "word_translation", {
            promptUz: "'Apfel' so‘zining ma’nosini toping",
            germanDisplay: "Apfel",
            audioText: "Apfel",
            options: ["olma", "kitob", "stol", "soat"],
            correctAnswer: "olma",
            hintUz: "Meva nomi.",
            whyUz: "Der Apfel — olma.",
          }),
          ex("u1-l1-e3", "unit-1-aussprache", "listen_pick", {
            promptUz: "Qaysi so‘zda J harfi 'y' bo‘lib eshitiladi?",
            audioText: "Jacke",
            options: ["Jacke", "Kaffee", "Tisch", "Buch"],
            correctAnswer: "Jacke",
            hintUz: "Kiyim nomi ('yake').",
            whyUz: "Jacke ('yake') — kurtka.",
          }),
          ex("u1-l1-e4", "unit-1-aussprache", "speak_compare", {
            promptUz: "Tinglang va o‘zingiz qaytarib solishtiring",
            germanDisplay: "Ja, das ist ein Apfel.",
            audioText: "Ja, das ist ein Apfel.",
            correctAnswer: "Ja, das ist ein Apfel.",
            hintUz: "J ni 'y' deb ayting: Ya, das ist ayn Apfel.",
            whyUz: "Talaffuzni eshitib qaytarish xotirani tez mustahkamlaydi.",
          }),
          ex("u1-l1-e5", "unit-1-aussprache", "match_pairs", {
            promptUz: "So‘zlarni tarjimasi bilan moslashtiring",
            pairs: [
              { de: "Ja", uz: "ha" },
              { de: "Buch", uz: "kitob" },
              { de: "Uhr", uz: "soat" },
              { de: "Freund", uz: "do‘st" },
            ],
            correctAnswer: "matched",
            hintUz: "Har bir nemischa so‘zni o‘zbekcha ma’nosi bilan juftlang.",
            whyUz: "Asosiy so‘zlar keyingi darslarda ham qayta uchraydi.",
          }),
        ],
      },
      {
        slug: "u1-l2-umlauts",
        lessonNumber: 2,
        titleDe: "Umlaute: ä, ö, ü und ß",
        titleUz: "Umlautlar (ä, ö, ü) va ß harfi",
        estimatedMinutes: 6,
        xpReward: 25,
        hookUz:
          "Umlautlar nemis tilining o‘ziga xos musiqasi — to‘g‘ri lab shakli bilan juda oson!",
        explanationUz:
          "ä harfi keng 'e' kabi o‘qiladi. ö va ü tovushlari o‘zbek tilida yo‘q: labingizni dumaloq qilib 'e' aytsangiz ö, 'i' aytsangiz ü chiqadi. ß (Eszett) esa kuchli 'ss' dir.",
        items: [
          {
            key: "a0-u1-ae",
            german: "ä (Ä)",
            uzbek: "keng 'e' tovushi",
            emoji: "🍎",
            mouthTipUz: "Og‘izni 'a' aytgandek oching, lekin 'e' deng.",
            examples: [
              { de: "Äpfel", uz: "olmalar" },
              { de: "Bäcker", uz: "novvoy" },
              { de: "Mädchen", uz: "qiz bola" },
              { de: "spät", uz: "kech" },
              { de: "Käse", uz: "pishloq" },
            ],
          },
          {
            key: "a0-u1-oe",
            german: "ö (Ö)",
            uzbek: "dumaloq labli 'e' (o‘zbekchada muqobili yo‘q)",
            emoji: "🎧",
            pitfallUz:
              "O‘zbekcha 'o‘' bilan adashtirmang: til oldinga chiqadi, lab esa 'o' shaklida dumaloq qoladi.",
            mouthTipUz:
              "Labingizni 'o' shaklida dumaloqlang va 'e' tovushini ayting.",
            examples: [
              { de: "hören", uz: "tinglamoq" },
              { de: "schön", uz: "chiroyli" },
              { de: "öffnen", uz: "ochmoq" },
              { de: "Köln", uz: "Kyoln shahri" },
              { de: "Löffel", uz: "qoshiq" },
            ],
          },
          {
            key: "a0-u1-ue",
            german: "ü (Ü)",
            uzbek: "dumaloq labli 'i' (o‘zbekchada muqobili yo‘q)",
            emoji: "🚪",
            pitfallUz:
              "Oddiy 'u' emas! 'u' desangiz ma’no o‘zgarib ketishi mumkin (Mutter ≠ Mütter).",
            mouthTipUz:
              "Labingizni hushtak chalgandek dumaloq qiling va 'i' ayting.",
            examples: [
              { de: "Tür", uz: "eshik" },
              { de: "üben", uz: "mashq qilmoq" },
              { de: "grün", uz: "yashil" },
              { de: "Bücher", uz: "kitoblar" },
              { de: "fünf", uz: "besh" },
            ],
          },
          {
            key: "a0-u1-eszett",
            german: "ß (Eszett)",
            uzbek: "kuchli qo‘sh 'ss' tovushi",
            emoji: "🛣️",
            pitfallUz:
              "ß harfi hech qachon 'B' harfi emas! Doim 'ss' deb o‘qiladi.",
            mouthTipUz: "Uzun unlidan keyin kuchli, jarangsiz 's' ayting.",
            examples: [
              { de: "Straße", uz: "ko‘cha" },
              { de: "groß", uz: "katta" },
              { de: "heißen", uz: "atalmoq" },
              { de: "weiß", uz: "oq" },
              { de: "Fuß", uz: "oyoq" },
            ],
          },
        ],
        exercises: [
          ex("u1-l2-e1", "unit-1-aussprache", "listen_pick", {
            promptUz: "Tinglang va umlautli to‘g‘ri so‘zni tanlang",
            audioText: "schön",
            options: ["schön", "schon", "Sohn", "Schein"],
            correctAnswer: "schön",
            hintUz: "Ma’nosi: chiroyli.",
            whyUz:
              "schön ('chiroyli') ö bilan, schon ('allaqachon') esa oddiy o bilan aytiladi.",
          }),
          ex("u1-l2-e2", "unit-1-aussprache", "listen_pick", {
            promptUz: "Qaysi so‘zda ü tovushi bor?",
            audioText: "Tür",
            options: ["Tür", "Tor", "Tier", "Tee"],
            correctAnswer: "Tür",
            hintUz: "Ma’nosi: eshik.",
            whyUz: "Die Tür — eshik. Labni dumaloq qilib 'i' aytiladi.",
          }),
          ex("u1-l2-e3", "unit-1-aussprache", "word_translation", {
            promptUz: "'Straße' qanday o‘qiladi va nimani anglatadi?",
            germanDisplay: "Straße",
            audioText: "Straße",
            options: ["ko‘cha (shtrase)", "uy (shtrabe)", "eshik", "pishloq"],
            correctAnswer: "ko‘cha (shtrase)",
            hintUz: "ß harfi doim 'ss' deb o‘qiladi.",
            whyUz: "Straße — ko‘cha. ß hech qachon 'b' emas.",
          }),
          ex("u1-l2-e4", "unit-1-aussprache", "type_hear", {
            promptUz: "Eshitgan so‘zingizni yozing (ß yoki ss qabul qilinadi)",
            audioText: "groß",
            correctAnswer: "groß",
            hintUz: "Ma’nosi: katta. 'g' harfi bilan boshlanadi.",
            whyUz: "groß — katta.",
          }),
          ex("u1-l2-e5", "unit-1-aussprache", "speak_compare", {
            promptUz: "ö va ü tovushlarini lab shakliga e’tibor berib ayting",
            germanDisplay: "Die grüne Tür ist schön.",
            audioText: "Die grüne Tür ist schön.",
            correctAnswer: "Die grüne Tür ist schön.",
            hintUz: "grüne, Tür (ü), schön (ö).",
            whyUz:
              "Yashil eshik chiroyli — bir gapda ham ü, ham ö mashq qilinadi.",
          }),
        ],
      },
      {
        slug: "u1-l3-diphthongs",
        lessonNumber: 3,
        titleDe: "Diphthonge: ei, eu, äu, ie",
        titleUz: "Qo‘sh unlilar: ei, eu, äu, ie",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Bu 4 ta kombinatsiyani bilsangiz, nemischa matnlarning yarmini xatosiz o‘qiysiz!",
        explanationUz:
          "ei = 'ay' (eins = ayns), ie = cho‘ziq 'i:' (sie = zi:). eu va äu esa bir xil 'oy' deb o‘qiladi (Deutsch = Doych).",
        items: [
          {
            key: "a0-u1-ei",
            german: "ei → [ay]",
            uzbek: "'ay' deb o‘qiladi",
            emoji: "1️⃣",
            pitfallUz: "ei ni 'ey' deb o‘qimang — har doim 'ay'!",
            examples: [
              { de: "eins", uz: "bir" },
              { de: "mein", uz: "mening" },
              { de: "nein", uz: "yo‘q" },
              { de: "Zeit", uz: "vaqt" },
              { de: "Reise", uz: "sayohat" },
            ],
          },
          {
            key: "a0-u1-ie",
            german: "ie → [i:]",
            uzbek: "cho‘ziq 'i:' deb o‘qiladi",
            emoji: "🎵",
            pitfallUz:
              "ei = ay, ie = i: — ikkinchi harfga qarab eslab qolish oson!",
            examples: [
              { de: "wie", uz: "qanday" },
              { de: "sie", uz: "u (ayol) / ular" },
              { de: "hier", uz: "bu yerda" },
              { de: "Liebe", uz: "sevgi" },
              { de: "vier", uz: "to‘rt" },
            ],
          },
          {
            key: "a0-u1-eu",
            german: "eu / äu → [oy]",
            uzbek: "'oy' deb o‘qiladi",
            emoji: "🇩🇪",
            mouthTipUz:
              "O‘zbekcha 'oy' (oyna so‘zidagidek) aniq talaffuz qiling.",
            examples: [
              { de: "Deutsch", uz: "nemis tili" },
              { de: "heute", uz: "bugun" },
              { de: "neu", uz: "yangi" },
              { de: "Freund", uz: "do‘st" },
              { de: "Häuser", uz: "uylar" },
            ],
          },
        ],
        exercises: [
          ex("u1-l3-e1", "unit-1-aussprache", "listen_pick", {
            promptUz: "Audioni tinglang: ei [ay] yoki ie [i:]?",
            audioText: "nein",
            options: ["nein", "nie", "neu", "nun"],
            correctAnswer: "nein",
            hintUz: "'nayn' — yo‘q.",
            whyUz: "nein ('nayn') da ei = ay.",
          }),
          ex("u1-l3-e2", "unit-1-aussprache", "listen_pick", {
            promptUz: "Qaysi so‘zda eu = 'oy' eshitildi?",
            audioText: "heute",
            options: ["heute", "hier", "Haus", "haben"],
            correctAnswer: "heute",
            hintUz: "Ma’nosi: bugun.",
            whyUz: "heute ('hoyte') — bugun.",
          }),
          ex("u1-l3-e3", "unit-1-aussprache", "word_translation", {
            promptUz: "'hier' so‘zining ma’nosi nima?",
            germanDisplay: "hier",
            audioText: "hier",
            options: ["bu yerda", "bugun", "yangi", "vaqt"],
            correctAnswer: "bu yerda",
            hintUz: "ie = cho‘ziq i: ('hi:r').",
            whyUz: "hier — bu yerda.",
          }),
          ex("u1-l3-e4", "unit-1-aussprache", "match_pairs", {
            promptUz: "Diftongli so‘zlarni tarjimasi bilan bog‘lang",
            pairs: [
              { de: "eins", uz: "bir" },
              { de: "vier", uz: "to‘rt" },
              { de: "heute", uz: "bugun" },
              { de: "neu", uz: "yangi" },
            ],
            correctAnswer: "matched",
            hintUz: "eins=1, vier=4, heute=bugun, neu=yangi.",
            whyUz: "ei=ay, ie=i:, eu=oy qoidasini amalda mustahkamladingiz.",
          }),
          ex("u1-l3-e5", "unit-1-aussprache", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Ich lerne heute Deutsch.",
            audioText: "Ich lerne heute Deutsch.",
            correctAnswer: "Ich lerne heute Deutsch.",
            hintUz: "heute ('hoyte'), Deutsch ('Doych').",
            whyUz: "Bugun nemis tilini o‘rganyapman.",
          }),
        ],
      },
      {
        slug: "u1-l4-ch-sch",
        lessonNumber: 4,
        titleDe: "ch (ich / ach) und sch",
        titleUz: "ch (yumshoq/qattiq) va sch tovushlari",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Nemis tilidagi 'ch' ikki xil o‘qiladi — qaysi unlidan keyin kelishiga qarang!",
        explanationUz:
          "a, o, u, au dan keyin 'ch' qattiq o‘zbekcha 'x' (Buch, Nacht) kabi o‘qiladi. i, e, ä, ö, ü dan keyin esa yumshoq 'sh/h' orasidagi tovush (ich, nicht) chiqadi. sch esa doim 'sh' dir.",
        items: [
          {
            key: "a0-u1-ich",
            german: "ch (yumshoq: ich-Laut)",
            uzbek: "i, e, ä, ö, ü dan keyin yumshoq tovush",
            emoji: "🌬️",
            pitfallUz:
              "O‘zbeklar ko‘pincha 'ich' ni qattiq 'ix' yoki 'ish' deydi. Tilni tanglayga yaqinlashtirib, yumshoq nafas chiqaring.",
            mouthTipUz:
              "'i' aytayotgandek tilni ko‘taring va havo chiqaring (mushukcha tovushidek).",
            examples: [
              { de: "ich", uz: "men" },
              { de: "nicht", uz: "emas" },
              { de: "Milch", uz: "sut" },
              { de: "sprechen", uz: "gapirmoq" },
              { de: "Bücher", uz: "kitoblar" },
            ],
          },
          {
            key: "a0-u1-ach",
            german: "ch (qattiq: ach-Laut)",
            uzbek: "a, o, u, au dan keyin 'x' tovushi",
            emoji: "🌙",
            mouthTipUz: "O‘zbekcha 'xat' so‘zidagi 'x' bilan bir xil!",
            examples: [
              { de: "Buch", uz: "kitob" },
              { de: "Nacht", uz: "tun" },
              { de: "machen", uz: "qilmoq" },
              { de: "auch", uz: "ham" },
              { de: "kochen", uz: "ovqat pishirmoq" },
            ],
          },
          {
            key: "a0-u1-sch",
            german: "sch → [sh]",
            uzbek: "doim 'sh' deb o‘qiladi",
            emoji: "🏫",
            mouthTipUz: "Lablarni biroz oldinga chiqarib 'sh' ayting.",
            examples: [
              { de: "Schule", uz: "maktab" },
              { de: "Tisch", uz: "stol" },
              { de: "Fisch", uz: "baliq" },
              { de: "schlafen", uz: "uxlamoq" },
              { de: "schreiben", uz: "yozmoq" },
            ],
          },
        ],
        exercises: [
          ex("u1-l4-e1", "unit-1-aussprache", "listen_pick", {
            promptUz: "Qaysi so‘zda qattiq 'x' (ach-Laut) bor?",
            audioText: "Nacht",
            options: ["Nacht", "nicht", "Milch", "ich"],
            correctAnswer: "Nacht",
            hintUz: "'a' unlisidan keyin qattiq 'x' o‘qiladi.",
            whyUz: "Nacht ('naxt') — tun. 'a' dan keyin ch qattiq o‘qiladi.",
          }),
          ex("u1-l4-e2", "unit-1-aussprache", "listen_pick", {
            promptUz: "Tinglang va 'sch' tovushli so‘zni toping",
            audioText: "Schule",
            options: ["Schule", "Stuhl", "Suppe", "Sohn"],
            correctAnswer: "Schule",
            hintUz: "Ma’nosi: maktab.",
            whyUz: "Die Schule ('shule') — maktab.",
          }),
          ex("u1-l4-e3", "unit-1-aussprache", "word_translation", {
            promptUz: "'Milch' nimani anglatadi?",
            germanDisplay: "Milch",
            audioText: "Milch",
            options: ["sut", "suv", "choy", "non"],
            correctAnswer: "sut",
            hintUz: "Ichimlik nomi.",
            whyUz: "Die Milch — sut.",
          }),
          ex("u1-l4-e4", "unit-1-aussprache", "type_hear", {
            promptUz: "Eshitgan so‘zingizni yozing",
            audioText: "Tisch",
            correctAnswer: "Tisch",
            hintUz: "Ma’nosi: stol. 'T' bilan boshlanib 'sch' bilan tugaydi.",
            whyUz: "Der Tisch — stol.",
          }),
          ex("u1-l4-e5", "unit-1-aussprache", "speak_compare", {
            promptUz: "Yumshoq 'ich' va qattiq 'Buch' farqini his qilib ayting",
            germanDisplay: "Ich lese ein Buch.",
            audioText: "Ich lese ein Buch.",
            correctAnswer: "Ich lese ein Buch.",
            hintUz: "Ich (yumshoq), Buch (qattiq 'Bux').",
            whyUz: "Men kitob o‘qiyapman.",
          }),
        ],
      },
      {
        slug: "u1-l5-sp-st-z",
        lessonNumber: 5,
        titleDe: "sp / st am Wortanfang und z = ts",
        titleUz: "So‘z boshida sp/st va z = ts qoidasi",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Nega 'Sport' nemischada 'Shport', 'Zug' esa 'Tsug' deb o‘qiladi?",
        explanationUz:
          "So‘z boshida sp = 'shp', st = 'sht' deb o‘qiladi (Stadt = Shtadt). z harfi esa har doim aniq 'ts' (Zehn = Tsen) bo‘lib chiqadi.",
        items: [
          {
            key: "a0-u1-sp",
            german: "sp- → [shp]",
            uzbek: "so‘z boshida 'shp'",
            emoji: "⚽",
            examples: [
              { de: "Sport", uz: "sport" },
              { de: "sprechen", uz: "gapirmoq" },
              { de: "spät", uz: "kech" },
              { de: "spielen", uz: "o‘ynamoq" },
              { de: "Spaß", uz: "zavq, xursandchilik" },
            ],
          },
          {
            key: "a0-u1-st",
            german: "st- → [sht]",
            uzbek: "so‘z boshida 'sht'",
            emoji: "🏙️",
            examples: [
              { de: "Stadt", uz: "shahar" },
              { de: "Straße", uz: "ko‘cha" },
              { de: "Stuhl", uz: "stul" },
              { de: "Stunde", uz: "soat (dars/vaqt)" },
              { de: "stehen", uz: "tik turmoq" },
            ],
          },
          {
            key: "a0-u1-z",
            german: "z → [ts]",
            uzbek: "har doim 'ts'",
            emoji: "🚆",
            pitfallUz:
              "O‘zbekcha 'z' bilan adashtirmang: Zug = Tsug, Zeit = Tsayt!",
            examples: [
              { de: "Zug", uz: "poyezd" },
              { de: "Zeit", uz: "vaqt" },
              { de: "zehn", uz: "o‘n" },
              { de: "Zimmer", uz: "xona" },
              { de: "Zucker", uz: "shakar" },
            ],
          },
        ],
        exercises: [
          ex("u1-l5-e1", "unit-1-aussprache", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri so‘zni toping",
            audioText: "Stadt",
            options: ["Stadt", "Satz", "Sport", "Tag"],
            correctAnswer: "Stadt",
            hintUz: "st- so‘z boshida 'sht' deb o‘qiladi.",
            whyUz: "Die Stadt ('shtadt') — shahar.",
          }),
          ex("u1-l5-e2", "unit-1-aussprache", "listen_pick", {
            promptUz: "z = 'ts' qoidasiga ko‘ra qaysi so‘z aytildi?",
            audioText: "Zimmer",
            options: ["Zimmer", "Sommer", "immer", "Nummer"],
            correctAnswer: "Zimmer",
            hintUz: "Ma’nosi: xona ('tsimmer').",
            whyUz: "Das Zimmer — xona.",
          }),
          ex("u1-l5-e3", "unit-1-aussprache", "word_translation", {
            promptUz: "'sprechen' so‘zining tarjimasi nima?",
            germanDisplay: "sprechen",
            audioText: "sprechen",
            options: ["gapirmoq", "uxlamoq", "yozmoq", "o‘ynamoq"],
            correctAnswer: "gapirmoq",
            hintUz: "sp- = 'shp' ('shprexen').",
            whyUz: "sprechen — gapirmoq.",
          }),
          ex("u1-l5-e4", "unit-1-aussprache", "match_pairs", {
            promptUz: "Juftliklarni toping",
            pairs: [
              { de: "Zug", uz: "poyezd" },
              { de: "Stadt", uz: "shahar" },
              { de: "Stuhl", uz: "stul" },
              { de: "Zucker", uz: "shakar" },
            ],
            correctAnswer: "matched",
            hintUz: "Z = ts, St = sht.",
            whyUz:
              "So‘z boshidagi st/sp va z tovushlarini to‘g‘ri ajratdingiz.",
          }),
          ex("u1-l5-e5", "unit-1-aussprache", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Der Zug fährt in die Stadt.",
            audioText: "Der Zug fährt in die Stadt.",
            correctAnswer: "Der Zug fährt in die Stadt.",
            hintUz: "Zug ('Tsug'), Stadt ('Shtadt').",
            whyUz: "Poyezd shaharga ketmoqda.",
          }),
        ],
      },
      {
        slug: "u1-l6-w-v-s",
        lessonNumber: 6,
        titleDe: "w = v, v = f und s vor Vokal = z",
        titleUz: "w = v, v = f va unlidan oldin s = z",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "Eng ko‘p xato qilinadigan 3 ta harfni bugun bir umrga hal qilamiz!",
        explanationUz:
          "Nemis tilida W = 'v' (Wasser = Vasser), V esa ko‘pincha 'f' (Vater = Fater) deb o‘qiladi. S harfi unli (a, e, i, o, u) oldida kelsa, yumshoq 'z' (Sonne = Zonne) bo‘lib eshitiladi.",
        items: [
          {
            key: "a0-u1-w",
            german: "w → [v]",
            uzbek: "doim 'v' (o‘zbekcha v)",
            emoji: "💧",
            pitfallUz:
              "Inglizcha 'w' kabi labni cho‘zmang — tish bilan lab tegib 'v' chiqadi!",
            examples: [
              { de: "Wasser", uz: "suv" },
              { de: "wo", uz: "qayerda" },
              { de: "wer", uz: "kim" },
              { de: "Wort", uz: "so‘z" },
              { de: "warm", uz: "iliq" },
            ],
          },
          {
            key: "a0-u1-v",
            german: "v → [f]",
            uzbek: "nemischa so‘zlarda 'f'",
            emoji: "👨‍👦",
            pitfallUz:
              "Vater ni 'Vater' emas, 'Fater' deb o‘qing! (Faqat chet so‘zlarda: Vase = Vaze).",
            examples: [
              { de: "Vater", uz: "ota" },
              { de: "vier", uz: "to‘rt" },
              { de: "viel", uz: "ko‘p" },
              { de: "Vogel", uz: "qush" },
              { de: "verstehen", uz: "tushunmoq" },
            ],
          },
          {
            key: "a0-u1-s-vowel",
            german: "s + unli → [z]",
            uzbek: "unli oldida 'z' tovushi",
            emoji: "☀️",
            pitfallUz: "Sie = 'Zi:', Sonne = 'Zonne'. Oddiy 's' emas!",
            examples: [
              { de: "Sonne", uz: "quyosh" },
              { de: "Sie", uz: "Siz" },
              { de: "Suppe", uz: "sho‘rva" },
              { de: "Sommer", uz: "yoz" },
              { de: "sagen", uz: "aytmoq" },
            ],
          },
        ],
        exercises: [
          ex("u1-l6-e1", "unit-1-aussprache", "listen_pick", {
            promptUz: "Tinglang: v = 'f' bo‘lib o‘qilgan so‘zni tanlang",
            audioText: "Vater",
            options: ["Vater", "Wasser", "Wort", "Wetter"],
            correctAnswer: "Vater",
            hintUz: "'Fater' — ota.",
            whyUz:
              "Der Vater — ota. Nemischa so‘zlarda V harfi 'f' deb o‘qiladi.",
          }),
          ex("u1-l6-e2", "unit-1-aussprache", "listen_pick", {
            promptUz: "Qaysi so‘zda s unli oldida 'z' bo‘lib eshitildi?",
            audioText: "Sonne",
            options: ["Sonne", "Tasse", "Bus", "Haus"],
            correctAnswer: "Sonne",
            hintUz: "'Zonne' — quyosh.",
            whyUz: "Die Sonne — quyosh.",
          }),
          ex("u1-l6-e3", "unit-1-aussprache", "word_translation", {
            promptUz: "'Wasser' so‘zining ma’nosi nima?",
            germanDisplay: "Wasser",
            audioText: "Wasser",
            options: ["suv", "ota", "qush", "yoz"],
            correctAnswer: "suv",
            hintUz: "W = v ('Vasser').",
            whyUz: "Das Wasser — suv.",
          }),
          ex("u1-l6-e4", "unit-1-aussprache", "type_hear", {
            promptUz: "Eshitgan so‘zingizni yozing",
            audioText: "Sonne",
            correctAnswer: "Sonne",
            hintUz: "Ma’nosi: quyosh. 'S' bilan boshlanadi.",
            whyUz: "Die Sonne — quyosh.",
          }),
          ex("u1-l6-e5", "unit-1-aussprache", "speak_compare", {
            promptUz: "W=v, V=f va S=z qoidalarini bir gapda mashq qiling",
            germanDisplay: "Mein Vater trinkt warmes Wasser im Sommer.",
            audioText: "Mein Vater trinkt warmes Wasser im Sommer.",
            correctAnswer: "Mein Vater trinkt warmes Wasser im Sommer.",
            hintUz: "Fater, varmes, Vasser, Zommer.",
            whyUz: "1-bo‘limni a’lo darajada yakunladingiz!",
          }),
        ],
      },
    ],
  },

  // =========================================================
  // UNIT 2: ERSTE WÖRTER (50 ESSENTIAL WORDS, MAX 7/LESSON)
  // =========================================================
  {
    slug: "unit-2-erste-woerter",
    unitNumber: 2,
    titleDe: "Erste Wörter (50 Basiswörter)",
    titleUz: "Birinchi 50 ta eng kerakli so‘z",
    descriptionUz:
      "Kundalik hayotda eng ko‘p ishlatiladigan 50 ta asosiy so‘z — rasm, audio va o‘zbekcha tarjima bilan (har darsda max 7 ta yangi so‘z).",
    iconEmoji: "🌱",
    estimatedMinutes: 35,
    lessons: [
      {
        slug: "u2-l1-familie",
        lessonNumber: 1,
        titleDe: "Familie & Menschen",
        titleUz: "Oila va insonlar (7 so‘z)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Eng yaqin insonlarimizni nemis tilida aytishni o‘rganamiz.",
        explanationUz:
          "Nemis tilida barcha otlar bosh harf bilan yoziladi va artiklga ega: der (ko‘k), die (qizg‘ish), das (yashil).",
        items: [
          {
            key: "w-mutter",
            german: "die Mutter",
            uzbek: "ona",
            article: "die",
            emoji: "👩",
          },
          {
            key: "w-vater",
            german: "der Vater",
            uzbek: "ota",
            article: "der",
            emoji: "👨",
          },
          {
            key: "w-kind",
            german: "das Kind",
            uzbek: "bola",
            article: "das",
            emoji: "🧒",
          },
          {
            key: "w-bruder",
            german: "der Bruder",
            uzbek: "aka / uka",
            article: "der",
            emoji: "👦",
          },
          {
            key: "w-schwester",
            german: "die Schwester",
            uzbek: "opa / singil",
            article: "die",
            emoji: "👧",
          },
          {
            key: "w-freund",
            german: "der Freund",
            uzbek: "do‘st (erkak)",
            article: "der",
            emoji: "🤝",
          },
          {
            key: "w-familie",
            german: "die Familie",
            uzbek: "oila",
            article: "die",
            emoji: "👨‍👩‍👧‍👦",
          },
        ],
        exercises: [
          ex("u2-l1-e1", "unit-2-erste-woerter", "picture_word", {
            promptUz: "Rasmga mos nemischa so‘zni tanlang",
            emoji: "👩",
            options: ["die Mutter", "der Vater", "das Kind", "der Bruder"],
            correctAnswer: "die Mutter",
            hintUz: "Ona — artikli die.",
            whyUz: "die Mutter — ona.",
          }),
          ex("u2-l1-e2", "unit-2-erste-woerter", "listen_pick", {
            promptUz: "Audioni tinglang va to‘g‘ri so‘zni tanlang",
            audioText: "die Schwester",
            options: ["die Schwester", "der Bruder", "die Familie", "das Kind"],
            correctAnswer: "die Schwester",
            hintUz: "Opa yoki singil.",
            whyUz: "die Schwester — opa / singil.",
          }),
          ex("u2-l1-e3", "unit-2-erste-woerter", "article_drag", {
            promptUz: "To‘g‘ri artiklni tanlang",
            noun: "Kind",
            audioText: "das Kind",
            correctAnswer: "das",
            hintUz: "Bola — neytral (yashil) artikl.",
            whyUz: "das Kind — bola.",
          }),
          ex("u2-l1-e4", "unit-2-erste-woerter", "match_pairs", {
            promptUz: "Oila so‘zlarini moslashtiring",
            pairs: [
              { de: "der Vater", uz: "ota" },
              { de: "der Bruder", uz: "aka / uka" },
              { de: "die Familie", uz: "oila" },
              { de: "der Freund", uz: "do‘st" },
            ],
            correctAnswer: "matched",
            hintUz: "Vater=ota, Bruder=aka/uka.",
            whyUz: "Ajoyib! Har bir so‘z takrorlash navbatiga qo‘shiladi.",
          }),
          ex("u2-l1-e5", "unit-2-erste-woerter", "flashcard_review", {
            promptUz: "Kartani ag‘darib o‘zingizni tekshiring",
            germanDisplay: "die Familie",
            audioText: "die Familie",
            correctAnswer: "oila",
            hintUz: "Ota, ona va bolalar birgalikda...",
            whyUz: "die Familie — oila.",
          }),
        ],
      },
      {
        slug: "u2-l2-essen",
        lessonNumber: 2,
        titleDe: "Essen & Trinken",
        titleUz: "Ovqat va ichimliklar (7 so‘z)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Kafe va do‘konda eng ko‘p kerak bo‘ladigan 7 ta taom nomi!",
        explanationUz:
          "Ovqat va ichimliklarni artikli bilan yodlash keyinchalik gap tuzishni juda osonlashtiradi.",
        items: [
          {
            key: "w-brot",
            german: "das Brot",
            uzbek: "non",
            article: "das",
            emoji: "🍞",
          },
          {
            key: "w-wasser",
            german: "das Wasser",
            uzbek: "suv",
            article: "das",
            emoji: "💧",
          },
          {
            key: "w-tee",
            german: "der Tee",
            uzbek: "choy",
            article: "der",
            emoji: "🍵",
          },
          {
            key: "w-kaffee",
            german: "der Kaffee",
            uzbek: "qahva",
            article: "der",
            emoji: "☕",
          },
          {
            key: "w-milch",
            german: "die Milch",
            uzbek: "sut",
            article: "die",
            emoji: "🥛",
          },
          {
            key: "w-apfel",
            german: "der Apfel",
            uzbek: "olma",
            article: "der",
            emoji: "🍎",
          },
          {
            key: "w-kaese",
            german: "der Käse",
            uzbek: "pishloq",
            article: "der",
            emoji: "🧀",
          },
        ],
        exercises: [
          ex("u2-l2-e1", "unit-2-erste-woerter", "picture_word", {
            promptUz: "Bu qaysi so‘z?",
            emoji: "🍞",
            options: ["das Brot", "der Käse", "der Tee", "die Milch"],
            correctAnswer: "das Brot",
            hintUz: "Non — das artikli bilan.",
            whyUz: "das Brot — non.",
          }),
          ex("u2-l2-e2", "unit-2-erste-woerter", "listen_pick", {
            promptUz: "Tinglang va tanlang",
            audioText: "der Kaffee",
            options: ["der Kaffee", "der Tee", "das Wasser", "der Käse"],
            correctAnswer: "der Kaffee",
            hintUz: "Ertalabki issiq ichimlik.",
            whyUz: "der Kaffee — qahva.",
          }),
          ex("u2-l2-e3", "unit-2-erste-woerter", "article_drag", {
            promptUz: "'Wasser' so‘zining artiklini toping",
            noun: "Wasser",
            audioText: "das Wasser",
            correctAnswer: "das",
            hintUz: "Suv — das.",
            whyUz: "das Wasser — suv.",
          }),
          ex("u2-l2-e4", "unit-2-erste-woerter", "type_hear", {
            promptUz: "Eshitgan so‘zni yozing (artiklsiz ham bo‘ladi)",
            audioText: "Brot",
            correctAnswer: "Brot",
            hintUz: "Non — 'B' bilan boshlanadi.",
            whyUz: "das Brot — non.",
          }),
          ex("u2-l2-e5", "unit-2-erste-woerter", "match_pairs", {
            promptUz: "Ichimlik va taomlarni juftlang",
            pairs: [
              { de: "der Tee", uz: "choy" },
              { de: "die Milch", uz: "sut" },
              { de: "der Apfel", uz: "olma" },
              { de: "der Käse", uz: "pishloq" },
            ],
            correctAnswer: "matched",
            hintUz: "Tee=choy, Milch=sut.",
            whyUz: "Kundalik taom so‘zlarini o‘zlashtirdingiz.",
          }),
        ],
      },
      {
        slug: "u2-l3-zuhause",
        lessonNumber: 3,
        titleDe: "Zu Hause",
        titleUz: "Uyda (7 so‘z)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Atrofingizdagi uy buyumlarini nemischa nomlashni boshlaymiz.",
        explanationUz:
          "Uydagi narsalarni ko‘rganda ichingizda nemischa aytib yursangiz, so‘zlar 3 barobar tez esda qoladi.",
        items: [
          {
            key: "w-haus",
            german: "das Haus",
            uzbek: "uy",
            article: "das",
            emoji: "🏠",
          },
          {
            key: "w-zimmer",
            german: "das Zimmer",
            uzbek: "xona",
            article: "das",
            emoji: "🛋️",
          },
          {
            key: "w-tisch",
            german: "der Tisch",
            uzbek: "stol",
            article: "der",
            emoji: "🪑",
          },
          {
            key: "w-stuhl",
            german: "der Stuhl",
            uzbek: "stul",
            article: "der",
            emoji: "🪑",
          },
          {
            key: "w-bett",
            german: "das Bett",
            uzbek: "karavot",
            article: "das",
            emoji: "🛏️",
          },
          {
            key: "w-tuer",
            german: "die Tür",
            uzbek: "eshik",
            article: "die",
            emoji: "🚪",
          },
          {
            key: "w-fenster",
            german: "das Fenster",
            uzbek: "deraza",
            article: "das",
            emoji: "🪟",
          },
        ],
        exercises: [
          ex("u2-l3-e1", "unit-2-erste-woerter", "picture_word", {
            promptUz: "Rasmga mos so‘zni tanlang",
            emoji: "🏠",
            options: ["das Haus", "das Bett", "die Tür", "der Tisch"],
            correctAnswer: "das Haus",
            hintUz: "Uy — das Haus.",
            whyUz: "das Haus — uy.",
          }),
          ex("u2-l3-e2", "unit-2-erste-woerter", "article_drag", {
            promptUz: "'Tür' so‘zining artikli qaysi?",
            noun: "Tür",
            audioText: "die Tür",
            correctAnswer: "die",
            hintUz: "Eshik — die (qizg‘ish).",
            whyUz: "die Tür — eshik.",
          }),
          ex("u2-l3-e3", "unit-2-erste-woerter", "listen_pick", {
            promptUz: "Tinglang va tanlang",
            audioText: "das Fenster",
            options: ["das Fenster", "das Zimmer", "der Stuhl", "das Bett"],
            correctAnswer: "das Fenster",
            hintUz: "Ma’nosi: deraza.",
            whyUz: "das Fenster — deraza.",
          }),
          ex("u2-l3-e4", "unit-2-erste-woerter", "word_translation", {
            promptUz: "'das Bett' nimani anglatadi?",
            germanDisplay: "das Bett",
            audioText: "das Bett",
            options: ["karavot", "xona", "stul", "deraza"],
            correctAnswer: "karavot",
            hintUz: "Uxlaydigan joy.",
            whyUz: "das Bett — karavot.",
          }),
          ex("u2-l3-e5", "unit-2-erste-woerter", "match_pairs", {
            promptUz: "Uy buyumlarini moslashtiring",
            pairs: [
              { de: "das Zimmer", uz: "xona" },
              { de: "der Tisch", uz: "stol" },
              { de: "der Stuhl", uz: "stul" },
              { de: "die Tür", uz: "eshik" },
            ],
            correctAnswer: "matched",
            hintUz: "Tisch=stol, Stuhl=stul.",
            whyUz: "Zo‘r! Endi 21 ta so‘z bilasiz.",
          }),
        ],
      },
      {
        slug: "u2-l4-alltag",
        lessonNumber: 4,
        titleDe: "Alltagsdinge",
        titleUz: "Kundalik buyumlar (7 so‘z)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Sumkangizda va yoningizda doim bo‘ladigan 7 ta buyum.",
        explanationUz:
          "Telefon, kalit, pul va kitob — bu so‘zlar sayohatda va o‘qishda har kuni kerak bo‘ladi.",
        items: [
          {
            key: "w-handy",
            german: "das Handy",
            uzbek: "mobil telefon",
            article: "das",
            emoji: "📱",
          },
          {
            key: "w-buch",
            german: "das Buch",
            uzbek: "kitob",
            article: "das",
            emoji: "📖",
          },
          {
            key: "w-stift",
            german: "der Stift",
            uzbek: "ruchka / qalam",
            article: "der",
            emoji: "✏️",
          },
          {
            key: "w-tasche",
            german: "die Tasche",
            uzbek: "sumka",
            article: "die",
            emoji: "👜",
          },
          {
            key: "w-schluessel",
            german: "der Schlüssel",
            uzbek: "kalit",
            article: "der",
            emoji: "🔑",
          },
          {
            key: "w-geld",
            german: "das Geld",
            uzbek: "pul",
            article: "das",
            emoji: "💶",
          },
          {
            key: "w-uhr",
            german: "die Uhr",
            uzbek: "soat",
            article: "die",
            emoji: "⌚",
          },
        ],
        exercises: [
          ex("u2-l4-e1", "unit-2-erste-woerter", "picture_word", {
            promptUz: "Rasmga mos so‘zni tanlang",
            emoji: "🔑",
            options: ["der Schlüssel", "das Geld", "die Tasche", "der Stift"],
            correctAnswer: "der Schlüssel",
            hintUz: "Kalit — ü va ss bilan.",
            whyUz: "der Schlüssel — kalit.",
          }),
          ex("u2-l4-e2", "unit-2-erste-woerter", "listen_pick", {
            promptUz: "Tinglang va tanlang",
            audioText: "das Handy",
            options: ["das Handy", "das Geld", "das Buch", "die Uhr"],
            correctAnswer: "das Handy",
            hintUz: "Nemislar mobil telefonni 'Handy' deyishadi.",
            whyUz: "das Handy — mobil telefon.",
          }),
          ex("u2-l4-e3", "unit-2-erste-woerter", "article_drag", {
            promptUz: "'Tasche' so‘zining artikli qaysi?",
            noun: "Tasche",
            audioText: "die Tasche",
            correctAnswer: "die",
            hintUz: "-e bilan tugagan ko‘p otlar die bo‘ladi.",
            whyUz: "die Tasche — sumka.",
          }),
          ex("u2-l4-e4", "unit-2-erste-woerter", "word_translation", {
            promptUz: "'das Geld' nimani anglatadi?",
            germanDisplay: "das Geld",
            audioText: "das Geld",
            options: ["pul", "kitob", "kalit", "soat"],
            correctAnswer: "pul",
            hintUz: "Do‘konda to‘lanadigan narsa.",
            whyUz: "das Geld — pul.",
          }),
          ex("u2-l4-e5", "unit-2-erste-woerter", "match_pairs", {
            promptUz: "Buyumlarni tarjimasi bilan bog‘lang",
            pairs: [
              { de: "das Buch", uz: "kitob" },
              { de: "der Stift", uz: "ruchka / qalam" },
              { de: "die Uhr", uz: "soat" },
              { de: "das Geld", uz: "pul" },
            ],
            correctAnswer: "matched",
            hintUz: "Buch=kitob, Stift=qalam.",
            whyUz: "28 ta so‘zni o‘rgandingiz!",
          }),
        ],
      },
      {
        slug: "u2-l5-stadt",
        lessonNumber: 5,
        titleDe: "In der Stadt",
        titleUz: "Shaharda va transport (7 so‘z)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Ko‘chada yo‘l so‘rash va manzil topish uchun 7 ta muhim so‘z.",
        explanationUz:
          "Germaniyada shahar ichida Bus, Zug va Bahnhof so‘zlarini har qadamda ko‘rasiz.",
        items: [
          {
            key: "w-stadt",
            german: "die Stadt",
            uzbek: "shahar",
            article: "die",
            emoji: "🏙️",
          },
          {
            key: "w-strasse",
            german: "die Straße",
            uzbek: "ko‘cha",
            article: "die",
            emoji: "🛣️",
          },
          {
            key: "w-schule",
            german: "die Schule",
            uzbek: "maktab",
            article: "die",
            emoji: "🏫",
          },
          {
            key: "w-arbeit",
            german: "die Arbeit",
            uzbek: "ish",
            article: "die",
            emoji: "💼",
          },
          {
            key: "w-bus",
            german: "der Bus",
            uzbek: "avtobus",
            article: "der",
            emoji: "🚌",
          },
          {
            key: "w-zug",
            german: "der Zug",
            uzbek: "poyezd",
            article: "der",
            emoji: "🚆",
          },
          {
            key: "w-auto",
            german: "das Auto",
            uzbek: "mashina",
            article: "das",
            emoji: "🚗",
          },
        ],
        exercises: [
          ex("u2-l5-e1", "unit-2-erste-woerter", "picture_word", {
            promptUz: "Rasmga mos so‘zni tanlang",
            emoji: "🚌",
            options: ["der Bus", "der Zug", "das Auto", "die Stadt"],
            correctAnswer: "der Bus",
            hintUz: "Avtobus.",
            whyUz: "der Bus — avtobus.",
          }),
          ex("u2-l5-e2", "unit-2-erste-woerter", "article_drag", {
            promptUz: "'Auto' so‘zining artikli qaysi?",
            noun: "Auto",
            audioText: "das Auto",
            correctAnswer: "das",
            hintUz: "Mashina — das.",
            whyUz: "das Auto — mashina.",
          }),
          ex("u2-l5-e3", "unit-2-erste-woerter", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri so‘zni tanlang",
            audioText: "die Arbeit",
            options: ["die Arbeit", "die Schule", "die Stadt", "die Straße"],
            correctAnswer: "die Arbeit",
            hintUz: "Ma’nosi: ish.",
            whyUz: "die Arbeit — ish.",
          }),
          ex("u2-l5-e4", "unit-2-erste-woerter", "type_hear", {
            promptUz: "Eshitgan so‘zni yozing",
            audioText: "Auto",
            correctAnswer: "Auto",
            hintUz: "Mashina — 4 harfli so‘z.",
            whyUz: "das Auto — mashina.",
          }),
          ex("u2-l5-e5", "unit-2-erste-woerter", "match_pairs", {
            promptUz: "Shahardagi joy va transportlarni moslashtiring",
            pairs: [
              { de: "die Stadt", uz: "shahar" },
              { de: "die Straße", uz: "ko‘cha" },
              { de: "der Zug", uz: "poyezd" },
              { de: "die Schule", uz: "maktab" },
            ],
            correctAnswer: "matched",
            hintUz: "Stadt=shahar, Zug=poyezd.",
            whyUz: "35 ta so‘z allaqachon xotirangizda!",
          }),
        ],
      },
      {
        slug: "u2-l6-verben",
        lessonNumber: 6,
        titleDe: "Erste Verben",
        titleUz: "Birinchi 7 ta fe’l",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Fe’llarsiz gap tuzib bo‘lmaydi — eng kerakli 7 ta harakatni o‘rganamiz.",
        explanationUz:
          "Nemis tilida fe’llarning asosiy shakli (infinitiv) deyarli doim -en bilan tugaydi: lernen, wohnen, kommen.",
        items: [
          {
            key: "w-lernen",
            german: "lernen",
            uzbek: "o‘rganmoq",
            emoji: "📚",
          },
          { key: "w-wohnen", german: "wohnen", uzbek: "yashamoq", emoji: "🏡" },
          { key: "w-kommen", german: "kommen", uzbek: "kelmoq", emoji: "🚶" },
          {
            key: "w-gehen",
            german: "gehen",
            uzbek: "bormoq / yurmoq",
            emoji: "👟",
          },
          { key: "w-essen", german: "essen", uzbek: "yemoq", emoji: "🍽️" },
          { key: "w-trinken", german: "trinken", uzbek: "ichmoq", emoji: "🥤" },
          {
            key: "w-arbeiten",
            german: "arbeiten",
            uzbek: "ishlamoq",
            emoji: "💻",
          },
        ],
        exercises: [
          ex("u2-l6-e1", "unit-2-erste-woerter", "word_translation", {
            promptUz: "'wohnen' fe’li nimani anglatadi?",
            germanDisplay: "wohnen",
            audioText: "wohnen",
            options: ["yashamoq", "kelmoq", "yemoq", "ichmoq"],
            correctAnswer: "yashamoq",
            hintUz: "Biror shahar yoki uyda yashash.",
            whyUz: "wohnen — yashamoq (Ich wohne in Taschkent).",
          }),
          ex("u2-l6-e2", "unit-2-erste-woerter", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri fe’lni tanlang",
            audioText: "trinken",
            options: ["trinken", "essen", "lernen", "gehen"],
            correctAnswer: "trinken",
            hintUz: "Suv yoki choy ichish.",
            whyUz: "trinken — ichmoq.",
          }),
          ex("u2-l6-e3", "unit-2-erste-woerter", "picture_word", {
            promptUz: "Rasmga mos fe’lni tanlang",
            emoji: "📚",
            options: ["lernen", "essen", "gehen", "kommen"],
            correctAnswer: "lernen",
            hintUz: "Bilim olish.",
            whyUz: "lernen — o‘rganmoq.",
          }),
          ex("u2-l6-e4", "unit-2-erste-woerter", "match_pairs", {
            promptUz: "Fe’llarni tarjimasi bilan bog‘lang",
            pairs: [
              { de: "kommen", uz: "kelmoq" },
              { de: "gehen", uz: "bormoq" },
              { de: "essen", uz: "yemoq" },
              { de: "arbeiten", uz: "ishlamoq" },
            ],
            correctAnswer: "matched",
            hintUz: "kommen=kelmoq, arbeiten=ishlamoq.",
            whyUz: "42 ta asosiy so‘z tayyor!",
          }),
          ex("u2-l6-e5", "unit-2-erste-woerter", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Ich lerne Deutsch und trinke Tee.",
            audioText: "Ich lerne Deutsch und trinke Tee.",
            correctAnswer: "Ich lerne Deutsch und trinke Tee.",
            hintUz: "Men nemis tilini o‘rganyapman va choy ichyapman.",
            whyUz: "Ajoyib talaffuz!",
          }),
        ],
      },
      {
        slug: "u2-l7-adjektive",
        lessonNumber: 7,
        titleDe: "Wichtige Wörter & Eigenschaften",
        titleUz: "Muhim sifatlar va so‘zlar (8 so‘z → jami 50)",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "Birinchi 50 talik so‘z boyligingizni yakunlaymiz!",
        explanationUz:
          "Sifatlar narsalarni tasvirlashga yordam beradi: gut (yaxshi), groß (katta), klein (kichik), neu (yangi).",
        items: [
          { key: "w-gut", german: "gut", uzbek: "yaxshi", emoji: "👍" },
          { key: "w-gross", german: "groß", uzbek: "katta", emoji: "🐘" },
          { key: "w-klein", german: "klein", uzbek: "kichik", emoji: "🐜" },
          { key: "w-neu", german: "neu", uzbek: "yangi", emoji: "✨" },
          { key: "w-alt", german: "alt", uzbek: "eski / qari", emoji: "🏛️" },
          { key: "w-schoen", german: "schön", uzbek: "chiroyli", emoji: "🌸" },
          {
            key: "w-ja-nein",
            german: "ja / nein",
            uzbek: "ha / yo‘q",
            emoji: "✅",
          },
          {
            key: "w-danke-bitte",
            german: "danke / bitte",
            uzbek: "rahmat / marhamat",
            emoji: "🙏",
          },
        ],
        exercises: [
          ex("u2-l7-e1", "unit-2-erste-woerter", "word_translation", {
            promptUz: "'klein' so‘zining ma’nosi nima?",
            germanDisplay: "klein",
            audioText: "klein",
            options: ["kichik", "katta", "yangi", "chiroyli"],
            correctAnswer: "kichik",
            hintUz: "'groß' (katta) ning aksi.",
            whyUz: "klein — kichik.",
          }),
          ex("u2-l7-e2", "unit-2-erste-woerter", "listen_pick", {
            promptUz: "Tinglang va tanlang",
            audioText: "danke",
            options: ["danke", "bitte", "gut", "alt"],
            correctAnswer: "danke",
            hintUz: "Minnatdorchilik so‘zi.",
            whyUz: "danke — rahmat.",
          }),
          ex("u2-l7-e3", "unit-2-erste-woerter", "picture_word", {
            promptUz: "Rasmga mos sifatni tanlang",
            emoji: "🌸",
            options: ["schön", "alt", "klein", "groß"],
            correctAnswer: "schön",
            hintUz: "Chiroyli.",
            whyUz: "schön — chiroyli.",
          }),
          ex("u2-l7-e4", "unit-2-erste-woerter", "match_pairs", {
            promptUz: "Qarama-qarshi va muhim so‘zlarni moslashtiring",
            pairs: [
              { de: "groß", uz: "katta" },
              { de: "klein", uz: "kichik" },
              { de: "neu", uz: "yangi" },
              { de: "alt", uz: "eski" },
            ],
            correctAnswer: "matched",
            hintUz: "groß↔klein, neu↔alt.",
            whyUz:
              "Tabriklaymiz! Birinchi 50 ta so‘zni to‘liq o‘zlashtirdingiz!",
          }),
          ex("u2-l7-e5", "unit-2-erste-woerter", "build_sentence", {
            promptUz: "Gapni to‘g‘ri tartibda tuzing: 'Uy katta va chiroyli'",
            sentenceWords: ["Das", "Haus", "ist", "groß", "und", "schön"],
            correctAnswer: "Das Haus ist groß und schön",
            hintUz: "'Das Haus' bilan boshlang.",
            whyUz: "Das Haus ist groß und schön — Uy katta va chiroyli.",
          }),
        ],
      },
    ],
  },

  // =========================================================
  // UNIT 3: BEGRÜSSUNG UND VORSTELLUNG
  // =========================================================
  {
    slug: "unit-3-begruessung",
    unitNumber: 3,
    titleDe: "Begrüßung und Vorstellung",
    titleUz: "Salomlashish va o‘zini tanishtirish",
    descriptionUz:
      "Hallo, Guten Tag, Ich heiße…, Ich komme aus Usbekistan, Wie geht's? — birinchi suhbatni boshlash.",
    iconEmoji: "👋",
    estimatedMinutes: 25,
    lessons: [
      {
        slug: "u3-l1-hallo",
        lessonNumber: 1,
        titleDe: "Hallo & Guten Tag",
        titleUz: "Salomlashish va xayrlashish",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Kunning istalgan vaqtida nemischa salomlashing!",
        explanationUz:
          "Do‘stlar bilan 'Hallo' va 'Tschüss', rasmiy joylarda esa 'Guten Tag' va 'Auf Wiedersehen' ishlatiladi.",
        items: [
          { key: "u3-hallo", german: "Hallo!", uzbek: "Salom!", emoji: "👋" },
          {
            key: "u3-morgen",
            german: "Guten Morgen!",
            uzbek: "Xayrli tong!",
            emoji: "🌅",
          },
          {
            key: "u3-tag",
            german: "Guten Tag!",
            uzbek: "Xayrli kun!",
            emoji: "☀️",
          },
          {
            key: "u3-abend",
            german: "Guten Abend!",
            uzbek: "Xayrli kech!",
            emoji: "🌆",
          },
          {
            key: "u3-tschuess",
            german: "Tschüss!",
            uzbek: "Xayr! (norasmiy)",
            emoji: "✌️",
          },
          {
            key: "u3-wiedersehen",
            german: "Auf Wiedersehen!",
            uzbek: "Ko‘rishguncha! (rasmiy)",
            emoji: "🤝",
          },
        ],
        exercises: [
          ex("u3-l1-e1", "unit-3-begruessung", "listen_pick", {
            promptUz: "Ertalab qaysi salom ishlatiladi?",
            audioText: "Guten Morgen",
            options: ["Guten Morgen", "Guten Abend", "Tschüss", "Gute Nacht"],
            correctAnswer: "Guten Morgen",
            hintUz: "Tong = Morgen.",
            whyUz: "Guten Morgen — Xayrli tong!",
          }),
          ex("u3-l1-e2", "unit-3-begruessung", "word_translation", {
            promptUz: "'Tschüss' qachon aytiladi?",
            germanDisplay: "Tschüss!",
            audioText: "Tschüss",
            options: [
              "Do‘stlar bilan xayrlashganda",
              "Ertalab salomlashganda",
              "Kechqurun uxlashda",
              "Rahmat aytganda",
            ],
            correctAnswer: "Do‘stlar bilan xayrlashganda",
            hintUz: "Norasmiy xayrlashuv.",
            whyUz: "Tschüss — norasmiy 'Xayr!'.",
          }),
          ex("u3-l1-e3", "unit-3-begruessung", "build_sentence", {
            promptUz: "Rasmiy xayrlashuvni tuzing",
            sentenceWords: ["Auf", "Wiedersehen"],
            correctAnswer: "Auf Wiedersehen",
            hintUz: "'Auf' bilan boshlanadi.",
            whyUz: "Auf Wiedersehen — Ko‘rishguncha!",
          }),
          ex("u3-l1-e4", "unit-3-begruessung", "match_pairs", {
            promptUz: "Salomlarni tarjimasi bilan moslashtiring",
            pairs: [
              { de: "Guten Morgen", uz: "Xayrli tong" },
              { de: "Guten Tag", uz: "Xayrli kun" },
              { de: "Guten Abend", uz: "Xayrli kech" },
              { de: "Tschüss", uz: "Xayr" },
            ],
            correctAnswer: "matched",
            hintUz: "Morgen=tong, Tag=kun, Abend=kech.",
            whyUz: "Kunning barcha qismlarida salomlasha olasiz.",
          }),
          ex("u3-l1-e5", "unit-3-begruessung", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Guten Tag! Auf Wiedersehen!",
            audioText: "Guten Tag! Auf Wiedersehen!",
            correctAnswer: "Guten Tag! Auf Wiedersehen!",
            hintUz: "Tag — kun, Wiedersehen — yana ko‘rishish.",
            whyUz: "Ajoyib!",
          }),
        ],
      },
      {
        slug: "u3-l2-name",
        lessonNumber: 2,
        titleDe: "Ich heiße…",
        titleUz: "Ismni aytish va so‘rash",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "O‘zingizni nemischa tanishtirish uchun atigi 3 ta so‘z kifoya.",
        explanationUz:
          "Ismni aytishning ikki oson yo‘li bor: 'Ich heiße Ali' (Mening ismim Ali) yoki 'Ich bin Ali' (Men Aliman).",
        items: [
          {
            key: "u3-heisse",
            german: "Ich heiße …",
            uzbek: "Mening ismim …",
            emoji: "🪪",
          },
          {
            key: "u3-bin",
            german: "Ich bin …",
            uzbek: "Men …man",
            emoji: "🙋",
          },
          {
            key: "u3-wie-heisst",
            german: "Wie heißt du?",
            uzbek: "Isming nima? (sen)",
            emoji: "❓",
          },
          {
            key: "u3-wie-heissen",
            german: "Wie heißen Sie?",
            uzbek: "Ismingiz nima? (Siz)",
            emoji: "👔",
          },
          {
            key: "u3-freut-mich",
            german: "Freut mich!",
            uzbek: "Tanishganimdan xursandman!",
            emoji: "😊",
          },
        ],
        exercises: [
          ex("u3-l2-e1", "unit-3-begruessung", "build_sentence", {
            promptUz: "'Mening ismim Aziz' gapini tuzing",
            sentenceWords: ["Ich", "heiße", "Aziz"],
            correctAnswer: "Ich heiße Aziz",
            hintUz: "Ich + heiße + ism.",
            whyUz: "Ich heiße Aziz — Mening ismim Aziz.",
          }),
          ex("u3-l2-e2", "unit-3-begruessung", "listen_pick", {
            promptUz: "Tinglang: rasmiy savol qaysi?",
            audioText: "Wie heißen Sie?",
            options: [
              "Wie heißen Sie?",
              "Wie heißt du?",
              "Ich bin Ali.",
              "Freut mich!",
            ],
            correctAnswer: "Wie heißen Sie?",
            hintUz: "'Sie' — Siz.",
            whyUz: "Wie heißen Sie? — Ismingiz nima? (rasmiy).",
          }),
          ex("u3-l2-e3", "unit-3-begruessung", "word_translation", {
            promptUz: "'Freut mich!' nimani anglatadi?",
            germanDisplay: "Freut mich!",
            audioText: "Freut mich!",
            options: [
              "Tanishganimdan xursandman!",
              "Xayrli kun!",
              "Qayerdansiz?",
              "Rahmat!",
            ],
            correctAnswer: "Tanishganimdan xursandman!",
            hintUz: "Tanishuv oxirida aytiladi.",
            whyUz: "Freut mich! — Tanishganimdan xursandman!",
          }),
          ex("u3-l2-e4", "unit-3-begruessung", "build_sentence", {
            promptUz: "'Isming nima?' savolini tuzing",
            sentenceWords: ["Wie", "heißt", "du?"],
            correctAnswer: "Wie heißt du?",
            hintUz: "Savol so‘zi 'Wie' birinchi keladi.",
            whyUz: "Wie heißt du? — Isming nima?",
          }),
          ex("u3-l2-e5", "unit-3-begruessung", "speak_compare", {
            promptUz: "O‘z ismingiz bilan aytib mashq qiling",
            germanDisplay: "Hallo, ich heiße Madina. Freut mich!",
            audioText: "Hallo, ich heiße Madina. Freut mich!",
            correctAnswer: "Hallo, ich heiße Madina. Freut mich!",
            hintUz: "heiße ('hayse'), Freut ('froyt').",
            whyUz: "Zo‘r tanishuv!",
          }),
        ],
      },
      {
        slug: "u3-l3-herkunft",
        lessonNumber: 3,
        titleDe: "Ich komme aus Usbekistan",
        titleUz: "Qayerdanligini va qayerda yashashini aytish",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "O‘zbekistonlik ekaningizni va qaysi shaharda yashashingizni ayting!",
        explanationUz:
          "Kelib chiqish uchun 'kommen aus' (Ich komme aus Usbekistan), yashash joyi uchun 'wohnen in' (Ich wohne in Taschkent) ishlatiladi.",
        items: [
          {
            key: "u3-komme-aus",
            german: "Ich komme aus Usbekistan.",
            uzbek: "Men O‘zbekistondanman.",
            emoji: "🇺🇿",
          },
          {
            key: "u3-wohne-in",
            german: "Ich wohne in Taschkent.",
            uzbek: "Men Toshkentda yashayman.",
            emoji: "🏙️",
          },
          {
            key: "u3-woher",
            german: "Woher kommst du?",
            uzbek: "Qayerdansan?",
            emoji: "🌍",
          },
          {
            key: "u3-wo-wohnst",
            german: "Wo wohnst du?",
            uzbek: "Qayerda yashaysan?",
            emoji: "📍",
          },
          {
            key: "u3-deutschland",
            german: "Deutschland",
            uzbek: "Germaniya",
            emoji: "🇩🇪",
          },
        ],
        exercises: [
          ex("u3-l3-e1", "unit-3-begruessung", "build_sentence", {
            promptUz: "'Men O‘zbekistondanman' gapini tuzing",
            sentenceWords: ["Ich", "komme", "aus", "Usbekistan"],
            correctAnswer: "Ich komme aus Usbekistan",
            hintUz: "Ich + komme + aus + Usbekistan.",
            whyUz: "Ich komme aus Usbekistan — Men O‘zbekistondanman.",
          }),
          ex("u3-l3-e2", "unit-3-begruessung", "word_translation", {
            promptUz: "'Woher kommst du?' savolining ma’nosi nima?",
            germanDisplay: "Woher kommst du?",
            audioText: "Woher kommst du?",
            options: [
              "Qayerdansan?",
              "Qayerda yashaysan?",
              "Isming nima?",
              "Ahvoling qanday?",
            ],
            correctAnswer: "Qayerdansan?",
            hintUz: "Woher = qayerdan.",
            whyUz: "Woher = qayerdan, Wo = qayerda.",
          }),
          ex("u3-l3-e3", "unit-3-begruessung", "build_sentence", {
            promptUz: "'Men Toshkentda yashayman' gapini tuzing",
            sentenceWords: ["Ich", "wohne", "in", "Taschkent"],
            correctAnswer: "Ich wohne in Taschkent",
            hintUz: "wohnen + in + shahar.",
            whyUz: "Ich wohne in Taschkent.",
          }),
          ex("u3-l3-e4", "unit-3-begruessung", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri savolni tanlang",
            audioText: "Wo wohnst du?",
            options: [
              "Wo wohnst du?",
              "Woher kommst du?",
              "Wie heißt du?",
              "Was machst du?",
            ],
            correctAnswer: "Wo wohnst du?",
            hintUz: "Yashash joyi haqidagi savol.",
            whyUz: "Wo wohnst du? — Qayerda yashaysan?",
          }),
          ex("u3-l3-e5", "unit-3-begruessung", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Ich komme aus Usbekistan und wohne in Samarkand.",
            audioText: "Ich komme aus Usbekistan und wohne in Samarkand.",
            correctAnswer: "Ich komme aus Usbekistan und wohne in Samarkand.",
            hintUz: "komme aus + davlat, wohne in + shahar.",
            whyUz: "Ajoyib!",
          }),
        ],
      },
      {
        slug: "u3-l4-wie-gehts",
        lessonNumber: 4,
        titleDe: "Wie geht’s?",
        titleUz: "Hol-ahvol so‘rash",
        estimatedMinutes: 4,
        xpReward: 20,
        hookUz:
          "Har bir suhbatda uchraydigan 'Qalaysan?' va unga tabiiy javoblar.",
        explanationUz:
          "'Wie geht es dir?' (norasmiy) yoki 'Wie geht es Ihnen?' (rasmiy) — 'Ahvolingiz qanday?'. Javob: 'Danke, gut!' (Rahmat, yaxshi!).",
        items: [
          {
            key: "u3-wie-gehts",
            german: "Wie geht’s?",
            uzbek: "Qalaysan? / Ishlar qanday?",
            emoji: "💬",
          },
          {
            key: "u3-danke-gut",
            german: "Danke, gut!",
            uzbek: "Rahmat, yaxshi!",
            emoji: "😊",
          },
          {
            key: "u3-sehr-gut",
            german: "Mir geht es sehr gut.",
            uzbek: "Mening ahvolim juda yaxshi.",
            emoji: "🌟",
          },
          {
            key: "u3-es-geht",
            german: "Es geht.",
            uzbek: "Bo‘ladi / o‘rtacha.",
            emoji: "🙂",
          },
          {
            key: "u3-und-dir",
            german: "Und dir? / Und Ihnen?",
            uzbek: "Senda-chi? / Sizda-chi?",
            emoji: "🔄",
          },
        ],
        exercises: [
          ex("u3-l4-e1", "unit-3-begruessung", "listen_pick", {
            promptUz: "Tinglang va mos javobni tanlang",
            audioText: "Wie geht es dir?",
            options: [
              "Danke, gut! Und dir?",
              "Ich komme aus Usbekistan.",
              "Guten Morgen!",
              "Tschüss!",
            ],
            correctAnswer: "Danke, gut! Und dir?",
            hintUz: "Hol-ahvol so‘raldi.",
            whyUz: "Wie geht es dir? → Danke, gut! Und dir?",
          }),
          ex("u3-l4-e2", "unit-3-begruessung", "word_translation", {
            promptUz: "'Es geht' nimani anglatadi?",
            germanDisplay: "Es geht.",
            audioText: "Es geht.",
            options: ["Bo‘ladi / o‘rtacha", "Juda yomon", "Xayr", "Salom"],
            correctAnswer: "Bo‘ladi / o‘rtacha",
            hintUz: "Yomon ham emas, zo‘r ham emas.",
            whyUz: "Es geht — bo‘ladi, o‘rtacha.",
          }),
          ex("u3-l4-e3", "unit-3-begruessung", "build_sentence", {
            promptUz: "'Mening ahvolim juda yaxshi' gapini tuzing",
            sentenceWords: ["Mir", "geht", "es", "sehr", "gut"],
            correctAnswer: "Mir geht es sehr gut",
            hintUz: "'Mir' bilan boshlang.",
            whyUz: "Mir geht es sehr gut.",
          }),
          ex("u3-l4-e4", "unit-3-begruessung", "match_pairs", {
            promptUz: "Iboralarni moslashtiring",
            pairs: [
              { de: "Wie geht’s?", uz: "Qalaysan?" },
              { de: "Danke, gut!", uz: "Rahmat, yaxshi!" },
              { de: "Und dir?", uz: "Senda-chi?" },
              { de: "Und Ihnen?", uz: "Sizda-chi?" },
            ],
            correctAnswer: "matched",
            hintUz: "dir=sen, Ihnen=Siz.",
            whyUz: "Endi hol-ahvol so‘rashni mukammal bilasiz.",
          }),
          ex("u3-l4-e5", "unit-3-begruessung", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Hallo! Wie geht’s? Danke, sehr gut!",
            audioText: "Hallo! Wie geht’s? Danke, sehr gut!",
            correctAnswer: "Hallo! Wie geht’s? Danke, sehr gut!",
            hintUz: "Tabiiy ohangda ayting.",
            whyUz: "A’lo!",
          }),
        ],
      },
      {
        slug: "u3-l5-sprachen",
        lessonNumber: 5,
        titleDe: "Ich spreche Usbekisch und Deutsch",
        titleUz: "Tillarni aytish va to‘liq tanishuv",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "Qaysi tillarda gapirishingizni aytib, to‘liq tanishuvni yakunlang!",
        explanationUz:
          "'Ich spreche ein bisschen Deutsch' (Men biroz nemischa gapiraman) — yangi boshlovchilar uchun eng foydali gap!",
        items: [
          {
            key: "u3-spreche",
            german: "Ich spreche Usbekisch.",
            uzbek: "Men o‘zbekcha gapiraman.",
            emoji: "🗣️",
          },
          {
            key: "u3-bisschen",
            german: "ein bisschen Deutsch",
            uzbek: "biroz nemischa",
            emoji: "🌱",
          },
          {
            key: "u3-verstehe",
            german: "Ich verstehe nicht.",
            uzbek: "Men tushunmadim.",
            emoji: "🤔",
          },
          {
            key: "u3-langsam",
            german: "Bitte langsam!",
            uzbek: "Iltimos, sekinroq!",
            emoji: "🐢",
          },
          {
            key: "u3-nochmal",
            german: "Noch einmal, bitte.",
            uzbek: "Yana bir marta, iltimos.",
            emoji: "🔁",
          },
        ],
        exercises: [
          ex("u3-l5-e1", "unit-3-begruessung", "build_sentence", {
            promptUz: "'Men biroz nemischa gapiraman' gapini tuzing",
            sentenceWords: ["Ich", "spreche", "ein", "bisschen", "Deutsch"],
            correctAnswer: "Ich spreche ein bisschen Deutsch",
            hintUz: "Ich spreche + ein bisschen + Deutsch.",
            whyUz: "Bu gap Germaniyada juda ko‘p yordam beradi!",
          }),
          ex("u3-l5-e2", "unit-3-begruessung", "word_translation", {
            promptUz: "Suhbatdosh tez gapirsa nima deysiz?",
            germanDisplay: "Bitte langsam!",
            audioText: "Bitte langsam!",
            options: [
              "Iltimos, sekinroq!",
              "Xayrli kech!",
              "Men uydaman",
              "Rahmat, yaxshi",
            ],
            correctAnswer: "Iltimos, sekinroq!",
            hintUz: "langsam = sekin.",
            whyUz: "Bitte langsam! — Iltimos, sekinroq!",
          }),
          ex("u3-l5-e3", "unit-3-begruessung", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri iborani tanlang",
            audioText: "Noch einmal, bitte.",
            options: [
              "Noch einmal, bitte.",
              "Ich verstehe gut.",
              "Wie heißt du?",
              "Guten Tag!",
            ],
            correctAnswer: "Noch einmal, bitte.",
            hintUz: "Qaytarishni so‘rash.",
            whyUz: "Noch einmal, bitte — Yana bir marta, iltimos.",
          }),
          ex("u3-l5-e4", "unit-3-begruessung", "type_hear", {
            promptUz: "Eshitgan so‘zni yozing",
            audioText: "langsam",
            correctAnswer: "langsam",
            hintUz: "Sekin — 'l' bilan boshlanadi.",
            whyUz: "langsam — sekin.",
          }),
          ex("u3-l5-e5", "unit-3-begruessung", "speak_compare", {
            promptUz: "To‘liq tanishuvni aytib mashq qiling",
            germanDisplay:
              "Hallo! Ich komme aus Usbekistan und spreche ein bisschen Deutsch.",
            audioText:
              "Hallo! Ich komme aus Usbekistan und spreche ein bisschen Deutsch.",
            correctAnswer:
              "Hallo! Ich komme aus Usbekistan und spreche ein bisschen Deutsch.",
            hintUz: "Shoshilmasdan, ravon ayting.",
            whyUz: "3-bo‘limni a’lo yakunladingiz!",
          }),
        ],
      },
    ],
  },

  // =========================================================
  // UNIT 4: ZAHLEN 0–100, UHRZEIT, WOCHENTAGE, MONATE
  // =========================================================
  {
    slug: "unit-4-zahlen-zeit",
    unitNumber: 4,
    titleDe: "Zahlen, Uhrzeit, Tage & Monate",
    titleUz: "Sonlar (0–100), soat, hafta kunlari va oylar",
    descriptionUz:
      "Narxlar, telefon raqamlari, uchrashuv vaqti va sanalarni nemischa tushunish va aytish.",
    iconEmoji: "🕒",
    estimatedMinutes: 25,
    lessons: [
      {
        slug: "u4-l1-zahlen-0-20",
        lessonNumber: 1,
        titleDe: "Zahlen 0 bis 20",
        titleUz: "0 dan 20 gacha sonlar",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "0 dan 20 gacha sonlarni bilsangiz, qolgan barcha sonlar juda oson!",
        explanationUz:
          "13 dan 19 gacha sonlar birlik + zehn qilib yasaladi: drei + zehn = dreizehn (13). Faqat 16 (sechzehn) va 17 (siebzehn) biroz qisqaradi.",
        items: [
          {
            key: "u4-0-5",
            german: "null, eins, zwei, drei, vier, fünf",
            uzbek: "0, 1, 2, 3, 4, 5",
            emoji: "🔢",
          },
          {
            key: "u4-6-10",
            german: "sechs, sieben, acht, neun, zehn",
            uzbek: "6, 7, 8, 9, 10",
            emoji: "🔟",
          },
          {
            key: "u4-11-15",
            german: "elf, zwölf, dreizehn, vierzehn, fünfzehn",
            uzbek: "11, 12, 13, 14, 15",
            emoji: "🎯",
          },
          {
            key: "u4-16-20",
            german: "sechzehn, siebzehn, achtzehn, neunzehn, zwanzig",
            uzbek: "16, 17, 18, 19, 20",
            emoji: "💯",
          },
        ],
        exercises: [
          ex("u4-l1-e1", "unit-4-zahlen-zeit", "listen_pick", {
            promptUz: "Qaysi son aytildi?",
            audioText: "zwölf",
            options: ["12 (zwölf)", "2 (zwei)", "20 (zwanzig)", "11 (elf)"],
            correctAnswer: "12 (zwölf)",
            hintUz: "11 dan keyingi son.",
            whyUz: "zwölf = 12.",
          }),
          ex("u4-l1-e2", "unit-4-zahlen-zeit", "listen_pick", {
            promptUz: "Tinglang va sonni toping",
            audioText: "siebzehn",
            options: [
              "17 (siebzehn)",
              "7 (sieben)",
              "16 (sechzehn)",
              "14 (vierzehn)",
            ],
            correctAnswer: "17 (siebzehn)",
            hintUz: "sieb + zehn.",
            whyUz: "siebzehn = 17.",
          }),
          ex("u4-l1-e3", "unit-4-zahlen-zeit", "word_translation", {
            promptUz: "'zwanzig' qaysi son?",
            germanDisplay: "zwanzig",
            audioText: "zwanzig",
            options: ["20", "12", "2", "10"],
            correctAnswer: "20",
            hintUz: "19 dan keyin keladi.",
            whyUz: "zwanzig = 20.",
          }),
          ex("u4-l1-e4", "unit-4-zahlen-zeit", "match_pairs", {
            promptUz: "Sonlarni moslashtiring",
            pairs: [
              { de: "drei", uz: "3" },
              { de: "acht", uz: "8" },
              { de: "elf", uz: "11" },
              { de: "fünfzehn", uz: "15" },
            ],
            correctAnswer: "matched",
            hintUz: "drei=3, acht=8, elf=11.",
            whyUz: "0–20 sonlarini yaxshi eslab qoldingiz!",
          }),
          ex("u4-l1-e5", "unit-4-zahlen-zeit", "type_hear", {
            promptUz: "Eshitgan sonni nemischa yozing",
            audioText: "zehn",
            correctAnswer: "zehn",
            hintUz: "10 — 'z' bilan boshlanadi.",
            whyUz: "zehn = 10.",
          }),
        ],
      },
      {
        slug: "u4-l2-zahlen-21-100",
        lessonNumber: 2,
        titleDe: "Zahlen 21 bis 100",
        titleUz: "21 dan 100 gacha sonlar",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Nemis tilida 21 — 'bir va yigirma' (einundzwanzig) deb o‘qiladi!",
        explanationUz:
          "21–99 sonlarda avval birlik, keyin 'und', keyin o‘nlik aytiladi: 25 = fünfundzwanzig (5 va 20). O‘nliklar -zig bilan tugaydi (30 = dreißig).",
        items: [
          {
            key: "u4-21",
            german: "einundzwanzig (21)",
            uzbek: "yigirma bir (1 va 20)",
            emoji: "🔄",
          },
          {
            key: "u4-30",
            german: "dreißig (30)",
            uzbek: "o‘ttiz",
            emoji: "3️⃣",
          },
          {
            key: "u4-40-60",
            german: "vierzig (40), fünfzig (50), sechzig (60)",
            uzbek: "40, 50, 60",
            emoji: "💶",
          },
          {
            key: "u4-70-100",
            german: "siebzig (70), achtzig (80), neunzig (90), hundert (100)",
            uzbek: "70, 80, 90, 100",
            emoji: "💯",
          },
        ],
        exercises: [
          ex("u4-l2-e1", "unit-4-zahlen-zeit", "word_translation", {
            promptUz: "'fünfundzwanzig' qaysi son?",
            germanDisplay: "fünfundzwanzig",
            audioText: "fünfundzwanzig",
            options: ["25", "52", "15", "45"],
            correctAnswer: "25",
            hintUz: "Avval 5 (fünf), keyin 20 (zwanzig).",
            whyUz: "fünf + und + zwanzig = 25.",
          }),
          ex("u4-l2-e2", "unit-4-zahlen-zeit", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri sonni tanlang",
            audioText: "vierunddreißig",
            options: ["34", "43", "44", "14"],
            correctAnswer: "34",
            hintUz: "vier (4) + dreißig (30).",
            whyUz: "vierunddreißig = 34.",
          }),
          ex("u4-l2-e3", "unit-4-zahlen-zeit", "word_translation", {
            promptUz: "80 soni nemischa qanday aytiladi?",
            germanDisplay: "80",
            audioText: "achtzig",
            options: ["achtzig", "achtzehn", "sechzig", "siebzig"],
            correctAnswer: "achtzig",
            hintUz: "acht + zig.",
            whyUz: "achtzig = 80, achtzehn = 18.",
          }),
          ex("u4-l2-e4", "unit-4-zahlen-zeit", "match_pairs", {
            promptUz: "O‘nliklarni moslashtiring",
            pairs: [
              { de: "dreißig", uz: "30" },
              { de: "fünfzig", uz: "50" },
              { de: "siebzig", uz: "70" },
              { de: "hundert", uz: "100" },
            ],
            correctAnswer: "matched",
            hintUz: "dreißig=30, hundert=100.",
            whyUz: "Narxlar va yoshni bemalol ayta olasiz!",
          }),
          ex("u4-l2-e5", "unit-4-zahlen-zeit", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Das kostet fünfundzwanzig Euro.",
            audioText: "Das kostet fünfundzwanzig Euro.",
            correctAnswer: "Das kostet fünfundzwanzig Euro.",
            hintUz: "Bu 25 yevro turadi.",
            whyUz: "Ajoyib!",
          }),
        ],
      },
      {
        slug: "u4-l3-uhrzeit",
        lessonNumber: 3,
        titleDe: "Die Uhrzeit",
        titleUz: "Soat necha?",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Uchrashuv va poyezd vaqtini aniq aytishni o‘rganamiz.",
        explanationUz:
          "'Wie spät ist es?' — 'Soat necha?'. Rasmiy va eng oson usul: 'Es ist 14 Uhr 30' (vierzehn Uhr dreißig). Yarim soat: 'halb drei' = 2:30 (uchning yarmi!).",
        items: [
          {
            key: "u4-wie-spaet",
            german: "Wie spät ist es?",
            uzbek: "Soat necha?",
            emoji: "⌚",
          },
          {
            key: "u4-acht-uhr",
            german: "Es ist acht Uhr.",
            uzbek: "Soat sakkiz.",
            emoji: "🕗",
          },
          {
            key: "u4-viertel-nach",
            german: "Viertel nach neun (9:15)",
            uzbek: "To‘qqizdan o‘n besh daqiqa o‘tdi",
            emoji: "🕘",
          },
          {
            key: "u4-halb-zehn",
            german: "halb zehn (9:30)",
            uzbek: "O‘nning yarmi (9:30)",
            emoji: "🕤",
            pitfallUz:
              "Diqqat! 'halb zehn' 10:30 emas, 9:30 degani (keyingi soatning yarmi)!",
          },
          {
            key: "u4-um",
            german: "um zehn Uhr",
            uzbek: "soat o‘nda",
            emoji: "📅",
          },
        ],
        exercises: [
          ex("u4-l3-e1", "unit-4-zahlen-zeit", "word_translation", {
            promptUz: "'halb zehn' qaysi vaqtni bildiradi?",
            germanDisplay: "halb zehn",
            audioText: "halb zehn",
            options: ["9:30", "10:30", "9:15", "10:00"],
            correctAnswer: "9:30",
            hintUz: "Nemischada 'halb' keyingi soatga qarab aytiladi.",
            whyUz: "halb zehn = 9:30 (o‘nning yarmi).",
          }),
          ex("u4-l3-e2", "unit-4-zahlen-zeit", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri vaqtni tanlang",
            audioText: "Es ist vierzehn Uhr dreißig.",
            options: ["14:30", "14:15", "13:30", "04:30"],
            correctAnswer: "14:30",
            hintUz: "vierzehn = 14, dreißig = 30.",
            whyUz: "14:30 — rasmiy va eng aniq aytish usuli.",
          }),
          ex("u4-l3-e3", "unit-4-zahlen-zeit", "build_sentence", {
            promptUz: "'Soat necha?' savolini tuzing",
            sentenceWords: ["Wie", "spät", "ist", "es?"],
            correctAnswer: "Wie spät ist es?",
            hintUz: "'Wie spät' bilan boshlang.",
            whyUz: "Wie spät ist es? — Soat necha?",
          }),
          ex("u4-l3-e4", "unit-4-zahlen-zeit", "build_sentence", {
            promptUz: "'Biz soat sakkizda uchrashamiz' → 'soat sakkizda'",
            sentenceWords: ["um", "acht", "Uhr"],
            correctAnswer: "um acht Uhr",
            hintUz: "Soat oldidan 'um' ishlatiladi.",
            whyUz: "um acht Uhr — soat sakkizda.",
          }),
          ex("u4-l3-e5", "unit-4-zahlen-zeit", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Der Kurs beginnt um neun Uhr.",
            audioText: "Der Kurs beginnt um neun Uhr.",
            correctAnswer: "Der Kurs beginnt um neun Uhr.",
            hintUz: "Kurs soat to‘qqizda boshlanadi.",
            whyUz: "Zo‘r!",
          }),
        ],
      },
      {
        slug: "u4-l4-wochentage",
        lessonNumber: 4,
        titleDe: "Die Wochentage",
        titleUz: "Hafta kunlari",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "7 ta hafta kuni — barchasi 'der' artikli bilan keladi!",
        explanationUz:
          "Barcha hafta kunlari erkak jinsda (der Montag). 'Dushanba kuni' deyish uchun oldiga 'am' qo‘yiladi: am Montag.",
        items: [
          {
            key: "u4-montag",
            german: "der Montag",
            uzbek: "dushanba",
            article: "der",
            emoji: "1️⃣",
          },
          {
            key: "u4-dienstag",
            german: "der Dienstag",
            uzbek: "seshanba",
            article: "der",
            emoji: "2️⃣",
          },
          {
            key: "u4-mittwoch",
            german: "der Mittwoch",
            uzbek: "chorshanba",
            article: "der",
            emoji: "3️⃣",
          },
          {
            key: "u4-donnerstag",
            german: "der Donnerstag",
            uzbek: "payshanba",
            article: "der",
            emoji: "4️⃣",
          },
          {
            key: "u4-freitag",
            german: "der Freitag",
            uzbek: "juma",
            article: "der",
            emoji: "5️⃣",
          },
          {
            key: "u4-samstag",
            german: "der Samstag",
            uzbek: "shanba",
            article: "der",
            emoji: "6️⃣",
          },
          {
            key: "u4-sonntag",
            german: "der Sonntag",
            uzbek: "yakshanba",
            article: "der",
            emoji: "7️⃣",
          },
        ],
        exercises: [
          ex("u4-l4-e1", "unit-4-zahlen-zeit", "word_translation", {
            promptUz: "'Mittwoch' qaysi kun?",
            germanDisplay: "der Mittwoch",
            audioText: "Mittwoch",
            options: ["chorshanba", "dushanba", "juma", "yakshanba"],
            correctAnswer: "chorshanba",
            hintUz: "Haftaning o‘rtasi (Mitte = o‘rta).",
            whyUz: "Mittwoch — chorshanba.",
          }),
          ex("u4-l4-e2", "unit-4-zahlen-zeit", "listen_pick", {
            promptUz: "Tinglang va kunni tanlang",
            audioText: "am Freitag",
            options: [
              "Juma kuni",
              "Shanba kuni",
              "Seshanba kuni",
              "Payshanba kuni",
            ],
            correctAnswer: "Juma kuni",
            hintUz: "Freitag = juma.",
            whyUz: "am Freitag — juma kuni.",
          }),
          ex("u4-l4-e3", "unit-4-zahlen-zeit", "article_drag", {
            promptUz: "Hafta kunlari qaysi artikl bilan keladi?",
            noun: "Montag",
            audioText: "der Montag",
            correctAnswer: "der",
            hintUz: "Barcha hafta kunlari bir xil artiklga ega.",
            whyUz: "der Montag (barcha hafta kunlari = der).",
          }),
          ex("u4-l4-e4", "unit-4-zahlen-zeit", "match_pairs", {
            promptUz: "Hafta kunlarini moslashtiring",
            pairs: [
              { de: "Montag", uz: "dushanba" },
              { de: "Dienstag", uz: "seshanba" },
              { de: "Samstag", uz: "shanba" },
              { de: "Sonntag", uz: "yakshanba" },
            ],
            correctAnswer: "matched",
            hintUz: "Sonntag = quyosh kuni (yakshanba).",
            whyUz: "Hafta kunlarini oson eslab qoldingiz!",
          }),
          ex("u4-l4-e5", "unit-4-zahlen-zeit", "build_sentence", {
            promptUz: "'Men dushanba kuni ishlayman' gapini tuzing",
            sentenceWords: ["Am", "Montag", "arbeite", "ich"],
            correctAnswer: "Am Montag arbeite ich",
            hintUz: "'Am Montag' bilan boshlang, fe’l 2-o‘rinda!",
            whyUz: "Am Montag arbeite ich.",
          }),
        ],
      },
      {
        slug: "u4-l5-monate",
        lessonNumber: 5,
        titleDe: "Die Monate & Jahreszeiten",
        titleUz: "Oylar va fasllar",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "Oylar o‘zbek tilidagiga juda o‘xshaydi — bir marta ko‘rsangiz bas!",
        explanationUz:
          "Barcha oylar ham 'der' artikli bilan keladi. 'Yanvarda' deyish uchun 'im' ishlatiladi: im Januar, im Mai.",
        items: [
          {
            key: "u4-q1",
            german: "Januar, Februar, März",
            uzbek: "yanvar, fevral, mart",
            emoji: "❄️",
          },
          {
            key: "u4-q2",
            german: "April, Mai, Juni",
            uzbek: "aprel, may, iyun",
            emoji: "🌷",
          },
          {
            key: "u4-q3",
            german: "Juli, August, September",
            uzbek: "iyul, avgust, sentabr",
            emoji: "☀️",
          },
          {
            key: "u4-q4",
            german: "Oktober, November, Dezember",
            uzbek: "oktabr, noyabr, dekabr",
            emoji: "🍂",
          },
          {
            key: "u4-im-mai",
            german: "im Mai",
            uzbek: "may oyida",
            emoji: "📆",
          },
        ],
        exercises: [
          ex("u4-l5-e1", "unit-4-zahlen-zeit", "word_translation", {
            promptUz: "'März' qaysi oy?",
            germanDisplay: "März",
            audioText: "März",
            options: ["mart", "may", "aprel", "iyun"],
            correctAnswer: "mart",
            hintUz: "Bahorning birinchi oyi.",
            whyUz: "der März — mart.",
          }),
          ex("u4-l5-e2", "unit-4-zahlen-zeit", "listen_pick", {
            promptUz: "Tinglang va oyni toping",
            audioText: "im Oktober",
            options: ["oktabrda", "avgustda", "noyabrda", "dekabrda"],
            correctAnswer: "oktabrda",
            hintUz: "im + oy.",
            whyUz: "im Oktober — oktabrda.",
          }),
          ex("u4-l5-e3", "unit-4-zahlen-zeit", "build_sentence", {
            promptUz: "'Mening tug‘ilgan kunim mayda' → 'May oyida'",
            sentenceWords: ["im", "Mai"],
            correctAnswer: "im Mai",
            hintUz: "Oylar oldidan 'im' ishlatiladi.",
            whyUz: "im Mai — may oyida.",
          }),
          ex("u4-l5-e4", "unit-4-zahlen-zeit", "match_pairs", {
            promptUz: "Oylarni moslashtiring",
            pairs: [
              { de: "Januar", uz: "yanvar" },
              { de: "März", uz: "mart" },
              { de: "Juni", uz: "iyun" },
              { de: "Dezember", uz: "dekabr" },
            ],
            correctAnswer: "matched",
            hintUz: "Juni=iyun, Juli=iyul.",
            whyUz: "4-bo‘limni muvaffaqiyatli yakunladingiz!",
          }),
          ex("u4-l5-e5", "unit-4-zahlen-zeit", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Im Sommer ist es warm.",
            audioText: "Im Sommer ist es warm.",
            correctAnswer: "Im Sommer ist es warm.",
            hintUz: "Yozda havo iliq.",
            whyUz: "A’lo!",
          }),
        ],
      },
    ],
  },

  // =========================================================
  // UNIT 5: ARTIKEL DER/DIE/DAS, PRONOMEN, SEIN & HABEN
  // =========================================================
  {
    slug: "unit-5-artikel-verben",
    unitNumber: 5,
    titleDe: "Artikel, Pronomen, sein & haben",
    titleUz: "Artikllar (der/die/das), olmoshlar, sein va haben",
    descriptionUz:
      "Rangli artikl tizimi (der=ko‘k, die=qizg‘ish, das=yashil), shaxs olmoshlari va eng muhim 2 ta fe’l: sein va haben.",
    iconEmoji: "🎨",
    estimatedMinutes: 25,
    lessons: [
      {
        slug: "u5-l1-artikel",
        lessonNumber: 1,
        titleDe: "der, die, das – Das Farbsystem",
        titleUz: "der, die, das — ranglar bilan oson yodlash",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Artikllarni ko‘k, qizg‘ish va yashil ranglar orqali 2 barobar tez eslab qoling!",
        explanationUz:
          "der = erkak jins (ko‘k), die = ayol jins va ko‘plik (qizg‘ish), das = neytral jins (yashil). -ung, -heit, -keit va ko‘p -e so‘zlar doim die bo‘ladi.",
        items: [
          {
            key: "u5-der",
            german: "der (maskulin)",
            uzbek: "erkak jins — ko‘k rang (der Tisch, der Tag)",
            article: "der",
            emoji: "🔵",
          },
          {
            key: "u5-die",
            german: "die (feminin / Plural)",
            uzbek: "ayol jins / ko‘plik — qizg‘ish (die Lampe, die Bücher)",
            article: "die",
            emoji: "🔴",
          },
          {
            key: "u5-das",
            german: "das (neutrum)",
            uzbek: "neytral — yashil rang (das Haus, das Kind)",
            article: "das",
            emoji: "🟢",
          },
          {
            key: "u5-ein-eine",
            german: "ein / eine",
            uzbek: "noaniq artikl: ein (der/das), eine (die)",
            emoji: "✨",
          },
        ],
        exercises: [
          ex("u5-l1-e1", "unit-5-artikel-verben", "article_drag", {
            promptUz: "Artiklni tanlang: ___ Tisch",
            noun: "Tisch",
            audioText: "der Tisch",
            correctAnswer: "der",
            hintUz: "Stol — ko‘k (der).",
            whyUz: "der Tisch — stol.",
          }),
          ex("u5-l1-e2", "unit-5-artikel-verben", "article_drag", {
            promptUz: "Artiklni tanlang: ___ Schule",
            noun: "Schule",
            audioText: "die Schule",
            correctAnswer: "die",
            hintUz: "-e bilan tugagan so‘zlar ko‘pincha die.",
            whyUz: "die Schule — maktab.",
          }),
          ex("u5-l1-e3", "unit-5-artikel-verben", "article_drag", {
            promptUz: "Artiklni tanlang: ___ Buch",
            noun: "Buch",
            audioText: "das Buch",
            correctAnswer: "das",
            hintUz: "Kitob — yashil (das).",
            whyUz: "das Buch — kitob.",
          }),
          ex("u5-l1-e4", "unit-5-artikel-verben", "word_translation", {
            promptUz: "'eine Tasche' da nega 'eine' ishlatilgan?",
            germanDisplay: "eine Tasche",
            audioText: "eine Tasche",
            options: [
              "Chunki Tasche 'die' artikliga ega",
              "Chunki Tasche 'der' artikliga ega",
              "Chunki ko‘plik",
              "Chunki 'das' artikliga ega",
            ],
            correctAnswer: "Chunki Tasche 'die' artikliga ega",
            hintUz: "die → eine, der/das → ein.",
            whyUz: "die Tasche → eine Tasche.",
          }),
          ex("u5-l1-e5", "unit-5-artikel-verben", "build_sentence", {
            promptUz: "'Bu bir kitob' gapini tuzing",
            sentenceWords: ["Das", "ist", "ein", "Buch"],
            correctAnswer: "Das ist ein Buch",
            hintUz: "das Buch → ein Buch.",
            whyUz: "Das ist ein Buch.",
          }),
        ],
      },
      {
        slug: "u5-l2-pronomen",
        lessonNumber: 2,
        titleDe: "Personalpronomen",
        titleUz: "Shaxs olmoshlari (ich, du, er, sie, es…)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Gapning egasini bildiruvchi 9 ta qisqa so‘zni o‘rganamiz.",
        explanationUz:
          "ich (men), du (sen), er/sie/es (u — erkak/ayol/narsa), wir (biz), ihr (sizlar), sie (ular), Sie (hurmat bilan Siz — doim bosh harfda!).",
        items: [
          {
            key: "u5-ich-du",
            german: "ich / du",
            uzbek: "men / sen",
            emoji: "👆",
          },
          {
            key: "u5-er-sie-es",
            german: "er / sie / es",
            uzbek: "u (erkak) / u (ayol) / u (neytral)",
            emoji: "👥",
          },
          {
            key: "u5-wir-ihr",
            german: "wir / ihr",
            uzbek: "biz / sizlar",
            emoji: "👨‍👩‍👧‍👦",
          },
          {
            key: "u5-sie-Sie",
            german: "sie / Sie",
            uzbek: "ular / Siz (rasmiy)",
            emoji: "🤝",
          },
        ],
        exercises: [
          ex("u5-l2-e1", "unit-5-artikel-verben", "word_translation", {
            promptUz: "'wir' olmoshi nimani anglatadi?",
            germanDisplay: "wir",
            audioText: "wir",
            options: ["biz", "sizlar", "ular", "sen"],
            correctAnswer: "biz",
            hintUz: "Men va sen birgalikda = biz.",
            whyUz: "wir — biz.",
          }),
          ex("u5-l2-e2", "unit-5-artikel-verben", "word_translation", {
            promptUz: "Bosh harfda yozilgan 'Sie' qaysi ma’noni beradi?",
            germanDisplay: "Sie",
            audioText: "Sie",
            options: ["Siz (rasmiy)", "u (ayol)", "biz", "sen"],
            correctAnswer: "Siz (rasmiy)",
            hintUz: "Hurmat shakli doim bosh harfda yoziladi.",
            whyUz: "Sie = Siz (rasmiy), sie = u (ayol) yoki ular.",
          }),
          ex("u5-l2-e3", "unit-5-artikel-verben", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri olmoshni tanlang",
            audioText: "ihr",
            options: ["ihr (sizlar)", "wir (biz)", "er (u)", "ich (men)"],
            correctAnswer: "ihr (sizlar)",
            hintUz: "Bir nechta do‘stlarga murojaat.",
            whyUz: "ihr — sizlar.",
          }),
          ex("u5-l2-e4", "unit-5-artikel-verben", "match_pairs", {
            promptUz: "Olmoshlarni moslashtiring",
            pairs: [
              { de: "ich", uz: "men" },
              { de: "du", uz: "sen" },
              { de: "er", uz: "u (erkak)" },
              { de: "wir", uz: "biz" },
            ],
            correctAnswer: "matched",
            hintUz: "ich=men, du=sen, er=u, wir=biz.",
            whyUz: "Endi fe’llarni tuslashga tayyorsiz!",
          }),
          ex("u5-l2-e5", "unit-5-artikel-verben", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Wir lernen zusammen Deutsch.",
            audioText: "Wir lernen zusammen Deutsch.",
            correctAnswer: "Wir lernen zusammen Deutsch.",
            hintUz: "Biz birga nemis tilini o‘rganyapmiz.",
            whyUz: "Ajoyib!",
          }),
        ],
      },
      {
        slug: "u5-l3-sein",
        lessonNumber: 3,
        titleDe: "Das Verb: sein (bo‘lmoq)",
        titleUz: "'sein' fe’li (ich bin, du bist, er ist)",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "Nemis tilidagi №1 eng muhim fe’l — 'sein'!",
        explanationUz:
          "ich bin, du bist, er/sie/es ist, wir sind, ihr seid, sie/Sie sind. Kasb, holat va ismni aytishda doim shu fe’l ishlatiladi.",
        items: [
          {
            key: "u5-bin",
            german: "ich bin",
            uzbek: "men ...man (Ich bin Student.)",
            emoji: "🎓",
          },
          {
            key: "u5-bist",
            german: "du bist",
            uzbek: "sen ...san (Du bist nett.)",
            emoji: "😊",
          },
          {
            key: "u5-ist",
            german: "er / sie / es ist",
            uzbek: "u ...dir (Das ist gut.)",
            emoji: "👍",
          },
          {
            key: "u5-sind",
            german: "wir / sie / Sie sind",
            uzbek: "biz / ular / Siz ...",
            emoji: "👥",
          },
          {
            key: "u5-seid",
            german: "ihr seid",
            uzbek: "sizlar ...siz",
            emoji: "🙌",
          },
        ],
        exercises: [
          ex("u5-l3-e1", "unit-5-artikel-verben", "word_translation", {
            promptUz: "Bo‘sh joyni to‘ldiring: Ich ___ aus Usbekistan.",
            germanDisplay: "Ich ___ aus Usbekistan.",
            audioText: "Ich bin aus Usbekistan.",
            options: ["bin", "bist", "ist", "sind"],
            correctAnswer: "bin",
            hintUz: "ich + bin.",
            whyUz: "Ich bin aus Usbekistan.",
          }),
          ex("u5-l3-e2", "unit-5-artikel-verben", "word_translation", {
            promptUz: "Bo‘sh joyni to‘ldiring: Wir ___ Freunde.",
            germanDisplay: "Wir ___ Freunde.",
            audioText: "Wir sind Freunde.",
            options: ["sind", "bin", "bist", "seid"],
            correctAnswer: "sind",
            hintUz: "wir + sind.",
            whyUz: "Wir sind Freunde — Biz do‘stlarmiz.",
          }),
          ex("u5-l3-e3", "unit-5-artikel-verben", "build_sentence", {
            promptUz: "'U shifokor (erkak)' gapini tuzing",
            sentenceWords: ["Er", "ist", "Arzt"],
            correctAnswer: "Er ist Arzt",
            hintUz: "Er + ist + Arzt.",
            whyUz: "Er ist Arzt.",
          }),
          ex("u5-l3-e4", "unit-5-artikel-verben", "match_pairs", {
            promptUz: "'sein' tuslanishini moslashtiring",
            pairs: [
              { de: "ich", uz: "bin" },
              { de: "du", uz: "bist" },
              { de: "er/sie/es", uz: "ist" },
              { de: "wir/Sie", uz: "sind" },
            ],
            correctAnswer: "matched",
            hintUz: "bin, bist, ist, sind.",
            whyUz: "'sein' fe’lini to‘liq o‘zlashtirdingiz!",
          }),
          ex("u5-l3-e5", "unit-5-artikel-verben", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Ich bin müde, aber wir sind glücklich.",
            audioText: "Ich bin müde, aber wir sind glücklich.",
            correctAnswer: "Ich bin müde, aber wir sind glücklich.",
            hintUz: "Men charchadim, lekin biz baxtlimiz.",
            whyUz: "A’lo!",
          }),
        ],
      },
      {
        slug: "u5-l4-haben",
        lessonNumber: 4,
        titleDe: "Das Verb: haben (bor bo‘lmoq)",
        titleUz: "'haben' fe’li (ich habe, du hast, er hat)",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "'Menda bor' deyish uchun nemislar 'haben' fe’lini ishlatadi.",
        explanationUz:
          "ich habe, du hast, er/sie/es hat, wir haben, ihr habt, sie/Sie haben. E’tibor bering: 'du hast' va 'er hat' da 'b' tushib qoladi!",
        items: [
          {
            key: "u5-habe",
            german: "ich habe",
            uzbek: "menda bor (Ich habe Zeit.)",
            emoji: "⏰",
          },
          {
            key: "u5-hast",
            german: "du hast",
            uzbek: "senda bor (Du hast ein Buch.)",
            emoji: "📖",
          },
          {
            key: "u5-hat",
            german: "er / sie / es hat",
            uzbek: "unda bor (Sie hat ein Handy.)",
            emoji: "📱",
          },
          {
            key: "u5-haben",
            german: "wir / sie / Sie haben",
            uzbek: "bizda / ularda / Sizda bor",
            emoji: "🤝",
          },
          {
            key: "u5-habt",
            german: "ihr habt",
            uzbek: "sizlarda bor",
            emoji: "🎁",
          },
        ],
        exercises: [
          ex("u5-l4-e1", "unit-5-artikel-verben", "word_translation", {
            promptUz: "Bo‘sh joyni to‘ldiring: Ich ___ ein Handy.",
            germanDisplay: "Ich ___ ein Handy.",
            audioText: "Ich habe ein Handy.",
            options: ["habe", "hast", "hat", "habt"],
            correctAnswer: "habe",
            hintUz: "ich + habe.",
            whyUz: "Ich habe ein Handy — Menda telefon bor.",
          }),
          ex("u5-l4-e2", "unit-5-artikel-verben", "word_translation", {
            promptUz: "Bo‘sh joyni to‘ldiring: Du ___ Zeit.",
            germanDisplay: "Du ___ Zeit.",
            audioText: "Du hast Zeit.",
            options: ["hast", "habst", "hat", "habe"],
            correctAnswer: "hast",
            hintUz: "'b' harfi tushib qoladi!",
            whyUz: "du hast (habst emas!).",
          }),
          ex("u5-l4-e3", "unit-5-artikel-verben", "build_sentence", {
            promptUz: "'Unda (ayol) bir savol bor' gapini tuzing",
            sentenceWords: ["Sie", "hat", "eine", "Frage"],
            correctAnswer: "Sie hat eine Frage",
            hintUz: "Sie + hat + eine Frage.",
            whyUz: "Sie hat eine Frage.",
          }),
          ex("u5-l4-e4", "unit-5-artikel-verben", "match_pairs", {
            promptUz: "'haben' tuslanishini moslashtiring",
            pairs: [
              { de: "ich", uz: "habe" },
              { de: "du", uz: "hast" },
              { de: "er", uz: "hat" },
              { de: "wir", uz: "haben" },
            ],
            correctAnswer: "matched",
            hintUz: "habe, hast, hat, haben.",
            whyUz: "haben fe’lini mukammal o‘rgandingiz!",
          }),
          ex("u5-l4-e5", "unit-5-artikel-verben", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Hast du heute Zeit?",
            audioText: "Hast du heute Zeit?",
            correctAnswer: "Hast du heute Zeit?",
            hintUz: "Bugun vaqting bormi?",
            whyUz: "Zo‘r!",
          }),
        ],
      },
      {
        slug: "u5-l5-sein-haben-mix",
        lessonNumber: 5,
        titleDe: "sein vs. haben im Alltag",
        titleUz: "sein va haben ni farqlash mashqi",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "Qachon 'sein', qachon 'haben' ishlatiladi? Amalda sinab ko‘ramiz!",
        explanationUz:
          "Kimdir yoki qandaydir bo‘lish = sein (Ich bin groß). Biror narsaga ega bo‘lish = haben (Ich habe Hunger — ochman / menda ochlik bor).",
        items: [
          {
            key: "u5-hunger",
            german: "Ich habe Hunger.",
            uzbek: "Men ochman.",
            emoji: "🍽️",
          },
          {
            key: "u5-durst",
            german: "Ich habe Durst.",
            uzbek: "Men chanqadim.",
            emoji: "💧",
          },
          {
            key: "u5-muede",
            german: "Ich bin müde.",
            uzbek: "Men charchadim.",
            emoji: "😴",
          },
          {
            key: "u5-frage",
            german: "Ich habe eine Frage.",
            uzbek: "Menda savol bor.",
            emoji: "🙋",
          },
        ],
        exercises: [
          ex("u5-l5-e1", "unit-5-artikel-verben", "word_translation", {
            promptUz: "To‘g‘ri fe’lni tanlang: Ich ___ Hunger.",
            germanDisplay: "Ich ___ Hunger.",
            audioText: "Ich habe Hunger.",
            options: ["habe", "bin", "ist", "sind"],
            correctAnswer: "habe",
            hintUz: "Ochlik va chanqoqlik nemischada 'haben' bilan aytiladi.",
            whyUz: "Ich habe Hunger — Men ochman.",
          }),
          ex("u5-l5-e2", "unit-5-artikel-verben", "word_translation", {
            promptUz: "To‘g‘ri fe’lni tanlang: Er ___ sehr müde.",
            germanDisplay: "Er ___ sehr müde.",
            audioText: "Er ist sehr müde.",
            options: ["ist", "hat", "bin", "habe"],
            correctAnswer: "ist",
            hintUz: "müde (charchagan) — sifat, shuning uchun sein.",
            whyUz: "Er ist sehr müde.",
          }),
          ex("u5-l5-e3", "unit-5-artikel-verben", "build_sentence", {
            promptUz: "'Menda savol bor' gapini tuzing",
            sentenceWords: ["Ich", "habe", "eine", "Frage"],
            correctAnswer: "Ich habe eine Frage",
            hintUz: "Ich + habe + eine Frage.",
            whyUz: "Darsda eng ko‘p kerak bo‘ladigan gap!",
          }),
          ex("u5-l5-e4", "unit-5-artikel-verben", "listen_pick", {
            promptUz: "Tinglang va ma’nosini toping",
            audioText: "Ich habe Durst.",
            options: [
              "Men chanqadim",
              "Men ochman",
              "Men charchadim",
              "Menda vaqt bor",
            ],
            correctAnswer: "Men chanqadim",
            hintUz: "Durst = chanqoqlik.",
            whyUz: "Ich habe Durst — Men chanqadim.",
          }),
          ex("u5-l5-e5", "unit-5-artikel-verben", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Ich habe Hunger und Durst.",
            audioText: "Ich habe Hunger und Durst.",
            correctAnswer: "Ich habe Hunger und Durst.",
            hintUz: "Men ochman va chanqadim.",
            whyUz: "5-bo‘limni a’lo tugatdingiz!",
          }),
        ],
      },
    ],
  },

  // =========================================================
  // UNIT 6: EINFACHE SÄTZE
  // =========================================================
  {
    slug: "unit-6-saetze",
    unitNumber: 6,
    titleDe: "Einfache Sätze",
    titleUz: "Sodda gaplar, savollar va inkor",
    descriptionUz:
      "Nemis gapining oltin qoidasi (fe’l 2-o‘rinda), W-savollar, Ha/Yo‘q savollar va nicht/kein inkori.",
    iconEmoji: "🧩",
    estimatedMinutes: 25,
    lessons: [
      {
        slug: "u6-l1-verb-pos2",
        lessonNumber: 1,
        titleDe: "Die goldene Regel: Verb auf Position 2",
        titleUz: "Oltin qoida: fe’l doim 2-o‘rinda",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "Bitta qoidani bilsangiz, nemischa gap tartibida deyarli xato qilmaysiz!",
        explanationUz:
          "Darak gapda tuslangan fe’l HAR DOIM 2-o‘rinda turadi: 'Ich lerne heute Deutsch' yoki 'Heute lerne ich Deutsch'. 1-o‘ringa vaqt chiqsa, ega fe’ldan keyinga o‘tadi.",
        items: [
          {
            key: "u6-pos2-a",
            german: "Ich lerne heute Deutsch.",
            uzbek: "Men bugun nemis tilini o‘rganyapman.",
            emoji: "1️⃣",
          },
          {
            key: "u6-pos2-b",
            german: "Heute lerne ich Deutsch.",
            uzbek: "Bugun men nemis tilini o‘rganyapman.",
            emoji: "2️⃣",
          },
          {
            key: "u6-pos2-c",
            german: "Am Montag arbeite ich.",
            uzbek: "Dushanba kuni men ishlayman.",
            emoji: "💼",
          },
        ],
        exercises: [
          ex("u6-l1-e1", "unit-6-saetze", "build_sentence", {
            promptUz: "Fe’lni 2-o‘ringa qo‘yib gap tuzing",
            sentenceWords: ["Heute", "lerne", "ich", "Deutsch"],
            correctAnswer: "Heute lerne ich Deutsch",
            hintUz: "1: Heute, 2: lerne, 3: ich...",
            whyUz: "Heute (1) lerne (2) ich (3) Deutsch.",
          }),
          ex("u6-l1-e2", "unit-6-saetze", "word_translation", {
            promptUz: "Qaysi gap grammatik jihatdan TO‘G‘RI?",
            germanDisplay: "Morgen ___.",
            audioText: "Morgen gehe ich zur Schule.",
            options: [
              "Morgen gehe ich zur Schule.",
              "Morgen ich gehe zur Schule.",
              "Gehe morgen ich zur Schule.",
              "Morgen zur Schule ich gehe.",
            ],
            correctAnswer: "Morgen gehe ich zur Schule.",
            hintUz: "Fe’l ('gehe') 2-o‘rinda bo‘lishi shart.",
            whyUz: "Morgen (1) gehe (2) ich zur Schule.",
          }),
          ex("u6-l1-e3", "unit-6-saetze", "build_sentence", {
            promptUz: "'Men uyda choy ichaman' gapini tuzing",
            sentenceWords: ["Ich", "trinke", "zu", "Hause", "Tee"],
            correctAnswer: "Ich trinke zu Hause Tee",
            hintUz: "Ich + trinke...",
            whyUz: "Fe’l 'trinke' 2-o‘rinda.",
          }),
          ex("u6-l1-e4", "unit-6-saetze", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri tarjimani tanlang",
            audioText: "Am Samstag besuche ich meine Familie.",
            options: [
              "Shanba kuni oilamni ziyorat qilaman",
              "Dushanba kuni ishlayman",
              "Yakshanba kuni uxlayman",
              "Bugun non olaman",
            ],
            correctAnswer: "Shanba kuni oilamni ziyorat qilaman",
            hintUz: "Samstag = shanba, Familie = oila.",
            whyUz: "Am Samstag (1) besuche (2) ich meine Familie.",
          }),
          ex("u6-l1-e5", "unit-6-saetze", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Heute lerne ich fünf neue Wörter.",
            audioText: "Heute lerne ich fünf neue Wörter.",
            correctAnswer: "Heute lerne ich fünf neue Wörter.",
            hintUz: "Bugun 5 ta yangi so‘z o‘rganyapman.",
            whyUz: "A’lo!",
          }),
        ],
      },
      {
        slug: "u6-l2-w-fragen",
        lessonNumber: 2,
        titleDe: "W-Fragen (Wer, Was, Wo, Wann, Wie)",
        titleUz: "W-savol so‘zlari",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz: "Hamma asosiy savol so‘zlari 'W' harfi bilan boshlanadi!",
        explanationUz:
          "W-savollarda 1-o‘rinda savol so‘zi, 2-o‘rinda esa fe’l turadi: 'Wo wohnst du?', 'Wann kommst du?'.",
        items: [
          { key: "u6-wer", german: "Wer?", uzbek: "Kim?", emoji: "👤" },
          { key: "u6-was", german: "Was?", uzbek: "Nima?", emoji: "📦" },
          { key: "u6-wo", german: "Wo?", uzbek: "Qayerda?", emoji: "📍" },
          { key: "u6-wann", german: "Wann?", uzbek: "Qachon?", emoji: "🕒" },
          { key: "u6-wie", german: "Wie?", uzbek: "Qanday?", emoji: "❓" },
          {
            key: "u6-warum",
            german: "Warum?",
            uzbek: "Nima uchun?",
            emoji: "💡",
          },
        ],
        exercises: [
          ex("u6-l2-e1", "unit-6-saetze", "match_pairs", {
            promptUz: "Savol so‘zlarini moslashtiring",
            pairs: [
              { de: "Wer?", uz: "Kim?" },
              { de: "Was?", uz: "Nima?" },
              { de: "Wo?", uz: "Qayerda?" },
              { de: "Wann?", uz: "Qachon?" },
            ],
            correctAnswer: "matched",
            hintUz: "Wer=kim, Was=nima, Wo=qayerda, Wann=qachon.",
            whyUz: "Bu 4 ta so‘z har kuni kerak bo‘ladi.",
          }),
          ex("u6-l2-e2", "unit-6-saetze", "build_sentence", {
            promptUz: "'Sen nima qilyapsan?' savolini tuzing",
            sentenceWords: ["Was", "machst", "du?"],
            correctAnswer: "Was machst du?",
            hintUz: "Was + machst + du?",
            whyUz: "Was machst du?",
          }),
          ex("u6-l2-e3", "unit-6-saetze", "word_translation", {
            promptUz:
              "Bo‘sh joyga mos savol so‘zini tanlang: ___ beginnt der Kurs? – Um 9 Uhr.",
            germanDisplay: "___ beginnt der Kurs?",
            audioText: "Wann beginnt der Kurs?",
            options: ["Wann", "Wer", "Wo", "Was"],
            correctAnswer: "Wann",
            hintUz: "Javob vaqt haqida (soat 9 da).",
            whyUz: "Wann = Qachon?",
          }),
          ex("u6-l2-e4", "unit-6-saetze", "listen_pick", {
            promptUz: "Tinglang va mos javobni tanlang",
            audioText: "Wo ist der Bahnhof?",
            options: [
              "Dort links.",
              "Um zehn Uhr.",
              "Ich heiße Ali.",
              "Ja, gerne.",
            ],
            correctAnswer: "Dort links.",
            hintUz: "Wo = qayerda (joy so‘raldi).",
            whyUz: "Dort links — Ana u yerda chapda.",
          }),
          ex("u6-l2-e5", "unit-6-saetze", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Wann fährt der nächste Bus?",
            audioText: "Wann fährt der nächste Bus?",
            correctAnswer: "Wann fährt der nächste Bus?",
            hintUz: "Keyingi avtobus qachon ketadi?",
            whyUz: "Zo‘r!",
          }),
        ],
      },
      {
        slug: "u6-l3-ja-nein",
        lessonNumber: 3,
        titleDe: "Ja/Nein-Fragen",
        titleUz: "Ha/Yo‘q savollari (fe’l 1-o‘rinda)",
        estimatedMinutes: 5,
        xpReward: 20,
        hookUz:
          "'Ha' yoki 'Yo‘q' deb javob beriladigan savol yasash eng osoni!",
        explanationUz:
          "Ha/Yo‘q savolida fe’lni shunchaki 1-o‘ringa chiqarasiz: 'Du wohnst hier.' → 'Wohnst du hier?' (Bu yerda yashaysanmi?).",
        items: [
          {
            key: "u6-jn-1",
            german: "Sprichst du Deutsch?",
            uzbek: "Nemischa gapirasanmi?",
            emoji: "🗣️",
          },
          {
            key: "u6-jn-2",
            german: "Wohnen Sie in Berlin?",
            uzbek: "Berlinda yashaysizmi?",
            emoji: "🏙️",
          },
          {
            key: "u6-jn-3",
            german: "Hast du ein Auto?",
            uzbek: "Mashinang bormi?",
            emoji: "🚗",
          },
          {
            key: "u6-jn-4",
            german: "Ist das dein Buch?",
            uzbek: "Bu sening kitobingmi?",
            emoji: "📖",
          },
        ],
        exercises: [
          ex("u6-l3-e1", "unit-6-saetze", "build_sentence", {
            promptUz: "'Bu yerda yashaysanmi?' savolini tuzing",
            sentenceWords: ["Wohnst", "du", "hier?"],
            correctAnswer: "Wohnst du hier?",
            hintUz: "Fe’l 'Wohnst' 1-o‘rinda!",
            whyUz: "Ja/Nein savolida fe’l doim 1-o‘rinda turadi.",
          }),
          ex("u6-l3-e2", "unit-6-saetze", "build_sentence", {
            promptUz: "'Kafe ochiqmi?' savolini tuzing",
            sentenceWords: ["Ist", "das", "Café", "geöffnet?"],
            correctAnswer: "Ist das Café geöffnet?",
            hintUz: "'Ist' bilan boshlang.",
            whyUz: "Ist das Café geöffnet?",
          }),
          ex("u6-l3-e3", "unit-6-saetze", "listen_pick", {
            promptUz: "Tinglang va to‘g‘ri javobni tanlang",
            audioText: "Trinkst du Kaffee?",
            options: [
              "Ja, gerne!",
              "In Taschkent.",
              "Um acht Uhr.",
              "Der Tisch.",
            ],
            correctAnswer: "Ja, gerne!",
            hintUz: "Ha/Yo‘q savoliga Ja yoki Nein bilan javob beriladi.",
            whyUz: "Ja, gerne! — Ha, bajonidil!",
          }),
          ex("u6-l3-e4", "unit-6-saetze", "word_translation", {
            promptUz: "'Kommst du morgen?' nimani anglatadi?",
            germanDisplay: "Kommst du morgen?",
            audioText: "Kommst du morgen?",
            options: [
              "Ertaga kelasanmi?",
              "Qachon kelasan?",
              "Qayerdansan?",
              "Ertaga boraman.",
            ],
            correctAnswer: "Ertaga kelasanmi?",
            hintUz: "morgen = ertaga.",
            whyUz: "Kommst du morgen? — Ertaga kelasanmi?",
          }),
          ex("u6-l3-e5", "unit-6-saetze", "speak_compare", {
            promptUz: "Savol ohangini ko‘tarib ayting",
            germanDisplay: "Haben Sie heute Zeit?",
            audioText: "Haben Sie heute Zeit?",
            correctAnswer: "Haben Sie heute Zeit?",
            hintUz: "Gap oxirida ohangni biroz ko‘taring.",
            whyUz: "A’lo!",
          }),
        ],
      },
      {
        slug: "u6-l4-nicht-kein",
        lessonNumber: 4,
        titleDe: "Verneinung: nicht und kein",
        titleUz: "Inkor: nicht va kein farqi",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "'Yo‘q, emas' deyishda nicht va kein ni adashtirmaslik siri!",
        explanationUz:
          "Ot oldida 'ein/eine' yoki artiklsiz ot bo‘lsa KEIN ishlatiladi (Ich habe kein Auto). Fe’l, sifat va qolgan hamma narsani NICHT inkor qiladi (Ich arbeite heute nicht).",
        items: [
          {
            key: "u6-kein",
            german: "kein / keine + ot",
            uzbek: "otni inkor qiladi (Ich habe kein Geld.)",
            emoji: "🚫",
          },
          {
            key: "u6-nicht-v",
            german: "fe’l + nicht",
            uzbek: "harakatni inkor qiladi (Ich komme nicht.)",
            emoji: "✋",
          },
          {
            key: "u6-nicht-a",
            german: "nicht + sifat",
            uzbek: "sifatni inkor qiladi (Das ist nicht teuer.)",
            emoji: "🏷️",
          },
        ],
        exercises: [
          ex("u6-l4-e1", "unit-6-saetze", "word_translation", {
            promptUz: "To‘g‘ri inkorni tanlang: Ich habe ___ Zeit.",
            germanDisplay: "Ich habe ___ Zeit.",
            audioText: "Ich habe keine Zeit.",
            options: ["keine", "nicht", "nein", "kein"],
            correctAnswer: "keine",
            hintUz: "die Zeit (ayol jins ot) → keine.",
            whyUz: "Otlarni kein/keine inkor qiladi: Ich habe keine Zeit.",
          }),
          ex("u6-l4-e2", "unit-6-saetze", "word_translation", {
            promptUz: "To‘g‘ri inkorni tanlang: Das Handy ist ___ teuer.",
            germanDisplay: "Das Handy ist ___ teuer.",
            audioText: "Das Handy ist nicht teuer.",
            options: ["nicht", "kein", "keine", "nein"],
            correctAnswer: "nicht",
            hintUz: "teuer (qimmat) — sifat, ot emas.",
            whyUz: "Sifatlar 'nicht' bilan inkor qilinadi.",
          }),
          ex("u6-l4-e3", "unit-6-saetze", "build_sentence", {
            promptUz: "'Menda mashina yo‘q' gapini tuzing",
            sentenceWords: ["Ich", "habe", "kein", "Auto"],
            correctAnswer: "Ich habe kein Auto",
            hintUz: "das Auto → kein Auto.",
            whyUz: "Ich habe kein Auto.",
          }),
          ex("u6-l4-e4", "unit-6-saetze", "build_sentence", {
            promptUz: "'Men tushunmadim' gapini tuzing",
            sentenceWords: ["Ich", "verstehe", "nicht"],
            correctAnswer: "Ich verstehe nicht",
            hintUz: "Fe’lni inkor qilish uchun 'nicht'.",
            whyUz: "Ich verstehe nicht.",
          }),
          ex("u6-l4-e5", "unit-6-saetze", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Ich trinke keinen Kaffee, ich trinke Tee.",
            audioText: "Ich trinke keinen Kaffee, ich trinke Tee.",
            correctAnswer: "Ich trinke keinen Kaffee, ich trinke Tee.",
            hintUz: "Men qahva ichmayman, choy ichaman.",
            whyUz: "Zo‘r!",
          }),
        ],
      },
      {
        slug: "u6-l5-praxis",
        lessonNumber: 5,
        titleDe: "Sätze im Alltag kombinieren",
        titleUz: "Gaplarni birlashtirish: und, aber, oder",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "Ikki sodda gapni 'und' (va), 'aber' (lekin), 'oder' (yoki) bilan bog‘laymiz!",
        explanationUz:
          "und, aber, oder bog‘lovchilari gap tartibini o‘zgartirmaydi (0-o‘rinda turadi): 'Ich lerne Deutsch, aber es ist nicht schwer.'",
        items: [
          { key: "u6-und", german: "und", uzbek: "va", emoji: "➕" },
          { key: "u6-aber", german: "aber", uzbek: "lekin", emoji: "↔️" },
          { key: "u6-oder", german: "oder", uzbek: "yoki", emoji: "🔀" },
        ],
        exercises: [
          ex("u6-l5-e1", "unit-6-saetze", "word_translation", {
            promptUz: "Mos bog‘lovchini tanlang: Trinkst du Tee ___ Kaffee?",
            germanDisplay: "Trinkst du Tee ___ Kaffee?",
            audioText: "Trinkst du Tee oder Kaffee?",
            options: ["oder", "aber", "und", "nicht"],
            correctAnswer: "oder",
            hintUz: "Tanlov so‘ralyapti: choy YOKI qahva?",
            whyUz: "oder — yoki.",
          }),
          ex("u6-l5-e2", "unit-6-saetze", "word_translation", {
            promptUz:
              "Mos bog‘lovchini tanlang: Das Zimmer ist klein, ___ schön.",
            germanDisplay: "Das Zimmer ist klein, ___ schön.",
            audioText: "Das Zimmer ist klein, aber schön.",
            options: ["aber", "oder", "und", "kein"],
            correctAnswer: "aber",
            hintUz: "Xona kichik, LEKIN chiroyli.",
            whyUz: "aber — lekin.",
          }),
          ex("u6-l5-e3", "unit-6-saetze", "build_sentence", {
            promptUz: "'Men non va pishloq olaman' gapini tuzing",
            sentenceWords: ["Ich", "nehme", "Brot", "und", "Käse"],
            correctAnswer: "Ich nehme Brot und Käse",
            hintUz: "Ich nehme + Brot und Käse.",
            whyUz: "Ich nehme Brot und Käse.",
          }),
          ex("u6-l5-e4", "unit-6-saetze", "listen_pick", {
            promptUz: "Tinglang va ma’nosini toping",
            audioText: "Ich habe heute keine Zeit, aber morgen habe ich Zeit.",
            options: [
              "Bugun vaqtim yo‘q, lekin ertaga vaqtim bor",
              "Bugun ham, ertaga ham vaqtim bor",
              "Ertaga vaqtim yo‘q",
              "Bugun ishlayman",
            ],
            correctAnswer: "Bugun vaqtim yo‘q, lekin ertaga vaqtim bor",
            hintUz: "heute keine Zeit, aber morgen...",
            whyUz: "6-bo‘limni muvaffaqiyatli tugatdingiz!",
          }),
          ex("u6-l5-e5", "unit-6-saetze", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Ich lerne jeden Tag, und es macht Spaß.",
            audioText: "Ich lerne jeden Tag, und es macht Spaß.",
            correctAnswer: "Ich lerne jeden Tag, und es macht Spaß.",
            hintUz: "Men har kuni o‘rganaman va bu qiziqarli.",
            whyUz: "Ajoyib!",
          }),
        ],
      },
    ],
  },

  // =========================================================
  // UNIT 7: ALLTAG MINI-DIALOGE
  // =========================================================
  {
    slug: "unit-7-alltag-dialoge",
    unitNumber: 7,
    titleDe: "Alltag Mini-Dialoge",
    titleUz: "Kundalik mini-dialoglar (Kafe, Do‘kon, Transport)",
    descriptionUz:
      "Real hayotiy vaziyatlarda — kafeda buyurtma berish, do‘konda xarid qilish va transportda chipta olish.",
    iconEmoji: "☕",
    estimatedMinutes: 25,
    lessons: [
      {
        slug: "u7-l1-cafe",
        lessonNumber: 1,
        titleDe: "Im Café bestellen",
        titleUz: "Kafeda buyurtma berish",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "Germaniyadagi kafeda birinchi buyurtmangizni o‘zingiz bering!",
        explanationUz:
          "Muloyim buyurtma uchun 'Ich möchte…' (Men ... istardim) va hisob so‘rash uchun 'Zahlen, bitte!' (Hisobni, iltimos!) ishlatiladi.",
        items: [
          {
            key: "u7-moechte",
            german: "Ich möchte einen Kaffee, bitte.",
            uzbek: "Menga bitta qahva, iltimos.",
            emoji: "☕",
          },
          {
            key: "u7-noch-etwas",
            german: "Sonst noch etwas?",
            uzbek: "Yana biror narsa kerakmi?",
            emoji: "🧾",
          },
          {
            key: "u7-zahlen",
            german: "Zahlen, bitte!",
            uzbek: "Hisobni bersangiz, iltimos!",
            emoji: "💳",
          },
          {
            key: "u7-karte",
            german: "Mit Karte, bitte.",
            uzbek: "Karta orqali, iltimos.",
            emoji: "💳",
          },
        ],
        exercises: [
          ex("u7-l1-e1", "unit-7-alltag-dialoge", "listen_pick", {
            promptUz: "Ofitsiant nima so‘radi?",
            audioText: "Was möchten Sie trinken?",
            options: [
              "Nima ichishni xohlaysiz?",
              "Qayerdansiz?",
              "Soat necha?",
              "Qayerga ketyapsiz?",
            ],
            correctAnswer: "Nima ichishni xohlaysiz?",
            hintUz: "trinken = ichmoq.",
            whyUz: "Was möchten Sie trinken? — Nima ichishni xohlaysiz?",
          }),
          ex("u7-l1-e2", "unit-7-alltag-dialoge", "build_sentence", {
            promptUz: "'Menga bitta suv, iltimos' gapini tuzing",
            sentenceWords: ["Ich", "möchte", "ein", "Wasser,", "bitte"],
            correctAnswer: "Ich möchte ein Wasser, bitte",
            hintUz: "Ich möchte + ein Wasser, bitte.",
            whyUz: "Kafeda eng muloyim va tabiiy murojaat.",
          }),
          ex("u7-l1-e3", "unit-7-alltag-dialoge", "word_translation", {
            promptUz: "To‘lov qilish uchun nima deysiz?",
            germanDisplay: "Zahlen, bitte!",
            audioText: "Zahlen, bitte!",
            options: [
              "Hisobni, iltimos!",
              "Yana bir choy!",
              "Salom!",
              "Kechirasiz!",
            ],
            correctAnswer: "Hisobni, iltimos!",
            hintUz: "zahlen = to‘lamoq.",
            whyUz: "Zahlen, bitte! — Hisobni, iltimos!",
          }),
          ex("u7-l1-e4", "unit-7-alltag-dialoge", "type_hear", {
            promptUz: "Eshitgan so‘zni yozing",
            audioText: "Kaffee",
            correctAnswer: "Kaffee",
            hintUz: "Ikki 'f' va ikki 'e' bilan yoziladi.",
            whyUz: "Kaffee — qahva.",
          }),
          ex("u7-l1-e5", "unit-7-alltag-dialoge", "speak_compare", {
            promptUz: "Kafe buyurtmasini aytib mashq qiling",
            germanDisplay: "Ich möchte einen Tee und ein Stück Kuchen, bitte.",
            audioText: "Ich möchte einen Tee und ein Stück Kuchen, bitte.",
            correctAnswer: "Ich möchte einen Tee und ein Stück Kuchen, bitte.",
            hintUz: "Menga bitta choy va bir bo‘lak tort, iltimos.",
            whyUz: "Ajoyib!",
          }),
        ],
      },
      {
        slug: "u7-l2-supermarkt",
        lessonNumber: 2,
        titleDe: "Im Supermarkt",
        titleUz: "Supermarketda xarid",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "Narx so‘rash va mahsulot qidirish uchun eng kerakli iboralar.",
        explanationUz:
          "'Was kostet das?' — 'Bu qancha turadi?'. 'Wo finde ich…?' — '...ni qayerdan topsam bo‘ladi?'.",
        items: [
          {
            key: "u7-kostet",
            german: "Was kostet das?",
            uzbek: "Bu qancha turadi?",
            emoji: "💶",
          },
          {
            key: "u7-wo-finde",
            german: "Wo finde ich Brot?",
            uzbek: "Nonni qayerdan topsam bo‘ladi?",
            emoji: "🍞",
          },
          {
            key: "u7-tuete",
            german: "Brauchen Sie eine Tüte?",
            uzbek: "Sizga paket kerakmi?",
            emoji: "🛍️",
          },
          {
            key: "u7-bar",
            german: "Bar oder mit Karte?",
            uzbek: "Naqdmi yoki karta bilanmi?",
            emoji: "💵",
          },
        ],
        exercises: [
          ex("u7-l2-e1", "unit-7-alltag-dialoge", "build_sentence", {
            promptUz: "'Bu qancha turadi?' savolini tuzing",
            sentenceWords: ["Was", "kostet", "das?"],
            correctAnswer: "Was kostet das?",
            hintUz: "Was + kostet + das?",
            whyUz: "Was kostet das?",
          }),
          ex("u7-l2-e2", "unit-7-alltag-dialoge", "listen_pick", {
            promptUz: "Kassir nima so‘radi?",
            audioText: "Brauchen Sie eine Tüte?",
            options: [
              "Sizga paket kerakmi?",
              "Karta bilan to‘laysizmi?",
              "Yana nima olasiz?",
              "Chek kerakmi?",
            ],
            correctAnswer: "Sizga paket kerakmi?",
            hintUz: "die Tüte = paket.",
            whyUz: "Brauchen Sie eine Tüte? — Sizga paket kerakmi?",
          }),
          ex("u7-l2-e3", "unit-7-alltag-dialoge", "word_translation", {
            promptUz: "'Bar, bitte' nimani anglatadi?",
            germanDisplay: "Bar, bitte.",
            audioText: "Bar, bitte.",
            options: [
              "Naqd pul bilan, iltimos",
              "Karta bilan, iltimos",
              "Paket kerak emas",
              "Rahmat",
            ],
            correctAnswer: "Naqd pul bilan, iltimos",
            hintUz: "bar = naqd.",
            whyUz: "Bar = naqd, mit Karte = karta orqali.",
          }),
          ex("u7-l2-e4", "unit-7-alltag-dialoge", "match_pairs", {
            promptUz: "Do‘kon iboralarini moslashtiring",
            pairs: [
              { de: "Was kostet das?", uz: "Bu qancha turadi?" },
              { de: "die Tüte", uz: "paket" },
              { de: "bar", uz: "naqd" },
              { de: "mit Karte", uz: "karta bilan" },
            ],
            correctAnswer: "matched",
            hintUz: "Tüte=paket, bar=naqd.",
            whyUz: "Supermarketda erkin xarid qila olasiz!",
          }),
          ex("u7-l2-e5", "unit-7-alltag-dialoge", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Entschuldigung, wo finde ich die Milch?",
            audioText: "Entschuldigung, wo finde ich die Milch?",
            correctAnswer: "Entschuldigung, wo finde ich die Milch?",
            hintUz: "Kechirasiz, sutni qayerdan topsam bo‘ladi?",
            whyUz: "A’lo!",
          }),
        ],
      },
      {
        slug: "u7-l3-transport",
        lessonNumber: 3,
        titleDe: "Bus, Bahn & Fahrkarte",
        titleUz: "Transport va chipta olish",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "Vokzalda va bekatda chipta olish hamda yo‘nalish so‘rash.",
        explanationUz:
          "'Eine Fahrkarte nach…, bitte' (…ga bitta chipta, iltimos). 'Gleis' — poyezd platformasi, 'Haltestelle' — avtobus bekati.",
        items: [
          {
            key: "u7-fahrkarte",
            german: "eine Fahrkarte nach Berlin",
            uzbek: "Berlinga bitta chipta",
            emoji: "🎫",
          },
          {
            key: "u7-gleis",
            german: "Auf Gleis 4",
            uzbek: "4-platformada",
            emoji: "🚆",
          },
          {
            key: "u7-haltestelle",
            german: "die Haltestelle",
            uzbek: "bekat",
            emoji: "🚏",
          },
          {
            key: "u7-hin-zurueck",
            german: "hin und zurück",
            uzbek: "borish va qaytish",
            emoji: "🔁",
          },
        ],
        exercises: [
          ex("u7-l3-e1", "unit-7-alltag-dialoge", "listen_pick", {
            promptUz: "Tinglang: poyezd qaysi platformadan ketadi?",
            audioText: "Der Zug nach München fährt auf Gleis sieben.",
            options: [
              "7-platformadan",
              "4-platformadan",
              "10-platformadan",
              "2-platformadan",
            ],
            correctAnswer: "7-platformadan",
            hintUz: "sieben = 7.",
            whyUz: "Gleis sieben = 7-platforma.",
          }),
          ex("u7-l3-e2", "unit-7-alltag-dialoge", "word_translation", {
            promptUz: "'hin und zurück' qanday chipta?",
            germanDisplay: "hin und zurück",
            audioText: "hin und zurück",
            options: [
              "Borish va qaytish chiptasi",
              "Faqat borish chiptasi",
              "Bepul chipta",
              "Bolalar chiptasi",
            ],
            correctAnswer: "Borish va qaytish chiptasi",
            hintUz: "hin = u yoqqa, zurück = orqaga.",
            whyUz: "hin und zurück — borish-kelish.",
          }),
          ex("u7-l3-e3", "unit-7-alltag-dialoge", "build_sentence", {
            promptUz: "'Berlinga bitta chipta, iltimos' gapini tuzing",
            sentenceWords: ["Eine", "Fahrkarte", "nach", "Berlin,", "bitte"],
            correctAnswer: "Eine Fahrkarte nach Berlin, bitte",
            hintUz: "Eine Fahrkarte + nach Berlin, bitte.",
            whyUz: "Vokzalda eng kerakli ibora.",
          }),
          ex("u7-l3-e4", "unit-7-alltag-dialoge", "word_translation", {
            promptUz: "'die Haltestelle' nimani anglatadi?",
            germanDisplay: "die Haltestelle",
            audioText: "die Haltestelle",
            options: ["bekat", "chipta", "poyezd", "ko‘cha"],
            correctAnswer: "bekat",
            hintUz: "Avtobus to‘xtaydigan joy.",
            whyUz: "die Haltestelle — bekat.",
          }),
          ex("u7-l3-e5", "unit-7-alltag-dialoge", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Entschuldigung, wo ist die Bushaltestelle?",
            audioText: "Entschuldigung, wo ist die Bushaltestelle?",
            correctAnswer: "Entschuldigung, wo ist die Bushaltestelle?",
            hintUz: "Kechirasiz, avtobus bekati qayerda?",
            whyUz: "Zo‘r!",
          }),
        ],
      },
      {
        slug: "u7-l4-weg",
        lessonNumber: 4,
        titleDe: "Nach dem Weg fragen",
        titleUz: "Yo‘l so‘rash (o‘ngga, chapga, to‘g‘riga)",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz: "Yangi shaharda adashib qolmaslik uchun 4 ta asosiy yo‘nalish.",
        explanationUz:
          "geradeaus (to‘g‘riga), links (chapga), rechts (o‘ngga). 'Entschuldigung, wo ist…?' deb muloyim so‘rang.",
        items: [
          {
            key: "u7-geradeaus",
            german: "geradeaus",
            uzbek: "to‘g‘riga",
            emoji: "⬆️",
          },
          { key: "u7-links", german: "links", uzbek: "chapga", emoji: "⬅️" },
          { key: "u7-rechts", german: "rechts", uzbek: "o‘ngga", emoji: "➡️" },
          {
            key: "u7-entschuldigung",
            german: "Entschuldigung!",
            uzbek: "Kechirasiz!",
            emoji: "🙏",
          },
        ],
        exercises: [
          ex("u7-l4-e1", "unit-7-alltag-dialoge", "match_pairs", {
            promptUz: "Yo‘nalishlarni moslashtiring",
            pairs: [
              { de: "geradeaus", uz: "to‘g‘riga" },
              { de: "links", uz: "chapga" },
              { de: "rechts", uz: "o‘ngga" },
              { de: "Entschuldigung", uz: "Kechirasiz" },
            ],
            correctAnswer: "matched",
            hintUz: "links=chap, rechts=o‘ng.",
            whyUz: "Yo‘nalish so‘zlari tayyor!",
          }),
          ex("u7-l4-e2", "unit-7-alltag-dialoge", "listen_pick", {
            promptUz: "Tinglang: qayerga burilish kerak?",
            audioText: "Gehen Sie geradeaus und dann links.",
            options: [
              "To‘g‘riga va keyin chapga",
              "To‘g‘riga va keyin o‘ngga",
              "Faqat o‘ngga",
              "Orqaga",
            ],
            correctAnswer: "To‘g‘riga va keyin chapga",
            hintUz: "geradeaus + links.",
            whyUz: "geradeaus = to‘g‘riga, dann links = keyin chapga.",
          }),
          ex("u7-l4-e3", "unit-7-alltag-dialoge", "build_sentence", {
            promptUz: "'Kechirasiz, dorixona qayerda?' savolini tuzing",
            sentenceWords: ["Entschuldigung,", "wo", "ist", "die", "Apotheke?"],
            correctAnswer: "Entschuldigung, wo ist die Apotheke?",
            hintUz: "Entschuldigung bilan boshlang.",
            whyUz: "Muloyim va aniq savol!",
          }),
          ex("u7-l4-e4", "unit-7-alltag-dialoge", "type_hear", {
            promptUz: "Eshitgan yo‘nalishni yozing",
            audioText: "links",
            correctAnswer: "links",
            hintUz: "Chapga — 5 harfli so‘z.",
            whyUz: "links — chapga.",
          }),
          ex("u7-l4-e5", "unit-7-alltag-dialoge", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Vielen Dank für Ihre Hilfe!",
            audioText: "Vielen Dank für Ihre Hilfe!",
            correctAnswer: "Vielen Dank für Ihre Hilfe!",
            hintUz: "Yordamingiz uchun katta rahmat!",
            whyUz: "A’lo!",
          }),
        ],
      },
      {
        slug: "u7-l5-baeckerei",
        lessonNumber: 5,
        titleDe: "In der Bäckerei & Termin",
        titleUz: "Novvoyxonada va uchrashuv belgilash",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "A0 yo‘lingizning oxirgi darsi — real dialogda o‘zingizni sinang!",
        explanationUz:
          "'Ich hätte gern…' (Menga ... kerak edi) — novvoyxona va do‘konlarda juda keng tarqalgan. Endi A0 yakuniy tekshiruviga tayyorsiz!",
        items: [
          {
            key: "u7-haette-gern",
            german: "Ich hätte gern zwei Brötchen.",
            uzbek: "Menga ikkita bulochka kerak edi.",
            emoji: "🥐",
          },
          {
            key: "u7-termin",
            german: "Ich habe einen Termin.",
            uzbek: "Mening uchrashuvim (qabulim) bor.",
            emoji: "📅",
          },
          {
            key: "u7-hilfe",
            german: "Können Sie mir helfen?",
            uzbek: "Menga yordam bera olasizmi?",
            emoji: "🤝",
          },
        ],
        exercises: [
          ex("u7-l5-e1", "unit-7-alltag-dialoge", "listen_pick", {
            promptUz: "Xaridor nechta bulochka so‘radi?",
            audioText: "Guten Morgen! Ich hätte gern drei Brötchen, bitte.",
            options: [
              "3 ta bulochka",
              "2 ta bulochka",
              "5 ta bulochka",
              "1 ta non",
            ],
            correctAnswer: "3 ta bulochka",
            hintUz: "drei = 3.",
            whyUz: "drei Brötchen — 3 ta bulochka.",
          }),
          ex("u7-l5-e2", "unit-7-alltag-dialoge", "build_sentence", {
            promptUz: "'Menga yordam bera olasizmi?' savolini tuzing",
            sentenceWords: ["Können", "Sie", "mir", "helfen?"],
            correctAnswer: "Können Sie mir helfen?",
            hintUz: "'Können' bilan boshlang.",
            whyUz: "Har qanday vaziyatda qutqaruvchi savol!",
          }),
          ex("u7-l5-e3", "unit-7-alltag-dialoge", "word_translation", {
            promptUz: "'Ich habe einen Termin um 10 Uhr' nimani anglatadi?",
            germanDisplay: "Ich habe einen Termin um 10 Uhr.",
            audioText: "Ich habe einen Termin um 10 Uhr.",
            options: [
              "Soat 10 da qabulim bor",
              "Soat 10 da avtobus bor",
              "Men 10 yoshdaman",
              "10 yevro turadi",
            ],
            correctAnswer: "Soat 10 da qabulim bor",
            hintUz: "der Termin = qabul / belgilangan uchrashuv.",
            whyUz: "Termin — Germaniyada juda muhim so‘z!",
          }),
          ex("u7-l5-e4", "unit-7-alltag-dialoge", "match_pairs", {
            promptUz: "Kundalik iboralarni moslashtiring",
            pairs: [
              { de: "Ich hätte gern…", uz: "Menga ... kerak edi" },
              { de: "der Termin", uz: "qabul / uchrashuv" },
              { de: "helfen", uz: "yordam bermoq" },
              { de: "das Brötchen", uz: "bulochka" },
            ],
            correctAnswer: "matched",
            hintUz: "helfen=yordam bermoq.",
            whyUz:
              "7-bo‘limni tugatdingiz! Endi A0 yakuniy tekshiruviga o‘ting!",
          }),
          ex("u7-l5-e5", "unit-7-alltag-dialoge", "speak_compare", {
            promptUz: "Tinglang va qaytarib ayting",
            germanDisplay: "Guten Tag, ich habe einen Termin um elf Uhr.",
            audioText: "Guten Tag, ich habe einen Termin um elf Uhr.",
            correctAnswer: "Guten Tag, ich habe einen Termin um elf Uhr.",
            hintUz: "Xayrli kun, soat 11 da qabulim bor.",
            whyUz:
              "Barakalla! Endi keyingi bo‘limga — his-tuyg‘ular va sog‘liqqa o‘ting.",
          }),
        ],
      },
    ],
  },
  // =========================================================
  // UNIT 8: GEFÜHLE UND GESUNDHEIT
  // =========================================================
  {
    slug: "unit-8-gefuehle-gesundheit",
    unitNumber: 8,
    titleDe: "Gefühle und Gesundheit",
    titleUz: "His-tuyg‘ular va sog‘liq",
    descriptionUz:
      "O‘zingizni qanday his qilayotganingizni va sog‘lig‘ingiz haqida oddiy gaplar bilan gapirishni o‘rganing.",
    iconEmoji: "💬",
    estimatedMinutes: 11,
    lessons: [
      {
        slug: "u8-l1-gefuehle",
        lessonNumber: 1,
        titleDe: "Wie geht es dir? Gefühle ausdrücken",
        titleUz: "His-tuyg‘ularni ifodalash",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "O‘zingiz haqingizda — charchaganmisiz, baxtlimisiz yoki ochmisiz — gapirishni o‘rganamiz!",
        explanationUz:
          "'Ich bin...' (Men ...man) — holatingizni aytish uchun eng oson qolip. 'Ich habe Hunger' kabi ba’zi holatlar esa 'haben' fe’li bilan ifodalanadi.",
        items: [
          {
            key: "u8-muede",
            german: "Ich bin müde.",
            uzbek: "Men charchadim.",
            emoji: "😴",
          },
          {
            key: "u8-gluecklich",
            german: "Ich bin glücklich.",
            uzbek: "Men baxtliman.",
            emoji: "😊",
          },
          {
            key: "u8-hunger",
            german: "Ich habe Hunger.",
            uzbek: "Men ochqadim.",
            emoji: "🍽️",
          },
        ],
        exercises: [
          ex("u8-l1-e1", "unit-8-gefuehle-gesundheit", "listen_pick", {
            promptUz: "Audioni tinglang va to‘g‘ri gapni tanlang",
            audioText: "Ich bin müde.",
            options: [
              "Ich bin müde.",
              "Ich bin glücklich.",
              "Ich habe Hunger.",
              "Ich bin krank.",
            ],
            correctAnswer: "Ich bin müde.",
            hintUz: "müde = charchagan.",
            whyUz: "Ich bin müde — Men charchadim.",
          }),
          ex("u8-l1-e2", "unit-8-gefuehle-gesundheit", "word_translation", {
            promptUz: "'Ich bin glücklich' nimani anglatadi?",
            germanDisplay: "Ich bin glücklich.",
            audioText: "Ich bin glücklich.",
            options: [
              "Men baxtliman.",
              "Men charchadim.",
              "Men ochman.",
              "Men kasalman.",
            ],
            correctAnswer: "Men baxtliman.",
            hintUz: "glücklich = baxtli.",
            whyUz: "glücklich — baxtli, xursand.",
          }),
          ex("u8-l1-e3", "unit-8-gefuehle-gesundheit", "build_sentence", {
            promptUz: "'Men ochqadim' gapini tuzing",
            sentenceWords: ["Ich", "habe", "Hunger."],
            correctAnswer: "Ich habe Hunger.",
            hintUz: "'Ich habe' bilan boshlang.",
            whyUz:
              "Hunger haben — och bo‘lmoq (so‘zma-so‘z: ochlikka ega bo‘lmoq).",
          }),
          ex("u8-l1-e4", "unit-8-gefuehle-gesundheit", "match_pairs", {
            promptUz: "His-tuyg‘ularni moslashtiring",
            pairs: [
              { de: "müde", uz: "charchagan" },
              { de: "glücklich", uz: "baxtli" },
              { de: "Hunger", uz: "ochlik" },
            ],
            correctAnswer: "matched",
            hintUz: "Har bir so‘zni mosini toping.",
            whyUz: "Bu so‘zlar his-tuyg‘ularni ifodalashda juda foydali.",
          }),
          ex("u8-l1-e5", "unit-8-gefuehle-gesundheit", "speak_compare", {
            promptUz: "Tinglang va o‘zingiz qaytarib ayting",
            germanDisplay: "Ich bin müde, aber glücklich.",
            audioText: "Ich bin müde, aber glücklich.",
            correctAnswer: "Ich bin müde, aber glücklich.",
            hintUz: "Charchagan bo‘lsam ham, baxtliman.",
            whyUz:
              "'aber' — lekin, ammo. Ikki tuyg‘uni bitta gapda bog‘lash mumkin.",
          }),
        ],
      },
      {
        slug: "u8-l2-gesundheit",
        lessonNumber: 2,
        titleDe: "Beim Arzt: Gesundheit",
        titleUz: "Sog‘liq va tana a’zolari",
        estimatedMinutes: 6,
        xpReward: 25,
        hookUz:
          "Kasal bo‘lib qolsangiz nima deysiz? Shifokorga borishda kerak bo‘ladigan sodda gaplarni o‘rganamiz.",
        explanationUz:
          "'Mir tut ... weh' (... og‘riyapti) — og‘riqni aytishning eng keng tarqalgan usuli. 'Ich bin krank' va 'Ich brauche einen Arzt' esa shifokorga murojaat qilishda yordam beradi.",
        items: [
          {
            key: "u8-kopf-weh",
            german: "Mir tut der Kopf weh.",
            uzbek: "Boshim og‘riyapti.",
            emoji: "🤕",
          },
          {
            key: "u8-krank",
            german: "Ich bin krank.",
            uzbek: "Men kasalman.",
            emoji: "🤒",
          },
          {
            key: "u8-arzt",
            german: "Ich brauche einen Arzt.",
            uzbek: "Menga shifokor kerak.",
            emoji: "👨‍⚕️",
          },
        ],
        exercises: [
          ex("u8-l2-e1", "unit-8-gefuehle-gesundheit", "listen_pick", {
            promptUz: "Audioni tinglang va to‘g‘ri gapni tanlang",
            audioText: "Mir tut der Kopf weh.",
            options: [
              "Mir tut der Kopf weh.",
              "Ich bin glücklich.",
              "Ich brauche einen Arzt.",
              "Ich bin müde.",
            ],
            correctAnswer: "Mir tut der Kopf weh.",
            hintUz: "weh tun = og‘rimoq.",
            whyUz: "Mir tut der Kopf weh — Boshim og‘riyapti.",
          }),
          ex("u8-l2-e2", "unit-8-gefuehle-gesundheit", "word_translation", {
            promptUz: "'Ich bin krank' nimani anglatadi?",
            germanDisplay: "Ich bin krank.",
            audioText: "Ich bin krank.",
            options: [
              "Men kasalman.",
              "Men sog‘lomman.",
              "Men charchadim.",
              "Men baxtliman.",
            ],
            correctAnswer: "Men kasalman.",
            hintUz: "krank = kasal.",
            whyUz: "krank — kasal, bemor holatda.",
          }),
          ex("u8-l2-e3", "unit-8-gefuehle-gesundheit", "build_sentence", {
            promptUz: "'Menga shifokor kerak' gapini tuzing",
            sentenceWords: ["Ich", "brauche", "einen", "Arzt."],
            correctAnswer: "Ich brauche einen Arzt.",
            hintUz: "'Ich brauche' bilan boshlang.",
            whyUz: "brauchen — kerak bo‘lmoq, zarur bo‘lmoq.",
          }),
          ex("u8-l2-e4", "unit-8-gefuehle-gesundheit", "match_pairs", {
            promptUz: "So‘zlarni moslashtiring",
            pairs: [
              { de: "der Kopf", uz: "bosh" },
              { de: "krank", uz: "kasal" },
              { de: "der Arzt", uz: "shifokor" },
              { de: "weh tun", uz: "og‘rimoq" },
            ],
            correctAnswer: "matched",
            hintUz: "der Arzt = shifokor.",
            whyUz: "Bu so‘zlar shifokorga borganda juda kerak bo‘ladi.",
          }),
          ex("u8-l2-e5", "unit-8-gefuehle-gesundheit", "speak_compare", {
            promptUz: "Tinglang va o‘zingiz qaytarib ayting",
            germanDisplay: "Ich bin krank und brauche einen Arzt.",
            audioText: "Ich bin krank und brauche einen Arzt.",
            correctAnswer: "Ich bin krank und brauche einen Arzt.",
            hintUz: "Men kasalman va menga shifokor kerak.",
            whyUz:
              "Bu gapni shifokorga yoki dorixonada ham ishlatishingiz mumkin.",
          }),
        ],
      },
      {
        slug: "u8-l3-tana-azolari",
        lessonNumber: 3,
        titleDe: "Körperteile: Bauch, Nase, Rücken",
        titleUz: "Tana a’zolari",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "Yana uchta foydali tana a’zosi — ularsiz og‘riqni aniq aytib bo‘lmaydi!",
        explanationUz:
          "'Mir tut ... weh' qolipi istalgan tana a’zosi bilan ishlatiladi. Ba’zi fe’llar (masalan, 'laufen') bu yerda o‘zgacha ma’noda keladi.",
        items: [
          {
            key: "u8-bauch",
            german: "Mir tut der Bauch weh.",
            uzbek: "Qorinim og‘riyapti.",
            emoji: "🤢",
          },
          {
            key: "u8-nase",
            german: "Meine Nase läuft.",
            uzbek: "Burnim oqyapti (shamollaganman).",
            emoji: "🤧",
          },
          {
            key: "u8-ruecken",
            german: "Mein Rücken tut weh.",
            uzbek: "Orqam og‘riyapti.",
            emoji: "🦴",
          },
        ],
        exercises: [
          ex("u8-l3-e1", "unit-8-gefuehle-gesundheit", "listen_pick", {
            promptUz: "Audioni tinglang va to‘g‘ri gapni tanlang",
            audioText: "Mein Rücken tut weh.",
            options: [
              "Mein Rücken tut weh.",
              "Mir tut der Bauch weh.",
              "Meine Nase läuft.",
              "Ich bin krank.",
            ],
            correctAnswer: "Mein Rücken tut weh.",
            hintUz: "der Rücken = orqa.",
            whyUz: "Mein Rücken tut weh — Orqam og‘riyapti.",
          }),
          ex("u8-l3-e2", "unit-8-gefuehle-gesundheit", "word_translation", {
            promptUz: "'Meine Nase läuft' nimani anglatadi?",
            germanDisplay: "Meine Nase läuft.",
            audioText: "Meine Nase läuft.",
            options: [
              "Burnim oqyapti.",
              "Boshim og‘riyapti.",
              "Qorinim og‘riyapti.",
              "Men sog‘lomman.",
            ],
            correctAnswer: "Burnim oqyapti.",
            hintUz: "'laufen' bu yerda 'oqmoq' ma’nosida.",
            whyUz: "Meine Nase läuft — odatda shamollaganda aytiladi.",
          }),
          ex("u8-l3-e3", "unit-8-gefuehle-gesundheit", "build_sentence", {
            promptUz: "'Qorinim og‘riyapti' gapini tuzing",
            sentenceWords: ["Mir", "tut", "der", "Bauch", "weh."],
            correctAnswer: "Mir tut der Bauch weh.",
            hintUz: "'Mir tut' bilan boshlang.",
            whyUz:
              "'Mir tut ... weh' — tuzilma istalgan tana a’zosi bilan ishlatiladi.",
          }),
          ex("u8-l3-e4", "unit-8-gefuehle-gesundheit", "match_pairs", {
            promptUz: "Tana a’zolarini moslashtiring",
            pairs: [
              { de: "der Bauch", uz: "qorin" },
              { de: "die Nase", uz: "burun" },
              { de: "der Rücken", uz: "orqa" },
            ],
            correctAnswer: "matched",
            hintUz: "Tana a’zolari.",
            whyUz: "Bu so‘zlar sog‘liq haqida gapirganda juda foydali.",
          }),
          ex("u8-l3-e5", "unit-8-gefuehle-gesundheit", "speak_compare", {
            promptUz: "Tinglang va o‘zingiz qaytarib ayting",
            germanDisplay: "Mein Rücken und mein Bauch tun weh.",
            audioText: "Mein Rücken und mein Bauch tun weh.",
            correctAnswer: "Mein Rücken und mein Bauch tun weh.",
            hintUz: "Orqam va qorinim og‘riyapti.",
            whyUz: "Ikki tana a’zosini bitta gapda birlashtirib bo‘ladi.",
          }),
        ],
      },
      {
        slug: "u8-l4-dorixonada",
        lessonNumber: 4,
        titleDe: "In der Apotheke",
        titleUz: "Dorixonada",
        estimatedMinutes: 5,
        xpReward: 25,
        hookUz:
          "Isitmangiz bo‘lsa yoki dori kerak bo‘lsa — dorixonada qanday gapirish kerak?",
        explanationUz:
          "'Ich habe Fieber' va 'Ich brauche Medikamente' — dorixona yoki shifokorda eng ko‘p ishlatiladigan gaplar. 'Gute Besserung!' esa kasal kishiga tilak bildirish uchun ishlatiladi.",
        items: [
          {
            key: "u8-fieber",
            german: "Ich habe Fieber.",
            uzbek: "Isitmam bor.",
            emoji: "🌡️",
          },
          {
            key: "u8-medikamente",
            german: "Ich brauche Medikamente.",
            uzbek: "Menga dori kerak.",
            emoji: "💊",
          },
          {
            key: "u8-besserung",
            german: "Gute Besserung!",
            uzbek: "Tezroq tuzalib keting!",
            emoji: "🌸",
          },
        ],
        exercises: [
          ex("u8-l4-e1", "unit-8-gefuehle-gesundheit", "listen_pick", {
            promptUz: "Audioni tinglang va to‘g‘ri gapni tanlang",
            audioText: "Ich habe Fieber.",
            options: [
              "Ich habe Fieber.",
              "Ich brauche Medikamente.",
              "Gute Besserung!",
              "Ich bin müde.",
            ],
            correctAnswer: "Ich habe Fieber.",
            hintUz: "das Fieber = isitma.",
            whyUz: "Ich habe Fieber — Isitmam bor.",
          }),
          ex("u8-l4-e2", "unit-8-gefuehle-gesundheit", "word_translation", {
            promptUz: "'Ich brauche Medikamente' nimani anglatadi?",
            germanDisplay: "Ich brauche Medikamente.",
            audioText: "Ich brauche Medikamente.",
            options: [
              "Menga dori kerak.",
              "Menga shifokor kerak.",
              "Men dori ichdim.",
              "Men sog‘lomman.",
            ],
            correctAnswer: "Menga dori kerak.",
            hintUz: "das Medikament = dori.",
            whyUz: "brauchen + Medikamente — dori kerak bo‘lganda ishlatiladi.",
          }),
          ex("u8-l4-e3", "unit-8-gefuehle-gesundheit", "build_sentence", {
            promptUz: "'Menga dori kerak' gapini tuzing",
            sentenceWords: ["Ich", "brauche", "Medikamente."],
            correctAnswer: "Ich brauche Medikamente.",
            hintUz: "'Ich brauche' bilan boshlang.",
            whyUz: "Dorixonada juda foydali gap.",
          }),
          ex("u8-l4-e4", "unit-8-gefuehle-gesundheit", "match_pairs", {
            promptUz: "So‘zlarni moslashtiring",
            pairs: [
              { de: "das Fieber", uz: "isitma" },
              { de: "das Medikament", uz: "dori" },
              { de: "Gute Besserung!", uz: "Tezroq tuzaling!" },
            ],
            correctAnswer: "matched",
            hintUz: "Dorixona va sog‘liq so‘zlari.",
            whyUz: "Bu so‘zlar dorixonada juda kerak bo‘ladi.",
          }),
          ex("u8-l4-e5", "unit-8-gefuehle-gesundheit", "speak_compare", {
            promptUz: "Tinglang va o‘zingiz qaytarib ayting",
            germanDisplay: "Ich habe Fieber und brauche Medikamente.",
            audioText: "Ich habe Fieber und brauche Medikamente.",
            correctAnswer: "Ich habe Fieber und brauche Medikamente.",
            hintUz: "Isitmam bor va menga dori kerak.",
            whyUz: "Shifokorga yoki dorixonaga borganda ishlating.",
          }),
        ],
      },
      {
        slug: "u8-l5-qalaysiz",
        lessonNumber: 5,
        titleDe: "Wie geht es dir? — Nachfragen und antworten",
        titleUz: "Qalaysiz? — his-tuyg‘u haqida so‘rash",
        estimatedMinutes: 5,
        xpReward: 30,
        hookUz:
          "8-bo‘limning oxirgi darsi — do‘stingizdan hol-ahvol so‘rab, javob berishni mustahkamlaymiz!",
        explanationUz:
          "'Wie geht es dir?' — yaqin kishiga (du bilan) hol-ahvol so‘rash. Javobda 'gut', 'nicht so gut' kabi so‘zlar holatni aniq ifodalaydi.",
        items: [
          {
            key: "u8-wie-geht-es",
            german: "Wie geht es dir?",
            uzbek: "Qalaysiz? (yaqin kishiga)",
            emoji: "🙋",
          },
          {
            key: "u8-geht-gut",
            german: "Mir geht es gut, danke.",
            uzbek: "Yaxshiman, rahmat.",
            emoji: "👍",
          },
          {
            key: "u8-nicht-so-gut",
            german: "Mir geht es nicht so gut.",
            uzbek: "Unchalik yaxshi emasman.",
            emoji: "😕",
          },
        ],
        exercises: [
          ex("u8-l5-e1", "unit-8-gefuehle-gesundheit", "listen_pick", {
            promptUz: "Audioni tinglang va to‘g‘ri gapni tanlang",
            audioText: "Wie geht es dir?",
            options: [
              "Wie geht es dir?",
              "Mir geht es gut, danke.",
              "Mir geht es nicht so gut.",
              "Ich bin krank.",
            ],
            correctAnswer: "Wie geht es dir?",
            hintUz: "Bu — savol.",
            whyUz: "Wie geht es dir? — Qalaysiz? (do‘stona so‘rov).",
          }),
          ex("u8-l5-e2", "unit-8-gefuehle-gesundheit", "word_translation", {
            promptUz: "'Mir geht es nicht so gut' nimani anglatadi?",
            germanDisplay: "Mir geht es nicht so gut.",
            audioText: "Mir geht es nicht so gut.",
            options: [
              "Unchalik yaxshi emasman.",
              "Juda yaxshiman.",
              "Men kasalman.",
              "Men baxtliman.",
            ],
            correctAnswer: "Unchalik yaxshi emasman.",
            hintUz: "nicht so gut = unchalik yaxshi emas.",
            whyUz: "Bu holatni yumshoqroq ifodalash usuli.",
          }),
          ex("u8-l5-e3", "unit-8-gefuehle-gesundheit", "build_sentence", {
            promptUz: "'Yaxshiman, rahmat' gapini tuzing",
            sentenceWords: ["Mir", "geht", "es", "gut,", "danke."],
            correctAnswer: "Mir geht es gut, danke.",
            hintUz: "'Mir geht es' bilan boshlang.",
            whyUz: "Bu eng ko‘p ishlatiladigan javoblardan biri.",
          }),
          ex("u8-l5-e4", "unit-8-gefuehle-gesundheit", "match_pairs", {
            promptUz: "Savol va javoblarni moslashtiring",
            pairs: [
              { de: "Wie geht es dir?", uz: "Qalaysiz?" },
              { de: "gut", uz: "yaxshi" },
              { de: "nicht so gut", uz: "unchalik yaxshi emas" },
            ],
            correctAnswer: "matched",
            hintUz: "Holat haqida so‘rash va javob berish.",
            whyUz: "A0 yo‘lining muhim dialogik qolipi.",
          }),
          ex("u8-l5-e5", "unit-8-gefuehle-gesundheit", "speak_compare", {
            promptUz: "Tinglang va o‘zingiz qaytarib ayting",
            germanDisplay: "Wie geht es dir? Mir geht es gut, danke.",
            audioText: "Wie geht es dir? Mir geht es gut, danke.",
            correctAnswer: "Wie geht es dir? Mir geht es gut, danke.",
            hintUz: "Qalaysiz? — Yaxshiman, rahmat.",
            whyUz: "Tabriklaymiz! Siz 8-bo‘limni to‘liq yakunladingiz.",
          }),
        ],
      },
    ],
  },
];

/**
 * A0 Final Check — 12 mixed questions across Units 1–8, no time pressure, 70% to pass.
 */
export const A0_FINAL_CHECK_QUESTIONS: A0Exercise[] = [
  ex("fc-1", "unit-1-aussprache", "listen_pick", {
    promptUz: "1/12 · Talaffuz: Audioni tinglang va to‘g‘ri so‘zni tanlang",
    audioText: "Straße",
    options: ["Straße", "Stuhl", "Schule", "Stadt"],
    correctAnswer: "Straße",
    hintUz: "ß = ss, st- = sht.",
    whyUz: "Straße — ko‘cha.",
  }),
  ex("fc-2", "unit-1-aussprache", "word_translation", {
    promptUz: "2/12 · Talaffuz: 'Vater' so‘zidagi V harfi qanday o‘qiladi?",
    germanDisplay: "Vater",
    audioText: "Vater",
    options: ["'f' kabi (Fater)", "'v' kabi (Vater)", "'p' kabi", "'z' kabi"],
    correctAnswer: "'f' kabi (Fater)",
    hintUz: "Nemischa so‘zlarda V = f, W = v.",
    whyUz: "Vater = 'Fater' (ota).",
  }),
  ex("fc-3", "unit-2-erste-woerter", "picture_word", {
    promptUz: "3/12 · So‘z boyligi: Rasmga mos so‘zni tanlang",
    emoji: "🔑",
    options: ["der Schlüssel", "das Fenster", "die Tasche", "das Brot"],
    correctAnswer: "der Schlüssel",
    hintUz: "Eshikni ochadigan buyum.",
    whyUz: "der Schlüssel — kalit.",
  }),
  ex("fc-4", "unit-2-erste-woerter", "word_translation", {
    promptUz: "4/12 · So‘z boyligi: 'wohnen' fe’li nimani anglatadi?",
    germanDisplay: "wohnen",
    audioText: "wohnen",
    options: ["yashamoq", "o‘rganmoq", "ichmoq", "ishlamoq"],
    correctAnswer: "yashamoq",
    hintUz: "Ich wohne in Taschkent.",
    whyUz: "wohnen — yashamoq.",
  }),
  ex("fc-5", "unit-3-begruessung", "build_sentence", {
    promptUz: "5/12 · Tanishuv: 'Men O‘zbekistondanman' gapini tuzing",
    sentenceWords: ["Ich", "komme", "aus", "Usbekistan"],
    correctAnswer: "Ich komme aus Usbekistan",
    hintUz: "Ich + komme + aus + Usbekistan.",
    whyUz: "Ich komme aus Usbekistan.",
  }),
  ex("fc-6", "unit-3-begruessung", "listen_pick", {
    promptUz: "6/12 · Tanishuv: Tinglang va mos javobni tanlang",
    audioText: "Wie geht es Ihnen?",
    options: [
      "Danke, gut! Und Ihnen?",
      "Ich heiße Ali.",
      "Um acht Uhr.",
      "Mit Karte, bitte.",
    ],
    correctAnswer: "Danke, gut! Und Ihnen?",
    hintUz: "Rasmiy hol-ahvol so‘rash.",
    whyUz: "Wie geht es Ihnen? → Danke, gut! Und Ihnen?",
  }),
  ex("fc-7", "unit-4-zahlen-zeit", "word_translation", {
    promptUz: "7/12 · Sonlar va vaqt: 'fünfundzwanzig' qaysi son?",
    germanDisplay: "fünfundzwanzig",
    audioText: "fünfundzwanzig",
    options: ["25", "52", "15", "35"],
    correctAnswer: "25",
    hintUz: "fünf (5) + und + zwanzig (20).",
    whyUz: "fünfundzwanzig = 25.",
  }),
  ex("fc-8", "unit-4-zahlen-zeit", "word_translation", {
    promptUz: "8/12 · Soat: 'halb zehn' soat necha?",
    germanDisplay: "halb zehn",
    audioText: "halb zehn",
    options: ["9:30", "10:30", "9:15", "10:15"],
    correctAnswer: "9:30",
    hintUz: "O‘nning yarmi = 9:30.",
    whyUz: "halb zehn = 9:30.",
  }),
  ex("fc-9", "unit-5-artikel-verben", "article_drag", {
    promptUz: "9/12 · Artikl: ___ Haus",
    noun: "Haus",
    audioText: "das Haus",
    correctAnswer: "das",
    hintUz: "Uy — yashil (das).",
    whyUz: "das Haus — uy.",
  }),
  ex("fc-10", "unit-5-artikel-verben", "word_translation", {
    promptUz: "10/12 · Fe’llar: Du ___ heute Zeit.",
    germanDisplay: "Du ___ heute Zeit.",
    audioText: "Du hast heute Zeit.",
    options: ["hast", "bist", "habe", "hat"],
    correctAnswer: "hast",
    hintUz: "du + haben → hast.",
    whyUz: "Du hast heute Zeit.",
  }),
  ex("fc-11", "unit-6-saetze", "word_translation", {
    promptUz: "11/12 · Inkor: Ich habe ___ Auto.",
    germanDisplay: "Ich habe ___ Auto.",
    audioText: "Ich habe kein Auto.",
    options: ["kein", "nicht", "keine", "nein"],
    correctAnswer: "kein",
    hintUz: "das Auto (ot) → kein.",
    whyUz: "Ich habe kein Auto.",
  }),
  ex("fc-12", "unit-7-alltag-dialoge", "build_sentence", {
    promptUz: "12/12 · Kundalik muloqot: 'Bu qancha turadi?' savolini tuzing",
    sentenceWords: ["Was", "kostet", "das?"],
    correctAnswer: "Was kostet das?",
    hintUz: "Do‘konda narx so‘rash.",
    whyUz: "Was kostet das?",
  }),
];

export const A0_FINAL_PASS_PCT = 70;

export function getUnitBySlug(unitSlug: string): A0Unit | undefined {
  return A0_UNITS.find((u) => u.slug === unitSlug);
}

export function getLessonBySlug(
  unitSlug: string,
  lessonSlug: string,
): { unit: A0Unit; lesson: A0Lesson } | undefined {
  const unit = getUnitBySlug(unitSlug);
  if (!unit) return undefined;
  const lesson = unit.lessons.find((l) => l.slug === lessonSlug);
  if (!lesson) return undefined;
  return { unit, lesson };
}

export function getAllA0LessonCount(): number {
  return A0_UNITS.reduce((acc, u) => acc + u.lessons.length, 0);
}
