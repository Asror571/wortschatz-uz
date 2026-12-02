let activeAudio: HTMLAudioElement | null = null;
let lastTriggerAt = 0;

export type AudioCallbacks = {
  onLoading?: () => void;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: () => void;
};

export function stopAllAudio() {
  if (typeof window !== "undefined" && "speechSynthesis" in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore synthesis cancel errors
    }
  }
  if (activeAudio) {
    try {
      activeAudio.onplay = null;
      activeAudio.onended = null;
      activeAudio.onpause = null;
      activeAudio.onerror = null;
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // Ignore audio pause errors
    }
    activeAudio = null;
  }
}

export function playAudioUrl(
  url: string,
  callbacks?: AudioCallbacks,
): Promise<boolean> {
  if (typeof window === "undefined" || !url) return Promise.resolve(false);

  stopAllAudio();
  callbacks?.onLoading?.();

  const audio = new Audio(url);
  audio.playbackRate = 1;
  activeAudio = audio;

  return new Promise<boolean>((resolve) => {
    audio.onplay = () => callbacks?.onStart?.();
    audio.onended = () => {
      if (activeAudio === audio) activeAudio = null;
      callbacks?.onEnd?.();
    };
    audio.onpause = () => {
      if (activeAudio === audio) activeAudio = null;
      callbacks?.onEnd?.();
    };
    audio.onerror = () => {
      if (activeAudio === audio) activeAudio = null;
      callbacks?.onError?.();
      resolve(false);
    };

    audio
      .play()
      .then(() => resolve(true))
      .catch(() => {
        if (activeAudio === audio) activeAudio = null;
        callbacks?.onError?.();
        resolve(false);
      });
  });
}

export function speakGerman(
  text: string,
  callbacks?: AudioCallbacks,
): boolean {
  const clean = text.trim();
  if (!clean || typeof window === "undefined") return false;

  const now = Date.now();
  if (now - lastTriggerAt < 120) return true;
  lastTriggerAt = now;

  stopAllAudio();

  const playServerTts = () => {
    const url = `/api/tts?text=${encodeURIComponent(clean)}`;
    void playAudioUrl(url, callbacks);
    return true;
  };

  if ("speechSynthesis" in window) {
    const voices = window.speechSynthesis.getVoices();
    const hasGermanVoice = voices.some((v) =>
      v.lang.toLowerCase().startsWith("de"),
    );
    if (hasGermanVoice || voices.length === 0) {
      try {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = "de-DE";
        utterance.rate = 0.95;
        utterance.onstart = () => callbacks?.onStart?.();
        utterance.onend = () => callbacks?.onEnd?.();
        utterance.onerror = () => {
          playServerTts();
        };
        window.speechSynthesis.speak(utterance);
        return true;
      } catch {
        return playServerTts();
      }
    }
  }

  return playServerTts();
}
