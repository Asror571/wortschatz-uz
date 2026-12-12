<!-- /founder:go-to-market · 2026-12-12 · input: CTO/co-founder sifatida Lummeoni rivojlantirishni davom et, userlarni olib kirish yo'llarini o'yla, loyihani rivojlantir, founder skillaringni ishlat -->

# Lummeo: Go-to-market reja

Assumption: Bosqich = mahsulot tayyor. "Launch Readiness" ishlari 2026-12-05 (Phase 8) da tugagan, lekin hali ommaga ochiq marketing boshlanmagan (kodda matbuot, reklama yoki haqiqiy foydalanuvchi bazasi izi yo'q).
Assumption: Auditoriya = o'zbek tilida so'zlashuvchi, nemis tilini uch sabab bilan o'rganayotganlar: Ausbildung/mehnat migratsiyasi, oilaviy/ish vizasi uchun A1-B1 sertifikat, va umumiy Goethe/telc imtihoniga tayyorgarlik. Bu uch segment kodda alohida test paketlari (`ausbildung_ish`, `hayot_viza`) sifatida allaqachon mavjud.
Assumption: Narx = hozircha 100% bepul (`BILLING_ENABLED=false`), monetizatsiya hali yoqilmagan.
Assumption: Asosiy til, o'zbekcha. Mahsulotda ingliz tilidagi sahifa yo'q, shuning uchun Product Hunt va Hacker News kabi ingliz tilidagi texnik auditoriya kanallari bu bosqichda tashlab qo'yildi.

## 1. Launch tayyorligi

- MVP yetarli: A0 dan C1 gacha roadmap, 4 ko'nikma CEFR mock testlari, AI insho tekshiruvi, FSRS kartochkalar, yutuqlar/haftalik liga, PWA, SEO landing. Bu to'liq mahsulot, qo'shimcha kod kerak emas.
- Yetib borish mumkinligi: ha. O'zbekiston Telegram kanallari soni bo'yicha dunyoda 2-o'rinda ([kun.uz, 2023](https://kun.uz/en/news/2023/03/23/uzbekistan-ranks-second-in-the-world-in-terms-of-number-of-telegram-channels)), ya'ni tarqatish infratuzilmasi tayyor. Germaniyaga Ausbildung orqali ketish davlat darajasida targ'ib qilinmoqda: Migratsiya agentligi va Germaniya Federal Mehnat agentligi hamkorligi ([daryo.uz](https://daryo.uz/en/2026/11/27/uzbekistan-launches-german-vocational-training-program-for-16-candidates-with-885-monthly-stipends/)), Goethe-Institut O'zbekistonning APAL dasturi ([goethe.de](https://www.goethe.de/ins/uz/de/m/spr/eng/pas/apl.html)).
- Eng katta xavf: mahsulot umumiy "nemis tilini o'rganish" sifatida taqdim etilsa, eng kuchli talab aniq ikki segmentda (Ausbildung nomzodlari, viza uchun A1/B1 kerak bo'lganlar). Xabar ularga mo'ljallanmasa, organik o'sish sekinlashadi.

## 2. Launchdan oldin (2-4 hafta)

**Auditoriya yig'ish**

- Reddit: r/IWantOut (faol, lekin tashqi havolaga tiyilish qoidasi bor: faqat matn bilan yordam, link so'ralganda beriladi) va r/Uzbekistan (so'nggi postlar faol, obunachi soni: Not found).
- Telegram: rasmiy "XORIJDA ISH" migratsiya kanali ([gov.uz](https://gov.uz/en/migration/news/view/127375) orqali tilga olingan). Bu yerda reklama emas, bepul resurs sifatida yordam berish.
- 5 pre-launch post:
  1. Telegram (yangi Lummeo kanali): "Ausbildung uchun qancha nemis tili bilish kerak? 5 daqiqada bepul test."
  2. r/IWantOut: "What German level do I need for a Germany work/Ausbildung visa from Uzbekistan?" Haqiqiy savolga chuqur matn bilan javob.
  3. Instagram Reels: artikl o'yinining 20 soniyalik demosi, o'zbekcha subtitr.
  4. TikTok: "AI insho tekshiruvi 10 soniyada" demo.
  5. Telegram: "10 kunda 100 so'z: FSRS kartochka usuli" qisqa tushuntirish.
- Waitlist: yo'q. Mahsulot ishga tayyor va bepul, waitlist konversiyani kechiktiradi; to'g'ridan-to'g'ri `/welcome`ga yo'naltirish yaxshiroq.

**Materiallar**

- Landing: `/welcome` allaqachon bor (OG rasm, JSON-LD, "Bepul boshlash" CTA). Qo'shimcha kerak: Ausbildung/viza segmentiga alohida qism, kalit so'zlar bilan ("germaniyaga ketish uchun nemis tili", "ausbildung nemis tili darajasi").
- Demo: 30-45 soniyalik ekran yozuv: A0 dars, artikl o'yini, AI insho tekshiruvi, sertifikat PNG. TikTok/Reels/Shorts formatida.
- Ijtimoiy isbot: haqiqiy foydalanuvchi hali yo'q. Birinchi 20-30 beta foydalanuvchini tanish-bilish doirasidan va Ausbildung tayyorgarlik guruhlaridan qo'lda topish, keyin [beta foydalanuvchi skrinshoti/fikri shu yerga qo'yiladi].

## 3. Launch kuni

PH, HN, X va LinkedIn tashlab qo'yildi, chunki auditoriya ingliz tilida emas va texnik emas. Mos 3 kanal:

- **Telegram:** o'z kanalini ochish va 3-5 ta faol "Germaniyaga ketish" mavzusidagi guruhga (admin ruxsati bilan) bepul resurs sifatida ulashish.
- **Reddit:** r/IWantOut va r/Uzbekistan. "Launch post" emas, savolga haqiqiy yordam. r/IWantOut havolani o'z-o'zidan joylashni "Self-Promoter" ro'yxatiga qo'yadi, shuning uchun faqat so'ralganda link berish.
- **Instagram/TikTok:** birinchi demo video shu kuni chiqadi.

## 4. Launchdan keyin (90 kun)

**Kanal reytingi**

1. Telegram (o'z kanal va guruhlar). CAC: Estimate: $0 (organik). Natija: 1-2 hafta. Birinchi harakat: kanal ochish, 10 foydali post tayyorlash.
2. Reddit (r/IWantOut, r/Uzbekistan). CAC: $0. Natija: 2-4 hafta. Birinchi harakat: haftada 2-3 haqiqiy savolga javob.
3. Instagram/TikTok qisqa video. CAC: Estimate: organik $0, reklama qo'shilsa ko'rish narxi manbasiz taxmin. Natija: 4-8 hafta. Birinchi harakat: haftada 2 video.
4. Hamkorlik (Goethe-Institut O'zbekiston, Ausbildung konsalting kanallari). CAC: $0. Natija: 4-12 hafta. Birinchi harakat: Goethe-Institut Toshkentga murojaat, "bepul resurslar" ro'yxatiga qo'shilishni so'rash.
5. SEO (organik qidiruv). CAC: $0. Natija: 8-16 hafta. Birinchi harakat: quyidagi 5 maqolani yozish.

**Kontent**

1. "Ausbildung uchun qaysi nemis tili darajasi kerak?" Blog/sahifa va Telegram/Instagram qisqa versiya.
2. "Oilaviy viza uchun A1 sertifikat qanday olinadi?" Blog va YouTube Shorts.
3. "Goethe va telc testlari farqi." Blog va Instagram karusel.
4. "FSRS: 10 kunda 100 so'z yodlash usuli." TikTok/Reels seriyasi.
5. "AI bilan inshoingizni bepul tekshirtiring." Demo video va Telegram post.

Har biri bitta asosiy formatda yaratiladi, keyin 2-3 boshqa platformaga qisqartirilib qayta ishlatiladi.

**Hamjamiyat va hamkorlik**

- [r/IWantOut](https://www.reddit.com/r/IWantOut/)
- [r/Uzbekistan](https://www.reddit.com/r/Uzbekistan/)
- "XORIJDA ISH" rasmiy migratsiya Telegram kanali ([gov.uz](https://gov.uz/en/migration/news/view/127375))
- Hamkorlik 1: Goethe-Institut O'zbekiston (APAL dasturi). Bepul resurslar ro'yxatiga qo'shilish so'rovi.
- Hamkorlik 2: Ausbildung/konsalting Telegram kanallari. Bepul daraja testini qiymat qo'shimchasi sifatida taklif qilish.
- O'ziga xos o'sish taktikasi: mahsulotda allaqachon bor sertifikat PNG generatori (`/api/tests/certificate`) va "Share Progress card"ni har bir checkpoint/sertifikatdan keyin Telegram/Instagram Storiesga avtomatik ulashish taklifiga ulash. Eng arzon viral halqa, chunki infratuzilma allaqachon bor.

## 5. Launch metrikalari (90 kun)

1. Haftalik faol foydalanuvchi (WAU). 30-kun: 150, 60-kun: 500, 90-kun: 1500 (Estimate, bazaviy ma'lumot yo'q). Vosita: `lib/analytics/lummeo-analytics.ts`. Past bo'lsa: Telegram/Reddit post sonini 2x oshirish.
2. Ro'yxatdan o'tish dan 1-darsni tugatishgacha konversiya. Maqsad 60%+. Vosita: mavjud analytics dispatcher. Past bo'lsa: onboarding qadamlarini kamaytirish.
3. Haftalik qaytish (retention). 30-kun: 25%, 60-kun: 30%, 90-kun: 35%. Vosita: `stats-hub`/streak ma'lumotlari. Past bo'lsa: eslatma (`notification-center`) kuchaytirish.
4. Sertifikat/ulashish bosilishi. 30-kun: 20, 60-kun: 100, 90-kun: 400. Vosita: analytics event. Past bo'lsa: ulashish tugmasini ko'proq ko'zga tashlanadigan joyga qo'yish.
5. Trafik manbai bo'yicha ro'yxatdan o'tish. Maqsad: 30-kunda eng yaxshi kanalni aniqlash. Vosita: UTM/`?src=` parametr va analytics. Noaniq bo'lsa: eng past ko'rsatkichli kanaldan voz kechish.

To'liq metrika tizimi uchun: `/founder:metrics-dashboard`.

## 6. Byudjet ($0-$500/oy)

- $0 majburiy: Telegram kanal, Reddit javoblar, Instagram/TikTok organik video, Goethe-Institut bilan hamkorlik so'rovi.
- $200 dan past, eng yuqori daromad kutilgan sarf: Ausbildung/Germaniya mavzusidagi 1-2 mikro-influencer (5-20 ming obunachi) bilan $100-150 sponsorlik posti. Auditoriya allaqachon segmentlangan, mikro-influencer narxi past bo'ladi (Estimate, manba yo'q).
- Qolgan $300-350: zaxira, natijalarga qarab ikkinchi mikro-influencer postiga yoki eng yaxshi ishlagan kanalga qo'shimcha sarflanadi.
