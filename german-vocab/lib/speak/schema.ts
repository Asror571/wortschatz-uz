import { z } from "zod";
export const levels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
export const levelSchema = z.enum(levels);
export const speakInput = z.discriminatedUnion("action", [
  z.object({ action: z.enum(["state", "heartbeat", "leave", "token"]) }),
  z.object({
    action: z.literal("join"),
    level: levelSchema,
    adult: z.literal(true),
  }),
  z.object({
    action: z.enum(["report", "block"]),
    session_id: z.uuid(),
    reason: z.enum(["abuse", "unsafe", "other"]).optional(),
  }),
  z.object({
    action: z.literal("feedback"),
    session_id: z.uuid(),
    rating: z.number().int().min(1).max(5),
  }),
  z.object({ action: z.literal("waitlist"), consent: z.literal(true) }),
  z.object({ action: z.literal("unwaitlist") }),
]);
const matched = z.object({
  state: z.literal("matched"),
  session_id: z.uuid(),
  identity: z.uuid(),
  peer: z.uuid(),
  ends_at: z.iso.datetime({ offset: true }),
  level: levelSchema,
});
export const speakState = z.discriminatedUnion("state", [
  matched,
  z.object({
    state: z.literal("waiting"),
    queued_at: z.iso.datetime({ offset: true }),
    level: levelSchema,
  }),
  z.object({
    state: z.enum(["idle", "ended"]),
    session_id: z.uuid().nullable().optional(),
  }),
]);
export const speakResponse = z.object({
  status: speakState,
  waitlisted: z.boolean(),
  enabled: z.boolean(),
  token: z.string().optional(),
  url: z.string().optional(),
});
export type SpeakResponse = z.infer<typeof speakResponse>;
export type SpeakState = z.infer<typeof speakState>;
export type SpeakInput = z.infer<typeof speakInput>;
export const roomName = (session: string) => `speak_${z.uuid().parse(session)}`;
export function secondsLeft(end: string, now = Date.now()) {
  return Math.max(0, Math.ceil((Date.parse(end) - now) / 1000));
}
