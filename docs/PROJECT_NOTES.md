# PROJECT_NOTES — Wortschatz

## Joriy bosqich — F release bajarildi; tashqi bog‘liqliklar qolgan

- Production web READY:65b23a4, GitHub main bilan bir xil kod. Web va native private GitHub CI muvaffaqiyatli.
- Cloud027/028 qo‘llandi;8 yangi jadvalda RLS, server-only RPC. Kontent/litsenziya/foydalanuvchi natijalari o‘zgarmadi.
- Android0.1.4/code6 APK imzosi tekshirildi; iOS0.1.4 simulator build tayyor. Haqiqiy iPhone/TestFlight emas.
- Jonli web sahifalari/OAuth-start/consent API tekshirildi; yangi0.1.4 physical auth/audio hali tasdiqlanmagan.
- Speak WSS+cleanup, Sentry DSN va Apple signing hali kerak; to‘liq acceptance criteria bajarildi deb aytilmaydi.
- Tafsilot: `RELEASE_F.md`, `release-f-verification.json`.

## Davomiy tekshiruv — runtime xizmatlari (2026-11-27)

- LiveKit Build va Sentry bepul hisoblari user tasdig‘i bilan ochildi. Secretlar faqat Vercel server/Vault va repodan tashqaridagi himoyalangan faylda; mobilga faqat ochiq DSN.
- Production 385a4b9: dpl_4PKqLp8dWCCXeXyzdC7D3kyKKwct READY; Speak=true, AI=false. LiveKit yozuvsiz, auto-room-create o‘chiq.
- Cloud029/030 qo‘llandi; Vault-backed 15 soniyali cron faol. Haqiqiy synthetic cloud session + LiveKit room avtomatik 20 soniyada yopildi; test identifikatorlari olib tashlandi.
- Sentry SDK sinov eventi 34e3a67a8e2e47dfbdf98b3b9342d169 dashboard’da ko‘rildi: asl xabar/extra o‘rniga Application error. Keyin org IP saqlashni bloklash/default scrubber yoqildi. Replay/tracing/AI/source-upload yoqilmadi.
- 318 unit +1 mavjud skip,16 mobil brauzer testi,lint/TS/build va GitHub CI muvaffaqiyatli. Web PR#2 merge qilindi.
- Alohida local disposable Supabase + haqiqiy LiveKit Cloud bilan 2/3 audio E2E o‘tdi: ikki tomonlama tone, mute, report/block, waitlist, permission/origin/age gate. Tarmoq uzilgandan keyingi avtomatik media tiklanishi 30s chegarada o‘tmadi — ochiq regression, to‘liq acceptance hali bajarilmadi. Birinchi default fake-device o‘lchovi jim edi; WAV tone bilan haqiqiy nonzero peak tasdiqlandi.
- Mobile0.1.5 Android/code7 va iOS simulator/build1 FINISHED; fizik iPhone/TestFlight emas. EAS preview DSN kiritilgan; oldingi0.1.4 emulator sessiya tiklash/sync o‘tdi, yangi0.1.5 fresh Telegram auth hali tasdiqlanmagan.
- Lighthouse yangi o‘lchov:87/100/100/60; FCP/LCP1.4s, TBT340ms. SEO noindex qasddan. 90+ hali bajarilmadi.
- Release dalillari: docs/runtime-services-verification.json. Keyingi ish: tarmoqdan qaytganda media recovery,0.1.5 qurilma auth,performance90+.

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
