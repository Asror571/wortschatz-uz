import tokens from "./tokens.json";

export const lummeoTailwindPreset = {
  theme: {
    extend: {
      colors: {
        brand: {
          indigo: tokens.brand.indigo,
          "indigo-hover": tokens.brand.indigoHover,
          "indigo-edge": tokens.brand.indigoEdge,
          "indigo-light": tokens.brand.indigoLight,
          amber: tokens.brand.amber,
          "amber-edge": tokens.brand.amberEdge,
          navy: tokens.brand.navy,
          tint: tokens.brand.bgTint,
        },
        article: {
          der: tokens.articles.der.color,
          die: tokens.articles.die.color,
          das: tokens.articles.das.color,
        },
        lm: {
          bg: "var(--lm-bg)",
          surface: "var(--lm-surface)",
          muted: "var(--lm-surface-muted)",
          ink: "var(--lm-ink)",
          "ink-secondary": "var(--lm-ink-secondary)",
          "ink-muted": "var(--lm-ink-muted)",
          border: "var(--lm-border)",
          primary: "var(--lm-primary)",
          amber: "var(--lm-amber)",
          success: "var(--lm-success)",
          danger: "var(--lm-danger)",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Rubik", "sans-serif"],
        sans: ["var(--font-ui)", "Plus Jakarta Sans", "sans-serif"],
        mono: ["var(--font-mono)", "Geist Mono", "monospace"],
      },
      borderRadius: {
        "lm-sm": `${tokens.radius.sm}px`,
        "lm-md": `${tokens.radius.md}px`,
        "lm-lg": `${tokens.radius.lg}px`,
        "lm-xl": `${tokens.radius.xl}px`,
      },
      boxShadow: {
        "lm-card": "var(--lm-shadow-card)",
        "lm-floating": "var(--lm-shadow-floating)",
        "lm-overlay": "var(--lm-shadow-overlay)",
      },
    },
  },
} as const;

export default lummeoTailwindPreset;
