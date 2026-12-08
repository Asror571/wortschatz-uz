import { z } from "zod";

export const emailCredentials = z.discriminatedUnion("intent", [
  z.object({ intent: z.literal("login"), email: z.email().trim().max(254), password: z.string().min(1).max(128) }).strict(),
  z.object({ intent: z.literal("register"), email: z.email().trim().max(254), password: z.string().min(8).max(128) }).strict(),
]);

export const emailForgotSchema = z
  .object({
    intent: z.literal("forgot"),
    email: z.email().trim().max(254),
  })
  .strict();

export const emailPasswordUpdateSchema = z
  .object({
    intent: z.literal("updatePassword"),
    password: z.string().min(8).max(128),
  })
  .strict();

export const emailAuthActionSchema = z.union([
  emailCredentials,
  emailForgotSchema,
  emailPasswordUpdateSchema,
]);

/** Bound chunked requests too, not only Content-Length. Passwords never reach logs. */
export async function readAuthJson(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.toLowerCase().startsWith("application/json")) throw new Error("body");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("body");
  const decoder = new TextDecoder();
  let size = 0, text = "";
  try {
    while (true) {
      const chunk = await reader.read();
      if (chunk.done) break;
      size += chunk.value.byteLength;
      if (size > 4096) { await reader.cancel(); throw new Error("body"); }
      text += decoder.decode(chunk.value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } finally { reader.releaseLock(); }
}
