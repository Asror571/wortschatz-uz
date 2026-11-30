import { it, expect } from "vitest";
import { speakInput, roomName, secondsLeft } from "../lib/speak/schema";
import { audioToken } from "../lib/speak/token";
import { TokenVerifier } from "livekit-server-sdk";
import { parseServerEnv } from "../lib/env/schema";
import { tutor } from "../lib/ai/provider";
it("requires an explicit adult attestation and consent, bounds reports and ratings", () => {
  expect(
    speakInput.safeParse({ action: "join", level: "A1", adult: false }).success,
  ).toBe(false);
  expect(
    speakInput.safeParse({ action: "waitlist", consent: false }).success,
  ).toBe(false);
  expect(
    speakInput.safeParse({
      action: "feedback",
      session_id: crypto.randomUUID(),
      rating: 6,
    }).success,
  ).toBe(false);
  expect(() => roomName("someone-elses-room")).toThrow();
  expect(
    secondsLeft("2026-11-26T00:00:00Z", Date.parse("2026-11-26T00:01:00Z")),
  ).toBe(0);
});
it("issues only microphone grants for the specific anonymous room identity", async () => {
  const session = crypto.randomUUID(),
    identity = crypto.randomUUID(),
    secret = "test-secret-".repeat(4);
  const token = await audioToken("test-key", secret, session, identity);
  const claims = await new TokenVerifier("test-key", secret).verify(token);
  expect(claims.sub).toBe(identity);
  expect(claims.video?.room).toBe(roomName(session));
  expect(claims.video?.canPublishSources).toEqual(["microphone"]);
  expect(claims.video?.canPublishData).toBe(false);
  expect(claims.video?.roomAdmin).toBe(false);
  expect(claims.video?.roomRecord).toBe(false);
  expect(claims.exp! - claims.nbf!).toBeLessThanOrEqual(61);
});
it("fails closed for incomplete Speak and any enabled AI flag", async () => {
  expect(() => parseServerEnv({ SPEAK_ENABLED: "true" })).toThrow();
  expect(() => parseServerEnv({ AI_ENABLED: "true" })).toThrow();
  expect(parseServerEnv({}).SPEAK_ENABLED).toBe("false");
  expect(tutor.enabled).toBe(false);
  await expect(tutor.start()).rejects.toThrow("AI_DISABLED");
});
