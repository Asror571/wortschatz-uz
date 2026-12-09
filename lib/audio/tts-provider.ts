import crypto from "node:crypto";
import {
  elevenLabsConfig,
  elevenLabsSpeed,
  synthesizeElevenLabs,
  getElevenLabsDialogue,
  synthesizeElevenLabsDialogue,
} from "./providers/elevenlabs";

export type TtsProviderId = "openai" | "elevenlabs" | "google-translate";

export interface TtsSynthesisOptions {
  text: string;
  voice?: string;
  speed?: number;
  lang?: "de-DE";
}

export interface TtsAudioResult {
  buffer: ArrayBuffer;
  contentType: string;
  provider: TtsProviderId;
  cacheKey: string;
}

export interface TtsProvider {
  id: TtsProviderId;
  cacheKey?(options: TtsSynthesisOptions): string;
  synthesize(options: TtsSynthesisOptions): Promise<TtsAudioResult>;
}

export function buildTtsCacheKey(
  text: string,
  voice = "de-default",
  speed = 0.92,
): string {
  const hash = crypto
    .createHash("sha256")
    .update(`${voice}|${speed.toFixed(2)}|${text.trim()}`)
    .digest("hex")
    .slice(0, 24);
  return `tts/de/${hash}.mp3`;
}

export function getPublicTtsUrl(text: string): string {
  return `/api/tts?text=${encodeURIComponent(text.trim())}`;
}

class GoogleTranslateTtsProvider implements TtsProvider {
  id: TtsProviderId = "google-translate";

  async synthesize(options: TtsSynthesisOptions): Promise<TtsAudioResult> {
    const speed = options.speed ?? 0.9;
    const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=tw-ob&tl=de&ttsspeed=${speed}&q=${encodeURIComponent(
      options.text.trim(),
    )}`;
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      throw new Error(`Google TTS failed with status ${res.status}`);
    }
    return {
      buffer: await res.arrayBuffer(),
      contentType: "audio/mpeg",
      provider: this.id,
      cacheKey: buildTtsCacheKey(options.text, "google-de", speed),
    };
  }
}

class OpenAiTtsProvider implements TtsProvider {
  id: TtsProviderId = "openai";

  async synthesize(options: TtsSynthesisOptions): Promise<TtsAudioResult> {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("OPENAI_API_KEY is not configured");
    }
    const voice = options.voice ?? "alloy";
    const speed = options.speed ?? 0.92;
    const res = await fetch("https://api.openai.com/v1/audio/speech", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini-tts",
        voice,
        input: options.text.trim(),
        speed,
        response_format: "mp3",
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!res.ok) {
      throw new Error(`OpenAI TTS failed with status ${res.status}`);
    }
    return {
      buffer: await res.arrayBuffer(),
      contentType: "audio/mpeg",
      provider: this.id,
      cacheKey: buildTtsCacheKey(options.text, `openai-${voice}`, speed),
    };
  }
}

class ElevenLabsTtsProvider implements TtsProvider {
  readonly id = "elevenlabs";
  private readonly config = elevenLabsConfig();

  private dialogue(options: TtsSynthesisOptions) {
    return (options.speed ?? 0.95) === 0.95
      ? getElevenLabsDialogue(options.text.trim(), this.config.voiceId)
      : null;
  }

  cacheKey(options: TtsSynthesisOptions) {
    const dialogue = this.dialogue(options);
    if (dialogue) {
      return buildTtsCacheKey(
        options.text,
        JSON.stringify([
          this.id,
          "eleven_v3-dialogue",
          "mp3_44100_128",
          dialogue.map((turn) => turn.voice_id),
        ]),
        1,
      );
    }
    return buildTtsCacheKey(
      options.text,
      JSON.stringify([
        this.id,
        this.config.model,
        this.config.voiceId,
        "mp3_44100_128",
        "normalization-auto",
      ]),
      elevenLabsSpeed(options.speed ?? 0.95),
    );
  }

  async synthesize(options: TtsSynthesisOptions): Promise<TtsAudioResult> {
    const dialogue = this.dialogue(options);
    return {
      buffer: dialogue
        ? await synthesizeElevenLabsDialogue(this.config.apiKey, dialogue)
        : await synthesizeElevenLabs(
            this.config,
            options.text,
            options.speed ?? 0.95,
          ),
      contentType: "audio/mpeg",
      provider: this.id,
      cacheKey: this.cacheKey(options),
    };
  }
}

export function getActiveTtsProvider(): TtsProvider {
  if (process.env.LUMMEO_TTS_PROVIDER === "elevenlabs") {
    return new ElevenLabsTtsProvider();
  }
  if (
    process.env.OPENAI_API_KEY &&
    process.env.LUMMEO_TTS_PROVIDER === "openai"
  ) {
    return new OpenAiTtsProvider();
  }
  return new GoogleTranslateTtsProvider();
}

/**
 * Generates or fetches cached German audio from Supabase Storage (if configured),
 * falling back cleanly to the active TTS provider.
 */
export async function getOrGenerateGermanAudio(
  options: TtsSynthesisOptions,
  requireStorage = false,
): Promise<TtsAudioResult> {
  const provider = getActiveTtsProvider();
  const cacheKey =
    provider.cacheKey?.(options) ??
    buildTtsCacheKey(options.text, provider.id, options.speed ?? 0.9);

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.LUMMEO_AUDIO_BUCKET ?? "audio-cache";

  const storageConfigured =
    supabaseUrl && serviceKey && !supabaseUrl.includes("example.supabase.co");
  if (requireStorage && !storageConfigured) {
    throw new Error("Server-side Supabase configuration is required");
  }

  if (storageConfigured) {
    const cachedRes = await fetch(
      `${supabaseUrl}/storage/v1/object/${bucket}/${cacheKey}`,
      {
        headers: { Authorization: `Bearer ${serviceKey}`, apikey: serviceKey },
        signal: AbortSignal.timeout(4000),
      },
    ).catch(() => undefined);
    if (cachedRes?.ok) {
      const buffer = await cachedRes.arrayBuffer();
      if (buffer.byteLength) {
        return {
          buffer,
          contentType: cachedRes.headers.get("content-type") ?? "audio/mpeg",
          provider: provider.id,
          cacheKey,
        };
      }
    }
    if (requireStorage && cachedRes?.status !== 404) {
      throw new Error(
        `Audio cache lookup failed (${cachedRes?.status ?? "network error"})`,
      );
    }
  }

  let generated: TtsAudioResult;
  try {
    generated = await provider.synthesize(options);
  } catch (error) {
    if (provider.id !== "elevenlabs" || requireStorage) throw error;
    console.warn(
      "ElevenLabs audio unavailable",
      error instanceof Error ? error.message : "Unknown error",
    );
    return new GoogleTranslateTtsProvider().synthesize(options);
  }

  if (storageConfigured) {
    // Await the cache write before the serverless request ends.
    const upload = await fetch(
      `${supabaseUrl}/storage/v1/object/${bucket}/${cacheKey}`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceKey}`,
          apikey: serviceKey,
          "Content-Type": generated.contentType,
          "x-upsert": "true",
        },
        body: generated.buffer,
        signal: AbortSignal.timeout(5000),
      },
    ).catch(() => undefined);
    if (requireStorage && !upload?.ok) {
      throw new Error(
        `Audio cache upload failed (${upload?.status ?? "network error"})`,
      );
    }
  }

  return { ...generated, cacheKey };
}
