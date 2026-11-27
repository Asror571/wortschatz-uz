import { Room, RoomEvent, Track } from "livekit-client";
import type { SpeakAudio } from "./media";
export function createAudio(): SpeakAudio {
  let room: Room | null = null;
  const elements = new Set<HTMLMediaElement>();
  return {
    async preflight() {
      if (!navigator.mediaDevices?.getUserMedia) throw new Error("permission");
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: true,
        video: false,
      });
      stream.getTracks().forEach((track) => track.stop());
    },
    async connect(url, token, onStatus) {
      room = new Room({ adaptiveStream: false, dynacast: false });
      const active = room;
      active.on(RoomEvent.Reconnecting, () => onStatus("reconnecting"));
      active.on(RoomEvent.Reconnected, () => onStatus("connected"));
      active.on(RoomEvent.Disconnected, () => onStatus("lost"));
      active.on(RoomEvent.AudioPlaybackStatusChanged, () => {
        if (!active.canPlaybackAudio) onStatus("playback");
      });
      active.on(RoomEvent.TrackSubscribed, (track) => {
        if (track.kind !== Track.Kind.Audio) return;
        const element = track.attach();
        element.setAttribute("aria-hidden", "true");
        document.body.append(element);
        elements.add(element);
        void element.play().catch(() => onStatus("playback"));
      });
      active.on(RoomEvent.TrackUnsubscribed, (track) =>
        track.detach().forEach((element) => {
          elements.delete(element);
          element.remove();
        }),
      );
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
      await active.startAudio();
      onStatus("connected");
    },
    async mute(muted) {
      await room?.localParticipant.setMicrophoneEnabled(!muted);
    },
    async play() {
      await room?.startAudio();
      for (const element of elements) await element.play();
    },
    async close() {
      const active = room;
      room = null;
      active?.removeAllListeners();
      await active?.disconnect(true);
      elements.forEach((element) => element.remove());
      elements.clear();
    },
  };
}
