/** Upgrade Hermes' PKCE fallback without advertising an incomplete SubtleCrypto API. */
export async function securePkceUrl(value: string, supabase: string, sha256: (value: string) => Promise<string>) {
  const url = new URL(value);
  if (url.origin !== new URL(supabase).origin || !["/auth/v1/authorize", "/auth/v1/user/identities/authorize"].includes(url.pathname)) return value;
  if (url.searchParams.get("code_challenge_method") !== "plain") return value;
  const verifier = url.searchParams.get("code_challenge");
  if (!verifier || !/^[A-Za-z0-9._~-]{43,128}$/.test(verifier)) throw new Error("pkce");
  const challenge = (await sha256(verifier)).replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
  if (!/^[A-Za-z0-9_-]{43}$/.test(challenge)) throw new Error("pkce");
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "s256");
  return url.href;
}
