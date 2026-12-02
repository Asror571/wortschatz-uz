# Wortschatz-UZ: Figma Make 1:1 Parity Report

**Date:** 2026-12-01
**Figma Make Source:** `https://www.figma.com/make/BookVnsvWWG1XVbJmYD2XS/Wortschatz-UZ-Learning-App`
**Audit Document:** [`/docs/figma-audit.md`](./figma-audit.md)

---

## 1. Completed Steps

1. **STEP 0 & 1 — Design Extraction & Full Audit (`/docs/figma-audit.md`)**:
   - Extracted the live Figma Make bundle (`index-By25vBpi.css`, `App.tsx`, `MobileApp.tsx`) and captured reference screenshots across Desktop (`1440×900` Light & Dark) and Mobile (`390×844`).
   - Mapped all Figma screens, tokens, components, animations, SVG assets, and Uzbek copy to Next.js App Router routes.
2. **STEP 2 — Design Tokens & Typography**:
   - Loaded `Plus Jakarta Sans` (`400`, `500`, `600`, `700`) via `next/font/google` in `app/layout.tsx`.
   - Aligned `[data-theme="light"]` and `[data-theme="dark"]` CSS variables (`--bg`, `--card`, `--text`, `--muted`, `--line`, `--line-strong`, `--soft`, `--track`, `--indigo`, `--indigo-soft`, `--hero`, `--hero-border`, `--amber-soft`, `--amber-text`), `.surface` (`24px` radius), `.brand-mark`, `@keyframes shake`, `@keyframes confetti`, `.animate-shake`, `.animate-confetti`, and `prefers-reduced-motion` in `app/globals.css`.
3. **STEP 3 — Shared Components & `/dev/components`**:
   - Replaced `WortschatzMascot` in `components/design/mascot.tsx` with the exact Figma Make `Bilimdon` purple owl SVG (`260×230`) + `Los geht’s! ✨` bubble.
   - Aligned Soft 3D `Button` (`components/ui/button.tsx`) with `rounded-2xl border-b-4` press physics (`active:translate-y-1 active:border-b-0`) and exact Figma colors (`#4F46E5/#3730A3`, `#F7B42C/#B97610`, `#22C55E/#15803D`, `#F43F5E/#BE123C`).
   - Updated `Shell` (`components/learning/shell.tsx`) to the `228px` desktop sidebar (`w. wortschatz.uz`, `SIZNING SAYOHATINGIZ`, 5 primary tabs, motivational card, `UI Kit & qo‘llanma` link to `/dev/components`, user mini card) and 5-tab mobile bottom bar.
   - Created `/dev/components` (`app/dev/components/page.tsx`) matching Figma's `Soft 3D · Wortschatz-UZ` UI Kit.
4. **STEP 4 & 5 — Pages & Responsive Parity**:
   - Aligned `Dashboard` (`components/learning/dashboard.tsx`), `ProfileHome` (`components/study/profile.tsx`), `StudyHub` (`components/study/hub.tsx`), `PracticeHub` (`components/games/practice.tsx`), and `messages/uz.json` copy (`Nav.hubTitle`, `Nav.hubDetail`, `Dictionary.title`, `Dictionary.intro`).

---

## 2. Verification Results

- `npm run design:check`: **Passed** (`Design tokens are current`)
- `npm run locales:check`: **Passed** (`3300 checks passed` across `uz`, `en`, `ru`)
- `npm run lint`: **Passed** (0 errors)
- `npm run typecheck`: **Passed** (`tsc --noEmit` 0 errors)
- `npm test` (`vitest run`): **44 test files passed, 355 tests passed**
- Visual verification via Playwright screenshots at `1440×900` (Light & Dark) and `390×844` across `/`, `/study`, `/games`, `/words`, `/profile`, and `/dev/components`.
