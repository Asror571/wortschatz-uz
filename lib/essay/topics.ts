export interface EssayTopic {
  id: string;
  level: "A1" | "A2" | "B1" | "B2";
  taskType: "Task 1" | "Task 2";
  titleUz: string;
  promptDe: string;
  promptUz: string;
  minChars: number;
  targetMinWords: number;
  targetMaxWords: number;
  hintWords: string[];
  sampleAnswerDe: string;
}

export const ESSAY_TOPICS: EssayTopic[] = [
  {
    id: "a1-task1-vorstellen",
    level: "A1",
    taskType: "Task 1",
    titleUz: "O‘zingizni tanishtirish (E-Mail)",
    promptDe:
      "Schreiben Sie eine kurze E-Mail an einen neuen Sprachpartner: Wie heißen Sie, woher kommen Sie, wo wohnen Sie und warum lernen Sie Deutsch?",
    promptUz:
      "Yangi til hamkoringizga qisqa xat yozing: ismingiz, qayerdansiz, qayerda yashaysiz va nima uchun nemis tilini o‘rganyapsiz?",
    minChars: 20,
    targetMinWords: 30,
    targetMaxWords: 50,
    hintWords: [
      "Ich heiße",
      "Ich komme aus",
      "Ich wohne in",
      "Deutsch lernen",
      "Viele Grüße",
    ],
    sampleAnswerDe:
      "Hallo! Ich heiße Timur und ich komme aus Usbekistan. Ich wohne in Taschkent mit meiner Familie. Ich lerne jeden Tag Deutsch, weil ich in Deutschland studieren möchte. Viele Grüße, Timur.",
  },
  {
    id: "a1-task2-einladung",
    level: "A1",
    taskType: "Task 2",
    titleUz: "Tug‘ilgan kunga taklifnoma",
    promptDe:
      "Laden Sie Ihre Freundin Anna zu Ihrer Geburtstagsparty ein. Schreiben Sie: Wann ist die Party, wo findet sie statt und was soll Anna mitbringen?",
    promptUz:
      "Do‘stingiz Annani tug‘ilgan kuningizga taklif qiling: qachon, qayerda bo‘ladi va nima olib kelishi mumkin?",
    minChars: 20,
    targetMinWords: 30,
    targetMaxWords: 50,
    hintWords: [
      "Liebe Anna",
      "am Samstag",
      "um 18 Uhr",
      "bei mir zu Hause",
      "mitbringen",
    ],
    sampleAnswerDe:
      "Liebe Anna, ich lade dich zu meiner Geburtstagsparty ein. Die Party ist am Samstag um 18 Uhr bei mir zu Hause. Kannst du bitte etwas Musik mitbringen? Ich freue mich auf dich!",
  },
  {
    id: "a1-task1-familie",
    level: "A1",
    taskType: "Task 1",
    titleUz: "Oilangiz haqida xat",
    promptDe:
      "Schreiben Sie eine kurze E-Mail über Ihre Familie: Wie viele Personen sind in Ihrer Familie, wie heißen sie und was machen sie gern?",
    promptUz:
      "Oilangiz haqida qisqa xat yozing: oilangizda nechta kishi bor, ularning ismlari va nimani yaxshi ko‘rishlari haqida yozing.",
    minChars: 20,
    targetMinWords: 30,
    targetMaxWords: 50,
    hintWords: [
      "Meine Familie",
      "Mein Vater heißt",
      "Meine Mutter heißt",
      "Wir sind",
      "Wir mögen",
    ],
    sampleAnswerDe:
      "Hallo! Meine Familie ist klein. Wir sind vier Personen: mein Vater, meine Mutter, meine Schwester und ich. Mein Vater heißt Bobur und arbeitet als Lehrer. Wir mögen zusammen Fußball spielen. Viele Grüße, Madina.",
  },
  {
    id: "a2-task1-urlaub",
    level: "A2",
    taskType: "Task 1",
    titleUz: "Ta’til haqida xat",
    promptDe:
      "Schreiben Sie einem Freund über Ihren letzten Urlaub: Wohin sind Sie gefahren, wie war das Wetter und was haben Sie dort gemacht?",
    promptUz:
      "Do‘stingizga oxirgi ta’tilingiz haqida yozing: qayerga bordingiz, ob-havo qanday edi va nimalar qildingiz?",
    minChars: 20,
    targetMinWords: 50,
    targetMaxWords: 80,
    hintWords: [
      "letzten Sommer",
      "bin gefahren",
      "das Wetter war",
      "habe besucht",
      "es hat mir gefallen",
    ],
    sampleAnswerDe:
      "Hallo Lukas, letzten Sommer bin ich nach Samarkand gefahren. Das Wetter war sehr warm und sonnig. Ich habe viele alte Gebäude besucht und leckeres Essen gegessen. Der Urlaub hat mir sehr gut gefallen!",
  },
  {
    id: "a2-task2-termin",
    level: "A2",
    taskType: "Task 2",
    titleUz: "Uchrashuvni ko‘chirish",
    promptDe:
      "Sie können morgen nicht zum Deutschkurs kommen. Schreiben Sie Ihrer Lehrerin eine Nachricht: Entschuldigen Sie sich, nennen Sie den Grund und fragen Sie nach den Hausaufgaben.",
    promptUz:
      "Ertaga nemis tili darsiga kela olmaysiz. O‘qituvchingizga uzr so‘rab, sababini ayting va uy vazifasini so‘rang.",
    minChars: 20,
    targetMinWords: 50,
    targetMaxWords: 80,
    hintWords: [
      "Sehr geehrte Frau",
      "leider kann ich nicht",
      "weil ich",
      "Hausaufgaben",
      "Mit freundlichen Grüßen",
    ],
    sampleAnswerDe:
      "Sehr geehrte Frau Weber, leider kann ich morgen nicht zum Kurs kommen, weil ich einen wichtigen Arzttermin habe. Könnten Sie mir bitte die Hausaufgaben schicken? Vielen Dank und mit freundlichen Grüßen, Madina.",
  },
  {
    id: "a2-task2-hobby",
    level: "A2",
    taskType: "Task 2",
    titleUz: "Dam olish kuni rejasi — Hobbi",
    promptDe:
      "Ihr Freund fragt, was Sie am Wochenende gern machen. Schreiben Sie ihm eine Nachricht: Welches Hobby haben Sie, wie oft machen Sie es und mit wem?",
    promptUz:
      "Do‘stingiz dam olish kunlarida nima qilishni so‘rayapti. Unga xabar yozing: qanday hobbingiz bor, qancha tez-tez shug‘ullanasiz va kim bilan?",
    minChars: 20,
    targetMinWords: 50,
    targetMaxWords: 80,
    hintWords: [
      "Mein Hobby ist",
      "Ich spiele gern",
      "einmal pro Woche",
      "zusammen mit",
      "Lust",
    ],
    sampleAnswerDe:
      "Hallo Aziz, mein Hobby ist Fotografieren. Ich mache das zweimal pro Woche, meistens am Wochenende, und oft zusammen mit meiner Schwester. Letzten Samstag haben wir Fotos im Park gemacht. Hast du auch Lust, mal mitzukommen?",
  },
  {
    id: "b1-task1-homeoffice",
    level: "B1",
    taskType: "Task 1",
    titleUz: "Masofaviy ish (Homeoffice) — Fikr bildirish",
    promptDe:
      "In einem Internetforum wird über Homeoffice diskutiert. Schreiben Sie Ihre Meinung: Welche Vorteile und Nachteile hat Homeoffice und wie arbeiten Sie lieber?",
    promptUz:
      "Internet forumida masofaviy ish (Homeoffice) haqida fikringizni yozing: afzalliklari, kamchiliklari va siz qaysi usulni afzal ko‘rasiz?",
    minChars: 20,
    targetMinWords: 80,
    targetMaxWords: 120,
    hintWords: [
      "Meiner Meinung nach",
      "Einerseits",
      "andererseits",
      "spart man Zeit",
      "Zusammenfassend",
    ],
    sampleAnswerDe:
      "Meiner Meinung nach hat Homeoffice viele Vorteile. Einerseits spart man jeden Tag viel Zeit, weil man nicht zur Arbeit fahren muss. Andererseits fehlt manchmal der persönliche Kontakt zu den Kollegen. Ich arbeite am liebsten zweimal pro Woche im Büro und dreimal zu Hause. Zusammenfassend finde ich eine flexible Lösung am besten.",
  },
  {
    id: "b1-task2-beschwerde",
    level: "B1",
    taskType: "Task 2",
    titleUz: "Rasmiy murojaat / Taklif",
    promptDe:
      "In Ihrer Stadt gibt es zu wenige Fahrradwege. Schreiben Sie eine kurze Nachricht an das Rathaus und machen Sie konkrete Vorschläge.",
    promptUz:
      "Shahringizda velosiped yo‘laklari kam. Hokimiyatga qisqa rasmiy xat yozib, aniq takliflar bering.",
    minChars: 20,
    targetMinWords: 80,
    targetMaxWords: 120,
    hintWords: [
      "Sehr geehrte Damen und Herren",
      "ich möchte vorschlagen",
      "außerdem",
      "wäre es sinnvoll",
      "Mit freundlichen Grüßen",
    ],
    sampleAnswerDe:
      "Sehr geehrte Damen und Herren, ich fahre täglich mit dem Fahrrad zur Arbeit, aber leider gibt es in unserer Stadt zu wenige sichere Fahrradwege. Ich möchte vorschlagen, im Zentrum neue Radwege zu bauen. Außerdem wäre es sinnvoll, mehr Fahrradparkplätze am Bahnhof einzurichten. Mit freundlichen Grüßen, Jasur.",
  },
  {
    id: "b1-task2-wohnungssuche",
    level: "B1",
    taskType: "Task 2",
    titleUz: "Kvartira bo‘yicha so‘rov xati",
    promptDe:
      "Sie haben eine interessante Wohnungsanzeige im Internet gesehen. Schreiben Sie eine E-Mail an den Vermieter: Stellen Sie sich kurz vor und fragen Sie nach Besichtigungstermin, Miete und Nebenkosten.",
    promptUz:
      "Internetda qiziqarli uy-joy e'loni ko'rdingiz. Uy egasiga xat yozing: o'zingizni qisqa tanishtiring va ko'rish vaqti, ijara haqi va qo'shimcha xarajatlar haqida so'rang.",
    minChars: 20,
    targetMinWords: 80,
    targetMaxWords: 120,
    hintWords: [
      "Sehr geehrte/r",
      "ich interessiere mich für",
      "Wäre es möglich",
      "Nebenkosten",
      "Ich freue mich auf Ihre Antwort",
    ],
    sampleAnswerDe:
      "Sehr geehrte Frau Hoffmann, ich interessiere mich sehr für Ihre Wohnungsanzeige in der Marktstraße. Mein Name ist Aziz und ich suche seit zwei Monaten eine neue Wohnung für mich und meine Partnerin. Wäre es möglich, die Wohnung nächste Woche zu besichtigen? Außerdem würde ich gerne wissen, wie hoch die monatliche Miete inklusive Nebenkosten ist. Ich freue mich auf Ihre Antwort. Mit freundlichen Grüßen, Aziz.",
  },
  {
    id: "b2-task1-ki-bildung",
    level: "B2",
    taskType: "Task 1",
    titleUz: "Ta’limda raqamli texnologiyalar — Tahliliy fikr",
    promptDe:
      "Diskutieren Sie in einem Forumsbeitrag den Einsatz digitaler Lernplattformen im Sprachunterricht: Nennen Sie Chancen und Risiken und begründen Sie Ihren Standpunkt mit Beispielen.",
    promptUz:
      "Til o‘rganishda raqamli platformalarning o‘rni haqida tahliliy fikr yozing: imkoniyatlar, xavflar va o‘z nuqtayi nazaringizni misollar bilan asoslang.",
    minChars: 30,
    targetMinWords: 110,
    targetMaxWords: 160,
    hintWords: [
      "Einerseits",
      "andererseits",
      "Darüber hinaus",
      "Meines Erachtens",
      "Zusammenfassend lässt sich sagen",
    ],
    sampleAnswerDe:
      "Digitale Lernplattformen gewinnen im modernen Sprachunterricht immer mehr an Bedeutung. Einerseits ermöglichen sie flexibles und individuelles Lernen unabhängig vom Wohnort. Darüber hinaus erhalten Lernende sofortiges Feedback zu ihren Übungen. Andererseits besteht das Risiko, dass die mündliche Kommunikation in der Gruppe zu kurz kommt. Meines Erachtens ist eine Kombination aus digitalem Training und echten Gesprächen am effektivsten.",
  },
  {
    id: "b2-task2-verkehrsgebuehren",
    level: "B2",
    taskType: "Task 2",
    titleUz: "Transport tariflari oshishi — rasmiy shikoyat xati",
    promptDe:
      "Die Verkehrsbetriebe Ihrer Stadt haben die Fahrpreise stark erhöht. Schreiben Sie einen formellen Beschwerdebrief: Beschreiben Sie das Problem, erläutern Sie die Konsequenzen für die Bürger und schlagen Sie konkrete Alternativen vor.",
    promptUz:
      "Shahringizdagi transport kompaniyasi chipta narxlarini keskin oshirdi. Rasmiy shikoyat xati yozing: muammoni tasvirlang, bu fuqarolarga qanday ta’sir qilishini tushuntiring va aniq muqobil takliflar bering.",
    minChars: 30,
    targetMinWords: 110,
    targetMaxWords: 160,
    hintWords: [
      "Sehr geehrte Damen und Herren",
      "Ich wende mich an Sie",
      "Diese Erhöhung führt dazu, dass",
      "Aus diesem Grund schlage ich vor",
      "Mit freundlichen Grüßen",
    ],
    sampleAnswerDe:
      "Sehr geehrte Damen und Herren, ich wende mich an Sie, weil die Fahrpreise im öffentlichen Nahverkehr seit letztem Monat erheblich gestiegen sind. Diese Erhöhung führt dazu, dass viele Pendler, besonders Studierende und Rentner, finanziell stark belastet werden. Aus diesem Grund schlage ich vor, vergünstigte Monatstickets für einkommensschwache Gruppen einzuführen und die Preiserhöhung schrittweise statt sofort umzusetzen. Ich hoffe, dass Sie meine Vorschläge berücksichtigen. Mit freundlichen Grüßen, Dilnoza.",
  },
];

export function findEssayTopicById(id: string): EssayTopic | null {
  return ESSAY_TOPICS.find((t) => t.id === id) ?? null;
}
