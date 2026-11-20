import "server-only";
import { serverEnv } from "../env/server";
import { publicEnv } from "../env/public";
export function localPilotEnabled(): boolean {
  const loopback = (value: string) =>
    ["localhost", "127.0.0.1", "[::1]"].includes(new URL(value).hostname);
  return (
    process.env.NODE_ENV !== "production" &&
    serverEnv.LOCAL_PILOT_ENABLED === "true" &&
    loopback(serverEnv.APP_URL ?? "http://localhost:3000") &&
    loopback(publicEnv.NEXT_PUBLIC_SUPABASE_URL)
  );
}
