import { AudioSession, registerGlobals } from "@livekit/react-native";
import { mediaDevices } from "@livekit/react-native-webrtc";
import { Room, RoomEvent } from "livekit-client";
import type { SpeakAudio } from "../shared/speak/media";
registerGlobals();
export function createAudio(): SpeakAudio {
  let room: Room | null = null;
  return {
    async preflight() {
      const stream = await mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });
      stream.getTracks().forEach((track) => track.stop());
    },
    async connect(url, token, onStatus) {
      await AudioSession.startAudioSession();
      const active = new Room({ adaptiveStream: false, dynacast: false });
      room = active;
      active.on(RoomEvent.Reconnecting, () => onStatus("reconnecting"));
      active.on(RoomEvent.Reconnected, () => onStatus("connected"));
      active.on(RoomEvent.Disconnected, () => onStatus("lost"));
      onStatus("connecting");
      await active.connect(url, token, { autoSubscribe: true });
      if (room !== active) {
        await active.disconnect(true);
        throw new Error("cancelled");
      }
      await active.localParticipant.setMicrophoneEnabled(true);
      if (room !== active) {
        await active.localParticipant.setMicrophoneEnabled(false);
        await active.disconnect(true);
        throw new Error("cancelled");
      }
      onStatus("connected");
    },
    async mute(muted) {
      await room?.localParticipant.setMicrophoneEnabled(!muted);
    },
    async play() {
      await AudioSession.startAudioSession();
    },
    async close() {
      const active = room;
      room = null;
      active?.removeAllListeners();
      await active?.disconnect(true);
      await AudioSession.stopAudioSession();
    },
  };
}
