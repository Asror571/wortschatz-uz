# Wortschatz-UZ: Figma Make Full Design Audit

> **Source of Truth:** Figma Make (`BookVnsvWWG1XVbJmYD2XS/Wortschatz-UZ-Learning-App`)
> **Extracted from:** `bundle-css.css` (`index-By25vBpi.css`), `App.tsx` (Desktop), `MobileApp.tsx` (Mobile)
> **Status:** STEP 1 Complete — Ready for STEP 2 (Design Tokens)

---

## 1. Screen & Route Mapping (Figma Make → Next.js App Router)

| Figma Make Screen (`page` / `tab`) | Viewports & Themes | Next.js Route | Status | Notes |
| --- | --- | --- | --- | --- |
| **Bosh sahifa** (`home`) | Desktop (1440×900), Mobile (390×844), Light & Dark | `/` (`app/page.tsx`) | `needs restyle` | Replace top-nav shell with Figma 228px left sidebar (desktop) / bottom tab bar (mobile), 2-column grid (`minmax(0,1fr) 310px`), hero with `Mascot` owl + `Davom etish` amber 3D button, 3 starter cards (`Kategoriyalar`, `Darslar A1.1`, `Artikllar`), `Xotirani charxlaymizmi?`, `Kunlik maqsad` ring, `To‘xtamang!` 7-day streak, `Kun so‘zi` (`die Möglichkeit`). |
| **O‘rganish** (`lessons`) | Desktop, Mobile, Light & Dark | `/study` (`app/study/page.tsx`) & `/study/lessons` (`app/study/lessons/page.tsx`) | `needs restyle` | Header `Sizning kichik g‘alabalaringiz.` / `A1.1 · 12 darsdan iborat katta sayohat`, quick filter pills (`📁 Kategoriyalar`, `🔵 Artikllar`), vertical lesson roadmap cards (`1-DARS`..`12-DARS`) with check/active/locked state and progress bar. |
| **Kategoriyalar** (`categories`) | Desktop, Mobile, Light & Dark | `/categories` & `/study/categories` | `needs restyle` | 6+ topic cards with pastel tints (`#fff2df`, `#fcebe7`, `#eaf1ff`, `#e8f5ee`, `#fff4d6`, `#edf1e6`), emoji icon, word count, progress bar. |
| **Artikllar** (`articles`) | Desktop, Mobile, Light & Dark | `/articles` & `/study/articles` | `needs restyle` | Interactive `der / die / das` trainer with color-coded chips (`blue-100/700`, `rose-100/700`, `green-100/800`), 3D answer buttons, +15 XP & combo counter. |
| **Study Session / Flashcards** (`session` modal: `meet` → `recall` → `complete`) | Desktop, Mobile, Light & Dark | `/study/session` & `/study/review` | `needs restyle` | 3-stage flow: `meet` (3D flip flashcard + `↻ Ma’nosini ko‘rish uchun bosing`), `recall` (`Bilmayman` coral / `Bilaman` green 3D buttons + `1 / 2 / 3` & `Space` shortcuts), `complete` (`BUGUNGI KICHIK G‘ALABA`, `Siz buni uddaladingiz! 🎉`, confetti). |
| **O‘yinlar** (`games` + sub-games `picture`, `memory`, `typing`, `mistakes`) | Desktop, Mobile, Light & Dark | `/games` (`app/games/page.tsx`) | `needs restyle` | Header `O‘ynang. O‘rganing. Yodingizda qolsin.` / `Besh daqiqa zavq — bir umrga bilim.`, 2×2 game cards (`Rasmni taning`, `Xotira juftliklari`, `Yozib topish`, `Xatolar ustaxonasi`) on desktop + `Kun tavsiyasi: Artikl ustasi` banner on mobile. |
| **Lug‘at** (`dictionary` + word detail) | Desktop, Mobile, Light & Dark | `/words` (`app/words/page.tsx`) & `/words/[id]` | `needs restyle` | Header `Har bir so‘z — yangi imkoniyat.`, search bar with `DE ⇄ UZ` badge, filter pills (`Barchasi`, `Rasmli`, `Yangi`, `Qiyin so‘zlar`), word rows with emoji tile, `Article` pill (`der`/`die`/`das`), translation, speaker button, empty state (`Bu so‘z topilmadi`). |
| **Profil & Sozlamalar** (`profile`) | Desktop, Mobile, Light & Dark | `/profile` (`app/profile/page.tsx`) & `/profile/settings` | `needs restyle` | Header `Harakatlaringiz izsiz qolmaydi.`, profile card (`Asror Karimov`, `🌱 A1 · Boshlang‘ich sayohatchi`), 3 stat tiles (`128 O‘rganilgan so‘z`, `92% Aniqliq`, `1240 Jami XP`), `🔥 Bilim odati · so‘nggi 12 hafta` heatmap, `Kichik g‘alabalar, katta faxr`, right-side `Sizga mos sozlamalar` (`UZ / RU / EN`, `Qorong‘i rejim`, `Ovoz`, `Tebranish`). |
| **Mock imtihonlar** | Desktop, Mobile | `/mock-exams` (`app/mock-exams/page.tsx`) | `exists (align tokens)` | Styled with `.surface`, Soft 3D buttons, and Figma theme tokens. |
| **UI Kit & qo‘llanma** (`kit`) | Desktop, Light & Dark | `/dev/components` (`app/dev/components/page.tsx`) & `/design-system` | `missing (/dev/components)` | Create `/dev/components` matching Figma `01 / Ranglar va tipografiya`, `02 / Tugmalar va holatlar`, `03 / Harakat va qayta aloqa`, `04 / Tizim holatlari` (empty, loading, error). |
| **Onboarding / Auth / Progress / Speak** | Desktop, Mobile | `/onboarding`, `/login`, `/welcome`, `/progress`, `/speak` | `exists (needs token alignment)` | Inherit Soft 3D tokens, `Plus Jakarta Sans`, `.surface`, and 3D `Button` physics. |

---

## 2. Design Tokens Extracted from Figma

### Theme Variables (`[data-theme="light"]` & `[data-theme="dark"]`)
| Token | Light Mode | Dark Mode | Usage |
| --- | --- | --- | --- |
| `--bg` | `#f7f8fc` | `#0b1020` | Page canvas background |
| `--card` | `#ffffff` | `#151b33` | Card / sidebar / topbar surface |
| `--text` | `#24263b` | `#f0effb` | Primary text |
| `--muted` | `#686b7d` | `#abb0c6` | Secondary / helper text |
| `--line` | `#e9eaf1` | `#29304c` | Card & divider borders (1px solid) |
| `--line-strong` | `#d6d8e4` | `#3d4562` | Hover / emphasized borders |
| `--soft` | `#f6f6fa` | `#1d2440` | Subtle stat tiles / inner panels |
| `--track` | `#efedf7` | `#29304b` | Progress bar & ring track |
| `--indigo` | `#6654c9` | `#b3a5ff` | Brand accent text / active nav text |
| `--indigo-soft` | `#efecfc` | `#2b2552` | Active nav pill & soft badge fill |
| `--hero` | `#f0edfc` | `#231e41` | Hero card background |
| `--hero-border` | `#e4def7` | `#3a315d` | Hero card border |
| `--amber-soft` | `#fff4df` | `#3b2d1b` | Streak pill background |
| `--amber-text` | `#956014` | `#f5c36f` | Streak pill text |

### Brand & Soft 3D Button Tokens
- **Indigo (`indigo`)**: fill `#4F46E5`, text `#FFFFFF`, 3D bottom edge `#3730A3` (`border-b-4`)
- **Amber (`amber`)**: fill `#F7B42C`, text `#352302`, 3D bottom edge `#B97610` (`border-b-4`)
- **Success Green (`green`)**: fill `#22C55E`, text `#073F1C`, 3D bottom edge `#15803D` (`border-b-4`)
- **Danger Coral (`coral`)**: fill `#F43F5E`, text `#FFFFFF`, 3D bottom edge `#BE123C` (`border-b-4`)
- **Ghost (`ghost`)**: fill `var(--card)`, text `var(--text)`, 3D bottom edge `var(--line)` (`border-b-4`)
- **Brand Mark (`.brand-mark`)**: `35px × 35px`, `border-radius: 11px`, `background: #7868dc`, `box-shadow: 0 3px #5145a3`, white `w` + `#ffca62` dot `.`

### Fixed Grammatical Article Colors (Never Reused Elsewhere)
- **`der` (Masculine)**: Light `bg-blue-100 text-blue-700` (solid `#3B82F6` / `#1D4ED8`)
- **`die` (Feminine)**: Light `bg-rose-100 text-rose-700` (solid `#F43F5E` / `#BE123C`)
- **`das` (Neuter)**: Light `bg-green-100 text-green-800` (solid `#22C55E` / `#15803D`)

### Category Tint Tokens
- Oila: `#fff2df`
- Ovqat va ichimliklar: `#fcebe7`
- Transport: `#eaf1ff`
- Shahar: `#e8f5ee`
- Kundalik hayot: `#fff4d6`
- Tabiat: `#edf1e6`

### Typography, Radii & Spacing
- **Font Family:** `"Plus Jakarta Sans", sans-serif` (weights `400`, `500`, `600`, `700`)
- **Radii:**
  - Cards (`.surface`): `24px` (`rounded-3xl`)
  - Soft 3D Buttons: `16px` (`rounded-2xl`)
  - Article Badges: `8px` (`rounded-lg`)
  - Brand Mark: `11px`
  - Pills / Chips: `9999px` (`rounded-full`)
- **Touch Targets:** `min-h-12` (`48px`) on buttons/controls

---

## 3. Component Inventory & States

1. **`SoftButton` (`Button`)**:
   - Variants: `indigo`, `amber`, `green`, `coral`, `ghost`
   - States: `default` (`border-b-4`), `hover` (`hover:brightness-105`), `active/pressed` (`active:translate-y-1 active:border-b-0`), `disabled` (`disabled:cursor-not-allowed disabled:opacity-40`)
2. **`Surface` (`.surface`)**: `rounded-[24px] border border-[var(--line)] bg-[var(--card)]`
3. **`ArticleBadge` (`Article`)**: `der` / `die` / `das` color-locked pill
4. **`BrandMark`**: `w.` square badge (`#7868dc`, `box-shadow: 0 3px #5145a3`) + `wortschatz.uz` wordmark
5. **`Mascot` ("Bilimdon")**: Custom 260×230 SVG purple owl holding a golden book with stars
6. **`ProgressRing` / `Progress`**: SVG circular goal ring (`12/20`) + linear rounded-full bar (`bg-[var(--track)]`, fill `#8075ec`)
7. **`DesktopSidebar` + `TopBar`**: `228px` fixed left sidebar (`SIZNING SAYOHATINGIZ`, 5 nav items, motivational card `Har kuni biroz yaxshiroq.`, `UI Kit & qo‘llanma`, user card) + `72px` topbar (breadcrumb, `🔥 7 kun`, `⚡ 1,240 XP`, theme toggle, notifications)
8. **`MobileHeader` + `BottomTabBar`**: Sticky compact header (`w. wortschatz.uz`, `🔥 7`, dark toggle) + 5-tab fixed bottom bar (`Asosiy`, `O‘rganish`, `O‘yinlar`, `Lug‘at`, `Profil`)
9. **`Flashcard3D`**: Interactive flip card (`meet` → `recall` → `complete`) + keyboard hints (`Space`, `1 / 2 / 3`)
10. **System States**: Empty (`Hozircha bo‘sh`), Loading (`Yuklanmoqda...`), Error (`Ulanishda xatolik` + `Qayta urinish`)

---

## 4. Animations & Motion

- **3D Button Press**: `transition` (`150ms cubic-bezier(.4,0,.2,1)`), `hover:brightness-105`, `active:translate-y-1 active:border-b-0`
- **Shake (`.animate-shake`)**: `0.35s ease-in-out`, `translateX(0) → -5px → 5px → 0`
- **Confetti (`.animate-confetti`)**: `1.8s ease-out both`, 26 pieces (`#f5b537`, `#8c78ef`, `#91cab2`, `#f09fb7`), `translateY(550px) rotate(580deg)`
- **Reduced Motion**: `@media (prefers-reduced-motion: reduce)` collapses transition/animation durations to `0.01ms`

---

## 5. Assets

- **Font**: `Plus Jakarta Sans` (Google Fonts / `next/font/google`)
- **Mascot SVG**: Inline custom `Mascot` SVG (`260×230`) — extract into `components/design/mascot.tsx`
- **Icon Set**: Custom 24×24 stroke `1.7` SVG `Icon` set (`home`, `book`, `game`, `dictionary`, `user`, `arrow`, `chevron`, `sun`, `moon`, `bell`, `check`, `x`, `speaker`, `search`, `lock`, `flag`) — align `components/design/icon.tsx`

---

## 6. Copy & i18n Alignment (Figma Uzbek Strings vs Current `messages/uz.json`)

| Surface | Figma Make Exact Text | Current `messages/uz.json` / UI | Action |
| --- | --- | --- | --- |
| Brand | `wortschatz.uz` | `Wortschatz` | Align wordmark |
| Sidebar group | `SIZNING SAYOHATINGIZ` | `Bugun`, `O'rganish` | Add / align nav labels |
| Nav items | `Bosh sahifa`, `O‘rganish`, `O‘yinlar`, `Lug‘at`, `Profil` | `Bugun`, `O'rganish`, `O'yinlar`, `Gaplash`, `Profil`, `Mock imtihon` | Align primary 5 nav labels while keeping `/mock-exams` accessible |
| Home greeting | `GUTEN TAG! · XAYRLI KUN!` / `Salom, {name} 👋` / `Bugun yangi so‘zlar, yangi imkoniyatlar.` | `BUGUNGI KICHIK YUTUG'INGIZ` / `Keling, birga o'rganamiz.` | Update `Home` strings in `uz.json` |
| Home hero | `BUGUNGI SARMOYANGIZ` / `Katta orzular. Kichik qadamlar.` / `Nemis tilidagi keyingi suhbatingiz bugungi 5 daqiqadan boshlanadi.` / `Davom etish` | `BUGUNGI VAZIFA` / `10 ta yangi so'z bilan tanishing` | Update hero copy |
| Starter cards | `Qayerdan boshlaymiz?` / `Kategoriyalar`, `Darslar A1.1`, `Artikllar` | `O'quv yo'nalishlari` | Update section title & card copy |
| Games hub | `O‘ynang. O‘rganing. Yodingizda qolsin.` / `Besh daqiqa zavq — bir umrga bilim.` | `O'yinlar` | Update `Games` copy |
| Dictionary | `Har bir so‘z — yangi imkoniyat.` / `Nemischa yoki o‘zbekcha qidiring...` | `Lug'at` | Update `Dictionary` copy |
| Profile | `Harakatlaringiz izsiz qolmaydi.` / `Sizning bilimga to‘la sayohatingiz` | `Profil` | Update `Profile` copy |
