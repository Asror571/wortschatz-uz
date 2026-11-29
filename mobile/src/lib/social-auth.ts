import Constants, { ExecutionEnvironment } from "expo-constants";
import * as WebBrowser from "expo-web-browser";
import * as SecureStore from "expo-secure-store";
import { z } from "zod";
import { nativeAuth, nativeOAuthUrl } from "./auth-client";
import { mobileEnv } from "./env";
import {
  nativeCallback, nativeCallbackCode, providerId, providerStatusSchema,
  type SocialProvider,
} from "../shared/auth/social";

WebBrowser.maybeCompleteAuthSession();
const pendingKey = "wortschatz.social.pending.v1";
const pendingSchema = z.object({ at: z.number(), user: z.string().uuid().nullable(), flowId: z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).optional() });
let completing: Promise<void> | null = null;
let completedCode: string | null = null;
export const socialBuildReady = Constants.executionEnvironment !== ExecutionEnvironment.StoreClient;

export async function readProviders(signal?: AbortSignal) {
  if (!mobileEnv) throw new Error("unavailable");
  const controller = new AbortController();
  const abort = () => controller.abort();
  signal?.addEventListener("abort", abort, { once: true });
  if (signal?.aborted) controller.abort();
  const timer = setTimeout(abort, 10000);
  try {
    const response = await fetch(`${mobileEnv.api}/api/auth/providers`, { signal: controller.signal });
    if (!response.ok) throw new Error("unavailable");
    const raw: unknown = await response.json();
    return providerStatusSchema.parse(raw);
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", abort);
  }
}

/** Warm return and cold-start callback may arrive together; exchange only once. */
export async function finishSocialAuth(url: string): Promise<void> {
  const code = nativeCallbackCode(url);
  if (code === completedCode) return;
  if (completing) return completing;
  completing = (async () => {
    if (!nativeAuth) throw new Error("unavailable");
    const raw = await SecureStore.getItemAsync(pendingKey);
    const pending = pendingSchema.parse(JSON.parse(raw ?? "null"));
    if (Date.now() - pending.at > 600_000 || pending.at > Date.now() + 30_000)
      throw new Error("expired");
    const result = await nativeAuth.auth.exchangeCodeForSession(code, ...(pending.flowId ? [{ flowId: pending.flowId }] : []));
    if (result.error || !result.data.user) throw new Error("auth");
    if (pending.user && result.data.user.id !== pending.user) {
      await nativeAuth.auth.signOut({ scope: "local" });
      throw new Error("identity");
    }
    completedCode = code;
    await SecureStore.deleteItemAsync(pendingKey);
  })();
  try { await completing; } finally { completing = null; }
}

export async function startSocialAuth(provider: SocialProvider, intent: "login" | "link") {
  if (!nativeAuth || !socialBuildReady) throw new Error("build_required");
  const providers = await readProviders();
  if (!providers[provider]) throw new Error("unavailable");
  const { data, error } = await nativeAuth.auth.getUser();
  if (intent === "link" && (error || !data.user)) throw new Error("unauthorized");
  if (intent === "login" && data.user) throw new Error("already_signed_in");
  await SecureStore.setItemAsync(pendingKey, JSON.stringify({ at: Date.now(), user: intent === "link" ? data.user!.id : null }));
  completedCode = null;
  const credentials = { provider: providerId(provider), options: {
    redirectTo: nativeCallback, skipBrowserRedirect: true,
  } };
  try {
    const result = intent === "link"
      ? await nativeAuth.auth.linkIdentity(credentials)
      : await nativeAuth.auth.signInWithOAuth(credentials);
    if (result.error || !result.data.url) throw new Error("auth");
    const flowId = z.string().regex(/^[A-Za-z0-9_-]{8,64}$/).parse(result.data.flowId);
    await SecureStore.setItemAsync(pendingKey, JSON.stringify({ at: Date.now(), user: intent === "link" ? data.user!.id : null, flowId }));
    const url = await nativeOAuthUrl(result.data.url);
    const response = await WebBrowser.openAuthSessionAsync(url, nativeCallback);
    if (response.type !== "success") return false;
    await finishSocialAuth(response.url);
    return true;
  } finally { await SecureStore.deleteItemAsync(pendingKey); }
}
