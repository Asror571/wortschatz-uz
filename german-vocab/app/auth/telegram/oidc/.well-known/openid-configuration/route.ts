import { botConfig, noStore } from "@/lib/auth/bot-server";
export function GET() {
  try { const { issuer } = botConfig(); return Response.json({ issuer,
    authorization_endpoint: issuer.replace(/\/oidc$/, "/authorize"), token_endpoint: `${issuer}/token`, jwks_uri: `${issuer}/jwks`,
    response_types_supported: ["code"], subject_types_supported: ["public"], id_token_signing_alg_values_supported: ["RS256"],
    scopes_supported: ["openid", "profile"], token_endpoint_auth_methods_supported: ["client_secret_basic", "client_secret_post"],
    code_challenge_methods_supported: ["S256"], claims_supported: ["sub", "iss", "aud", "iat", "exp", "nonce", "name", "id"],
  }, { headers: noStore }); } catch { return Response.json({ error: "unavailable" }, { status: 503, headers: noStore }); }
}
