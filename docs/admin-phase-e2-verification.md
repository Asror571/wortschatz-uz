# E2 — CSV intake, kategoriya/qoidalar va nazoratli bulk review

2026-11-20. E1 kontent ustaxonasiga uchta sahifa va Lektion bo‘yicha tasdiqlash qo‘shildi. Audio generatsiyasi pauzada. O‘quvchi lug‘ati va avvalgi progress qayta yozilmadi.

## Ishlaydigan oqimlar

- `/admin/import`: original `words_import.csv` 36 ustunli format; UTF-8, quoted comma/newline/quote, BOM va ustun tartibini qo‘llaydi. Ko‘pi bilan 1 MB / 1000 qator, preview’da dastlabki 50 yozuv. Asl qiymatlar tarjima qilinmaydi, trim/fix qilinmaydi, yo‘qotilmaydi. CSV tuzilishi buzilsa rad etiladi; qator QC belgilari alohida ko‘rsatiladi.
- Preview faqat o‘qish. Editor/admin sabab va aniq tasdiqdan keyin **alohida `content_import_batches` navbatiga** faylni saqlaydi. Bu canonical `words` importi yoki public nashr emas. Har batch `needs_review / internal_only`; hatto CSV boshqa holatni yozsa ham. Manba tekshiruvi va qatorni canonical lug‘atga ko‘chirish alohida inson tasdig‘ini talab qiladi; E2 buni avtomatik bajarmaydi.
- Preview SHA-256’iga mos bo‘lmagan fayl saqlanmaydi. DB ham hashni o‘zi hisoblaydi. Bir xil CSV matni qayta yuborilganda o‘sha batch qaytadi; parallel retry yangi nusxa yaratmaydi. Hash manba yoki litsenziyaning haqiqiyligini tasdiqlamaydi. File body o‘qilayotganda ham hajm chegarasi qo‘llanadi. Noto‘g‘ri UTF-8 almashtiruvchi belgi bilan yashirilmaydi.
- Staff batch tarixi va QC’ni qayta ochadi. Read-only preview tarix yoki shaxsiy ma’lumotni olmaydi. Batch muallifi hisobini keyinchalik o‘chirish FK bilan bloklanmaydi: author NULL bo‘ladi, jamoaning ichki fayli private qoladi.
- `/admin/resources`: kategoriyalar CRUD’i admin uchun. Mavjud so‘zlar tanlanadi, tartibi saqlanadi; so‘z matni/SRS o‘zgarmaydi. Revision eski bo‘lsa 409. So‘z biriktirilgan kategoriya UI va direct DB delete orqali ham o‘chirilmaydi. Faqat bo‘sh yozuv aniq tasdiq va sabab bilan o‘chadi.
- Artikl qoidasini editor/admin yaratadi, staff tahrirlaydi; save doim `needs_review`. Reviewer/admin alohida tasdiqlaydi; admin tasdiqlangan qoidani nashr qiladi. Misol, istisno va mashq to‘plami mavjud published otlardan tanlanadi. Misol artikli qoida bilan mos, istisnoniki boshqa bo‘lishi kerak; suffix uchun so‘z oxiri tekshiriladi. Yangi qoida matni avtomatik yaratilmaydi.
- Eski misollar asl ko‘rinishida ko‘rsatiladi. Manbaga bog‘lanmagan eski misollar uchun qayta tanlash tasdig‘i kerak. Mavjud bo‘lmagan/mos kelmaydigan tanlovlar yashirin tashlab yuborilmaydi. Nashr qilingan yoki hali bog‘lanishli qoida o‘chirilmaydi. Public qoida internal-only so‘zlardan tuzilmaydi.
- Biriktirilgan so‘z qayta tekshiruvga qaytsa yoki olib tashlansa, tegishli approved/published qoida ham `needs_review`ga qaytadi. Bu direct admin content edit’da BEFORE guard statusni o‘zgartirgan holatni ham qamraydi. Eski, egasi avval ruxsat bergan service-only internal pilot bootstrap saqlangan; bu public yoki authenticated client bypass emas.
- `/admin`: bitta Lektion tanlangach reviewer/admin ko‘pi bilan 50 ta tayyor qatorni tanlaydi. QC bloklari va ochiq proposal bo‘lmasligi kerak. Sabab va “manba bilan tekshirdim” tasdig‘i talab qilinadi. Barcha source revision’lar tekshiriladi; bitta stale/bad qator butun batch’ni qaytaradi. Natija **approved**, published emas; XP/SRS yo‘q.
- `/admin/stats`: faqat admin uchun haqiqiy registered / 7 Tashkent kunida javob bergan hisoblar, alohida local-pilot soni, open reports va eng ko‘p report qilingan so‘zlar. Pilot/guest registered yoki active hisobga qo‘shilmaydi. Ruxsatsiz ekranda taxminiy “0” kartalar ko‘rsatilmaydi.

## Manba fayli bilan haqiqiy preview

[CSV preview hisoboti](../content/review/csv-preview-report.md), [dastlabki 50 yozuvli JSON](../content/review/csv-preview-report.json).

Original artifact: **739 yozuv**, **336 ta QC belgisi bor yozuv**. Belgilar bir-birini istisno qilmaydi: source flags 336, kirill 161, duplicate reference 5, plural 1. Bu CSV tuzilmaviy QC; canonical bazadagi 346 needs_review bilan bir xil mezon emas. Hech bir “flagsiz” CSV qatori avtomatik approved/published bo‘lmaydi. Barcha 739 qatorning raw/proposal qiymatlari alohida saqlanishi uchun tayyor; ushbu real fayl batch’ga yoki canonical lug‘atga yuklanmagan.

## Schema va xavfsizlik

Migratsiyalar `202611200019`–`202611200025` faqat lokal Supabase’ga qo‘llandi: manage_version, private immutable intake, source-backed resource RPC, atomic bulk approval, admin aggregate RPC, pending rule membership RLS, source withdrawal va author privacy. Hech bir real foydalanuvchiga staff roli berilmadi. Staff identity haqiqiy Auth token/cookie va bazadagi rol bilan tekshiriladi; client yuborgan role/user ID huquq bermaydi. Mutatsiyalar Origin, role, schema, size va rate limit bilan cheklangan.

Original words/proposals/categories/links/article_rules/rule_links/user_word_state/user_article_state/review_log/daily_stats/audit_log sonlari va asl ustunlarining tartiblangan nazorat summalari migratsiya va fixture cleanup’dan keyin teng. Real lug‘at, kategoriyalar, qoidalar yoki o‘quvchi progressiga test fixture aralashtirilmadi. Actual CSV saqlash tasdig‘i agent tomonidan bosilmagan.

## Tekshiruv

- ESLint va strict TypeScript xatosiz; 26 fayldagi 223 ta unit/SQL testi o‘tdi. Yangi testlar parser, original 739 yozuv, Unicode/stream body bounds, duplicate/proposal fidelity, role denial, source membership, stale versions, safe deletion, public-rule license gate, source withdrawal, CSV dedup/scope, batch rollback va private statistikani qamraydi. Actual import artifact CI’da bo‘lmasa, o‘sha source-file assertion explicit skip bo‘ladi; pure fixtures ishlaydi.
- Web regressiya: to‘liq yugurishda 79/81; yangi testlardagi label/select va Next route-announcer selectorlari tuzatilib E2 ning barcha 6/6 oqimi qayta o‘tdi. Shu bilan eski 75 oqim va yangi 6 oqim tekshirildi. Resource ekrani 360/390/430/1280px va light/dark axe WCAG 2 AA’da 0 violation.
- Real local Auth/DB: 6/6 live oqim. E2 testi synthetic editor/reviewer/admin/learner, faqat o‘z test word/resource/batch ID’lari bilan ishlaydi va yakunda ularni tozalaydi. Real CSV esa faqat preview qilingan. Intake file text canonical `words`ga tushmasligi ham tekshirilgan.
- Production web build o‘tdi. E2 native kod yoki source pack’ni o‘zgartirmadi; oldingi Expo/Android ilovasi ishlashda qoldi. Yangi native/device/offline/store relizi bu bosqich natijasi emas.

## Ochiq ishlar

Keyingi F — offline/cache/replay, native kontent refresh/revocation, privacy export/delete, opt-in eslatma, analytics va release/performance tekshiruvi. CSV intake’dan canonical so‘zga o‘tkazish hamda real teacher/licensing/media review alohida qoladi; public-ready kontent hozircha yo‘q. Ovoz provider tanlash/generatsiya egasi qayta so‘ramaguncha boshlanmaydi.

Ishlayotgan lokal server: `http://localhost:3013/admin/import`, `/admin/resources`, `/admin/stats`. Preview o‘qish rejimida ochiladi; haqiqiy saqlash uchun mavjud staff hisobi bilan `/admin`da kiring. Server loopback’ga bog‘langan. `npm run dev -- --hostname 127.0.0.1 --port 3013` va lokal Supabase bilan qayta ishga tushiriladi.

Yakuniy brauzer tekshiruvida original CSV preview 739/336 natijasi bilan ochildi: [ekran tasviri](screenshots/admin-e2-csv-preview.png). Preview’dan keyin ham barcha original jadval nazorat summalari teng, intake batch soni 0. Client web/native bundle’da sozlangan service-role kaliti topilmadi. Web 3013, Metro 8082 va emulator viewer 8094 yakuniy health tekshiruvda HTTP 200 qaytardi.
