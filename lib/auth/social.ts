import { z } from "zod";

export const socialProviderSchema = z.enum(["google", "telegram"]);
export type SocialProvider = z.infer<typeof socialProviderSchema>;
export const socialIntentSchema = z.enum(["login", "link"]);
export const providerStatusSchema = z.object({ google: z.boolean(), telegram: z.boolean() });
export const nativeCallback = "wortschatz://auth/callback";
export function providerId(provider: SocialProvider): "google" | "custom:telegram" {
  return provider === "google" ? "google" : "custom:telegram";
}
export function connectedProviders(identities: readonly { provider: string }[]) {
  return {
    google: identities.some((i) => i.provider === "google"),
    telegram: identities.some((i) => i.provider === "custom:telegram"),
  };
}
/** Accept only a PKCE authorization code at the exact app callback. Never URL tokens. */
export function nativeCallbackCode(value: string): string {
  const url = new URL(value);
  if (url.origin !== new URL(nativeCallback).origin || url.protocol !== "wortschatz:" ||
      url.host !== "auth" || url.pathname !== "/callback" || url.username || url.password || url.hash)
    throw new Error("Invalid callback");
  const keys = [...url.searchParams.keys()];
  if (keys.length !== 1 || keys[0] !== "code") throw new Error("Invalid callback parameters");
  return z.string().min(1).max(4096).parse(url.searchParams.get("code"));
}
