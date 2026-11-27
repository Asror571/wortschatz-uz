# C — web va mobil ekranlar

## Natija
- Bosh sahifa: bugungi maqsad, haqiqiy Tashkent streak, davom ettirish, yaqin takrorlash va 5 so‘zli sinov.
- O‘rganish: alohida Kategoriyalar/Darslar/Artikllar kartalari, keyin lug‘at/qidiruv. Eski `/words`, `/study/review`, mobil `/library`, `/review`, `/games` manzillari ishlaydi.
- Besh tab: Bugun/O‘rganish/O‘yinlar/Gaplash/Profil. Gaplash faqat D haqida aniq kutish holati, mikrofon yoki matching yo‘q.
- Flashcard: web va RN’da javob ochilishi, baholash tugmalari va gorizontal swipe; rasm, ko‘plik va mavjud manba misollari. Reduced motion hurmat qilinadi. Audio katalogini yaratish bu bosqichda bajarilmaydi.
- O‘yinlar: artikl, juftlashtirish, tinglash, yozish, viktorina kartalari. Audio bo‘lmasa tugma bloklanadi. Native juftlashtirish/viktorina/yozish — erkin mashq, SRS/XP’ni o‘zgartirmaydi. Mavjud baholanadigan darslar o‘z hisobini saqlaydi.
- Rekordlar qurilma va hisobga bog‘liq; avtomatik cross-device sync emas. Bo‘sh rekord uydirilmaydi; buzilgan JSON inkor qilinadi. Native matching urinishi xato bo‘lsa, hisobga olinadi.
- Profil: haqiqiy statistika va mavjud account/sozlamalar yo‘llari; umumiy komponentlar va tokenlar.

## Ishga tushirish
Web canonical: `APP_URL=http://localhost:3015 npm run dev -- --hostname 127.0.0.1 --port 3015`; ochish `http://127.0.0.1:3015/study`.
Mobil: `cd mobile && npm run web -- --localhost --port 8088`; ko‘rish `http://127.0.0.1:8088`.
Mahalliy ichki sinov uchun mavjud Supabase va `.env.local` kerak; public kontent litsenziya/review darvozasi saqlanadi.

## Tekshiruv
`npm run check`; `npm run build`. Mobil `npm run lint`, `npm run typecheck`, `npx expo export --platform all`.
Web Playwright: `tests/e2e/screen-system.spec.ts`, `navigation.spec.ts`. Native preview testi: `tests/e2e/native-screens.spec.ts`; `NATIVE_CATALOG_PATH=/absolute/path/mobile/src/data/pilot.json` belgilang va8088’da Expo’ni ishga tushiring. Corpus yo‘li berilmasa faqat shu native testlar aniq sabab bilan skipped bo‘ladi.
Brauzer:360px web va RNweb; native quiz yakuni/rekord va6juft; legacy qaytish/resume, xato/retry, lug‘at/qidiruv, flashcard ochish baholanmasligi.
Bu RNweb/JS export tekshiruvi; yangi signed APK, iPhone fizik qurilma yoki TestFlight testi emas. O‘zgarishlar F’da deploy/build qilinadi.

## Keyingi darvoza
D: haqiqiy Speak audio, matching xavfsizligi va AI “Tez orada”/waitlist. C’da xizmat ochilmagan, kalit/migratsiya kiritilmagan, provider/auth/kontent nashri o‘zgarmagan.

Yakuniy dalil: canonical335 unit; release300 passed/1 old skipped;14 brauzer sinovi passed (native corpus bilan); native lint/TS va uch platforma JS export o‘tdi.
