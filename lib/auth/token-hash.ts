import { createHash, randomBytes } from "node:crypto";

export function hashDeepLinkToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

export function generateOpaqueToken(): string {
  return randomBytes(24).toString("base64url");
}
