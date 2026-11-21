import "server-only";
import { serverEnv } from "@/lib/env/server";
export function enabledProviders() {
  return {
    google: serverEnv.AUTH_GOOGLE_ENABLED === "true",
    telegram: serverEnv.AUTH_TELEGRAM_ENABLED === "true",
  };
}
