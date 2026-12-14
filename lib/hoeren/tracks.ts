export type HoerenLevel = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type HoerenVocab = {
  de: string;
  uz: string;
};

export type HoerenQuestion = {
  id: string;
  prompt_uz: string;
  options: string[];
  correct_answer: string;
  explanation_uz: string;
};

/** One sentence of a track's transcript, paired for line-by-line (subtitle-style) display. */
export type HoerenLine = {
  de: string;
  uz: string;
};

export type HoerenGrammarNote = {
  patternDe: string;
  titleUz: string;
  explanationUz: string;
};

/**
 * A real, officially published YouTube video (embedded via the standard
 * youtube.com/embed iframe — never downloaded or re-hosted) that matches
 * this track's level. Source: Deutsche Welle's free "Nicos Weg" course,
 * published on DW's own "Deutsch lernen" YouTube channel.
 */
export type HoerenVideo = {
  youtubeId: string;
  title_de: string;
  source_label_uz: string;
  course_url: string;
  link_label_uz: string;
};

export type HoerenTrack = {
  id: string;
  level: HoerenLevel;
  title_uz: string;
  subtitle_uz: string;
  duration_label: string;
  transcript_de: string;
  transcript_uz: string;
  vocab: HoerenVocab[];
  questions: HoerenQuestion[];
  /** Sentence-by-sentence breakdown of transcript_de/transcript_uz, for the Video darslar line player. */
  lines?: HoerenLine[];
  /** Real official video(s) for this level, if one or more have been verified. */
  videos?: HoerenVideo[];
  /** German teacher grammar micro-notes tailored for Uzbek learners. */
  grammarNotes?: HoerenGrammarNote[];
  /** Focused German pronunciation coach tip for this lesson. */
  pronunciationTipUz?: string;
};

export const HOEREN_LEVELS: readonly HoerenLevel[] = [
  "A1",
  "A2",
  "B1",
  "B2",
  "C1",
  "C2",
];

export const HOEREN_TRACKS: HoerenTrack[] = [
  {
    id: "hoeren-a1-vorstellung",
    level: "A1",
    title_uz: "1. Tanishuv va soat nechada uchrashish",
    subtitle_uz: "0 dan boshlovchilar uchun · Kundalik muloqot",
    duration_label: "0:35",
    videos: [
      {
        youtubeId: "dC6ZGLzdaTs",
        title_de: "Deutsch lernen (A1) | Nicos Weg | Folge 1: Hallo!",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "4-eDoThe6qo",
        title_de: "Deutsch lernen (A1): Ganzer Film auf Deutsch – „Nicos Weg“",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Hallo! Ich heiße Dilshod und komme aus Taschkent. Ich wohne jetzt in Berlin und lerne jeden Tag Deutsch. Morgen treffe ich meine Freundin Anna um halb zehn am Alexanderplatz. Danach trinken wir zusammen einen Kaffee.",
    transcript_uz:
      "Salom! Mening ismim Dilshod va men Toshkentdanman. Hozir Berlinda yashayman va har kuni nemis tilini o‘rganaman. Ertaga dugonam Anna bilan soat 09:30 da Aleksanderplatsda uchrashaman. Shundan keyin birga kofe ichamiz.",
    vocab: [
      { de: "halb zehn", uz: "soat 09:30 (o‘nga yarim)" },
      { de: "jeden Tag", uz: "har kuni" },
      { de: "danach", uz: "shundan keyin" },
    ],
    pronunciationTipUz:
      "«heiße» va «Taschkent» so‘zlarida ei = «ay» kabi, sch = «sh» kabi o‘qiladi; «Kaffee»da urg‘u birinchi bo‘g‘inga (Káf-fee) tushadi.",
    grammarNotes: [
      {
        patternDe: "Morgen treffe ich ... / Danach trinken wir ...",
        titleUz: "V2 qoidasi (Fe’l doim 2-o‘rinda)",
        explanationUz:
          "Gap «Morgen» yoki «Danach» (vaqt) bilan boshlansa, ega («ich», «wir») fe’ldan keyinga o‘tadi — fe’l baribir 2-o‘rinda qoladi.",
      },
      {
        patternDe: "um halb zehn = 09:30",
        titleUz: "Nemischa soat mantiqi",
        explanationUz:
          "«halb zehn» o‘zbekchada «o‘ndan yarim» emas, balki «o‘nga yarim (ya’ni 09:30)» degani. Har doim bir soat orqaga hisoblang.",
      },
    ],
    lines: [
      { de: "Hallo!", uz: "Salom!" },
      {
        de: "Ich heiße Dilshod und komme aus Taschkent.",
        uz: "Mening ismim Dilshod va men Toshkentdanman.",
      },
      {
        de: "Ich wohne jetzt in Berlin und lerne jeden Tag Deutsch.",
        uz: "Hozir Berlinda yashayman va har kuni nemis tilini o‘rganaman.",
      },
      {
        de: "Morgen treffe ich meine Freundin Anna um halb zehn am Alexanderplatz.",
        uz: "Ertaga dugonam Anna bilan soat 09:30 da Aleksanderplatsda uchrashaman.",
      },
      {
        de: "Danach trinken wir zusammen einen Kaffee.",
        uz: "Shundan keyin birga kofe ichamiz.",
      },
    ],
    questions: [
      {
        id: "a1-q1",
        prompt_uz: "Dilshod hozir qayerda yashaydi?",
        options: ["Toshkentda", "Berlinda", "Myunxenda", "Vena shahrida"],
        correct_answer: "Berlinda",
        explanation_uz:
          "Matnda «Ich wohne jetzt in Berlin» — «Men hozir Berlinda yashayman» deyilgan. Toshkent — uning kelgan shahri.",
      },
      {
        id: "a1-q2",
        prompt_uz: "Ular ertaga soat nechada uchrashishadi?",
        options: ["10:30", "09:30", "09:00", "10:00"],
        correct_answer: "09:30",
        explanation_uz:
          "Muhim qoida: Nemis tilida «halb zehn» (o‘nga yarim) 10:30 emas, balki 09:30 ni bildiradi!",
      },
      {
        id: "a1-q3",
        prompt_uz: "Uchrashuvdan keyin ular nima qilishadi?",
        options: [
          "Kino ko‘rishadi",
          "Birga kofe ichishadi",
          "Do‘konga borishadi",
          "Dars qilishadi",
        ],
        correct_answer: "Birga kofe ichishadi",
        explanation_uz:
          "«Danach trinken wir zusammen einen Kaffee» — «Shundan keyin birga kofe ichamiz».",
      },
    ],
  },
  {
    id: "hoeren-a2-arzt",
    level: "A2",
    title_uz: "2. Shifokor qabulini ko‘chirish",
    subtitle_uz: "Boshlang‘ich muloqot · Sana va vaqt",
    duration_label: "0:45",
    videos: [
      {
        youtubeId: "ZPQepR4B8eo",
        title_de: "Deutsch lernen (A2) | Nicos Weg | Folge 1: Lebenslinien",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "Lg5P2w_Ro1c",
        title_de: "Deutsch lernen (A2): Ganzer Film auf Deutsch – „Nicos Weg“",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Guten Tag, Praxis Doktor Weber. Hier spricht Jasur Karimov. Ich habe am Donnerstag um elf Uhr einen Termin bei Ihnen. Leider muss ich am Donnerstag arbeiten. Kann ich den Termin auf Freitagvormittag um neun Uhr verschieben? Vielen Dank!",
    transcript_uz:
      "Assalomu alaykum, Doktor Veber klinikasi. Bu Jasur Karimov. Payshanba kuni soat 11:00 da sizda qabulim bor edi. Afsuski, payshanba kuni ishlashim kerak. Qabulni juma kuni ertalab soat 09:00 ga ko‘chira olamanmi? Katta rahmat!",
    vocab: [
      { de: "der Termin", uz: "belgilangan uchrashuv / qabul" },
      { de: "verschieben", uz: "boshqa vaqtga ko‘chirmoq" },
      { de: "leider", uz: "afsuski" },
    ],
    pronunciationTipUz:
      "«verschieben» so‘zida v = «f» kabi («fer-shi-ben») talaffuz qilinadi; «ihnen»dagi «h» o‘qilmaydi, faqat «i» cho‘ziladi.",
    grammarNotes: [
      {
        patternDe: "muss ... arbeiten / kann ... verschieben",
        titleUz: "Modal fe’lli gap tuzilishi",
        explanationUz:
          "Modal fe’l (muss, kann) 2-o‘rinda tuslanadi, asosiy fe’l (arbeiten, verschieben) esa o‘zgarmasdan gapning eng oxiriga ketadi.",
      },
      {
        patternDe: "am Donnerstag / um elf Uhr / auf Freitag",
        titleUz: "Vaqt predloglari (am, um, auf)",
        explanationUz:
          "Hafta kunlari bilan «am», aniq soat bilan «um», uchrashuvni boshqa kunga ko‘chirishda «auf + Akkusativ» ishlatiladi.",
      },
    ],
    lines: [
      {
        de: "Guten Tag, Praxis Doktor Weber.",
        uz: "Assalomu alaykum, Doktor Veber klinikasi.",
      },
      { de: "Hier spricht Jasur Karimov.", uz: "Bu Jasur Karimov." },
      {
        de: "Ich habe am Donnerstag um elf Uhr einen Termin bei Ihnen.",
        uz: "Payshanba kuni soat 11:00 da sizda qabulim bor edi.",
      },
      {
        de: "Leider muss ich am Donnerstag arbeiten.",
        uz: "Afsuski, payshanba kuni ishlashim kerak.",
      },
      {
        de: "Kann ich den Termin auf Freitagvormittag um neun Uhr verschieben?",
        uz: "Qabulni juma kuni ertalab soat 09:00 ga ko‘chira olamanmi?",
      },
      { de: "Vielen Dank!", uz: "Katta rahmat!" },
    ],
    questions: [
      {
        id: "a2-q1",
        prompt_uz: "Jasurning oldingi qabuli qachon edi?",
        options: [
          "Juma kuni soat 09:00 da",
          "Payshanba kuni soat 11:00 da",
          "Chorshanba kuni soat 11:00 da",
          "Dushanba kuni ertalab",
        ],
        correct_answer: "Payshanba kuni soat 11:00 da",
        explanation_uz:
          "«Ich habe am Donnerstag um elf Uhr einen Termin» — payshanba (Donnerstag) soat 11:00.",
      },
      {
        id: "a2-q2",
        prompt_uz: "Nima uchun u qabulni ko‘chirmoqchi?",
        options: [
          "Tuzalib qolgani uchun",
          "Payshanba kuni ishlashi kerakligi uchun",
          "Safarga ketayotgani uchun",
          "Transport kechikkani uchun",
        ],
        correct_answer: "Payshanba kuni ishlashi kerakligi uchun",
        explanation_uz:
          "«Leider muss ich am Donnerstag arbeiten» — «Afsuski, payshanba kuni ishlashim kerak».",
      },
      {
        id: "a2-q3",
        prompt_uz: "U qaysi vaqtni taklif qildi?",
        options: [
          "Juma kuni tushdan keyin",
          "Juma kuni ertalab soat 09:00",
          "Shanba kuni soat 09:00",
          "Payshanba kuni kechqurun",
        ],
        correct_answer: "Juma kuni ertalab soat 09:00",
        explanation_uz:
          "«Freitagvormittag um neun Uhr» — «Juma kuni tushgacha (ertalab) soat 09:00 da».",
      },
    ],
  },
  {
    id: "hoeren-b1-bahnhof",
    level: "B1",
    title_uz: "3. Vokzaldagi e’lon: Poyezd kechikishi",
    subtitle_uz: "O‘rta daraja · Rasmiy e’lonlarni tushunish",
    duration_label: "0:50",
    videos: [
      {
        youtubeId: "o1zJ-BNQrU0",
        title_de: "Deutsch lernen (B1) | Nicos Weg | Folge 1: Berufsberatung",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "LkufozluseI",
        title_de: "Deutsch lernen (B1): Ganzer Film auf Deutsch – „Nicos Weg“",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Achtung am Gleis vier! Der ICE 572 nach Hamburg hat heute wegen Bauarbeiten etwa zwanzig Minuten Verspätung. Außerdem fährt der Zug heute ausnahmsweise nicht von Gleis vier, sondern von Gleis sieben ab. Fahrgäste nach Bremen müssen in Hannover umsteigen.",
    transcript_uz:
      "4-yo‘lakda diqqat! Gamburg tomonga ketayotgan ICE 572 poyezdi ta’mirlash ishlari sababli bugun taxminan 20 daqiqa kechikadi. Bundan tashqari, poyezd bugun istisno tariqasida 4-yo‘lakdan emas, 7-yo‘lakdan jo‘naydi. Bremenga boruvchi yo‘lovchilar Gannoverda boshqa poyezdga o‘tishlari kerak.",
    vocab: [
      { de: "die Verspätung", uz: "kechikish" },
      { de: "ausnahmsweise", uz: "istisno tariqasida" },
      { de: "umsteigen", uz: "boshqa transportga o‘tmoq" },
    ],
    pronunciationTipUz:
      "«sp» va «st» bo‘g‘in boshida «shp / sht» kabi o‘qiladi: «Verspätung» -> «fer-shpé-tung», «umsteigen» -> «um-shtay-gen».",
    grammarNotes: [
      {
        patternDe: "wegen Bauarbeiten",
        titleUz: "Sabab predlogi: wegen",
        explanationUz:
          "«wegen» (...sababli) rasmiy e’lonlarda juda ko‘p ishlatiladi. «Tufayli» ma’nosini berib, asosiy xabarni qisqa tushuntiradi.",
      },
      {
        patternDe: "nicht von Gleis 4, sondern von Gleis 7",
        titleUz: "Juft bog‘lovchi: nicht ..., sondern ...",
        explanationUz:
          "Biror narsani inkor etib, uning o‘rniga to‘g‘ri variantni qo‘yishda «nicht ..., sondern ...» («... emas, balki ...») ishlatiladi.",
      },
    ],
    lines: [
      { de: "Achtung am Gleis vier!", uz: "4-yo‘lakda diqqat!" },
      {
        de: "Der ICE 572 nach Hamburg hat heute wegen Bauarbeiten etwa zwanzig Minuten Verspätung.",
        uz: "Gamburg tomonga ketayotgan ICE 572 poyezdi ta’mirlash ishlari sababli bugun taxminan 20 daqiqa kechikadi.",
      },
      {
        de: "Außerdem fährt der Zug heute ausnahmsweise nicht von Gleis vier, sondern von Gleis sieben ab.",
        uz: "Bundan tashqari, poyezd bugun istisno tariqasida 4-yo‘lakdan emas, 7-yo‘lakdan jo‘naydi.",
      },
      {
        de: "Fahrgäste nach Bremen müssen in Hannover umsteigen.",
        uz: "Bremenga boruvchi yo‘lovchilar Gannoverda boshqa poyezdga o‘tishlari kerak.",
      },
    ],
    questions: [
      {
        id: "b1-q1",
        prompt_uz: "Poyezd nima sababdan kechikmoqda?",
        options: [
          "Ob-havo yomonligi sababli",
          "Yo‘l ta’mirlash ishlari sababli",
          "Yo‘lovchilar ko‘pligi sababli",
          "Elektr uzilishi sababli",
        ],
        correct_answer: "Yo‘l ta’mirlash ishlari sababli",
        explanation_uz:
          "«wegen Bauarbeiten» (+ Genitiv/Dativ) — «qurilish/ta’mirlash ishlari tufayli» degan ma’noni beradi.",
      },
      {
        id: "b1-q2",
        prompt_uz: "Poyezd bugun qaysi yo‘lakdan (Gleis) jo‘naydi?",
        options: ["4-yo‘lakdan", "5-yo‘lakdan", "7-yo‘lakdan", "2-yo‘lakdan"],
        correct_answer: "7-yo‘lakdan",
        explanation_uz:
          "«nicht von Gleis vier, sondern von Gleis sieben» — «4-dan emas, balki 7-yo‘lakdan» («nicht ..., sondern ...» konstruksiyasiga e’tibor bering).",
      },
      {
        id: "b1-q3",
        prompt_uz: "Bremenga boruvchilar qayerda poyezd almashtirishadi?",
        options: [
          "Gamburgda",
          "Gannoverda",
          "Berlinda",
          "Almashtirish shart emas",
        ],
        correct_answer: "Gannoverda",
        explanation_uz:
          "«Fahrgäste nach Bremen müssen in Hannover umsteigen» — Gannoverda o‘tishlari (umsteigen) lozim.",
      },
    ],
  },
  {
    id: "hoeren-b2-interview",
    level: "B2",
    title_uz: "4. Ish suhbati: Masofaviy ish va jamoa",
    subtitle_uz: "Yuqori o‘rta daraja · Professional muloqot",
    duration_label: "0:55",
    videos: [
      {
        youtubeId: "QdpAJcuYX18",
        title_de: "Arbeit | Easy German 116",
        source_label_uz:
          "Manba: Easy German — rasmiy YouTube kanali (haqiqiy, sinxron tarjimasiz suhbat)",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Kanal haqida (Easy German) →",
      },
    ],
    transcript_de:
      "In unserem Unternehmen legen wir großen Wert auf Eigenverantwortung. Sie könnten zweimal pro Woche im Homeoffice arbeiten, sofern alle Projektfristen eingehalten werden. Allerdings erwarten wir an den übrigen Tagen Ihre persönliche Anwesenheit im Büro, weil uns der direkte Austausch im Team besonders wichtig ist.",
    transcript_uz:
      "Kompaniyamizda mustaqil mas’uliyatga katta ahamiyat beramiz. Barcha loyiha muddatlariga rioya qilingan taqdirda, haftasiga ikki marta uydan ishlashingiz mumkin. Biroq qolgan kunlarda ofisda shaxsan bo‘lishingizni kutamiz, chunki jamoadagi bevosita fikr almashish biz uchun juda muhim.",
    vocab: [
      { de: "Wert legen auf + Akk.", uz: "biror narsaga ahamiyat bermoq" },
      { de: "sofern", uz: "agar / sharti bilan" },
      { de: "allerdings", uz: "biroq / ammo" },
    ],
    pronunciationTipUz:
      "«Eigenverantwortung» — uzun qo‘shma ot. Uni «Eigen + ver + ant + wor + tung» deb qismlarga bo‘lib, osoyishta o‘qing.",
    grammarNotes: [
      {
        patternDe: "sofern ... eingehalten werden / weil ... wichtig ist",
        titleUz: "Ergash gap (Nebensatz) va Passiv",
        explanationUz:
          "«sofern» va «weil» bog‘lovchilaridan keyin tuslangan fe’l («werden», «ist») verguldan boshlangan bo‘lakning eng oxiriga ketadi.",
      },
      {
        patternDe: "Sie könnten ... arbeiten",
        titleUz: "Konjunktiv II — rasmiy muloyim taklif",
        explanationUz:
          "Ish suhbatida «könnten» shart mayli «siz shunday qila olardingiz» kabi yumshoq va hurmatli taklifni ifodalaydi.",
      },
    ],
    lines: [
      {
        de: "In unserem Unternehmen legen wir großen Wert auf Eigenverantwortung.",
        uz: "Kompaniyamizda mustaqil mas’uliyatga katta ahamiyat beramiz.",
      },
      {
        de: "Sie könnten zweimal pro Woche im Homeoffice arbeiten, sofern alle Projektfristen eingehalten werden.",
        uz: "Barcha loyiha muddatlariga rioya qilingan taqdirda, haftasiga ikki marta uydan ishlashingiz mumkin.",
      },
      {
        de: "Allerdings erwarten wir an den übrigen Tagen Ihre persönliche Anwesenheit im Büro, weil uns der direkte Austausch im Team besonders wichtig ist.",
        uz: "Biroq qolgan kunlarda ofisda shaxsan bo‘lishingizni kutamiz, chunki jamoadagi bevosita fikr almashish biz uchun juda muhim.",
      },
    ],
    questions: [
      {
        id: "b2-q1",
        prompt_uz: "Uydan ishlashga qaysi shart bilan ruxsat beriladi?",
        options: [
          "Faqat shanba kunlari",
          "Loyiha muddatlariga rioya qilinsa",
          "Kamera doim yoqilgan bo‘lsa",
          "Rahbar roziligisiz ham",
        ],
        correct_answer: "Loyiha muddatlariga rioya qilinsa",
        explanation_uz:
          "«sofern alle Projektfristen eingehalten werden» — «barcha loyiha muddatlari bajarilishi sharti bilan».",
      },
      {
        id: "b2-q2",
        prompt_uz: "Xodim qolgan kunlari nega ofisga kelishi kerak?",
        options: [
          "Jamoadagi bevosita muloqot muhimligi uchun",
          "Uyda internet sekinligi uchun",
          "Mijozlar ofisga kelishi uchun",
          "Shartnomada yozilgani uchun",
        ],
        correct_answer: "Jamoadagi bevosita muloqot muhimligi uchun",
        explanation_uz:
          "«weil uns der direkte Austausch im Team besonders wichtig ist» — jamoadagi bevosita fikr almashish muhimligi sababli.",
      },
      {
        id: "b2-q3",
        prompt_uz: "Haftasiga necha kun uydan ishlash mumkin?",
        options: ["Bir kun", "Ikki kun", "Uch kun", "Butun hafta"],
        correct_answer: "Ikki kun",
        explanation_uz:
          "«zweimal pro Woche im Homeoffice» — haftasiga ikki marta.",
      },
    ],
  },
  {
    id: "hoeren-c1-ki",
    level: "C1",
    title_uz: "5. Podium muhokamasi: Sun’iy intellekt va bozor",
    subtitle_uz: "Yuqori daraja · Akademik va analitik uslub",
    duration_label: "1:00",
    videos: [
      {
        youtubeId: "Eb4jrk6DD-8",
        title_de:
          "The Future of Artificial Intelligence | Learn German with Podcast | Episode 18 | Easy German",
        source_label_uz:
          "Manba: Learn German Podcast (Easy German mavzusi) — rasmiy YouTube",
        course_url: "https://www.easygerman.org/podcast",
        link_label_uz: "Easy German podkastlar →",
      },
    ],
    transcript_de:
      "Es greift zu kurz, künstliche Intelligenz lediglich als Bedrohung für Arbeitsplätze zu betrachten. Vielmehr zieht die Forschung in Betracht, dass Routineaufgaben zunehmend automatisiert werden, während menschliche Urteilskraft und Empathie an Bedeutung gewinnen. Entscheidend ist daher eine kontinuierliche Weiterbildung der Beschäftigten.",
    transcript_uz:
      "Sun’iy intellektni faqat ish o‘rinlariga tahdid sifatida ko‘rish yuzaki yondashuvdir. Aksincha, tadqiqotlar shuni hisobga olmoqdaki, oddiy takrorlanuvchi vazifalar tobora avtomatlashtirilarkan, insonning baholash qobiliyati va empatiyasi yanada qadrli bo‘lib boradi. Shu bois hal qiluvchi omil — xodimlarning uzluksiz malaka oshirishidir.",
    vocab: [
      { de: "zu kurz greifen", uz: "masalaga yuzaki/tor yondashmoq" },
      { de: "in Betracht ziehen", uz: "e’tiborga olmoq (Funktionsverbgefüge)" },
      { de: "vielmehr", uz: "aksincha / balki" },
    ],
    pronunciationTipUz:
      "«Urteilskraft» va «Beschäftigten» so‘zlarida unli va undoshlar birikmasini («ä = e», «sch = sh») aniq ajratib talaffuz qiling.",
    grammarNotes: [
      {
        patternDe: "in Betracht ziehen / an Bedeutung gewinnen",
        titleUz: "Funktionsverbgefüge (C1 uslubi)",
        explanationUz:
          "Akademik nemis tilida oddiy fe’l o‘rniga «ot + fe’l» juftliklari ishlatiladi (masalan, «bedeutend werden» o‘rniga «an Bedeutung gewinnen»).",
      },
      {
        patternDe: "während ... werden, während ...",
        titleUz: "Qiyosiy «während» bog‘lovchisi",
        explanationUz:
          "Bu yerda «während» vaqt emas, ikki holatni qarama-qarshi qo‘yish («bir tomondan..., boshqa tomondan esa...») vazifasini bajaradi.",
      },
    ],
    lines: [
      {
        de: "Es greift zu kurz, künstliche Intelligenz lediglich als Bedrohung für Arbeitsplätze zu betrachten.",
        uz: "Sun’iy intellektni faqat ish o‘rinlariga tahdid sifatida ko‘rish yuzaki yondashuvdir.",
      },
      {
        de: "Vielmehr zieht die Forschung in Betracht, dass Routineaufgaben zunehmend automatisiert werden, während menschliche Urteilskraft und Empathie an Bedeutung gewinnen.",
        uz: "Aksincha, tadqiqotlar shuni hisobga olmoqdaki, oddiy takrorlanuvchi vazifalar tobora avtomatlashtirilarkan, insonning baholash qobiliyati va empatiyasi yanada qadrli bo‘lib boradi.",
      },
      {
        de: "Entscheidend ist daher eine kontinuierliche Weiterbildung der Beschäftigten.",
        uz: "Shu bois hal qiluvchi omil — xodimlarning uzluksiz malaka oshirishidir.",
      },
    ],
    questions: [
      {
        id: "c1-q1",
        prompt_uz:
          "Ma’ruzachi sun’iy intellektni faqat tahdid deb bilishga qanday qaraydi?",
        options: [
          "To‘liq qo‘shiladi",
          "Buni tor/yuzaki qarash deb hisoblaydi",
          "Bu fikrni statistikaga tayanadi deydi",
          "Hech qanday munosabat bildirmaydi",
        ],
        correct_answer: "Buni tor/yuzaki qarash deb hisoblaydi",
        explanation_uz:
          "«Es greift zu kurz, ... zu betrachten» — C1 darajadagi idiomatik ibora bo‘lib, «masalaga tor/yuzaki qarash» degan ma’noni beradi.",
      },
      {
        id: "c1-q2",
        prompt_uz: "Matnga ko‘ra kelajakda nimalarning qadri oshadi?",
        options: [
          "Takrorlanuvchi vazifalarning",
          "Insoniy baholash qobiliyati va empatiyaning",
          "Qog‘oz hujjatlarning",
          "Qisqa muddatli shartnomalarning",
        ],
        correct_answer: "Insoniy baholash qobiliyati va empatiyaning",
        explanation_uz:
          "«während menschliche Urteilskraft und Empathie an Bedeutung gewinnen» — «an Bedeutung gewinnen» (ahamiyat kasb etmoq).",
      },
      {
        id: "c1-q3",
        prompt_uz: "Hal qiluvchi omil sifatida nima ko‘rsatilgan?",
        options: [
          "Ish haqini kamaytirish",
          "Xodimlarning uzluksiz malaka oshirishi",
          "Texnologiyani cheklash",
          "Ish soatlarini oshirish",
        ],
        correct_answer: "Xodimlarning uzluksiz malaka oshirishi",
        explanation_uz:
          "«Entscheidend ist daher eine kontinuierliche Weiterbildung der Beschäftigten».",
      },
    ],
  },
  {
    id: "hoeren-c2-essay",
    level: "C2",
    title_uz: "6. Esse: Til — insonning ichki vatani",
    subtitle_uz: "Ekspert daraja · Stilistika va Konjunktiv I",
    duration_label: "1:05",
    videos: [
      {
        youtubeId: "cOYJ4BniZnY",
        title_de: "Typical German Idioms | Easy German 94",
        source_label_uz: "Manba: Easy Languages (Easy German) — rasmiy YouTube kanali",
        course_url: "https://www.easygerman.org",
        link_label_uz: "Easy German haqida →",
      },
      {
        youtubeId: "R_C1iGKXVBc",
        title_de: "Training Dialekte | Hörverstehen C2 | B2 C1 Deutsch",
        source_label_uz: "Manba: Deutsch lernen mit Max — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=R_C1iGKXVBc",
        link_label_uz: "YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Man möge nicht verkennen, dass eine Fremdsprache weit mehr sei als ein bloßes Werkzeug zur Informationsübermittlung. Eine bekannte Sprachwissenschaftlerin betonte jüngst, wer eine neue Sprache durchdringe, gewinne gewissermaßen ein zweites Bewusstsein hinzu. Gerade in den scheinbar unscheinbaren Modalpartikeln offenbare sich doch jene kulturelle Feinzeichnung, die kein Wörterbuch restlos zu erfassen vermöge.",
    transcript_uz:
      "Chet tili shunchaki axborot uzatish vositasidan ko‘ra ancha kengroq hodisa ekanini e’tibordan chetda qoldirmaslik lozim. Taniqli tilshunos yaqinda ta’kidlaganidek, kimki yangi tilning tubiga yetsa, go‘yo ikkinchi bir ongga ega bo‘larkan. Aynan ko‘zga tashlanmaydigandek tuyulgan modal yuklamalarda hech bir lug‘at to‘liq qamrab ololmaydigan madaniy nozikliklar namoyon bo‘ladi.",
    vocab: [
      { de: "nicht verkennen", uz: "inkor etmaslik / e’tibordan qochirmaslik" },
      { de: "gewissermaßen", uz: "ma’lum ma’noda / go‘yo" },
      {
        de: "vermögen (vermöge)",
        uz: "qodir bo‘lmoq (gehoben / Konjunktiv I)",
      },
    ],
    pronunciationTipUz:
      "«Bewusstsein», «Modalpartikeln» va «vermöge» so‘zlarida ö umlautni lablarni oldinga cho‘zib («o-e» oralig‘ida) aniq talaffuz qiling.",
    grammarNotes: [
      {
        patternDe: "sei / gewinne / offenbare / vermöge",
        titleUz: "Konjunktiv I (Bilvosita nutq)",
        explanationUz:
          "Ilmiy matn va maqolalarda boshqa olimning fikrini betaraf yetkazish uchun Konjunktiv I fe’l shakllari qo‘llanadi.",
      },
      {
        patternDe: "Modalpartikeln (doch, ja, eben)",
        titleUz: "Ohang va nozik ma’no yuklamalari",
        explanationUz:
          "Nemis tilida modal yuklamalar tarjima qilinishi qiyin bo‘lgan hissiy urg‘u va madaniy noziklikni beradi.",
      },
    ],
    lines: [
      {
        de: "Man möge nicht verkennen, dass eine Fremdsprache weit mehr sei als ein bloßes Werkzeug zur Informationsübermittlung.",
        uz: "Chet tili shunchaki axborot uzatish vositasidan ko‘ra ancha kengroq hodisa ekanini e’tibordan chetda qoldirmaslik lozim.",
      },
      {
        de: "Eine bekannte Sprachwissenschaftlerin betonte jüngst, wer eine neue Sprache durchdringe, gewinne gewissermaßen ein zweites Bewusstsein hinzu.",
        uz: "Taniqli tilshunos yaqinda ta’kidlaganidek, kimki yangi tilning tubiga yetsa, go‘yo ikkinchi bir ongga ega bo‘larkan.",
      },
      {
        de: "Gerade in den scheinbar unscheinbaren Modalpartikeln offenbare sich doch jene kulturelle Feinzeichnung, die kein Wörterbuch restlos zu erfassen vermöge.",
        uz: "Aynan ko‘zga tashlanmaydigandek tuyulgan modal yuklamalarda hech bir lug‘at to‘liq qamrab ololmaydigan madaniy nozikliklar namoyon bo‘ladi.",
      },
    ],
    questions: [
      {
        id: "c2-q1",
        prompt_uz:
          "Matnda «sei», «gewinne», «offenbare» fe’l shakllari nega ishlatilgan?",
        options: [
          "Buyruq mayli (Imperativ) uchun",
          "Bilvosita nutq (Konjunktiv I) uchun",
          "O‘tgan zamon (Präteritum) uchun",
          "Majhul nisbat (Passiv) uchun",
        ],
        correct_answer: "Bilvosita nutq (Konjunktiv I) uchun",
        explanation_uz:
          "C2 akademik va publitsistik matnlarda boshqa muallifning fikrini yetkazishda «Konjunktiv I» (sei, gewinne, offenbare, vermöge) ishlatiladi.",
      },
      {
        id: "c2-q2",
        prompt_uz:
          "Tilshunosning fikricha, madaniy nozikliklar eng ko‘p nimada namoyon bo‘ladi?",
        options: [
          "Uzun ilmiy atamalarda",
          "Modal yuklamalarda (Modalpartikeln)",
          "Raqamli sanalarda",
          "Rasmiy qisqartmalarda",
        ],
        correct_answer: "Modal yuklamalarda (Modalpartikeln)",
        explanation_uz:
          "«Gerade in den scheinbar unscheinbaren Modalpartikeln offenbare sich doch jene kulturelle Feinzeichnung...» — masalan «doch», «ja», «eben» kabi yuklamalarda.",
      },
      {
        id: "c2-q3",
        prompt_uz:
          "Muallif chet tilini faqat axborot vositasi deyishga qanday munosabatda?",
        options: [
          "Buni to‘g‘ri ta’rif deb biladi",
          "Undan ancha chuqurroq va ongga ta’sir qiluvchi hodisa deb hisoblaydi",
          "Faqat lug‘at yodlash yetarli deydi",
          "Til o‘rganishni foydasiz deydi",
        ],
        correct_answer:
          "Undan ancha chuqurroq va ongga ta’sir qiluvchi hodisa deb hisoblaydi",
        explanation_uz:
          "«weit mehr sei als ein bloßes Werkzeug» va «zweites Bewusstsein» iboralari tilning chuqur tafakkuriy rolini ko‘rsatadi.",
      },
    ],
  },
  {
    id: "hoeren-a1-cafe",
    level: "A1",
    title_uz: "7. Kafeda buyurtma berish va hisob so‘rash",
    subtitle_uz: "A1 amaliyot · Kafe, narx va muloyim murojaat",
    duration_label: "0:40",
    videos: [
      {
        youtubeId: "w-Zea1mverM",
        title_de: "Deutsch lernen (A1) | Nicos Weg | Folge 15: Eine Pizza, bitte!",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519687",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "baNJ1euMsRs",
        title_de:
          "A1 Deutsch - Wie man im Café oder Restaurant bestellt | Einfaches Deutsch",
        source_label_uz: "Manba: German for Beginners — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=baNJ1euMsRs",
        link_label_uz: "YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Guten Tag! Ich hätte gern einen Cappuccino und ein Stück Apfelkuchen. Möchten Sie das hier essen oder mitnehmen? Ich esse hier, bitte. Entschuldigung, ich möchte zahlen! Zusammen oder getrennt? Zusammen, bitte. Das macht sieben Euro fünfzig.",
    transcript_uz:
      "Assalomu alaykum! Menga bitta kapuchino va bir bo‘lak olma pirogi kerak edi. Shu yerda yeysizmi yoki olib ketasizmi? Shu yerda yeyman, iltimos. Kechirasiz, hisobni to‘lamoqchiman! Birgami yoki alohida? Birga, iltimos. Jami yetti yevro ellik sent bo‘ladi.",
    vocab: [
      { de: "das Stück", uz: "bo‘lak (shirinlik, pirog)" },
      { de: "mitnehmen", uz: "o‘zi bilan olib ketmoq" },
      { de: "getrennt oder zusammen", uz: "alohida yoki birga to‘lash" },
      { de: "die Rechnung", uz: "hisob varaqasi" },
    ],
    pronunciationTipUz:
      "«hätte» va «Stück» so‘zlaridagi «ä» (e) va «ü» tovushlarini yumshoq, «Cappuccino»ni esa italyancha kelib chiqishiga mos «ka-pu-chi-no» deb ayting.",
    grammarNotes: [
      {
        patternDe: "Ich hätte gern ... / Ich möchte ...",
        titleUz: "Muloyim buyurtma berish",
        explanationUz:
          "Germaniyada «Ich will» (xohlayman) buyruqdek eshitiladi. Do‘kon va kafeda doim «Ich hätte gern» yoki «Ich möchte» ishlating.",
      },
      {
        patternDe: "einen Cappuccino / ein Stück",
        titleUz: "Akkusativda artikl o‘zgarishi",
        explanationUz:
          "«der Cappuccino» fe’ldan keyin tushum kelishigida «einen»ga aylanadi; «das Stück» esa «ein» holida o‘zgarishsiz qoladi.",
      },
    ],
    lines: [
      {
        de: "Guten Tag! Ich hätte gern einen Cappuccino und ein Stück Apfelkuchen.",
        uz: "Assalomu alaykum! Menga bitta kapuchino va bir bo‘lak olma pirogi kerak edi.",
      },
      {
        de: "Möchten Sie das hier essen oder mitnehmen?",
        uz: "Shu yerda yeysizmi yoki olib ketasizmi?",
      },
      {
        de: "Ich esse hier, bitte.",
        uz: "Shu yerda yeyman, iltimos.",
      },
      {
        de: "Entschuldigung, ich möchte zahlen!",
        uz: "Kechirasiz, hisobni to‘lamoqchiman!",
      },
      {
        de: "Zusammen oder getrennt? Zusammen, bitte.",
        uz: "Birgami yoki alohida? Birga, iltimos.",
      },
      {
        de: "Das macht sieben Euro fünfzig.",
        uz: "Jami yetti yevro ellik sent bo‘ladi.",
      },
    ],
    questions: [
      {
        id: "a1-cafe-q1",
        prompt_uz: "Mijoz kafeda nima buyurtma qildi?",
        options: [
          "Choy va sendvich",
          "Kapuchino va bir bo‘lak olma pirogi",
          "Faqat suv",
          "Ikki chashka qora kofe",
        ],
        correct_answer: "Kapuchino va bir bo‘lak olma pirogi",
        explanation_uz:
          "Matnda «einen Cappuccino und ein Stück Apfelkuchen» — kapuchino va olma pirogi buyurtma qilingan.",
      },
      {
        id: "a1-cafe-q2",
        prompt_uz: "Mijoz buyurtmani olib ketadimi?",
        options: [
          "Ha, uyiga olib ketadi",
          "Yo‘q, kafening o‘zida yeydi",
          "Keyinroq kelib oladi",
          "Bekor qildi",
        ],
        correct_answer: "Yo‘q, kafening o‘zida yeydi",
        explanation_uz:
          "«Ich esse hier, bitte» — «Shu yerda yeyman» degan javob berildi.",
      },
      {
        id: "a1-cafe-q3",
        prompt_uz: "To‘lov jami qancha bo‘ldi?",
        options: ["5,50 yevro", "6,70 yevro", "7,50 yevro", "8,00 yevro"],
        correct_answer: "7,50 yevro",
        explanation_uz:
          "«sieben Euro fünfzig» — 7 yevro 50 sent (7,50 €).",
      },
    ],
  },
  {
    id: "hoeren-a2-wohnung",
    level: "A2",
    title_uz: "8. Uy ijarasi: Xonadon ko‘rish va shartlar",
    subtitle_uz: "A2 hayotiy muloqot · Ijara, kommunal to‘lov va depozit",
    duration_label: "0:48",
    videos: [
      {
        youtubeId: "5Qu4i1syMyg",
        title_de: "Deutsch lernen (A2) | Nicos Weg | Folge 42: Auf Wohnungssuche",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
      {
        youtubeId: "JmjnyhFLXKg",
        title_de: "Deutsch lernen (A2) | Nicos Weg | Folge 13: Wohngemeinschaft",
        source_label_uz: "Manba: DW „Deutsch lernen“ — rasmiy YouTube kanali",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "To‘liq kurs va rasmiy matn (DW) →",
      },
    ],
    transcript_de:
      "Willkommen zur Wohnungsbesichtigung! Die Zweizimmerwohnung ist fünfzig Quadratmeter groß und hat einen kleinen Balkon. Die Kaltmiete beträgt sechshundert Euro im Monat. Dazu kommen hundertfünfzig Euro Nebenkosten für Heizung und Wasser. Die Kaution liegt bei zwei Kaltmieten. Ab dem ersten Mai können Sie einziehen.",
    transcript_uz:
      "Xonadonni ko‘rishga xush kelibsiz! Ikki xonali kvartira 50 kvadrat metr bo‘lib, kichik balkoni bor. Sof ijara haqi (Kaltmiete) oyiga 600 yevro. Bunga isitish va suv uchun 150 yevro kommunal to‘lovlar (Nebenkosten) qo‘shiladi. Depozit (Kaution) ikki oylik sof ijara miqdorida. 1-maydan ko‘chib kirishingiz mumkin.",
    vocab: [
      { de: "die Kaltmiete", uz: "kommunal to‘lovsiz ijara haqi" },
      { de: "die Nebenkosten", uz: "kommunal va qo‘shimcha to‘lovlar" },
      { de: "die Kaution", uz: "ijara depoziti (garov puli)" },
      { de: "einziehen", uz: "yangi uyga ko‘chib kirmoq" },
    ],
    pronunciationTipUz:
      "«Wohnungsbesichtigung» so‘zida oxirgi «-ig» qo‘shimchasi shimoliy va standart nemischada «-ix» («be-zix-ti-gung») kabi talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "Kaltmiete + Nebenkosten = Warmmiete",
        titleUz: "Germaniya ijara tizimi atamalari",
        explanationUz:
          "Germaniyada uy narxi «Kaltmiete» (sof ijara) va «Nebenkosten» (suv, isitish, chiqindi)ga bo‘linadi. Ikkisi qo‘shilganda «Warmmiete» chiqadi.",
      },
      {
        patternDe: "Ab dem ersten Mai",
        titleUz: "Tartib sonlar sanalarda",
        explanationUz:
          "«dem» predlogidan keyin oy kuni «-en» qo‘shimchasi bilan aytiladi: «am / ab dem ersten Mai» (1-maydan).",
      },
    ],
    lines: [
      {
        de: "Willkommen zur Wohnungsbesichtigung!",
        uz: "Xonadonni ko‘rishga xush kelibsiz!",
      },
      {
        de: "Die Zweizimmerwohnung ist fünfzig Quadratmeter groß und hat einen kleinen Balkon.",
        uz: "Ikki xonali kvartira 50 kvadrat metr bo‘lib, kichik balkoni bor.",
      },
      {
        de: "Die Kaltmiete beträgt sechshundert Euro im Monat.",
        uz: "Sof ijara haqi oyiga 600 yevro.",
      },
      {
        de: "Dazu kommen hundertfünfzig Euro Nebenkosten für Heizung und Wasser.",
        uz: "Bunga isitish va suv uchun 150 yevro kommunal to‘lovlar qo‘shiladi.",
      },
      {
        de: "Die Kaution liegt bei zwei Kaltmieten.",
        uz: "Depozit ikki oylik sof ijara miqdorida.",
      },
      {
        de: "Ab dem ersten Mai können Sie einziehen.",
        uz: "1-maydan ko‘chib kirishingiz mumkin.",
      },
    ],
    questions: [
      {
        id: "a2-wohnung-q1",
        prompt_uz: "Kvartira umumiy kommunal to‘lovlar bilan oyiga necha yevro (Warmmiete) turadi?",
        options: ["600 yevro", "650 yevro", "750 yevro", "900 yevro"],
        correct_answer: "750 yevro",
        explanation_uz:
          "600 € Kaltmiete + 150 € Nebenkosten = 750 € jami oylik to‘lov.",
      },
      {
        id: "a2-wohnung-q2",
        prompt_uz: "Depozit (Kaution) qancha etib belgilangan?",
        options: [
          "150 yevro",
          "Ikki oylik Kaltmiete (1200 yevro)",
          "Uch oylik Warmmiete",
          "Depozit talab qilinmaydi",
        ],
        correct_answer: "Ikki oylik Kaltmiete (1200 yevro)",
        explanation_uz:
          "«Die Kaution liegt bei zwei Kaltmieten» — 2 × 600 € = 1200 €.",
      },
      {
        id: "a2-wohnung-q3",
        prompt_uz: "Qachondan ko‘chib kirish mumkin?",
        options: ["Darhol", "1-apreldan", "1-maydan", "1-iyundan"],
        correct_answer: "1-maydan",
        explanation_uz:
          "«Ab dem ersten Mai können Sie einziehen» — 1-maydan.",
      },
    ],
  },
  {
    id: "hoeren-b1-ausbildung",
    level: "B1",
    title_uz: "9. Ausbildung suhbati: Motivatsiya va kuchli tomonlar",
    subtitle_uz: "B1 kasbiy tayyorgarlik · Suhbatda o‘zini ko‘rsatish",
    duration_label: "0:55",
    videos: [
      {
        youtubeId: "2Ufp1fCf3Kk",
        title_de: "Einladung zum Gespräch | Deutsch im Job | B1 | DW Deutsch lernen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — Deutsch im Job",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "DW kasbiy nemis tili →",
      },
      {
        youtubeId: "m0gtw44eMDI",
        title_de: "Im Vorstellungsgespräch | Deutsch im Job | B1 | DW Deutsch lernen",
        source_label_uz: "Manba: DW „Deutsch lernen“ — Deutsch im Job",
        course_url: "https://learngerman.dw.com/en/nicos-weg/c-36519718",
        link_label_uz: "DW kasbiy nemis tili →",
      },
    ],
    transcript_de:
      "Warum bewerben Sie sich um eine Ausbildung als Pflegefachkraft? Ich helfe Menschen sehr gern und arbeite zuverlässig im Team. Während meines Praktikums habe ich gemerkt, wie wichtig Geduld und klare Kommunikation sind. Außerdem lerne ich jeden Tag Deutsch, damit ich Patienten noch besser verstehen kann.",
    transcript_uz:
      "Nega hamshiralik (Pflegefachkraft) bo‘yicha Ausbildung’ga ariza topshiryapsiz? Men odamlarga yordam berishni juda yaxshi ko‘raman va jamoada mas’uliyat bilan ishlayman. Amaliyotim davomida sabr va aniq muloqot naqadar muhimligini angladim. Bundan tashqari, bemorlarni yanada yaxshiroq tushunish uchun har kuni nemis tilini o‘rganyapman.",
    vocab: [
      { de: "sich bewerben um + Akk.", uz: "biror o‘ringa ariza topshirmoq" },
      { de: "zuverlässig", uz: "ishonchli / mas’uliyatli" },
      { de: "die Geduld", uz: "sabr-toqat" },
      { de: "das Praktikum", uz: "ishlab chiqarish amaliyoti" },
    ],
    pronunciationTipUz:
      "«zuverlässig» so‘zida z = «ts» («tsu-fer-les-six»), «Geduld»da esa «u» qisqa va qat’iy talaffuz qilinadi.",
    grammarNotes: [
      {
        patternDe: "sich bewerben um eine Ausbildung",
        titleUz: "Fe’l boshqaruvi: sich bewerben um",
        explanationUz:
          "Ish yoki Ausbildung’ga ariza berishda «für» emas, rasmiy ravishda «sich bewerben um + Akkusativ» ishlatiladi.",
      },
      {
        patternDe: "damit ich Patienten besser verstehen kann",
        titleUz: "Maqsad ergash gapi: damit",
        explanationUz:
          "«damit» (...uchun) ishlatilganda fe’llar («verstehen kann») gap oxiriga tushadi va bu suhbatda B1 darajangizni ko‘rsatadi.",
      },
    ],
    lines: [
      {
        de: "Warum bewerben Sie sich um eine Ausbildung als Pflegefachkraft?",
        uz: "Nega hamshiralik bo‘yicha Ausbildung’ga ariza topshiryapsiz?",
      },
      {
        de: "Ich helfe Menschen sehr gern und arbeite zuverlässig im Team.",
        uz: "Men odamlarga yordam berishni juda yaxshi ko‘raman va jamoada mas’uliyat bilan ishlayman.",
      },
      {
        de: "Während meines Praktikums habe ich gemerkt, wie wichtig Geduld und klare Kommunikation sind.",
        uz: "Amaliyotim davomida sabr va aniq muloqot naqadar muhimligini angladim.",
      },
      {
        de: "Außerdem lerne ich jeden Tag Deutsch, damit ich Patienten noch besser verstehen kann.",
        uz: "Bundan tashqari, bemorlarni yanada yaxshiroq tushunish uchun har kuni nemis tilini o‘rganyapman.",
      },
    ],
    questions: [
      {
        id: "b1-ausb-q1",
        prompt_uz: "Nomzod qaysi yo‘nalish bo‘yicha Ausbildung’ga ariza bermoqda?",
        options: [
          "Dasturlash",
          "Hamshiralik / parvarish (Pflegefachkraft)",
          "Oshpazlik",
          "Avtomexanik",
        ],
        correct_answer: "Hamshiralik / parvarish (Pflegefachkraft)",
        explanation_uz:
          "«eine Ausbildung als Pflegefachkraft» — tibbiyot va parvarish mutaxassisligi.",
      },
      {
        id: "b1-ausb-q2",
        prompt_uz: "Amaliyot davomida nomzod nimani tushungan?",
        options: [
          "Faqat tez ishlash kerakligini",
          "Sabr va aniq muloqot muhimligini",
          "Jamoada ishlash shart emasligini",
          "Ish haqi kamligini",
        ],
        correct_answer: "Sabr va aniq muloqot muhimligini",
        explanation_uz:
          "«wie wichtig Geduld und klare Kommunikation sind» — sabr va aniq muloqotning ahamiyatini anglagan.",
      },
      {
        id: "b1-ausb-q3",
        prompt_uz: "Nima uchun u har kuni nemis tilini o‘rganmoqda?",
        options: [
          "Sayohat qilish uchun",
          "Bemorlarni yaxshiroq tushunish uchun",
          "Faqat test topshirish uchun",
          "Kitob yozish uchun",
        ],
        correct_answer: "Bemorlarni yaxshiroq tushunish uchun",
        explanation_uz:
          "«damit ich Patienten noch besser verstehen kann» — bemorlarni yanada yaxshiroq tushunish maqsadida.",
      },
    ],
  },
  {
    id: "hoeren-b2-krankenkasse",
    level: "B2",
    title_uz: "10. Shifokor, sug‘urta va kasallik varaqasi (Krankenkasse)",
    subtitle_uz: "B2 kundalik tizim · Tibbiy sug‘urta va ish beruvchi qoidalari",
    duration_label: "0:55",
    videos: [
      {
        youtubeId: "zSyQKznluA4",
        title_de:
          "Health Insurance in Germany | Krankenversicherung Tipps & Mistakes",
        source_label_uz: "Manba: Perfect Deutsch — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=zSyQKznluA4",
        link_label_uz: "YouTube’da ko‘rish →",
      },
      {
        youtubeId: "40Xxi4Y19KU",
        title_de: "An der Krankenkasse (Dialog)",
        source_label_uz: "Manba: American Deutsch — rasmiy YouTube kanali",
        course_url: "https://www.youtube.com/watch?v=40Xxi4Y19KU",
        link_label_uz: "YouTube’da ko‘rish →",
      },
    ],
    transcript_de:
      "Bitte bringen Sie zu jedem Arztbesuch Ihre elektronische Gesundheitskarte mit. Falls Sie wegen einer Erkrankung nicht arbeiten können, müssen Sie Ihren Arbeitgeber sofort informieren. Seit der Einführung der elektronischen Arbeitsunfähigkeitsbescheinigung übermittelt Ihre Krankenkasse die Krankmeldung direkt an das Unternehmen.",
    transcript_uz:
      "Har bir shifokor ko‘rigiga elektron tibbiy kartangizni olib keling. Agar kasallik tufayli ishlay olmasangiz, ish beruvchingizni darhol xabardor qilishingiz shart. Elektron mehnatga layoqatsizlik varaqasi (eAU) joriy etilganidan beri sug‘urta kompaniyangiz kasallik ma’lumotnomasini to‘g‘ridan-to‘g‘ri korxonaga yuboradi.",
    vocab: [
      { de: "die Gesundheitskarte", uz: "tibbiy sug‘urta kartasi" },
      { de: "die Krankenkasse", uz: "tibbiy sug‘urta tashkiloti" },
      { de: "die Krankmeldung", uz: "kasallik haqida xabarnoma" },
      { de: "übermitteln", uz: "uzatmoq / rasman yubormoq" },
    ],
    pronunciationTipUz:
      "«Arbeitsunfähigkeitsbescheinigung» so‘zini «Arbeits + unfähigkeits + bescheinigung» tarzida bo‘lib o‘qing — o‘pka nafasini birinchi bo‘g‘inda ushlab turing.",
    grammarNotes: [
      {
        patternDe: "Falls Sie ... nicht arbeiten können",
        titleUz: "Shart bog‘lovchisi: Falls",
        explanationUz:
          "«Falls» («agar mabodo») rasmiy qoidalarda «wenn»ga qaraganda aniqroq shartni bildiradi va fe’lni oxirga yuboradi.",
      },
      {
        patternDe: "Seit der Einführung (+ Genitiv)",
        titleUz: "Nominal uslub (B2 rasmiy til)",
        explanationUz:
          "«Seitdem man eingeführt hat» o‘rniga B2 darajada «Seit der Einführung der ...» kabi otlashgan uslub ko‘p uchraydi.",
      },
    ],
    lines: [
      {
        de: "Bitte bringen Sie zu jedem Arztbesuch Ihre elektronische Gesundheitskarte mit.",
        uz: "Har bir shifokor ko‘rigiga elektron tibbiy kartangizni olib keling.",
      },
      {
        de: "Falls Sie wegen einer Erkrankung nicht arbeiten können, müssen Sie Ihren Arbeitgeber sofort informieren.",
        uz: "Agar kasallik tufayli ishlay olmasangiz, ish beruvchingizni darhol xabardor qilishingiz shart.",
      },
      {
        de: "Seit der Einführung der elektronischen Arbeitsunfähigkeitsbescheinigung übermittelt Ihre Krankenkasse die Krankmeldung direkt an das Unternehmen.",
        uz: "Elektron kasallik varaqasi joriy etilganidan beri sug‘urta kompaniyangiz kasallik ma’lumotnomasini to‘g‘ridan-to‘g‘ri korxonaga yuboradi.",
      },
    ],
    questions: [
      {
        id: "b2-kk-q1",
        prompt_uz: "Shifokorga har safar o‘zi bilan nima olib borish kerak?",
        options: [
          "Faqat pasport nusxasi",
          "Elektron tibbiy sug‘urta kartasi",
          "Mehnat shartnomasi",
          "Naqd pul",
        ],
        correct_answer: "Elektron tibbiy sug‘urta kartasi",
        explanation_uz:
          "«Bitte bringen Sie zu jedem Arztbesuch Ihre elektronische Gesundheitskarte mit».",
      },
      {
        id: "b2-kk-q2",
        prompt_uz: "Kasal bo‘lib qolgan xodim birinchi navbatda nima qilishi kerak?",
        options: [
          "Hech kimga aytmasdan uyda qolish",
          "Ish beruvchini darhol xabardor qilish",
          "Hafta oxirigacha kutish",
          "Qog‘oz xat pochta orqali jo‘natish",
        ],
        correct_answer: "Ish beruvchini darhol xabardor qilish",
        explanation_uz:
          "«müssen Sie Ihren Arbeitgeber sofort informieren» — ish beruvchini darhol xabardor qilish shart.",
      },
      {
        id: "b2-kk-q3",
        prompt_uz: "Elektron kasallik ma’lumotnomasini korxonaga kim uzatadi?",
        options: [
          "Xodimning o‘zi pochta orqali",
          "Sug‘urta tashkiloti (Krankenkasse) elektron tarzda",
          "Shahar hokimiyati",
          "Dorixona",
        ],
        correct_answer: "Sug‘urta tashkiloti (Krankenkasse) elektron tarzda",
        explanation_uz:
          "«übermittelt Ihre Krankenkasse die Krankmeldung direkt an das Unternehmen» — sug‘urta kompaniyasi to‘g‘ridan-to‘g‘ri uzatadi.",
      },
    ],
  },
];
