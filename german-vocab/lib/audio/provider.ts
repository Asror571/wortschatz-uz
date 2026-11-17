import { GoogleTtsProvider } from "./providers/google";
import type { TtsProvider } from "./tts";
export function createTtsProvider(
  config: { provider: "google-cloud-tts"; apiKey: string },
  transport: typeof fetch = fetch,
): TtsProvider {
  switch (config.provider) {
    case "google-cloud-tts":
      return new GoogleTtsProvider(config.apiKey, transport);
  }
}
