export type Voice = {
  id: string;
  language: string;
  gender: "FEMALE" | "MALE" | "NEUTRAL" | "UNKNOWN";
};
export type SpeechRequest = { text: string; voice: Voice };
export interface TtsProvider {
  readonly id: string;
  listVoices(): Promise<Voice[]>;
  synthesize(request: SpeechRequest): Promise<Uint8Array>;
}
export function speechText(word: {
  lemma: string;
  article: string | null;
  separable: boolean;
}): string {
  const lemma = word.separable
    ? word.lemma.replace(/(?<=\p{L})\|(?=\p{L})/gu, "")
    : word.lemma;
  return word.article ? `${word.article} ${lemma}` : lemma;
}
export function comparisonVoices(voices: readonly Voice[]): Voice[] {
  const german = voices
    .filter((v) => v.language === "de-DE")
    .sort((a, b) => a.id.localeCompare(b.id));
  const choices = [
    german.find((v) => v.id.includes("-Standard-") && v.gender === "FEMALE"),
    german.find((v) => v.id.includes("-Standard-") && v.gender === "MALE"),
    german.find((v) => v.id.includes("-Chirp3-HD-") && v.gender === "FEMALE") ??
      german.find((v) => v.id.includes("-Neural2-") && v.gender === "FEMALE"),
  ];
  const picked = [
    ...new Map(
      choices.filter((v): v is Voice => !!v).map((v) => [v.id, v]),
    ).values(),
  ];
  if (picked.length < 2)
    for (const voice of german) {
      if (!picked.some((v) => v.id === voice.id)) picked.push(voice);
      if (picked.length === 3) break;
    }
  return picked.slice(0, 3);
}
