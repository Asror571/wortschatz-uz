# D bosqich — shaxsiy reja va native hisob

2026-11-20. Android/iOS native prototipining profil va hisobga saqlash qismi. Lug‘at matni yoki yangi media qo‘shilmadi.

## Natija

- Uch savolli reja: maqsad, o‘zi tanlagan daraja va 5/10/15/20 daqiqa. Tez boshlash mumkin. Daraja placement natijasi emas; mavjud A1/A2 manba darslari ko‘rsatiladi. Tugallanmagan mashq saqlanadi.
- Daqiqalik maqsad yangi so‘zlar limitidan alohida. Hozir vaqt hisobiga faqat javob berish vaqti kiradi; kartani o‘qish va tanaffus hisoblanmasligi ekranda yozilgan.
- Profil: XP, faollik darajasi (CEFR emas), Tashkent streak, aniqlik, haftalik ustunlar, uch kichik vazifa va beshta yutuq. Hisobsiz natijalar lokal; hisob yutuqlari server dalili bilan ochiladi.
- Native email/parol bilan kirish va ro‘yxatdan o‘tish. Sessiya iOS/Android SecureStore’da kichik bo‘laklarga ajratilib, atomik manifest bilan saqlanadi; auth token AsyncStorage’ga yozilmaydi. Brauzer preview’da native login atay o‘chirilgan.
- Har hisobning alohida lokal jurnali bor. Mehmon progressi faqat aniq import tugmasi bilan birlashadi; asl mehmon jurnali qoladi. Hisobdagi mavjud o‘zlashtirishni eski mehmon xatosi pasaytirmaydi.
- Server tasdiqlagan javoblar account keshidan chiqariladi; yuborilmaganlar qoladi. Qayta yuborish idempotent. Sync qo‘lda, oldingi planga qaytishda va dars tugaganda boshlanadi; bir so‘rovda 50 javob. Navbat qolsa tugma orqali davom ettiriladi.

## Server chegaralari

`/api/mobile/sync` haqiqiy Supabase bearer token’ini tekshiradi. User ID faqat tasdiqlangan hisobdan olinadi. Kontentga kirish o‘sha hisobning RLS’i bilan tekshiriladi; client bergan interval, XP yoki badge qabul qilinmaydi. O‘zgartirilgan token, begona Origin va body ichidagi user_id rad etiladi.

`202611200014_mobile_profile.sql` — own-account profil RLS’i, cheklangan word-goal RPC va service-only badge hisoblash. `202611200015_native_article_bridge.sql` — oldingi web o‘yin talablarini saqlagan holda server baholaydigan native artikl javoblari uchun atomik adapter. Migratsiyalar lokal Supabase’ga qo‘llangan.

Ichki 710 so‘z public tarqatishga tayyor deb belgilanmadi. Oddiy hisob internal-only so‘z uchun progress yuborsa, server uni ushlab qoladi; lokal javob o‘chirilmaydi. Public kontent review’i keyingi E bosqichida. Native Google/Telegram, push/reminder, liga/referral va do‘kon relizi bu kichik bosqichga kirmaydi. Email tasdiqlash va parolni tiklashning production pochta sozlamalari ham release oldidan kerak.

## Ishga tushirish

Web server: `APP_URL=http://localhost:3013 npm run dev -- --port 3013`. Lokal Supabase ishlashi kerak. Native papkada `.env.example` asosida faqat public URL/anon key sozlanadi; `npm start -- --port 8082 --max-workers 2`. Android loopback ulanishi uchun launcher 8082/3013/54321 portlarini adb reverse qiladi. Haqiqiy telefon uchun HTTPS backend sozlamasi talab qilinadi.

`npm run export:all` Hermes bundle yaratadi; bu APK/IPA yoki iPhone qurilma sinovi emas.

## Tekshiruv dalillari

- `npm run check`: ESLint, strict TypeScript va **194 test / 23 fayl** o‘tdi. SecureStore Unicode/katta sessiya/atomik xato, account izolyatsiyasi, idempotent guest import, cloud+pending XP/SRS takror hisoblanmasligi va eski guest xatosi cloud mastery’ni pasaytirmasligi qamrab olindi. SQL testlarda profil RLS’i, maqsad validatsiyasi va service-only badge dalili tekshirildi.
- Web Playwright: to‘liq yugurishda **71/73**, qolgan ikki test readiness muammosi tuzatilgach alohida qayta yugurishda **2/2** o‘tdi. Dars sarlavhasi endi faqat `h1` bilan tekshiriladi; kategoriya kartasidagi shu nom bilan adashtirilmaydi. Rasm testi client katalog tayyor bo‘lishini kutadi. 390px light etaloni vizual solishtirilib yangilandi: yagona farq eski etalonda qolgan Next development issue belgisining olib tashlanishi edi; mahsulot dizayni o‘zgarmagan. Etalonni yangilamasdan keyingi qayta test ham o‘tdi.
- Native web renderer: **7/7**. So‘z/artikl oqimlari, reload, appearance, due, SM-2, ekran o‘lchamlari va yangi onboarding → dars → profil persistence. 360px avtomatik onboarding oqimi 7.5s; bu haqiqiy foydalanuvchi usability tadqiqoti emas.
- Haqiqiy lokal Supabase: **4/4**, mock’siz. Yangi test haqiqiy email/password Auth JWT bilan word/article/profile/star sync, takror jo‘natish, guest-masteryni himoya qilish, boshqa hisob, public/internal kontent chegarasi, noto‘g‘ri token/Origin va spoof user_id’ni tekshiradi. Faqat vaqtinchalik test hisoblari yaratilgan va tozalangan.
- Native lint/typecheck va yakuniy Android/iOS Hermes/web export o‘tdi. Android emulyatorida native profil ochilib, yangi kartalar va nol vaqt maqsadi ko‘rildi; lokal progress qayta yozilmadi. Native email bilan qurilmada kirish va iPhone qurilma testi alohida hali bajarilmagan.
- Avvalgi bir parallel yugurishda server/emulyator cold-start yuklamasi sabab timeoutlar kuzatildi. Yakuniy unit/native yugurishlari o‘tdi; test shartlari susaytirilmadi. Web uchun APP_URL va test origin’i bir xil localhost:3013 qilib ishlatildi.

## Android ko‘rinishi

Ubuntu emulyatori shu oynada ochiq: viewer 127.0.0.1:8094, Metro 8082. Bu Android Expo Go ichidagi native komponentlar; web wrapper emas.

![Android profil](screenshots/profile-phase-d-android.png)

Keyingi bosqich — kontent review va admin. Ovoz generatsiyasi foydalanuvchi so‘roviga ko‘ra to‘xtatilgan. Bu bosqich store relizi yoki butun mahsulot DoD’i tugadi degani emas.

Yakuniy web ESLint va `npm run build` ham o‘tdi. Build’dan keyin 3013 dagi development preview qayta ishga tushirildi; Metro/emulyator/viewer ishlashda qoldirildi.
