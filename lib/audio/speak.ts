let activeAudio: HTMLAudioElement | null = null;
let lastTriggerAt = 0;

export type AudioCallbacks = {
  rate?: number;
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
  const clampedRate =
    typeof callbacks?.rate === "number" && Number.isFinite(callbacks.rate)
      ? Math.min(1.5, Math.max(0.5, callbacks.rate))
      : 1;
  audio.playbackRate = clampedRate;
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

export function speakGerman(text: string, callbacks?: AudioCallbacks): boolean {
  const clean = text.trim();
  if (!clean || typeof window === "undefined") return false;

  const now = Date.now();
  if (now - lastTriggerAt < 120) return true;
  lastTriggerAt = now;

  stopAllAudio();

  const url = `/api/tts?text=${encodeURIComponent(clean)}`;
  const showError = callbacks?.onError;
  void playAudioUrl(url, { ...callbacks, onError: undefined }).then(
    (played) => {
      if (played || lastTriggerAt !== now) return;
      if (!("speechSynthesis" in window)) {
        showError?.();
        return;
      }
      try {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = "de-DE";
        utterance.rate =
          typeof callbacks?.rate === "number" && Number.isFinite(callbacks.rate)
            ? Math.min(1.5, Math.max(0.5, callbacks.rate))
            : 0.95;
        utterance.onstart = () => callbacks?.onStart?.();
        utterance.onend = () => callbacks?.onEnd?.();
        utterance.onerror = () => showError?.();
        window.speechSynthesis.speak(utterance);
      } catch {
        showError?.();
      }
    },
  );
  return true;
}
