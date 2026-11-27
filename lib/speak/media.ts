export type AudioStatus =
  | "connecting"
  | "connected"
  | "reconnecting"
  | "lost"
  | "playback";
export interface SpeakAudio {
  preflight(): Promise<void>;
  connect(
    url: string,
    token: string,
    onStatus: (state: AudioStatus) => void,
  ): Promise<void>;
  mute(muted: boolean): Promise<void>;
  play(): Promise<void>;
  close(): Promise<void>;
}
