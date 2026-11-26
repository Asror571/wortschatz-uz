import { createHash, timingSafeEqual } from "node:crypto";
import { serverEnv } from "@/lib/env/server";
import { closeExpiredRooms } from "@/lib/speak/server";
export async function GET(request: Request) {
  const secret = serverEnv.SPEAK_CRON_SECRET;
  if (
    !secret ||
    !timingSafeEqual(
      createHash("sha256")
        .update(request.headers.get("authorization") ?? "")
        .digest(),
      createHash("sha256").update(`Bearer ${secret}`).digest(),
    )
  )
    return new Response(null, { status: 401 });
  try {
    await closeExpiredRooms(50);
    return Response.json({ ok: true });
  } catch {
    return Response.json({ ok: false }, { status: 503 });
  }
}
