import { afterEach, it, expect, vi } from "vitest";
import { GoogleTtsProvider } from "../lib/audio/providers/google";
import { speechText, comparisonVoices, type Voice } from "../lib/audio/tts";
import {
  audioSource,
  preloadNextAudio,
  clearAudioCache,
} from "../lib/audio/client-cache";
import source from "./fixtures/lesson1.json";
import { wordSchema } from "../lib/learning/schema";
const secret = "test-google-key-that-is-not-a-real-secret";
afterEach(() => {
  clearAudioCache();
  vi.unstubAllGlobals();
});
it("keeps articles and removes only the source separability marker for speech", () => {
  expect(speechText({ lemma: "Tisch", article: "der", separable: false })).toBe(
    "der Tisch",
  );
  expect(
    speechText({ lemma: "ab|holen", article: null, separable: true }),
  ).toBe("abholen");
  expect(speechText({ lemma: "a | b", article: null, separable: false })).toBe(
    "a | b",
  );
});
it("discovers current German voice names instead of relying on retired aliases", async () => {
  const fetcher = vi.fn(
    async () =>
      new Response(
        JSON.stringify({
          voices: [
            {
              name: "de-DE-Standard-G",
              languageCodes: ["de-DE"],
              ssmlGender: "FEMALE",
            },
            {
              name: "en-US-Standard-A",
              languageCodes: ["en-US"],
              ssmlGender: "MALE",
            },
          ],
        }),
        { headers: { "Content-Type": "application/json" } },
      ),
  );
  const provider = new GoogleTtsProvider(secret, fetcher);
  expect(await provider.listVoices()).toEqual([
    { id: "de-DE-Standard-G", language: "de-DE", gender: "FEMALE" },
  ]);
  expect(fetcher.mock.calls).toHaveLength(1);
});
it("sends the key in a header, speaks exact input text and decodes MP3", async () => {
  const fetcher = vi.fn(async (...args: Parameters<typeof fetch>) => {
    expect(String(args[0])).toContain("/text:synthesize");
    expect(args[1]?.method).toBe("POST");
    return new Response(
      JSON.stringify({
        audioContent: Buffer.from([1, 2, 3]).toString("base64"),
      }),
    );
  });
  const voice: Voice = {
    id: "de-DE-Standard-G",
    language: "de-DE",
    gender: "FEMALE",
  };
  expect(
    await new GoogleTtsProvider(secret, fetcher).synthesize({
      text: "der Tisch",
      voice,
    }),
  ).toEqual(new Uint8Array([1, 2, 3]));
  const [url, init] = fetcher.mock.calls[0];
  expect(String(url)).not.toContain(secret);
  expect(init?.headers).toHaveProperty("X-Goog-Api-Key", secret);
  expect(JSON.parse(String(init?.body)).input.text).toBe("der Tisch");
});
it("redacts a reflected API key from errors", async () => {
  const fetcher = vi.fn(
    async () =>
      new Response(
        JSON.stringify({ error: { message: `Bad key ${secret}` } }),
        { status: 403 },
      ),
  );
  try {
    await new GoogleTtsProvider(secret, fetcher).listVoices();
    throw new Error("expected rejection");
  } catch (error) {
    expect(String(error)).toContain("[redacted]");
    expect(String(error)).not.toContain(secret);
  }
});
it("compares multiple available voices without choosing production configuration", () => {
  const voices: Voice[] = [
    { id: "de-DE-Standard-G", language: "de-DE", gender: "FEMALE" },
    { id: "de-DE-Standard-H", language: "de-DE", gender: "MALE" },
    { id: "de-DE-Chirp3-HD-Kore", language: "de-DE", gender: "FEMALE" },
  ];
  expect(comparisonVoices(voices)).toEqual([voices[0], voices[1], voices[2]]);
  expect(comparisonVoices([])).toEqual([]);
});
it("deduplicates audio fetches and caches a fetched clip", async () => {
  const fetcher = vi.fn(async (input: RequestInfo | URL) =>
    String(input).startsWith("/api/")
      ? new Response(JSON.stringify({ url: "https://audio.test/word.mp3" }))
      : new Response(new Uint8Array([1, 2, 3]), {
          headers: { "Content-Type": "audio/mpeg" },
        }),
  );
  vi.stubGlobal("fetch", fetcher);
  const word = { ...wordSchema.parse(source[0]), audio_word_url: "test.mp3" };
  const [first, second] = await Promise.all([
    audioSource(word),
    audioSource(word),
  ]);
  expect(first).toBe(second);
  expect(await audioSource(word)).toBe(first);
  expect(fetcher).toHaveBeenCalledTimes(2);
});
it("preloads at most the next five files and never calls TTS at learner runtime", async () => {
  const urls: string[] = [];
  const fetcher = vi.fn(async (input: RequestInfo | URL) => {
    urls.push(String(input));
    return String(input).startsWith("/api/")
      ? new Response(
          JSON.stringify({ url: `https://audio.test/${urls.length}.mp3` }),
        )
      : new Response(new Uint8Array([1, 2, 3]), {
          headers: { "Content-Type": "audio/mpeg" },
        });
  });
  vi.stubGlobal("fetch", fetcher);
  await preloadNextAudio(
    source.slice(0, 6).map((item) => ({
      ...wordSchema.parse(item),
      audio_word_url: "test.mp3",
    })),
  );
  expect(urls.filter((url) => url.startsWith("/api/learn/audio"))).toHaveLength(
    5,
  );
  expect(urls.some((url) => url.includes("googleapis.com"))).toBe(false);
});
