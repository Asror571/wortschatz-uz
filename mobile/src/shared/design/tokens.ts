import tokens from "./tokens.json";
export const design = tokens;
export type Palette = typeof tokens.light;
export type Article = keyof typeof tokens.articles;
export function progressFraction(value: number, total: number) {
  return Number.isFinite(value) && Number.isFinite(total) && total > 0
    ? Math.max(0, Math.min(1, value / total))
    : 0;
}
export type Choice = { id: string; label: string; disabled?: boolean };
/** Shared keyboard selection, skipping disabled choices and wrapping at the edge. */
export function choiceIndex(
  options: readonly Choice[],
  current: string,
  key: string,
) {
  const enabled = options.flatMap((item, index) =>
    item.disabled ? [] : [index],
  );
  if (!enabled.length) return -1;
  if (key === "Home") return enabled[0];
  if (key === "End") return enabled[enabled.length - 1];
  const index = enabled.findIndex((i) => options[i].id === current);
  if (index === -1) return enabled[0];
  const direction = key === "ArrowLeft" || key === "ArrowUp" ? -1 : 1;
  return enabled[(index + direction + enabled.length) % enabled.length];
}
