import "react-native-url-polyfill/auto";
import { createClient } from "@supabase/supabase-js";
import * as SecureStore from "expo-secure-store";
import { randomUUID, getRandomValues, digestStringAsync, CryptoDigestAlgorithm, CryptoEncoding } from "expo-crypto";
import { securePkceUrl } from "./pkce-url";
import { Platform } from "react-native";
import { mobileEnv } from "./env";
import { createSecureStorage } from "./secure-storage";
// Secure randomness is native; JWT verification still sees that SubtleCrypto is absent.
if (Platform.OS !== "web" && typeof globalThis.crypto === "undefined") {
  Object.defineProperty(globalThis, "crypto", { value: { getRandomValues, randomUUID }, configurable: true });
}
export async function nativeOAuthUrl(url: string) {
  if (!mobileEnv) throw new Error("unavailable");
  return securePkceUrl(url, mobileEnv.supabase, value => digestStringAsync(CryptoDigestAlgorithm.SHA256, value, { encoding: CryptoEncoding.BASE64 }));
}
const nativeFetch: typeof fetch = async (input, init) => {
  const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
  const secured = await nativeOAuthUrl(url);
  return fetch(typeof input === "string" || input instanceof URL ? secured : secured === url ? input : new Request(secured, input), init);
};
const storage = createSecureStorage({
  get: SecureStore.getItemAsync,
  set: (key, value) =>
    SecureStore.setItemAsync(key, value, {
      keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK_THIS_DEVICE_ONLY,
    }),
  remove: SecureStore.deleteItemAsync,
  id: randomUUID,
});
export const nativeAuth =
  mobileEnv && Platform.OS !== "web"
    ? createClient(mobileEnv.supabase, mobileEnv.key, {
        global: { fetch: nativeFetch },
        auth: {
          storage,
          storageKey: "wortschatz.auth.v1",
          persistSession: true,
          flowType: "pkce",
          autoRefreshToken: true,
          detectSessionInUrl: false,
        },
      })
    : null;
