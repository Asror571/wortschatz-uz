import type { SpeakAudio } from "./media";
/** Download WebRTC only after an explicit microphone/start action. */
export function createAudio(): SpeakAudio {
  let instance: Promise<SpeakAudio> | null = null;
  const get = () =>
    (instance ??= import("./audio-web").then((module) => module.createAudio()));
  return {
    async preflight() {
      await (await get()).preflight();
    },
    async connect(...args) {
      await (await get()).connect(...args);
    },
    async mute(value) {
      await (await get()).mute(value);
    },
    async play() {
      await (await get()).play();
    },
    async close() {
      if (instance) await (await instance).close();
    },
  };
}
