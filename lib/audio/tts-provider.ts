import crypto from "node:crypto";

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

export function getActiveTtsProvider(): TtsProvider {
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
): Promise<TtsAudioResult> {
  const provider = getActiveTtsProvider();
  const cacheKey = buildTtsCacheKey(
    options.text,
    provider.id,
    options.speed ?? 0.9,
  );

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const bucket = process.env.LUMMEO_AUDIO_BUCKET ?? "audio-cache";

  if (
    supabaseUrl &&
    serviceKey &&
    !supabaseUrl.includes("example.supabase.co")
  ) {
    try {
      const cachedRes = await fetch(
        `${supabaseUrl}/storage/v1/object/public/${bucket}/${cacheKey}`,
        { signal: AbortSignal.timeout(4000) },
      );
      if (cachedRes.ok) {
        return {
          buffer: await cachedRes.arrayBuffer(),
          contentType: cachedRes.headers.get("content-type") ?? "audio/mpeg",
          provider: provider.id,
          cacheKey,
        };
      }
    } catch {
      // Cache miss or bucket not provisioned yet
    }
  }

  const generated = await provider.synthesize(options);

  if (
    supabaseUrl &&
    serviceKey &&
    !supabaseUrl.includes("example.supabase.co")
  ) {
    // Best-effort async upload to Supabase Storage so future requests hit cache
    void fetch(`${supabaseUrl}/storage/v1/object/${bucket}/${cacheKey}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${serviceKey}`,
        "Content-Type": generated.contentType,
        "x-upsert": "true",
      },
      body: generated.buffer,
    }).catch(() => undefined);
  }

  return generated;
}
