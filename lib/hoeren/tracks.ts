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
    transcript_de:
      "Es greift zu kurz, künstliche Intelligenz lediglich als Bedrohung für Arbeitsplätze zu betrachten. Vielmehr zieht die Forschung in Betracht, dass Routineaufgaben zunehmend automatisiert werden, während menschliche Urteilskraft und Empathie an Bedeutung gewinnen. Entscheidend ist daher eine kontinuierliche Weiterbildung der Beschäftigten.",
    transcript_uz:
      "Sun’iy intellektni faqat ish o‘rinlariga tahdid sifatida ko‘rish yuzaki yondashuvdir. Aksincha, tadqiqotlar shuni hisobga olmoqdaki, oddiy takrorlanuvchi vazifalar tobora avtomatlashtirilarkan, insonning baholash qobiliyati va empatiyasi yanada qadrli bo‘lib boradi. Shu bois hal qiluvchi omil — xodimlarning uzluksiz malaka oshirishidir.",
    vocab: [
      { de: "zu kurz greifen", uz: "masalaga yuzaki/tor yondashmoq" },
      { de: "in Betracht ziehen", uz: "e’tiborga olmoq (Funktionsverbgefüge)" },
      { de: "vielmehr", uz: "aksincha / balki" },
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
];
