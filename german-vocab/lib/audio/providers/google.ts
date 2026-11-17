import { z } from "zod";
import type { TtsProvider, Voice, SpeechRequest } from "../tts";
const catalogSchema = z.object({
  voices: z.array(
    z.object({
      name: z.string().regex(/^[A-Za-z]{2,3}-[A-Z]{2}-[A-Za-z0-9-]+$/),
      languageCodes: z.array(z.string()),
      ssmlGender: z
        .enum(["FEMALE", "MALE", "NEUTRAL", "SSML_VOICE_GENDER_UNSPECIFIED"])
        .optional(),
    }),
  ),
});
export class GoogleTtsProvider implements TtsProvider {
  readonly id = "google-cloud-tts";
  constructor(
    private readonly key: string,
    private readonly transport: typeof fetch = fetch,
  ) {
    if (key.length < 20)
      throw new Error("GOOGLE_CLOUD_TTS_API_KEY is missing or malformed");
  }
  private async request(path: string, body?: unknown): Promise<unknown> {
    const response = await this.transport(
      `https://texttospeech.googleapis.com/v1/${path}`,
      {
        method: body ? "POST" : "GET",
        headers: {
          "X-Goog-Api-Key": this.key,
          "Content-Type": "application/json",
        },
        body: body ? JSON.stringify(body) : undefined,
        signal: AbortSignal.timeout(60000),
      },
    );
    if (!response.ok) {
      const data: unknown = await response.json().catch(() => null);
      const parsed = z
        .object({ error: z.object({ message: z.string().optional() }) })
        .safeParse(data);
      const message = parsed.success
        ? (parsed.data.error.message ?? "request rejected")
        : "request rejected";
      throw new Error(
        `Google Cloud TTS ${response.status}: ${message.split(this.key).join("[redacted]")}`,
      );
    }
    return response.json();
  }
  async listVoices(): Promise<Voice[]> {
    const data = catalogSchema.parse(
      await this.request("voices?languageCode=de-DE"),
    );
    return data.voices
      .filter((v) => v.languageCodes.includes("de-DE"))
      .map((v) => ({
        id: v.name,
        language: "de-DE",
        gender:
          v.ssmlGender === "FEMALE" ||
          v.ssmlGender === "MALE" ||
          v.ssmlGender === "NEUTRAL"
            ? v.ssmlGender
            : "UNKNOWN",
      }));
  }
  async synthesize({ text, voice }: SpeechRequest): Promise<Uint8Array> {
    if (
      voice.language !== "de-DE" ||
      !voice.id.startsWith("de-DE-") ||
      !text.trim()
    )
      throw new Error("A German voice and nonempty source text are required");
    const body = {
      input: { text },
      voice: { languageCode: "de-DE", name: voice.id },
      audioConfig: { audioEncoding: "MP3", sampleRateHertz: 24000 },
    };
    const data = z
      .object({ audioContent: z.string().min(1) })
      .parse(await this.request("text:synthesize", body));
    const bytes = Buffer.from(data.audioContent, "base64");
    if (!bytes.length) throw new Error("Google returned empty audio");
    return new Uint8Array(bytes);
  }
}
