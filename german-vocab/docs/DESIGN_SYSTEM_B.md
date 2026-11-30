# B — umumiy dizayn tizimi

Token manbasi: `lib/design/tokens.json`; CSS: `npm run design:generate`; mobil: `cd mobile && npm run sync:shared` (script mavjud bo‘lmasa `node scripts/sync-shared.mjs`).

Web: `components/ui/primitives.tsx`, `selection.tsx`, `modal.tsx`, `button.tsx`.
Native: `mobile/src/components/design/index.tsx`; mavjud `ui.tsx` umumiy komponentlarga ulanadi.
Button, Card, Input, Badge, ArticleBadge, Avatar, ProgressBar/Ring, Skeleton, EmptyState, ListItem, Toast, SegmentedControl, Tabs, Modal va BottomSheet tayyor.

Mahalliy ko‘rish: web `/design-system`; Expo web `/design-system`. Production’da gallery yopiq. `npm run check`, `npm run build`, `npm run design:report`.

Tekshiruv: canonical 333 test; 56 kontrast juftligi (matn minimum 5.24:1, boshqaruv minimum 4.76:1). 360px interaktiv elementlar minimum48px; modal Tab/ShiftTab/Escape/fokus qaytishi, disabled tabs, sheet pastga joylashuvi tekshirildi. Native RNweb yangi konsolda xato/ogohlantirish yo‘q; Android/iOS/web JS export o‘tdi. Bu yangi signed binary yoki fizik iOS sinovi emas.

Noto Sans OFL manbasi va deterministik tayyorlash: `scripts/design/`; glyph hisoboti `design-font-report.json`; kontrast hisoboti `design-contrast-report.json`.

Auth, provider, baza, lug‘at nashri o‘zgarmagan. Ekranlar C, Speak/AI D, deploy/build F bosqichida. Butun sayt uchun WCAG sertifikati da’vo qilinmaydi.
