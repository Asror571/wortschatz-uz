import { AccessToken, TrackSource } from "livekit-server-sdk";
import { roomName } from "./schema";
/** Short-lived, room-bound, microphone-only permission. No user/profile metadata. */
export async function audioToken(
  key: string,
  secret: string,
  session: string,
  identity: string,
) {
  const token = new AccessToken(key, secret, { identity, ttl: 60 });
  token.addGrant({
    roomJoin: true,
    room: roomName(session),
    canPublish: true,
    canSubscribe: true,
    canPublishData: false,
    canPublishSources: [TrackSource.MICROPHONE],
    canUpdateOwnMetadata: false,
    roomAdmin: false,
    roomRecord: false,
  });
  return token.toJwt();
}
