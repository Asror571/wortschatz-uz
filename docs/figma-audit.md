# Figma Audit — Lummeo (Wortschatz UZ)

- **Source:** `https://www.figma.com/make/BookVnsvWWG1XVbJmYD2XS/Wortschatz-UZ-Learning-App`
- **Inspected Title:** `Lummeo — Bir so‘zdan yangi dunyoga`
- **Extracted Bundle:** `3.4 MB` JS + `57.5 KB` CSS (`Nunito` font, Tailwind CSS v4)

## 1. Brand Identity (Updated)
- **App Name:** `Lummeo` (wordmark rendered in lowercase `lummeo`, `Nunito 900`, `letter-spacing: -1.14px`)
- **Tagline:** `Bir so‘zdan yangi dunyoga.`
- **Logo Mark (`BrandMark`):** Soft 3D indigo speech-bubble (`#4338CA` face, `#2A2490` 3D edge, `#7C76F0` highlight arc) with white `m` monogram and amber sparkle dot (`#F59E0B` / `#FFE29A`).

## 2. Design Tokens
### Typography
- Primary font: `"Nunito", sans-serif` (weights 400, 700, 800, 900)
- Type scale: `--type-title: 1.75rem`, `--type-display: 2rem`, `--type-hero: 2.375rem`, `--type-word: 2.75rem`

### Radii & Shadows
- `--radius-lg: 24px`, `--radius-button: 16px`, `--radius-card: 24px`
- `--shadow-surface: 0 2px 0 #17153b03`
- `--shadow-raised: 0 4px 0 var(--primary-edge)`
- `--shadow-decoration: 0 18px 0 #0d0c251a`

### Brand & Semantic Colors
- `--primary-color: #4338ca`, `--primary-edge: #2a2490`, `--primary-highlight: #7c76f0`
- `--secondary-color: #17153b`
- `--accent-color: #f59e0b`, `--accent-edge: #b45309`, `--brand-sparkle: #ffe29a`
- Articles: `--der: #3b82f6`, `--die: #f43f5e`, `--das: #22c55e`

### Light Theme (`[data-theme="light"]`)
- `--bg-color: #f8f8fd`
- `--surface-color: #fff`
- `--text-color: #17153b`
- `--muted-color: #4a4770`
- `--border-color: #e5e3f3`
- `--border-strong: #d2cded`
- `--subtle-color: #f3f2ff`
- `--track-color: #e8e5f8`
- `--action-text: #4338ca`
- `--accent-soft: #fff4de`
- `--accent-text: #875007`
- `--hero-color: #f3f2ff`

### Dark Theme (`[data-theme="dark"]`)
- `--bg-color: #100f26`
- `--surface-color: #1c1a3d`
- `--text-color: #f3f2ff`
- `--muted-color: #bfbcdb`
- `--border-color: #333057`
- `--border-strong: #4d477a`
- `--subtle-color: #252247`
- `--track-color: #343057`
- `--action-text: #b9b1ff`
- `--accent-soft: #3f2d16`
- `--accent-text: #ffd18a`
- `--hero-color: #27224f`

## 3. Screens in Figma Make
1. `home` (`Bosh sahifa`) — Dark hero card with Lummeo 3D mark (`Hallo! 🇩🇪` / `Salom! 🇺🇿`), daily wins (`Bugungi kichik g‘alabalar`), daily goal, streak & XP pills.
2. `lessons` (`O‘rganish`) — Lesson path (`LessonPath.tsx`) + 3-stage study flow (`meet` -> `recall` -> `complete`).
3. `games` (`O‘yinlar`) — Article (`der/die/das`), typing, picture, matching games.
4. `dictionary` (`Lug‘at`) — Searchable vocabulary list with category/article filters & word detail modal.
5. `categories` / `articles` — Topic & article drill views.
6. `profile` (`Profil`) — User stats, daily goal, sound/haptics/theme toggles, `InstallApp` PWA prompt.
7. `kit` (`?view=brand` / `Brend qo‘llanmasi`) — Brand & design token showcase.
8. `MobileApp` — Mobile-first viewport with bottom navigation bar (`Bosh sahifa`, `O‘rganish`, `O‘yinlar`, `Lug‘at`, `Profil`).

## 4. Screens NOT in Figma (to be built in Lummeo Design System)
- `/login` & `/register` (Email+parol, Google OAuth, Telegram Login Widget & Mini App auto-auth)
- `/tests` (A1–B2 daraja testlari, vaqt chegarali test, natijalar va xatolar tahlili)
- `/admin` (KPI dashboard, foydalanuvchilar, so'z/kategoriya CRUD, test builder, CSV/JSON import-export, audit log)
- `/tg` (Dedicated Telegram Mini App entry wrapper with `@telegram-apps/sdk`, BackButton, MainButton, Haptics, Telegram theme sync)
