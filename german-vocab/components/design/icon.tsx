import type { CSSProperties } from "react";
export type IconName =
  | "chat"
  | "headphones"
  | "home"
  | "book"
  | "cards"
  | "grid"
  | "arrow"
  | "spark"
  | "check"
  | "clock"
  | "flame"
  | "search"
  | "close"
  | "chevron"
  | "target"
  | "user"
  | "repeat"
  | "chart"
  | "flag";
const paths: Record<IconName, string> = {
  chat: "M21 11a8 8 0 0 1-8 8H8l-5 3V11a9 9 0 0 1 18 0Z",
  headphones:
    "M4 14v-3a8 8 0 0 1 16 0v3M4 12h3v8H4a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2Zm16 0h-3v8h3a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2Z",
  chart: "M4 3v18h17M9 17v-4m5 4V9m5 8V5",
  flag: "M5 22V3m0 1c5-4 9 4 15 0v11c-6 4-10-4-15 0",
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
  book: "M12 5C8 2 4 3 2 4v16c4-2 7-1 10 1m0-16c4-3 8-2 10-1v16c-4-2-7-1-10 1V5Z",
  cards:
    "M7 3h12a2 2 0 0 1 2 2v12M5 7h10a2 2 0 0 1 2 2v11H5a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2Zm2 5h6m-6 4h4",
  grid: "M3 3h7v7H3Zm11 0h7v7h-7ZM3 14h7v7H3Zm11 0h7v7h-7Z",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  spark: "m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z",
  check: "m5 12 4 4L19 6",
  clock: "M12 8v5l3 2M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0Z",
  flame: "M12 3c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-7 0 4 2 4 2 4s3-4 1-9Z",
  search: "m16 16 5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z",
  close: "m6 6 12 12M6 18 18 6",
  chevron: "m9 5 7 7-7 7",
  target: "M12 8v4h4M21 12a9 9 0 1 1-9-9m0 13a4 4 0 1 1 4-4m0-4 5-5m-5 0v5h5",
  user: "M20 21v-2a6 6 0 0 0-6-6h-4a6 6 0 0 0-6 6v2M16 5a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  repeat:
    "m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3",
};
export function Icon({
  name,
  className = "size-5",
  style,
}: {
  name: IconName;
  className?: string;
  style?: CSSProperties;
}) {
  const hasSize = /\b(size-|w-|h-)/.test(className);
  const classes = hasSize ? className : `size-5 ${className}`.trim();
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={classes}
      style={style}
    >
      <path d={paths[name]} />
    </svg>
  );
}
