# E1 — kontent tekshiruvi va nashr nazorati

2026-11-20. E bosqichining kichik, ishlaydigan birinchi qismi. Bu to‘liq P6/admin yoki public reliz yakunlandi degani emas. Audio generatsiyasi egasining so‘roviga ko‘ra to‘xtatilgan.

## Ishlaydigan natija

`/admin` — 360px dan desktop’gacha kontent ustaxonasi. Holat, Lektion, QC belgisi va DE/UZ qidiruvi; natijalar soni va birinchi 100 qator; tanlangan qatorning asl manbasi, joriy karta va ommaviy nashr bloklari. Asl satrlar o‘zgartirilmaydi. Barcha canonical tahrir maydonlari alohida yopiladigan formaga joylashtirilgan.

- Staff email/parol orqali kiradi; roli haqiqiy Auth user ID bo‘yicha bazadan tekshiriladi. Login yangi rol bermaydi. Hech bir mavjud foydalanuvchiga staff roli avtomatik berilmadi.
- Editor joriy qiymatni tekshiruvga qaytarib tahrirlaydi yoki alohida `*_proposal` yuboradi. Reviewer taklifni qo‘llaydi/rad etadi va kontentni tasdiqlaydi. Admin faqat tasdiqlangan qatorni nashr qiladi.
- Taklifni qo‘llash **nashr emas**: status `needs_review` bo‘lib qoladi. Taklif bilan canonical qiymat yonma-yon. Bo‘sh va hali ko‘rib chiqilmagan topic takliflari qo‘llanmaydi. QC belgisi va duplicate bog‘lanishi hal qilinmaguncha tasdiqlash bloklanadi.
- Har qarorda sabab kerak. `review_version` bo‘yicha eski tahrir 409 qaytaradi; foydalanuvchi yozgan taklif avtomatik o‘chirilmaydi. Qaror, actor ID, oldingi/keyingi qiymatlar va vaqt auditda qoladi.
- Xabarlar inboxi so‘zni ochadi; editor/reviewer/admin sabab bilan hal qilingan/rad etilgan holatga o‘tkazadi. Inbox oxirgi 100 yozuv, audit oxirgi 60 yozuvni ko‘rsatadi; qolganlari bazada saqlanadi.
- Mahalliy development’da staff hisobi bo‘lmasa **faqat o‘qish** preview bor. Bu preview report/audit va shaxsiy foydalanuvchi ma’lumotlarini qaytarmaydi. Production’da bu yo‘l yopiq; bearer bilan kelgan ruxsatsiz so‘rov preview’ga tushmaydi. Admin sahifasi learner katalogini yuklamaydi va pilot hisob ochmaydi.

## Nashr shartlari

Pure `lib/content/quality.ts` va SQL yordamchisi manba/bo‘sh tarjima/kirill/ot artikli/ko‘plik istisnosi/QC/duplicate’ni tekshiradi. Ommaviy nashrda qo‘shimcha DE–UZ misol jufti, Latin misol, audio, tekshirilgan rasm yoki vizual izoh va tarqatish huquqi talab qilinadi. Bu tuzilmaviy tekshiruv **o‘qituvchi tasdig‘ini almashtirmaydi**.

SQL public nashr oldidan tasdiqlangan bosqich va Storage obyektini tekshiradi. API ham mavjud rasm faylini hamda qisqa muddatli signed URL orqali audio fayli ochilishi va audio MIME’ini tekshiradi; o‘zi ovoz yaratmaydi. UI va API’dan tashqari direct authenticated table update bilan ham public approval bosqichini chetlab o‘tib bo‘lmaydi. Litsenziya dalili faqat admin tomonidan o‘zgartiriladi.

Web learner katalogi explicit `image_url`/`visual_note_uz` maydonlarini o‘qiydi; avvalgi rasm xaritasi saqlanadi. Konsept izohi javob yashirilgan rasm o‘yinida ko‘rsatilmaydi. Yangi media yoki tarjima yaratilmagan/so‘zga biriktirilmagan.

## QC natijasi

To‘liq dalil: [QC hisobot](../content/review/qc_report.md) va [mashina o‘qiydigan natija](../content/review/qc-report.json). Skript faqat SELECT qiladi; har flag uchun son va dastlabki 50 qatorni chiqaradi. Guruhlar bir-birini istisno qilmaydi.

| Ko‘rsatkich | Son |
| --- | ---: |
| Jami | 1056 |
| Ichki pilot published | 710 |
| needs_review | 346 |
| approved | 0 |
| internal_only | 1056 |
| Ommaviy tuzilmaviy nomzod | 0 |
| Published tarjimada kirill | 0 |
| Published artiklsiz ot | 0 |
| Barcha qatorlarda kirill tarjima | 161 |
| Ko‘plik/istisno metadatasi yetishmaydi | 20 |
| QC belgilari bor | 647 |
| Duplicate bog‘lanishi bor | 5 |

Example jufti, yangi reviewed-visual metadata va audio bo‘yicha 1056 tadan blok bor. Avvalgi 15 rasm/legacy lug‘at assotsiatsiyalari o‘chirilmagan: yangi visual gate ularni o‘qituvchi qayta tasdiqlagan metadata deb avtomatik qabul qilmaydi. Tarqatish huquqlari ham taxmin bilan almashtirilmadi.

## DB va tekshirish

- Migratsiyalar `202611200016_content_review.sql`, `202611200017_review_edit_transition.sql`, `202611200018_public_review_transition.sql` lokal Supabase’ga qo‘llandi. Qo‘shimchalar media metadata, revision, audit sababi va RLS ostidagi atomik review RPC’dir. Editor published qatorni tahrirlaganda avval `needs_review`ga o‘tadi; public publication direct table write bilan approval’ni chetlab o‘tmaydi.
- Migratsiya oldi/keyin words, word_proposals, user_word_state, user_article_state, review_log, daily_stats va audit_log’ning asl ustunlari bo‘yicha son/tartiblangan nazorat summalari teng. Asl lug‘at va avvalgi progress qayta yozilmadi.
- Yakuniy `npm run check`: ESLint ogohlantirishsiz, strict TypeScript, **207 test / 25 fayl**. Yangi SQL testlari real migratsiyalarni ishga tushiradi: role denial, source immutability, proposal lifecycle, concurrent edit, public media/licensing, direct publication bypass, report audit. Pure QC va explicit-local-image qoidalari ham tekshirildi.
- Web to‘liq regressiya: **75/75**. Keyingi media/theme o‘zgarishlari uchun tegishli o‘yinlar, settings/theme va admin oqimlari qayta tekshirildi. Yakuniy admin **2/2**; 360/390/430/1280px overflow va light/dark WCAG 2 AA axe tekshiruvida 0 violation. Admin o‘qish rejimi learner/pilot endpointlariga umuman so‘rov yubormasligi ham tekshiriladi.
- Haqiqiy lokal Supabase/Auth: **5/5** live oqim o‘tdi. Staff sinovi vaqtinchalik to‘rt hisob va alohida test qatori bilan ishlaydi; yakunda o‘z fixture’larini tozalaydi. Editor/reviewer/admin huquqlari, learner denial, asl manba, 409, nashr bloklari va audit mock’siz tekshirilgan.
- Web production build o‘tdi. Native strict typecheck/lint va Android/iOS Hermes/web export o‘tdi; native manba pack’i qayta nashr qilinmadi. Bu APK/IPA yoki iPhone device sinovi emas.

## Ishga tushirish va qolgan ish

Lokal Supabase ishlayotgan holda `APP_URL=http://localhost:3013 npm run dev -- --hostname 127.0.0.1 --port 3013`; admin: `http://localhost:3013/admin`. `npm run content:qc` read-only hisobotni yangilaydi. Real tahrir uchun oldindan berilgan editor/reviewer/admin hisobi bilan kiring; service kalit client’ga berilmaydi. Lokal preview tashqi tarmoqqa ochilmasligi uchun server loopback’ga bog‘landi.

E2: CSV importning preview/QC oqimi, kategoriya va article_rules CRUD, Lektion bo‘yicha nazoratli bulk review, ro‘yxatdan o‘tgan/faol foydalanuvchilar statistikasi. Native hozir static internal pack’dan foydalanadi: serverdagi teacher edit/depublication’ni avtomatik telefonga tarqatish va offline revocation hali bajarilmagan; pack export/rebuild yoki keyingi content-sync ishi kerak. Public relizgacha bu cheklov hal qilinadi. Audio provider taqqoslash/generatsiya to‘xtatilganicha qoladi. O‘qituvchi va huquq tekshiruvisiz hech narsa public ochilmadi.

## Jonli UI dalili

Panel shu oynada ochildi. Manbadagi `am Wochenende` qatori tanlandi: asl satrlar va kirill/QC/misol/audio/visual/license bloklari ko‘rildi. Tahrir yoki nashr tugmasi bosilmadi. Yakuniy endpointlar 200 qaytardi; client build’larida configured service-role key topilmadi.

![Kontent paneli](screenshots/content-admin-overview.png)

![Manba va nashr tekshiruvi](screenshots/content-admin-review.png)
