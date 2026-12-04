# Lummeo — Web ↔ Mobil (Expo) Parity Jadvali

**Sana:** 2026-12-04  
**Feature flag:** `BILLING_ENABLED=false` (bepul davr — qulf, narx va IAP UI yashirin; flag `true` qilinganda tayyor abstraksiya ulanadi).  
**Umumiy yadro:** `packages/core/index.ts` (`german-search.ts`, `entitlements.ts`, `ARTICLE_TOKENS`, `createLummeoApiClient`).

| #   | Funksiya                                                                                        | Boshlang‘ich holat (oldin) | Hozirgi holat (Expo) | Mobil fayl / Manba                                                      |
| --- | ----------------------------------------------------------------------------------------------- | -------------------------- | -------------------- | ----------------------------------------------------------------------- |
| 1   | Umumiy yadro (`german-search`, `entitlements`, rang tokenlari)                                  | Yo‘q                       | **Bor**              | `packages/core/index.ts`                                                |
| 2   | `BILLING_ENABLED=false` bepul rejim (0 ta qulf/narx)                                            | Yo‘q                       | **Bor**              | `lib/billing/entitlements.ts`                                           |
| 3   | Tezkor qidiruv (`DE \| UZ \| DE↔UZ`, `ä ö ü ß`, fuzzy, ovozli)                                  | Yo‘q                       | **Bor**              | `mobile/src/app/wisdom-search.tsx`                                      |
| 4   | So‘z kartochkasi v2 (artikl, plural, CEFR, Goethe/telc, Top #, `✅ Tekshirilgan`, akkordeonlar) | Qisman                     | **Bor**              | `mobile/src/app/wisdom-search.tsx`                                      |
| 5   | AI Tarjimon (`Natural`, `Formal Sie`, `Informal du`, `Goethe/telc`)                             | Yo‘q                       | **Bor**              | `mobile/src/app/ai-translate.tsx`                                       |
| 6   | My Words (shaxsiy guruhlar + ikonka/emoji tanlash)                                              | Qisman                     | **Bor**              | `mobile/src/app/my-words.tsx`                                           |
| 7   | O‘rganish: A0 → A1 yo‘li, SRS, flashcards, `der/die/das`, imlo, rasmli lug‘at                   | Qisman                     | **Bor**              | `mobile/app/a0.tsx`, `mobile/src/app/(tabs)/study.tsx`, `games.tsx`     |
| 8   | 4 ko‘nikmali CEFR testlar & Placement                                                           | Bor                        | **Bor**              | `mobile/app/cefr-tests.tsx`                                             |
| 9   | Oflayn lug‘at yuklash (`yuklanmoqda → saqlanmoqda → tayyor`)                                    | Yo‘q                       | **Bor**              | `mobile/src/lib/offline-pack.ts`                                        |
| 10  | Deep link (`/de/<so‘z>` ilovada ochilishi)                                                      | Yo‘q                       | **Bor**              | `mobile/src/app/de/[word].tsx`                                          |
| 11  | Audio talaffuz (`expo-speech` + offline kesh)                                                   | Qisman                     | **Bor**              | `mobile/lib/audio-cache.ts`, `wisdom-search.tsx`                        |
| 12  | 5 talik pastki navigatsiya (Bosh sahifa, Lug‘at, O‘rganish, Mening so‘zlarim, Profil)           | Bor                        | **Bor**              | `mobile/src/app/(tabs)/_layout.tsx`                                     |
| 13  | Retention: Word Shorts, Top 3000, Roadmap & So‘rov                                              | Yo‘q                       | **Bor**              | Web + `mobile/src/app/wisdom-search.tsx`                                |
| 14  | Monetizatsiya / IAP (RevenueCat / expo-iap)                                                     | Keyinga qoldirilgan        | **Bor (flag=false)** | `lib/billing/payments.ts` (keyin `BILLING_ENABLED=true` bilan yoqiladi) |
