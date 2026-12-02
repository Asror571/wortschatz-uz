let activeAudio: HTMLAudioElement | null = null;

export function speakGerman(
  text: string,
  options?: {
    slow?: boolean;
    rate?: number;
    onStart?: () => void;
    onEnd?: () => void;
    onError?: () => void;
  },
): boolean {
  const clean = text.trim();
  if (!clean || typeof window === "undefined") return false;

  const slow = options?.slow ?? false;
  const rate = slow ? 0.72 : (options?.rate ?? 0.95);

  const playServerTts = () => {
    try {
      if (activeAudio) {
        activeAudio.pause();
        activeAudio = null;
      }
      const url = `/api/tts?text=${encodeURIComponent(clean)}${slow ? "&slow=1" : ""}`;
      const audio = new Audio(url);
      activeAudio = audio;
      audio.playbackRate = slow ? 0.85 : Math.min(1.3, Math.max(0.7, rate));
      audio.onplay = () => options?.onStart?.();
      audio.onended = () => options?.onEnd?.();
      audio.onerror = () => options?.onError?.();
      void audio.play().catch(() => options?.onError?.());
      return true;
    } catch {
      options?.onError?.();
      return false;
    }
  };

  if ("speechSynthesis" in window) {
    const voices = window.speechSynthesis.getVoices();
    const hasGermanVoice = voices.some((v) =>
      v.lang.toLowerCase().startsWith("de"),
    );
    if (hasGermanVoice || voices.length === 0) {
      try {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = "de-DE";
        utterance.rate = rate;
        utterance.onstart = () => options?.onStart?.();
        utterance.onend = () => options?.onEnd?.();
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
