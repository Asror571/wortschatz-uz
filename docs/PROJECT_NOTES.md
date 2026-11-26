# PROJECT_NOTES — Wortschatz

## Joriy bosqich — E tugadi, F tasdig‘i kutilmoqda

- Web/native uz/ru/en interfeys, qurilmada saqlanadigan til, default-off diagnostika va agregat analytics tayyor; kontent/review/license qoidalari saqlandi.
- Release314 unit passed/1 old skipped; to‘liq browser84 passed/2 timeout/3 optional native skipped, ikki timeout alohida qayta sinovda2 passed.
- Web production build/lint/TS, native lint/TS va Android/iOS/web JS export o‘tdi; production dependency audit ikkala loyihada0.
- CI/hooklar va Sentry integratsiya tayyor, ammo GitHub CI ishga tushirilmagan va Sentry DSN ulanmagan. Native monitoring faqat JS xatolari.
- 028 agregat metrics migratsiya faqat lokal bazada; cloud, push, deploy va signed mobil build F’da. Speak WSS+cleanup worker va Apple signing bog‘liqliklari saqlanadi.
- Tafsilot va tekshiruv: `POLISH_E.md`, `polish-e-verification.json`.

## Stek va ish joylari

Next.js16.4 App Router, React19, strict TypeScript, Tailwind4, next-intl, Supabase Auth/Postgres/Storage/RLS; Zustand/React Query; Vitest/Playwright. Mobil: Expo58, RN0.88, Expo Router, AsyncStorage va SecureStore. Mavjud stek saqlanadi; hozir papkalar ko‘chirilmaydi.
Asosiy workspace: `/home/asrorbek/my-video/german-vocab`; toza web release/GitHub checkout: `/home/asrorbek/.codex/deployments/wortschatz-uz`; EAS checkout: `/home/asrorbek/.codex/deployments/wortschatz-mobile`. Katta, aralash workspace’ni bulk-stage qilmaslik.

## Kerakli fayllar xaritasi

| Qism                       | Manba                                                                                                                          |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| Web ko‘rinish, navigatsiya | `app/globals.css`, `components/learning/shell.tsx`, `lib/navigation/tabs.ts`                                                   |
| UI asoslari                | `components/ui/button.tsx`, `components/design/icon.tsx`; mobil `mobile/src/components/ui.tsx`, `mobile/src/lib/appearance.ts` |
| Home/Study/mashqlar        | `components/learning/`, `components/study/`, `app/study/`, `app/games/`; mobil `mobile/src/app/`                               |
| Auth/API/baza              | `app/auth/`, `lib/auth/`, `lib/supabase/`, `app/api/`, `supabase/migrations/`                                                  |
| SRS/umumiy mantiq          | `lib/srs/`, `lib/typing/`; mobil nusxa `mobile/scripts/sync-shared.mjs` orqali                                                 |
| Matnlar/testlar            | `messages/uz.json`, `i18n/request.ts`, `mobile/src/data/uz.json`, `tests/`, `mobile/tests/`                                    |

## Audit xulosasi

- Ishlaydi: web Google/Telegram, Android0.1.3 Telegram, bitta hisob, guest merge, SecureStore’dan sovuq restart, SRS va mashqlar. Google Android oxirgi kirishi foydalanuvchi tanlovi bilan tekshirilmagan. iOS0.1.3 faqat simulator build.
- UI qarzi: web ko‘k, auth teal, mobil yana boshqa palitra; komponentlar yetarlicha umumiy emas. Radius/spacing/fokus va loading holatlari izchil emas.
- Hozir tablar Bugun/O‘rganish/Takrorlash/Lug‘at/Profil; Games alohida ekran, Speak yo‘q. Yangi tuzilishda lug‘at/qidiruv va takrorlash yo‘qolmasligi kerak.
- UI i18n hozir faqat uz; ru/en, Speak, AI waitlist, push/monitoring va to‘liq store tayyorgarligi yetishmaydi. Audio pipeline bor, ammo tayyor to‘liq audio katalog yo‘q. Lighthouse90+ hali o‘lchov bilan tasdiqlanmagan.
- Public corpus litsenziyasi, SMTP, Apple signing va LiveKit sozlamalari release bog‘liqliklari. Soxta muvaffaqiyat yoki avtomatik public nashr bo‘lmaydi.

## Qaror va taxminlar

- Reference’dan tartib/ierarxiya olinadi; brend, pullik tariflar, reyting va 3D bezaklar ko‘chirilmaydi. Tafsilot: `DESIGN_REFERENCE_AUDIT.md`.
- B: bitta token manbasi → CSS va RN; brand ko‘k, accent binafsha taklifi. 4/8px spacing,20–24px kartalar,44px+ target, light/dark, reduced-motion. Ranglar B’da kontrast bo‘yicha o‘lchanadi.
- C: tablar Bosh sahifa/O‘rganish/O‘yinlar/Gaplash/Profil. Qidiruv va lug‘at Study ichida, takrorlash Home’da; eski URL/deep linklar saqlanadi.
- D: LiveKit boshqariladigan WebRTC taklifi — web/RN uchun umumiy media infrasi, token serverda yaratiladi. Matching Supabase’da atomik navbat/lease bilan. Taxmin:18+ tasdig‘i, anonim identifikator, audio-only, yozuvsiz, report/block. Hozirgi global `microphone=()` headeri Speak uchun tor doirada o‘zgartirilishi kerak. Servis ochish/to‘lov va mikrofon ruxsati A’da bajarilmaydi.
- AI D’da faqat “Tez orada”, `AI_ENABLED=false`, haqiqiy consentli waitlist; AI chaqiruvi/xarajati yo‘q. SMTP bo‘lmasa email yetkazildi deb ko‘rsatilmaydi.
- Kontent manbasi/review/license va SRS Tashkent chegaralari saqlanadi; hech qanday tarjima yoki misol jim tuzatilmaydi. Har bosqich yakunida commit +10 qatordan qisqa hisobot +tasdiq kutiladi.

## A–F reja va qabul darvozasi

| Bosqich | Natija va tekshiruv                                                                        |
| ------- | ------------------------------------------------------------------------------------------ |
| A       | Shu xarita, reference audit va xavflar; faqat hujjatlar                                    |
| B       | Umumiy token/komponentlar;360px/light/dark/klaviatura/kontrast tekshiruvi                  |
| C       | Home,Study,Flashcard,Games,Profil web+mobil;2 tap va regression oqimlari                   |
| D       | Speak+AI waitlist;ikki alohida sessiyada haqiqiy audio, report/block va uzilish sinovi     |
| E       | Tozalash,format/CI,uz/ru/en,monitoring;lint/typecheck/unit/E2E/build                       |
| F       | GitHub push,web deploy,EAS build va store checklist;haqiqiy qurilma/store cheklovlari aniq |

Tekshiruv: web `npm run check`, `npm run build`; mobil `npm run lint`, `npm run typecheck`; keyin o‘zgargan oqim uchun Playwright/qurilma testi. A’da hujjat-only bo‘lgani uchun mavjud baseline qayd etildi, testlar qayta ishga tushirilmadi.
