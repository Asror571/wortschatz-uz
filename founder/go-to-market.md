<!-- /founder:go-to-market · 2026-12-16 · input: CTO/co-founder sifatida Lummeoni rivojlantirishni davom et, video darslar funksiyasini GTM strategiyasiga qo'sh, real o'zbek kanallari bilan aniq reja chiqar -->

# Lummeo: Go-to-market reja (yangilangan)

Bu 2026-12-12 dagi rejaning yangilanishi. O'zgargan narsa: Video darslar funksiyasi (A1-C2, real suhbatlar, gap-gap subtitr, lug'atga saqlash, ovozli gapirish mashqi, tushunish testi) #11 PR orqali 2026-12-14 da main'ga qo'shildi (`app/video`, `components/video-lessons`). UI "Ustozation Lummeo" estetikasiga moslashtirildi (eng so'nggi commit, 2026-12-16). Narx hali 100% bepul (`BILLING_ENABLED=false`).

Assumption: Bosqich = mahsulot tayyor va endi oldingisidan ham to'liqroq (video darslar qo'shildi). Ommaga ochiq marketing hali boshlanmagan.
Assumption: Auditoriya avvalgidek 3 segment: Ausbildung/mehnat migratsiyasi, oilaviy/ish vizasi uchun A1-B1 sertifikat, Goethe/telc tayyorgarlik.
Assumption: CI'da kosmetik muammolar bor (`tests/design.test.ts` kontrast va mobile tsconfig xatosi, 2026-12-14 holatiga ko'ra), lekin bular foydalanuvchiga ko'rinmaydi va launchni to'xtatmaydi.

## 1. Launch tayyorligi

- MVP endi kuchliroq: A0-C1 roadmap, 4 ko'nikma mock testlari, AI insho tekshiruvi, FSRS kartochkalar, **video darslar (yangi)**, yutuqlar/liga, PWA, SEO landing. Video darslar oldingi "faqat matn/audio" taassurotini "to'liq multimedia kurs" darajasiga ko'taradi, bu marketingda ishlatilishi kerak bo'lgan yangi dalil.
- Yetib borish: o'zgarmadi, ha. O'zbekiston Telegram kanallari soni bo'yicha dunyoda 2-o'rinda ([kun.uz, 2023](https://kun.uz/en/news/2023/03/23/uzbekistan-ranks-second-in-the-world-in-terms-of-number-of-telegram-channels)). Germaniyaga Ausbildung davlat darajasida targ'ib qilinmoqda ([daryo.uz](https://daryo.uz/en/2026/11/27/uzbekistan-launches-german-vocational-training-program-for-16-candidates-with-885-monthly-stipends/)), Goethe-Institut APAL dasturi ([goethe.de](https://www.goethe.de/ins/uz/de/m/spr/eng/pas/apl.html)).
- Tekshirildi: `lib/hoeren/tracks.ts` da 20 ta video dars bor (A1: 4, A2: 4, B1: 4, B2: 4, C1: 2, C2: 2), har biri real YouTube videosi bilan (manba: Deutsche Welle'ning bepul "Nicos Weg" kursi, DW'ning rasmiy "Deutsch lernen" kanalida). 20 dars kichik startup uchun ishonchli miqdor — "o'nlab video dars" deb aytish mumkin, lekin "yuzlab" deb bo'rttirmaslik kerak. C1/C2'da atigi 2 tadan bor, shuning uchun reklamada asosiy urg'u A1-B2 segmentiga (Ausbildung/viza auditoriyasiga mos daraja) berilishi kerak.
- **Topilgan haqiqiy muammo (2026-12-16):** `lib/auth/route-guard.ts` da `/tests`, `/a0`, `/roadmap`, `/video`, `/tutor` va boshqa barcha dars sahifalari login talab qiladi (`PUBLIC_EXACT_ROUTES` ro'yxatida yo'q). Ya'ni birinchi marta kelgan odam "bepul test" yoki "bepul video dars"ni ko'rish uchun avval to'liq ro'yxatdan o'tishi (email+parol yoki Google) shart — hech qanday "mehmon sifatida sinab ko'rish" yo'li yo'q kodda. Birinchi ikkita Telegram postimizda esa "ro'yxatdan o'tish shart emas" deb yozilgan edi — bu noto'g'ri edi va allaqachon joylashtirilgan bo'lishi mumkin (tuzatildi, `founder/launch-content.md`). Bu eng katta konversiya xavfi: sovuq trafik (Telegram/Reddit) ro'yxatdan o'tish devoriga uriladi va chiqib ketadi. Tavsiya: keyingi mahsulot ustuvorligi — hech bo'lmasa `/tests` (daraja testi) sahifasini mehmon sifatida ochiq qilish, natijani ko'rsatib, keyin "natijangizni saqlash uchun ro'yxatdan o'ting" deb taklif qilish. Bu alohida muhandislik qarori, shuning uchun founder bilan kelishilishi kerak — auth devorini o'zim ochib yubormadim, chunki bu xavfsizlik/RLS modeliga ta'sir qiladi va diqqat bilan loyihalanishi kerak.

## 2. Launchdan oldin (2-4 hafta)

**Auditoriya yig'ish** (o'zgarishsiz qoldi, tasdiqlangan manbalar):

- Reddit: r/IWantOut (havolasiz yordam, so'ralganda link), r/Uzbekistan.
- Telegram: rasmiy "XORIJDA ISH" migratsiya kanali ([gov.uz](https://gov.uz/en/migration/news/view/127375)).
- fledu.uz: o'zbek ta'lim portalida nemis tili darslari bo'limi mavjud ([fledu.uz/uz/category/media/darslar](https://fledu.uz/uz/category/media/darslar/)); bu yerga mehmon material/havola taklif qilish mumkin.

**Yangi pre-launch post (video darslar uchun qo'shimcha, 6-chi post):** 6. Instagram Reels / TikTok: video darsdan 15 soniyalik kesma (real nemis suhbati + o'zbekcha subtitr + "lug'atga saqlash" tugmasi bosilishi) — "Nemis tilidagi filmni endi subtitrsiz tushunasiz" captioni bilan. Bu eski 5 ta postdan farqli, chunki endi ko'rsatadigan real video-kontent bor, faqat skrinkast emas.

**Materiallar**

- Landing: `/welcome` va `/ausbildung` bor. Qo'shimcha: `/video` sahifasiga bitta jumla bilan havola ("Video darslar bilan tinglab tushunishni o'rganing"), chunki tinglab tushunish Ausbildung/viza intervyusi uchun alohida qadrli.
- Demo: endi 2-chi demo video kerak, faqat video darslar uchun: 25-30 soniya, real suhbat + subtitr + so'zni bosib lug'atga saqlash + tushunish testidan 1 savol.

## 3. Launch kuni

O'zgarishsiz: PH/HN/X/LinkedIn tashlab qo'yiladi (auditoriya ingliz tilida emas). 3 kanal: Telegram (o'z kanal + 3-5 guruh), Reddit (r/IWantOut, r/Uzbekistan, faqat haqiqiy yordam), Instagram/TikTok (ikkita demo: eski artikl o'yini + yangi video darslar kesmasi).

## 4. Launchdan keyin (90 kun)

**Kanal reytingi** (video darslar bilan yangilangan)

1. Telegram (o'z kanal va guruhlar). CAC: $0. Natija: 1-2 hafta. Birinchi harakat: kanal ochish + video darsdan 1 ta kesma bilan ochilish posti.
2. Reddit (r/IWantOut, r/Uzbekistan). CAC: $0. Natija: 2-4 hafta. Birinchi harakat: haftada 2-3 haqiqiy savolga javob.
3. Instagram/TikTok qisqa video. CAC: $0 organik. Natija: 4-8 hafta. Birinchi harakat: haftada 2 video, kamida 1 tasi video-darslar formatidan.
4. Hamkorlik (Goethe-Institut O'zbekiston, fledu.uz, Ausbildung konsalting kanallari). CAC: $0. Natija: 4-12 hafta. Birinchi harakat: fledu.uz tahririyatiga "bepul video darslar + lug'at ilovasi" sifatida havola/mehmon maqola taklifi yuborish (ular allaqachon nemis tili darslar bo'limiga ega, auditoriyasi mos).
5. SEO. CAC: $0. Natija: 8-16 hafta. Birinchi harakat: quyidagi kontent.

**Kontent** (2-tasi yangi, video darslarga bog'liq)

1. "Ausbildung uchun qaysi nemis tili darajasi kerak?" Blog + Telegram/Instagram.
2. "Oilaviy viza uchun A1 sertifikat qanday olinadi?" Blog + YouTube Shorts.
3. **(yangi)** "Nemis filmlarini subtitrsiz tushunish uchun 10 ta video dars." TikTok/Reels seriyasi, har biri `/video` dagi bitta darsga olib boradi, `utm_campaign=video_lessons`.
4. "FSRS: 10 kunda 100 so'z yodlash usuli." TikTok/Reels seriyasi.
5. **(yangi)** "Tinglab tushunish (Hören) nega eng qiyin ko'nikma va uni qanday yaxshilash mumkin." Blog + video darsdan namuna bilan Instagram karusel.

**Hamjamiyat va hamkorlik**

- [r/IWantOut](https://www.reddit.com/r/IWantOut/)
- [r/Uzbekistan](https://www.reddit.com/r/Uzbekistan/)
- "XORIJDA ISH" rasmiy migratsiya Telegram kanali ([gov.uz](https://gov.uz/en/migration/news/view/127375))
- Hamkorlik 1: Goethe-Institut O'zbekiston (APAL dasturi), bepul resurslar ro'yxatiga qo'shilish so'rovi.
- Hamkorlik 2: fledu.uz (allaqachon nemis tili darslar bo'limi bor ta'lim portali), video darslar + lug'at ilovasini taklif qilish.
- O'ziga xos taktika (o'zgarishsiz, hali ishlatilmagan): sertifikat PNG generatori (`/api/tests/certificate`) + "Share Progress" har checkpointdan keyin Telegram/Instagram Storiesga avtomatik ulashish taklifi. Endi video darsdan keyingi "tushunish testi" natijasini ham shu halqaga ulash mumkin.

## 5. Launch metrikalari (90 kun)

O'zgarishsiz 5 metrika (2026-12-12 versiyasi), faqat 1-tasiga va 5-tasiga video segmenti qo'shildi:

1. WAU. 30/60/90-kun: 150/500/1500 (Estimate). Qo'shimcha kuzatuv: video darslar sahifasiga kirganlar ulushi. Vosita: `lib/analytics/lummeo-analytics.ts`.
2. Ro'yxatdan o'tishdan 1-darsni tugatishgacha konversiya. Maqsad 60%+.
3. Haftalik qaytish. 30/60/90-kun: 25%/30%/35%.
4. Sertifikat/ulashish bosilishi. 30/60/90-kun: 20/100/400.
5. Trafik manbai bo'yicha ro'yxatdan o'tish, `utm_campaign=video_lessons` alohida kuzatiladi.

To'liq metrika tizimi: `/founder:metrics-dashboard`.

## 6. Byudjet ($0)

Fact: founder pullik reklama qila olmaydi (2026-12-16 da aytilgan), shuning uchun byudjet butunlay $0 ga qisqartirildi. Mikro-influencer sponsorlik posti rejadan olib tashlandi.

Hamma o'sish shu bepul harakatlar orqali bo'ladi: Telegram (o'z kanal + 3-5 guruhga ulashish), Reddit (r/IWantOut, r/Uzbekistan — faqat haqiqiy yordam, havolasiz), Instagram/TikTok organik qisqa videolar, Goethe-Institut O'zbekiston va fledu.uz'ga bepul resurs sifatida hamkorlik so'rovi. Bularning barchasi `founder/launch-content.md` da tayyor matn bilan bor. Pul kerak bo'lmagan yagona "ko'paytiruvchi": sertifikat/Share Progress viral halqasi, chunki infratuzilma allaqachon kodda bor (`/api/tests/certificate`).
