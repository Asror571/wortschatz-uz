export const motionTokens = {
  duration: { micro: 0.18, page: 0.24, celebration: 0.4 },
  ease: [0.22, 1, 0.36, 1] as const,
};
export const fadeMotion = {
  initial: { opacity: 0, y: 6 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: motionTokens.duration.page, ease: motionTokens.ease },
};
