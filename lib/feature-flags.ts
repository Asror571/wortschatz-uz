export interface LummeoFeatureFlags {
  billingEnabled: boolean;
  aiEssayEnabled: boolean;
  aiImageOcrEnabled: boolean;
  speakingAiEnabled: boolean;
  leaderboardEnabled: boolean;
}

function envFlag(name: string, defaultValue: boolean): boolean {
  const raw = process.env[name];
  if (raw === undefined) return defaultValue;
  return raw.toLowerCase() === "true" || raw === "1";
}

export function getFeatureFlags(): LummeoFeatureFlags {
  return {
    billingEnabled: envFlag("BILLING_ENABLED", false),
    aiEssayEnabled: envFlag("AI_ESSAY_ENABLED", true),
    aiImageOcrEnabled: envFlag("AI_IMAGE_OCR_ENABLED", true),
    speakingAiEnabled: envFlag("SPEAKING_AI_ENABLED", true),
    leaderboardEnabled: envFlag("LEADERBOARD_ENABLED", true),
  };
}
