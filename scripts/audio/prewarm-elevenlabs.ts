import { A0_FINAL_CHECK_QUESTIONS, A0_UNITS } from "../../lib/a0/curriculum";
import { A0_ALPHABET, A0_GENTLE_LESSONS } from "../../lib/a0/phase6-curriculum";
import { getAllCefrTestSets, PLACEMENT_POOL } from "../../lib/cefr-tests/bank";
import { HOEREN_TRACKS } from "../../lib/hoeren/tracks";
import { ALL_MOCK_OBJECTIVE_QUESTIONS } from "../../lib/tests/mock-exam-bank";
import { getOrGenerateGermanAudio } from "../../lib/audio/tts-provider";

const a0Lessons = A0_UNITS.flatMap((unit) => unit.lessons);
const mock = ALL_MOCK_OBJECTIVE_QUESTIONS;
const sections = {
  hoeren: [
    ...HOEREN_TRACKS.map((track) => track.transcript_de),
    ...getAllCefrTestSets().flatMap((set) =>
      set.hoeren.map((item) => item.audioText),
    ),
    ...PLACEMENT_POOL.map((item) => item.audioText),
    ...mock.map((item) => item.audioTextDe),
  ],
  lesen: mock.map((item) => item.passageDe),
  a0: [
    ...A0_ALPHABET.map((letter) => letter.exampleDe),
    ...A0_GENTLE_LESSONS.flatMap((lesson) =>
      lesson.words.map((word) =>
        [word.article, word.lemma].filter(Boolean).join(" "),
      ),
    ),
    ...a0Lessons.flatMap((lesson) => [
      ...lesson.items.flatMap((item) => [
        item.german,
        ...(item.examples ?? []).map((example) => example.de),
      ]),
      ...lesson.exercises.map((exercise) => exercise.audioText),
    ]),
    ...A0_FINAL_CHECK_QUESTIONS.map((exercise) => exercise.audioText),
  ],
};

async function main() {
  const section = process.argv
    .find((argument) => argument.startsWith("--section="))
    ?.slice(10);
  const selected = Object.entries(sections).filter(
    ([name]) => !section || name === section,
  );
  if (!selected.length)
    throw new Error("Expected --section=hoeren, lesen or a0");
  const texts = selected.flatMap(([, items]) =>
    items.flatMap((text) => (text?.trim() ? [text.trim()] : [])),
  );
  const unique = [...new Set(texts)];
  const eligible = unique.filter((text) => text.length <= 600);
  console.log(
    JSON.stringify({
      sections: selected.map(([name]) => name),
      references: texts.length,
      uniqueTexts: unique.length,
      overRouteLimit: unique.length - eligible.length,
      maximumBillableCharactersBeforeCache: eligible.reduce(
        (sum, text) => sum + [...text].length,
        0,
      ),
    }),
  );
  if (process.argv.includes("--dry-run")) return;
  if (process.env.LUMMEO_TTS_PROVIDER !== "elevenlabs")
    throw new Error("Set LUMMEO_TTS_PROVIDER=elevenlabs");
  for (const [index, text] of eligible.entries()) {
    const audio = await getOrGenerateGermanAudio({ text, speed: 0.95 }, true);
    console.log(`${index + 1}/${eligible.length}: ${audio.cacheKey}`);
  }
  if (eligible.length !== unique.length)
    throw new Error("Some audio exceeds the current TTS route limit");
}

main().catch((error: unknown) => {
  console.error(
    error instanceof Error ? error.message : "Audio prewarm failed",
  );
  process.exitCode = 1;
});
