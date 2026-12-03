# Lummeo Design System & Redesign Changelog

## 1. Brand Palette (Extracted from `public/lummeo-icon.svg`)

| Token                  | Light                      | Dark      | Role & Contrast                                                  |
| :--------------------- | :------------------------- | :-------- | :--------------------------------------------------------------- |
| `--ds-blue` / Primary  | `#4338CA`                  | `#B9B1FF` | Primary actions, active states (`>= 7:1` with white / `#100F26`) |
| `--ds-blueHover`       | `#2A2490`                  | `#7C76F0` | Primary hover / pressed                                          |
| `--ds-pale`            | `#F3F2FF`                  | `#252247` | Soft brand tint surface                                          |
| `--ds-accent`          | `#875007` (`#F59E0B` fill) | `#F59E0B` | Amber spark from logo (`#17153B` ink on `#F59E0B`)               |
| `--ds-hero`            | `#17153B`                  | `#27224F` | Deep navy hero surfaces (`#F3F2FF` / `#FFFFFF` text)             |
| `--ds-bg`              | `#F8F8FD`                  | `#100F26` | App canvas background                                            |
| `--ds-surface`         | `#FFFFFF`                  | `#1C1A3D` | Card & modal surfaces                                            |
| `--ds-border`          | `#E5E3F3`                  | `#333057` | Subtle 1px structural borders                                    |
| `--ds-ink`             | `#17153B`                  | `#F3F2FF` | Primary body & heading text (`>= 12:1`)                          |
| `--ds-muted`           | `#4A4770`                  | `#BFBCDB` | Secondary labels (`>= 7:1` WCAG AA/AAA)                          |
| `--ds-green` / Success | `#15803D`                  | `#4ADE80` | Correct answers, `das` noun gender                               |
| `--ds-red` / Error     | `#BE123C`                  | `#FB7185` | Incorrect answers, `die` noun gender                             |
| `--ds-der`             | `#1D4ED8`                  | `#60A5FA` | `der` masculine noun gender                                      |

Source of truth: `lib/design/tokens.json` (verified via `npm run design:check` and `scripts/design/check-contrast.ts`).

---

## 2. Typography, Spacing, Radius & Motion

- **Font Family:** `Nunito` (full Latin Uzbek `o‘`, `g‘`, `sh`, `ch` + German `ä, ö, ü, ß` support).
- **Scale:** Display `40/48`, H1 `32/40`, H2 `24/32`, H3 `20/28`, Body-L `18/28`, Body `16/24`, Body-S `14/20`, Caption `12/16` (no sub-12px text).
- **Spacing Grid:** Strict `4px` base (`4, 8, 12, 16, 20, 24, 32, 40, 48`).
- **Radii:** `12px` (`rounded-xl`) controls/buttons, `16px` (`rounded-2xl`) cards, `20px` (`rounded-[20px]`) hero/large cards, `9999px` (`rounded-full`) pills/avatars.
- **Tap Targets:** Minimum `44x44px` (`size-11` / `min-h-11`) across all interactive buttons, tabs, language pills, and audio controls.
- **Motion:** `180ms` micro-interactions, `240ms` transitions (`cubic-bezier(0.22, 1, 0.36, 1)`), respecting `prefers-reduced-motion`.

---

## 3. Redesign Changelog

### Added

- **`/hoeren` (Hören A1–C2):** Uzbek-tailored German listening curriculum from 0 (Basic) to Expert (C2) with audio playback, key vocabulary, toggleable German/Uzbek transcript, instant `Tekshirish` feedback, and Uzbek pedagogical explanations.
- **Dual-mode Pronunciation Checker (`components/audio/pronounce-check.tsx`):** Circular Indigo mic with Web Speech API (`de-DE`) scoring + `MediaRecorder` voice-compare fallback for iOS Telegram Mini App (`WKWebView`).
- **Genus Suffix Rule Micro-Hints (`word-card.tsx`) & Audio Reinforcement on Feedback (`study.tsx`).**
- **Sidebar access to `/hoeren` (`shell.tsx`) and live Hören promo card on `/` & `/tests`.**

### Removed

- Public `/dev/components` link from the sidebar (`shell.tsx`).
- Dead decorative notification bell button (`shell.tsx`) and dead-end `"Mock Imtihonlar / Tez kunda"` tease card (`dashboard.tsx`).
- Redundant 3-step pill bar & cluttered search/sort/filter/cards-toggle bars above `Lektion` / `Kategoriya` word cards (`detail.tsx`, `study.tsx`).
- Internal `"Manba: siz taqdim etgan mavzuli ro‘yxat."` note from `WordCard`.

### Improved

- **44x44px Tap Targets Everywhere:** Upgraded header theme toggle, mobile profile avatar, language switcher buttons (`uz`/`ru`/`en`), and `Kun so‘zi` audio button from `36px`/`28px` to `44x44px`.
- **WCAG AA Contrast:** Fixed dark text on dark navy `Kun so‘zi` card (`dashboard.tsx`) and active mobile bottom navigation tab (`bg-[#4338CA] text-white`).
- **Typography Floor:** Eliminated `9px`, `10px`, and `11px` text in `shell.tsx` and `dashboard.tsx`.
- **Form Accessibility (`profile.tsx`):** Added `id`, `name`, `autoComplete`, and `min-h-12` (`48px`) sizing to profile & security inputs.
- **Mobile Study Ergonomics (`exercise.tsx`, `study.tsx`):** Compact viewport fit so `Tekshirish` never hides behind mobile Safari/TMA toolbars; one-tap letter tiles for `typing` (no keyboard popup, single-use disabled tiles); concise 1-screen completion summary.
