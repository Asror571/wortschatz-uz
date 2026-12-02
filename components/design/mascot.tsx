import type { CSSProperties } from "react";

export function WortschatzMascot({
  className = "w-44 h-44",
  style,
  small = false,
  showBubble = true,
}: {
  className?: string;
  style?: CSSProperties;
  small?: boolean;
  showBubble?: boolean;
}) {
  return (
    <div
      className={`relative flex items-center justify-center select-none pointer-events-none ${className}`}
      style={style}
    >
      {showBubble ? (
        <div className="absolute -top-2 right-0 sm:right-2 z-10 rounded-2xl border border-[var(--hero-border)] bg-[var(--card)] px-3.5 py-1.5 text-xs font-bold text-[var(--indigo)] shadow-sm">
          Los geht’s! ✨
        </div>
      ) : null}

      <svg
        viewBox="0 0 260 230"
        className={small ? "h-24 w-28" : "w-full max-w-[270px]"}
        aria-label="Bilimdon — do‘stona bilim yo‘ldoshi"
        role="img"
      >
        <ellipse cx="134" cy="211" rx="85" ry="12" fill="#d9d5fb" />
        <path
          d="m51 100-18 31c-10 18 5 28 20 18l24-20m126-27 25 25c15 15 4 31-12 22l-25-15"
          fill="#7165e9"
          stroke="#5143c5"
          strokeWidth="3"
        />
        <path
          d="m79 181-3 21q15 11 29-1l3-18m55 1 3 18q16 10 29-1l-4-24"
          fill="#f3ae3c"
          stroke="#d18a21"
          strokeWidth="3"
        />
        <path
          d="M56 96q-2-43 12-63l35 19q30-9 60 0l34-20q17 29 12 66v56q-1 46-77 48-76-2-76-48Z"
          fill="#8174f3"
          stroke="#6254d7"
          strokeWidth="3"
        />
        <path
          d="M66 101q3-37 34-30l32 13 33-13q32-7 34 30v34q-4 42-67 44-63-2-66-44Z"
          fill="#f5f2ff"
        />
        <ellipse cx="102" cy="110" rx="17" ry="21" fill="white" />
        <ellipse cx="165" cy="110" rx="17" ry="21" fill="white" />
        <ellipse cx="108" cy="113" rx="7" ry="10" fill="#2e2850" />
        <ellipse cx="159" cy="113" rx="7" ry="10" fill="#2e2850" />
        <circle cx="110" cy="109" r="2.5" fill="white" />
        <circle cx="161" cy="109" r="2.5" fill="white" />
        <path d="m124 128 9 13 10-13q-10-8-19 0" fill="#f5ae36" />
        <ellipse cx="86" cy="133" rx="10" ry="5" fill="#f6c3ce" />
        <ellipse cx="180" cy="133" rx="10" ry="5" fill="#f6c3ce" />
        <path
          d="m97 155 36 9 35-9v32l-35 10-36-10Z"
          fill="#f7bc43"
          stroke="#dc991e"
          strokeWidth="2"
        />
        <path d="M133 164v32" stroke="#dc991e" strokeWidth="2" />
        <path
          d="m32 60 4-10 4 10 10 4-10 4-4 10-4-10-10-4Zm187-28 3-8 3 8 8 3-8 3-3 8-3-8-8-3Z"
          fill="#f3b43f"
        />
        <path
          d="m219 79 9-4 5 10-10 5Z"
          fill="#b2a6fa"
          transform="rotate(15 224 83)"
        />
      </svg>
    </div>
  );
}
