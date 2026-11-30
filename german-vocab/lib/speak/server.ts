import "server-only";
import { audioToken } from "./token";
import { RoomServiceClient, ServerError } from "livekit-server-sdk";
import { createAdmin } from "../supabase/admin";
import { serverEnv } from "../env/server";
import { roomName, type SpeakState } from "./schema";
export const speakEnabled = () => serverEnv.SPEAK_ENABLED === "true";
function mediaService() {
  if (!speakEnabled() || !serverEnv.LIVEKIT_URL) throw new Error("unavailable");
  return new RoomServiceClient(
    serverEnv.LIVEKIT_URL.replace(/^ws/, "http"),
    serverEnv.LIVEKIT_API_KEY,
    serverEnv.LIVEKIT_API_SECRET,
    { requestTimeout: 5 },
  );
}
export async function closeExpiredRooms(limit = 5) {
  if (!speakEnabled()) return;
  const admin = createAdmin(),
    expired = await admin.rpc("speak_expired");
  if (expired.error) throw expired.error;
  const service = mediaService();
  let failed = false;
  const rows = ((expired.data ?? []) as { id: string }[]).slice(0, limit);
  // Independent rooms close concurrently; failure stays pending for the worker.
  await Promise.all(
    rows.map(async (row) => {
      try {
        try {
          await service.deleteRoom(roomName(row.id));
        } catch (cause) {
          if (!(cause instanceof ServerError && cause.code === "not_found"))
            throw cause;
        }
        const saved = await admin
          .from("speak_sessions")
          .update({ closed_at: new Date().toISOString() })
          .eq("id", row.id);
        if (saved.error) throw saved.error;
      } catch {
        failed = true;
      }
    }),
  );
  if (failed) throw new Error("media_cleanup_unavailable");
}
export async function roomToken(
  state: Extract<SpeakState, { state: "matched" }>,
) {
  const service = mediaService();
  await service.createRoom({
    name: roomName(state.session_id),
    maxParticipants: 2,
    emptyTimeout: 60,
    departureTimeout: 10,
  });
  return {
    token: await audioToken(
      serverEnv.LIVEKIT_API_KEY!,
      serverEnv.LIVEKIT_API_SECRET!,
      state.session_id,
      state.identity,
    ),
    url: serverEnv.LIVEKIT_URL!,
  };
}
