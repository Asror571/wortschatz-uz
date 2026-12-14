export interface ModuleMiniDrill {
  promptUz: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  explanationUz: string;
  audioDe: string;
}

export interface ColorCodedNoun {
  article: "der" | "die" | "das";
  noun: string;
  uz: string;
}

export interface InteractiveFehlerQuizItem {
  id: string;
  level: "A1" | "A2";
  checkpointLabel: string;
  quizPromptUz: string;
  options: [string, string, string];
  correctIndex: 0 | 1 | 2;
  wrongDe: string;
  correctDe: string;
  reasonUz: string;
}

export const A1_A2_COLOR_NOUNS: Record<string, ColorCodedNoun[]> = {
  "A1.1": [
    { article: "der", noun: "Familienname", uz: "familiya" },
    { article: "die", noun: "Adresse", uz: "manzil" },
    { article: "das", noun: "Hobby", uz: "hobbi / sevimli mashg‘ulot" },
  ],
  "A1.2": [
    { article: "der", noun: "Bruder", uz: "aka / uka" },
    { article: "die", noun: "Familie", uz: "oila" },
    { article: "das", noun: "Kind", uz: "bola" },
  ],
  "A1.3": [
    { article: "der", noun: "Beruf", uz: "kasb" },
    { article: "die", noun: "Firma", uz: "firma" },
    { article: "das", noun: "Büro", uz: "ofis" },
  ],
  "A1.4": [
    { article: "der", noun: "Termin", uz: "uchrashuv / qabul" },
    { article: "die", noun: "Uhrzeit", uz: "soat vaqti" },
    { article: "das", noun: "Datum", uz: "sana" },
  ],
  "A1.5": [
    { article: "der", noun: "Alltag", uz: "kundalik hayot" },
    { article: "die", noun: "Arbeit", uz: "ish" },
    { article: "das", noun: "Frühstück", uz: "nonushta" },
  ],
  "A1.6": [
    { article: "der", noun: "Salat", uz: "salat" },
    { article: "die", noun: "Speisekarte", uz: "menyu" },
    { article: "das", noun: "Mineralwasser", uz: "mineral suv" },
  ],
  "A1.7": [
    { article: "der", noun: "Preis", uz: "narx" },
    { article: "die", noun: "Jacke", uz: "kurtka" },
    { article: "das", noun: "Hemd", uz: "ko‘ylak" },
  ],
  "A1.8": [
    { article: "der", noun: "Balkon", uz: "balkon" },
    { article: "die", noun: "Wohnung", uz: "kvartira" },
    { article: "das", noun: "Zimmer", uz: "xona" },
  ],
  "A1.9": [
    { article: "der", noun: "Bahnhof", uz: "vokzal" },
    { article: "die", noun: "Haltestelle", uz: "bekat" },
    { article: "das", noun: "Rathaus", uz: "shahar hokimiyati" },
  ],
  "A1.10": [
    { article: "der", noun: "Sport", uz: "sport" },
    { article: "die", noun: "Musik", uz: "musiqa" },
    { article: "das", noun: "Kino", uz: "kinoteatr" },
  ],
  "A1.11": [
    { article: "der", noun: "Arzt", uz: "shifokor" },
    { article: "die", noun: "Tablette", uz: "tabletka / dori" },
    { article: "das", noun: "Fieber", uz: "isitma" },
  ],
  "A1.12": [
    { article: "der", noun: "Urlaub", uz: "ta’til" },
    { article: "die", noun: "Reise", uz: "sayohat" },
    { article: "das", noun: "Wetter", uz: "ob-havo" },
  ],
  "A1.R": [
    { article: "der", noun: "Brief", uz: "xat" },
    { article: "die", noun: "Prüfung", uz: "imtihon" },
    { article: "das", noun: "Formular", uz: "blank / anketa" },
  ],
  "A2.1": [
    { article: "der", noun: "Lebenslauf", uz: "rezyume / tarjimai hol" },
    { article: "die", noun: "Vergangenheit", uz: "o‘tmish" },
    { article: "das", noun: "Ereignis", uz: "voqea / hodisa" },
  ],
  "A2.2": [
    { article: "der", noun: "Mietvertrag", uz: "ijara shartnomasi" },
    { article: "die", noun: "Kaution", uz: "garov puli (kaution)" },
    { article: "das", noun: "Nachbarhaus", uz: "qo‘shni uy" },
  ],
  "A2.3": [
    { article: "der", noun: "Vertrag", uz: "shartnoma" },
    { article: "die", noun: "Bewerbung", uz: "ishga ariza" },
    { article: "das", noun: "Gehalt", uz: "maosh" },
  ],
  "A2.4": [
    { article: "der", noun: "Schlaf", uz: "uyqu" },
    { article: "die", noun: "Ernährung", uz: "ovqatlanish tartibi" },
    { article: "das", noun: "Training", uz: "mashg‘ulot" },
  ],
  "A2.5": [
    { article: "der", noun: "Mantel", uz: "palto" },
    { article: "die", noun: "Mode", uz: "moda" },
    { article: "das", noun: "Aussehen", uz: "tashqi ko‘rinish" },
  ],
  "A2.6": [
    { article: "der", noun: "Flug", uz: "parvoz" },
    { article: "die", noun: "Verspätung", uz: "kechikish" },
    { article: "das", noun: "Gepäck", uz: "yuk / bagaj" },
  ],
  "A2.7": [
    { article: "der", noun: "Müll", uz: "chiqindi" },
    { article: "die", noun: "Umwelt", uz: "atrof-muhit" },
    { article: "das", noun: "Klima", uz: "iqlim" },
  ],
  "A2.8": [
    { article: "der", noun: "Glückwunsch", uz: "tabrik" },
    { article: "die", noun: "Einladung", uz: "taklifnoma" },
    { article: "das", noun: "Geschenk", uz: "sovg‘a" },
  ],
  "A2.9": [
    { article: "der", noun: "Datenschutz", uz: "ma’lumotlar himoyasi" },
    { article: "die", noun: "Nachricht", uz: "xabar" },
    { article: "das", noun: "Passwort", uz: "parol" },
  ],
  "A2.10": [
    { article: "der", noun: "Abschluss", uz: "diplom / bitiruv" },
    { article: "die", noun: "Prüfung", uz: "imtihon" },
    { article: "das", noun: "Stipendium", uz: "stipendiya" },
  ],
  "A2.11": [
    { article: "der", noun: "Antrag", uz: "ariza / murojaat" },
    { article: "die", noun: "Anmeldung", uz: "ro‘yxatdan o‘tish" },
    { article: "das", noun: "Amt", uz: "rasmiy idora" },
  ],
  "A2.12": [
    { article: "der", noun: "Traum", uz: "orzu" },
    { article: "die", noun: "Zukunft", uz: "kelajak" },
    { article: "das", noun: "Ziel", uz: "maqsad" },
  ],
  "A2.R": [
    { article: "der", noun: "Wortschatz", uz: "lug‘at boyligi" },
    { article: "die", noun: "Vorbereitung", uz: "tayyorgarlik" },
    { article: "das", noun: "Zertifikat", uz: "sertifikat" },
  ],
};

export const A1_A2_MODULE_MINI_DRILLS: Record<string, ModuleMiniDrill> = {
  "A1.1": {
    promptUz: "«Men Toshkentda yashayman» jumlasida fe’l 2-o‘rinda bo‘lgan to‘g‘ri shaklni toping:",
    options: [
      "Ich in Taschkent wohne.",
      "Ich wohne in Taschkent.",
      "Wohne ich in Taschkent.",
    ],
    correctIndex: 1,
    explanationUz: "Darak gapda tuslangan fe’l («wohne») doimo 2-o‘rinda turadi.",
    audioDe: "Ich wohne in Taschkent.",
  },
  "A1.2": {
    promptUz: "«die Mutter» uchun to‘g‘ri egalik olmoshi qaysi?",
    options: ["mein Mutter", "meine Mutter", "meinen Mutter"],
    correctIndex: 1,
    explanationUz: "«die Mutter» ayol jinsida (feminin), Nominativda «meine» shaklini oladi.",
    audioDe: "Meine Mutter heißt Dilnoza.",
  },
  "A1.3": {
    promptUz: "Kasbni aytishda nemis tilida qaysi variant to‘g‘ri?",
    options: [
      "Ich bin eine Ärztin.",
      "Ich bin Ärztin.",
      "Ich habe Ärztin.",
    ],
    correctIndex: 1,
    explanationUz: "Kasb va millat «sein» bilan artiklsiz aytiladi: «Ich bin Ärztin».",
    audioDe: "Ich bin Ärztin von Beruf.",
  },
  "A1.4": {
    promptUz: "«Dushanba kuni soat 9:00 da» qanday yoziladi?",
    options: [
      "um Montag am neun Uhr",
      "am Montag um neun Uhr",
      "im Montag um neun Uhr",
    ],
    correctIndex: 1,
    explanationUz: "Hafta kunlari «am» (am Montag), soat esa «um» (um 9 Uhr) bilan keladi.",
    audioDe: "Der Kurs beginnt am Montag um neun Uhr.",
  },
  "A1.5": {
    promptUz: "«aufstehen» (turmoq) fe’li hozirgi zamonda qanday yoziladi?",
    options: [
      "Ich aufstehe um sieben Uhr.",
      "Ich stehe um sieben Uhr auf.",
      "Ich stehe auf um sieben Uhr.",
    ],
    correctIndex: 1,
    explanationUz: "Ajraluvchi fe’lning old qo‘shimchasi («auf») darak gap oxiriga tushadi.",
    audioDe: "Ich stehe um sieben Uhr auf.",
  },
  "A1.6": {
    promptUz: "«der Kaffee» — kafe buyurtmasida Akkusativ qanday bo‘ladi?",
    options: [
      "Ich hätte gern ein Kaffee.",
      "Ich hätte gern einen Kaffee.",
      "Ich hätte gern einem Kaffee.",
    ],
    correctIndex: 1,
    explanationUz: "«der» jinsidagi ot Akkusativda «einen / den» shakliga o‘tadi.",
    audioDe: "Ich hätte gern einen Kaffee, bitte.",
  },
  "A1.7": {
    promptUz: "«Die Jacke gefällt mir. Ich nehme ___ sofort.» (Akkusativ olmosh)",
    options: ["ihn", "sie", "es"],
    correctIndex: 1,
    explanationUz: "«die Jacke» ayol jinsida bo‘lgani uchun o‘rniga «sie» olmoshi ishlatiladi.",
    audioDe: "Die Jacke passt perfekt. Ich nehme sie.",
  },
  "A1.8": {
    promptUz: "«Wo steht das Bett?» — deraza yonida (das Fenster):",
    options: [
      "Das Bett steht neben das Fenster.",
      "Das Bett steht neben dem Fenster.",
      "Das Bett steht neben der Fenster.",
    ],
    correctIndex: 1,
    explanationUz: "«Wo?» (qayerda?) savoliga joylashuv predlogi Dativ talab qiladi: das → dem.",
    audioDe: "Das Bett steht neben dem Fenster.",
  },
  "A1.9": {
    promptUz: "«Men avtobusda boraman» (mit + Dativ, der Bus):",
    options: [
      "Ich fahre mit den Bus.",
      "Ich fahre mit der Bus.",
      "Ich fahre mit dem Bus.",
    ],
    correctIndex: 2,
    explanationUz: "«mit» har doim Dativ boshqaradi: «der Bus» → «mit dem Bus».",
    audioDe: "Ich fahre mit dem Bus zur Arbeit.",
  },
  "A1.10": {
    promptUz: "Modal fe’lli gapda so‘z tartibi qaysi?",
    options: [
      "Wir können spielen am Samstag Fußball.",
      "Wir können am Samstag Fußball spielen.",
      "Wir am Samstag können Fußball spielen.",
    ],
    correctIndex: 1,
    explanationUz: "Satzklammer: modal fe’l 2-o‘rinda («können»), asosiy fe’l oxirida («spielen»).",
    audioDe: "Wir können am Samstag Fußball spielen.",
  },
  "A1.11": {
    promptUz: "«Mening boshim og‘riyapti» iborasini tanlang:",
    options: [
      "Mein Kopf tut mir weh.",
      "Ich habe weh Kopf.",
      "Mein Kopf schmerzt mich auf.",
    ],
    correctIndex: 0,
    explanationUz: "«weh tun» fe’li Dativ oladi: «Mein Kopf tut mir weh» yoki «Ich habe Kopfschmerzen».",
    audioDe: "Mein Kopf tut mir weh.",
  },
  "A1.12": {
    promptUz: "«Biz Samarqandga bordik» (Perfekt + harakat fe’li fahren):",
    options: [
      "Wir haben nach Samarkand gefahren.",
      "Wir sind nach Samarkand gefahren.",
      "Wir werden nach Samarkand gefahren.",
    ],
    correctIndex: 1,
    explanationUz: "Joy o‘zgartirish/harakat fe’llari (fahren, gehen) Perfektda «sein» bilan keladi.",
    audioDe: "Wir sind nach Samarkand gefahren.",
  },
  "A1.R": {
    promptUz: "Start Deutsch 1 yozma xatida rasmiy murojaatda qaysi shakl to‘g‘ri?",
    options: [
      "Liebe Herr Müller,",
      "Sehr geehrte Damen und Herren,",
      "Hallo Firma,",
    ],
    correctIndex: 1,
    explanationUz: "Notanish tashkilot yoki idoraga rasmiy xat «Sehr geehrte Damen und Herren,» deb boshlanadi.",
    audioDe: "Sehr geehrte Damen und Herren, ich habe eine Frage.",
  },
  "A2.1": {
    promptUz: "«2020-yilda Germaniyaga ko‘chib o‘tdik» (umziehen Perfektda):",
    options: [
      "2020 haben wir nach Deutschland umgezogen.",
      "2020 sind wir nach Deutschland umgezogen.",
      "2020 sind wir nach Deutschland geumzogen.",
    ],
    correctIndex: 1,
    explanationUz: "«umziehen» ajraluvchi harakat fe’li bo‘lgani uchun «sein» + «umgezogen» bo‘ladi.",
    audioDe: "2020 sind wir nach Deutschland umgezogen.",
  },
  "A2.2": {
    promptUz: "«Men lampani stol ustiga qo‘yyapman» (Wohin? → Akkusativ):",
    options: [
      "Ich stelle die Lampe auf den Tisch.",
      "Ich stelle die Lampe auf dem Tisch.",
      "Ich stehe die Lampe auf den Tisch.",
    ],
    correctIndex: 0,
    explanationUz: "Harakat yo‘nalishi (stellen + Wohin?) Akkusativ oladi: auf den Tisch.",
    audioDe: "Ich stelle die Lampe auf den Tisch.",
  },
  "A2.3": {
    promptUz: "Bilvosita savol («ob»): to‘g‘ri gapni tanlang:",
    options: [
      "Ich frage, ob bekomme ich einen Vertrag.",
      "Ich frage, ob ich einen Vertrag bekomme.",
      "Ich frage, dass ich einen Vertrag bekomme?",
    ],
    correctIndex: 1,
    explanationUz: "«ob» ergash gap boshida keladi va tuslangan fe’l («bekomme») oxiriga tushadi.",
    audioDe: "Ich frage, ob ich einen Vertrag bekomme.",
  },
  "A2.4": {
    promptUz: "«Men o‘zimni yaxshi his qilyapman» (qaytim fe’l sich fühlen):",
    options: [
      "Ich fühle mir heute gut.",
      "Ich fühle mich heute gut.",
      "Ich fühle sich heute gut.",
    ],
    correctIndex: 1,
    explanationUz: "«ich» uchun qaytim olmosh Akkusativda «mich» bo‘ladi: Ich fühle mich gut.",
    audioDe: "Ich fühle mich heute sehr gut.",
  },
  "A2.5": {
    promptUz: "«Bu menga yangi palto» (noaniq artikl + der Mantel, Nominativ):",
    options: [
      "Das ist ein neuer Mantel.",
      "Das ist ein neue Mantel.",
      "Das ist einen neuen Mantel.",
    ],
    correctIndex: 0,
    explanationUz: "«ein» artikli jins ko‘rsatkichisiz bo‘lgani uchun sifat «-er» qo‘shimchasini oladi: ein neuer Mantel.",
    audioDe: "Das ist ein neuer Mantel.",
  },
  "A2.6": {
    promptUz: "«obwohl» bog‘lovchisi bilan to‘g‘ri gapni toping:",
    options: [
      "Obwohl es regnet, gehen wir spazieren.",
      "Obwohl es regnet, wir gehen spazieren.",
      "Obwohl regnet es, gehen wir spazieren.",
    ],
    correctIndex: 0,
    explanationUz: "«Obwohl» gap boshida kelsa: ergash gapda fe’l oxirida, asosiy gap esa darhol fe’l («gehen») bilan boshlanadi!",
    audioDe: "Obwohl es regnet, gehen wir spazieren.",
  },
  "A2.7": {
    promptUz: "«Mening fikrimcha, ekologiya muhim» — to‘g‘ri so‘z tartibi:",
    options: [
      "Meiner Meinung nach, Umweltschutz ist wichtig.",
      "Meiner Meinung nach ist Umweltschutz wichtig.",
      "Meiner Meinung nach wichtig ist Umweltschutz.",
    ],
    correctIndex: 1,
    explanationUz: "«Meiner Meinung nach» 1-bo‘lak sanaladi va undan keyin darhol fe’l («ist») keladi (vergulsiz!).",
    audioDe: "Meiner Meinung nach ist Umweltschutz sehr wichtig.",
  },
  "A2.8": {
    promptUz: "«Bolaligimda (o‘tmishda bir davr) ko‘p kitob o‘qirdim»:",
    options: [
      "Wenn ich ein Kind war, habe ich viel gelesen.",
      "Als ich ein Kind war, habe ich viel gelesen.",
      "Wann ich ein Kind war, habe ich viel gelesen.",
    ],
    correctIndex: 1,
    explanationUz: "O‘tmishdagi bir martalik voqea yoki davr («bolaligimda») uchun «als» ishlatiladi.",
    audioDe: "Als ich ein Kind war, habe ich viel gelesen.",
  },
  "A2.9": {
    promptUz: "«Nimadan jahling chiqyapti?» savoli nemischada qanday tuziladi?",
    options: [
      "Über was ärgerst du dich? / Worüber ärgerst du dich?",
      "Wofür ärgerst du dich?",
      "Darüber ärgerst du dich?",
    ],
    correctIndex: 0,
    explanationUz: "«sich ärgern über» + savol = «Worüber ärgerst du dich?» (wo + r + über).",
    audioDe: "Worüber ärgerst du dich so oft?",
  },
  "A2.10": {
    promptUz: "Ikki gapda ham ega bitta («ich») bo‘lsa, maqsad qanday aytiladi?",
    options: [
      "Ich lerne Deutsch, um in Berlin zu studieren.",
      "Ich lerne Deutsch, damit in Berlin zu studieren.",
      "Ich lerne Deutsch, um ich in Berlin studiere.",
    ],
    correctIndex: 0,
    explanationUz: "Ega bir xil bo‘lganda «um … zu + Infinitiv» ishlatiladi (har xil ega bo‘lsa «damit»).",
    audioDe: "Ich lerne Deutsch, um in Berlin zu studieren.",
  },
  "A2.11": {
    promptUz: "Idorada rasmiy va muloyim iltimosni tanlang:",
    options: [
      "Geben Sie mir das Formular!",
      "Könnten Sie mir bitte das Formular geben?",
      "Sie müssen mir das Formular geben?",
    ],
    correctIndex: 1,
    explanationUz: "Konjunktiv II («Könnten Sie …? / Würden Sie …?») rasmiy murojaatda eng madaniyatli shakl.",
    audioDe: "Könnten Sie mir bitte das Formular geben?",
  },
  "A2.12": {
    promptUz: "«Agar ko‘proq vaqtim bo‘lganda edi, ko‘proq sayohat qilardim»:",
    options: [
      "Wenn ich mehr Zeit hätte, würde ich mehr reisen.",
      "Wenn ich mehr Zeit habe, würde ich mehr reisen.",
      "Wenn ich mehr Zeit hätte, ich würde mehr reisen.",
    ],
    correctIndex: 0,
    explanationUz: "Shartli orzu gapida «hätte» + verguldan keyin darhol «würde» (2-o‘rinda) keladi.",
    audioDe: "Wenn ich mehr Zeit hätte, würde ich mehr reisen.",
  },
  "A2.R": {
    promptUz: "Goethe A2 imtihonida ikki kishilik rejalashtirishda qaysi ibora eng tabiiy?",
    options: [
      "Ich sage dir, wir gehen morgen.",
      "Was hältst du davon, wenn wir am Samstag um 15 Uhr gehen?",
      "Gehst du mit mir oder nein?",
    ],
    correctIndex: 1,
    explanationUz: "A2 Sprechen (Teil 3 — etwas gemeinsam planen) qismida taklif bildirish va sherik fikrini so‘rash yuqori baholanadi.",
    audioDe: "Was hältst du davon, wenn wir uns am Samstag treffen?",
  },
};

export const CEFR_FEHLERANALYSE_QUIZ: InteractiveFehlerQuizItem[] = [
  {
    id: "a1-feh-1",
    level: "A1",
    checkpointLabel: "A1.1–A1.3 tahlili",
    quizPromptUz: "Kasb va «yo‘q» inkori to‘g‘ri ishlatilgan qatorni toping:",
    options: [
      "Ich bin ein Ingenieur und habe nicht Auto.",
      "Ich bin Ingenieur und habe kein Auto.",
      "Ich bin Ingenieur und wohne keine Auto.",
    ],
    correctIndex: 1,
    wrongDe: "«Ich bin ein Ingenieur.» / «Ich habe nicht Auto.»",
    correctDe: "Ich bin Ingenieur und habe kein Auto.",
    reasonUz: "Kasb aytilganda «ein» qo‘yilmaydi; artiklsiz/noaniq ot «kein» bilan inkor qilinadi.",
  },
  {
    id: "a1-feh-2",
    level: "A1",
    checkpointLabel: "A1.4–A1.6 tahlili",
    quizPromptUz: "Ajraluvchi fe’l va Akkusativ to‘g‘ri berilgan variant:",
    options: [
      "Ich aufstehe um 7 Uhr und trinke ein Kaffee.",
      "Ich stehe um 7 Uhr auf und trinke einen Kaffee.",
      "Ich stehe auf um 7 Uhr und trinke einen Kaffee.",
    ],
    correctIndex: 1,
    wrongDe: "«Ich aufstehe um 7 Uhr.» / «Ich trinke ein Kaffee.»",
    correctDe: "Ich stehe um 7 Uhr auf und trinke einen Kaffee.",
    reasonUz: "«aufstehen» da «auf» gap oxiriga tushadi; «der Kaffee» Akkusativda «einen» bo‘ladi.",
  },
  {
    id: "a1-feh-3",
    level: "A1",
    checkpointLabel: "A1.7–A1.9 tahlili",
    quizPromptUz: "Transport predlogi «mit» bilan to‘g‘ri Dativ shakli (die U-Bahn):",
    options: [
      "Ich fahre mit die U-Bahn nach Hause.",
      "Ich fahre mit der U-Bahn nach Hause.",
      "Ich fahre mit dem U-Bahn nach Hause.",
    ],
    correctIndex: 1,
    wrongDe: "«Ich fahre mit die U-Bahn nach Hause.»",
    correctDe: "Ich fahre mit der U-Bahn nach Hause.",
    reasonUz: "«mit» har doim Dativ boshqaradi: ayol jinsidagi «die U-Bahn» Dativda «der U-Bahn» ga aylanadi.",
  },
  {
    id: "a1-feh-4",
    level: "A1",
    checkpointLabel: "A1.10–A1.12 tahlili",
    quizPromptUz: "Modal fe’l va harakat Perfekti to‘g‘ri yozilgan variant:",
    options: [
      "Wir wollen nach Berlin fahren und wir sind schon einmal dorthin geflogen.",
      "Wir wollen fahren nach Berlin und wir haben dorthin geflogen.",
      "Wir wollen nach Berlin fahren und wir haben nach Berlin geflogen.",
    ],
    correctIndex: 0,
    wrongDe: "«Wir wollen fahren nach Berlin.» / «Wir haben geflogen.»",
    correctDe: "Wir wollen nach Berlin fahren und wir sind schon einmal dorthin geflogen.",
    reasonUz: "Modal fe’lda asosiy fe’l oxirida turadi; «fliegen» harakat fe’li Perfektda «sein» bilan tuslanadi.",
  },
  {
    id: "a1-feh-5",
    level: "A1",
    checkpointLabel: "A1.R tekshiruvi",
    quizPromptUz: "Start Deutsch 1 uchun V2 (fe’l 2-o‘rinda) vaqt bilan to‘g‘ri gap:",
    options: [
      "Am Wochenende ich besuche meine Großeltern.",
      "Am Wochenende besuche ich meine Großeltern.",
      "Am Wochenende meine Großeltern besuche ich.",
    ],
    correctIndex: 1,
    wrongDe: "«Am Wochenende ich besuche meine Großeltern.»",
    correctDe: "Am Wochenende besuche ich meine Großeltern.",
    reasonUz: "Gap vaqt («Am Wochenende») bilan boshlansa, 2-o‘rinda albatta fe’l («besuche») keladi, ega undan keyin o‘tadi!",
  },
  {
    id: "a2-feh-1",
    level: "A2",
    checkpointLabel: "A2.1–A2.3 tahlili",
    quizPromptUz: "«weil» ergash gapida to‘g‘ri fe’l o‘rnini toping:",
    options: [
      "Ich lerne Deutsch, weil ich brauche es für die Arbeit.",
      "Ich lerne Deutsch, weil ich es für die Arbeit brauche.",
      "Ich lerne Deutsch, weil brauche ich es für die Arbeit.",
    ],
    correctIndex: 1,
    wrongDe: "«Ich lerne Deutsch, weil ich brauche es für die Arbeit.»",
    correctDe: "Ich lerne Deutsch, weil ich es für die Arbeit brauche.",
    reasonUz: "«weil» ergash gap bog‘lovchisi: tuslangan fe’l («brauche») verguldan keyingi gapning oxiriga tushadi.",
  },
  {
    id: "a2-feh-2",
    level: "A2",
    checkpointLabel: "A2.4–A2.6 tahlili",
    quizPromptUz: "Wechselpräposition («Wohin?») va fe’l predlogi («warten auf»):",
    options: [
      "Ich lege das Buch auf den Tisch und warte auf den Bus.",
      "Ich lege das Buch auf dem Tisch und warte für den Bus.",
      "Ich liege das Buch auf den Tisch und warte den Bus.",
    ],
    correctIndex: 0,
    wrongDe: "«Ich lege das Buch auf dem Tisch.» / «Ich warte für den Bus.»",
    correctDe: "Ich lege das Buch auf den Tisch und warte auf den Bus.",
    reasonUz: "«legen» harakat (Wohin?) = Akkusativ («auf den Tisch»); «kutmoq» esa «warten auf + Akk.» bilan keladi.",
  },
  {
    id: "a2-feh-3",
    level: "A2",
    checkpointLabel: "A2.7–A2.9 tahlili",
    quizPromptUz: "O‘tmishdagi bir martalik voqea («als») va «sich interessieren für»:",
    options: [
      "Wenn ich 2019 in Berlin war, interessierte ich mich über Architektur.",
      "Als ich 2019 in Berlin war, habe ich mich für Architektur interessiert.",
      "Wann ich 2019 in Berlin war, habe ich für Architektur interessiert.",
    ],
    correctIndex: 1,
    wrongDe: "«Wenn ich 2019 in Berlin war, interessierte ich über...»",
    correctDe: "Als ich 2019 in Berlin war, habe ich mich für Architektur interessiert.",
    reasonUz: "O‘tmishdagi aniq bir vaqt («2019») uchun «als», qiziqish uchun esa «sich interessieren für» ishlatiladi.",
  },
  {
    id: "a2-feh-4",
    level: "A2",
    checkpointLabel: "A2.10–A2.11 tahlili",
    quizPromptUz: "Maqsad gapida har xil ega («o‘qituvchi + o‘quvchilar») bo‘lganda:",
    options: [
      "Der Lehrer spricht langsam, um die Schüler alles verstehen.",
      "Der Lehrer spricht langsam, damit die Schüler alles verstehen.",
      "Der Lehrer spricht langsam, damit die Schüler alles zu verstehen.",
    ],
    correctIndex: 1,
    wrongDe: "«Der Lehrer spricht langsam, um die Schüler verstehen.»",
    correctDe: "Der Lehrer spricht langsam, damit die Schüler alles verstehen.",
    reasonUz: "Asosiy gap va ergash gapda egalar har xil bo‘lsa, «um…zu» emas «damit» + to‘liq gap ishlatiladi.",
  },
  {
    id: "a2-feh-5",
    level: "A2",
    checkpointLabel: "A2.12–A2.R tahlili",
    quizPromptUz: "Konjunktiv II shartli gapida to‘g‘ri variant:",
    options: [
      "Wenn ich mehr Zeit haben würde, ich würde mehr lesen.",
      "Wenn ich mehr Zeit hätte, würde ich mehr lesen.",
      "Wenn ich mehr Zeit hatte, würde ich mehr lesen.",
    ],
    correctIndex: 1,
    wrongDe: "«Wenn ich mehr Zeit haben würde, ich würde mehr lesen.»",
    correctDe: "Wenn ich mehr Zeit hätte, würde ich mehr lesen.",
    reasonUz: "«haben» ning Konjunktiv II shakli «hätte»; verguldan keyin asosiy gap darhol fe’l («würde») bilan boshlanadi.",
  },
];
