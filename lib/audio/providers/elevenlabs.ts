export function elevenLabsConfig() {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_GERMAN_VOICE_ID;
  if (!apiKey || !voiceId) {
    throw new Error("ElevenLabs requires an API key and a German voice ID");
  }
  return {
    apiKey,
    voiceId,
    model: process.env.ELEVENLABS_MODEL_ID || "eleven_multilingual_v2",
  };
}

export function elevenLabsSpeed(speed: number) {
  return Math.min(1.2, Math.max(0.7, speed));
}

const dialogueTexts = new Set([
  "Guten Tag! Ich möchte bitte ein Kilo Äpfel und zwei Flaschen Mineralwasser. Was kostet das zusammen? — Das macht vier Euro fünfzig.",
  "Guten Tag! Ich möchte meine neue Adresse im Bürgeramt anmelden. — Gerne, haben Sie die Wohnungsgeberbestätigung von Ihrem Vermieter dabei? Ohne dieses Papier geht es leider nicht.",
]);

export function getElevenLabsDialogue(text: string, voiceId: string) {
  if (!dialogueTexts.has(text)) return null;
  const secondVoice = process.env.ELEVENLABS_DIALOGUE_VOICE_ID;
  if (!secondVoice || secondVoice === voiceId) return null;
  return text.split(" — ").map((turn, index) => ({
    text: turn,
    voice_id: index === 0 ? voiceId : secondVoice,
  }));
}

async function requestAudio(apiKey: string, endpoint: string, body: object) {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/${endpoint}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    },
  );
  if (
    !response.ok ||
    !response.headers.get("content-type")?.startsWith("audio/")
  ) {
    const failure = await response.json().catch(() => null);
    const code = failure?.detail?.status;
    const detail =
      typeof code === "string" && /^[a-z_]{1,64}$/.test(code)
        ? `: ${code}`
        : "";
    throw new Error(
      `ElevenLabs audio request failed (${response.status})${detail}`,
    );
  }
  const audio = await response.arrayBuffer();
  if (!audio.byteLength) throw new Error("ElevenLabs returned empty audio");
  return audio;
}

export function synthesizeElevenLabsDialogue(
  apiKey: string,
  inputs: NonNullable<ReturnType<typeof getElevenLabsDialogue>>,
) {
  return requestAudio(apiKey, "text-to-dialogue", {
    inputs,
    model_id: "eleven_v3",
    language_code: "de",
  });
}

export function synthesizeElevenLabs(
  config: ReturnType<typeof elevenLabsConfig>,
  text: string,
  speed: number,
) {
  return requestAudio(
    config.apiKey,
    `text-to-speech/${encodeURIComponent(config.voiceId)}`,
    {
      text,
      model_id: config.model,
      voice_settings: { speed: elevenLabsSpeed(speed) },
    },
  );
}
