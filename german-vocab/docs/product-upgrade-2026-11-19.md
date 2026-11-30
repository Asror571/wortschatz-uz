# Wortschatz — mahsulot auditi va yangilash rejasi

Sana: 2026-11-19. Ushbu hujjat egasi bergan eng so‘nggi `ROL / MAHSULOT VIZIYASI` topshirig‘i bo‘yicha 1–2-qadam natijasi. Bu bosqichda mahsulot kodi, foydalanuvchi progressi yoki lug‘at matnlari o‘zgartirilmadi. Keyingi amalga oshirish bosqichi — 3-qadam.

## Asosiy xulosa

Poydevorni qayta yozish kerak emas. Web’da mavzu/dars tanlash, mashqlar, auth, SRS, lokal navbat va sozlamalar mavjud. Android’da haqiqiy React Native ilova ishlayapti, lekin web bilan teng imkoniyatga ega emas. Eng katta bo‘shliq — tekshirilgan o‘quv kontenti, ikki platformadagi bir xil dars oqimi va tugallangan offline/sinxronizatsiya.

### Tekshirilgan kontent holati

Lokal Postgres’da faqat SELECT bilan tekshirildi; native snapshot bilan sonlar solishtirildi. Mashinada o‘qiladigan natija: `product-audit-metrics.json`.

| Ko‘rsatkich | Natija |
| --- | ---: |
| Bazadagi jami qator | 1056 |
| Published, faqat ichki foydalanish | 710 |
| Needs review — o‘quvchiga ochilmagan | 346 |
| PDF’dan published | 393 |
| Egasi bergan 30 mavzudan published | 301 |
| Avvalgi Wiktionary qo‘shimchasi | 16 |
| Published so‘zlarda audio | 0 / 710 |
| Published so‘zlarda nemischa misol | 0 / 710 |
| Published so‘zlarda DE–UZ misol jufti | 0 / 710 |
| Rasm resurslari / aniq moslangan qatorlar | 15 / 29 |
| Bazadagi mavzu / Lektion kategoriyalari | 45 / 12 |

710 soni PDF’dagi 782 ta manba yozuvining to‘liq importi degani emas. 30 mavzu — egasi taqdim etgan alohida to‘plam; bazadagi barcha mavzular soni 45. 300 bulletdan bittasi ikki antonimni olgani uchun 301 yozuv saqlangan. Native paket `teacher_reviewed=false`. `published` bu yerda o‘qituvchi tasdiqlagan ommaviy reliz emas: `202611160005_internal_pilot.sql` ichki pilot uchun audio talabidan aniq istisno beradi.

## 1. Kodda nima bor / nima yetishmaydi

| Yo‘nalish | Web | Android/iOS kodi | Qolgan ish va dalil |
| --- | --- | --- | --- |
| Stack | Next App Router, strict TS, Supabase, next-intl | Expo 58, React Native, Expo Router | Mavjud stek saqlanadi; `package.json`, `mobile/package.json` |
| Navigatsiya | 5 tab: uy, o‘rganish, mashq, lug‘at, profil | Xuddi shu 5 yo‘nalish | Uchinchi tabni Takrorlash qilish; o‘yinlar Study Hub ichiga. `components/learning/shell.tsx`, native `(tabs)/_layout.tsx` |
| Study Hub | Kategoriyalar, darslar, artikllar, due, saqlangan/qiyin | Mavzu/dars ro‘yxati; artikl o‘yini alohida | Native’da ham uch katta selektor; ko‘rilgan va o‘zlashtirilgan progressni ajratish |
| Ko‘rinish | Tokenlar, dark/system theme, reduced-motion | Oq/ko‘k light theme | Native theme, yagona token ma’nolari, katta shrift; `app/globals.css`, `components/preferences/experience.tsx`, native `components/ui.tsx` |
| Onboarding | Maqsad, daraja, so‘z/kun, qiziqishlar, guest start | Lokal kunlik maqsad | Noldan/o‘qish variantlari va daqiqa maqsadi yo‘q; placement testi yo‘q; `lib/onboarding/schema.ts` |
| Auth | Google/Telegram route’lari va guest merge bor | Lokal AsyncStorage; auth/sync yo‘q | Provider kalitlari mavjudligi ishga tayyor auth isboti emas; native xavfsiz token ombori va server regrading kerak |
| SRS | Pure Leitner 5 quti, Tashkent kun chegarasi | Aynan shu pure modul nusxasi | SM-2/FSRS hali yo‘q; `lib/srs/index.ts`, native shared hash testi |
| Javob tekshirish | Strict/lenient, artikl, bosh harf, umlaut, bo‘shliq/punktuatsiya | Pure checker qayta ishlatilgan | Saqlanadi; `lib/typing/check.ts`, `tests/typing.test.ts` |
| So‘z kartasi | Artikl+belgi, plural, tarjima, POS, mavjud bo‘lsa rasm/audio/misol | Artikl/plural/tarjima/rasm/saqlash | Misol va audio amalda 0; ko‘p ma’no, tuslanish jadvali, kollokatsiya, mnemonika yetishmaydi |
| Mashqlar | Flashcard, 2 MC, typing, matching, scramble; audio/cloze kontentga bog‘liq | Preview, MC, typing, artikl | Koddagi rejim soni ishlaydigan kontent soni emas. Gap yig‘ish va rasmga asoslangan alohida rejim yo‘q; `lib/learning/exercises.ts` |
| Artikl o‘yinlari | A–D va qoida modeli bor | Oddiy der/die/das tanlash | Qoida kartasi va xatodan keyingi izohni tekshirilgan misollar bilan birlashtirish |
| Progress | Due/mastery, Tashkent streak, account daily_stats XP | Lokal events/streak/maqsad | Native’da server XP yo‘q. Badges jadvallari borligi avtomatik awarding bor degani emas |
| Retention | Asosiy streak va natija | Asosiy lokal natija | Freeze, missiya tizimi, liga/referral, tanlangan vaqtdagi eslatmalar tugallanmagan |
| Kontent/admin | SQL migratsiyalar, RLS, import/QC, proposals va audit jadvallari | Published internal snapshot | To‘liq admin ekranlari, ommaviy nashr sifati gate’i va media review kerak |
| Offline | Guest/navbat va kesh yordamchilari | Bundled lug‘at + lokal progress | Installable web manifest/SW va to‘liq offline replay tugallanmagan; native/server sinxronizatsiya yo‘q |
| Maxfiylik | RLS va serverda tekshirish poydevori | Faqat lokal pilot data | Eksport/o‘chirishning to‘liq UI→API→DB oqimi tekshirilmagan |
| Analytics | To‘liq hodisa/retention tizimi topilmadi | Yo‘q | Rozilik, event dedup, minimal payload va retention hisobi kerak |
| Reliz | Lokal web | Android Expo Go emulyatorida ochilgan | Mustaqil APK/IPA, iPhone sinovi va store relizi hali yo‘q |

## 2. Referens: nimani olamiz / nimani olmaymiz

Bu joriy ilovalarning barcha ichki ekranlari bo‘yicha qo‘l bilan audit emas. Rasmiy ochiq sahifalar va ishlab chiquvchi do‘kon tavsiflari o‘rganildi. Wisdom bosh sahifasi matnli vositada o‘qilmadi; xususiyatlari ishlab chiquvchi App Store tavsifi bilan tekshirildi. Dizayn xulosalari bizning mahsulot qarorimiz, referenslar kontentidan foydalanish litsenziyasi emas.

| Referens va manba | Olamiz | Olmaymiz |
| --- | --- | --- |
| [Wisdom — developer App Store tavsifi](https://apps.apple.com/uz/app/wisdom-lugati-english-uzbek/id1514625154) | Misol/rasm/mashq va grammatika bloklarini so‘z sahifasida bosqichma-bosqich ochish | Inglizcha lug‘atni nemischaga aylantirib import qilish, kontentni nusxalash, kartada hamma detalni birdan tiqish |
| [Ibrat — developer Google Play tavsifi](https://play.google.com/store/apps/details?id=uz.ibrat.farzandlari) | O‘zbekcha kirish, kurs strukturasi, kichik kunlik/haftalik vazifalar va yutuqlar | Birinchi dars oldidan hisob/permission talabi; sovrin do‘konini ilk vazifaga aylantirish |
| [Duolingo — streak help](https://www.duolingo.com/help/what-is-a-streak), [spaced repetition izohi](https://blog.duolingo.com/spaced-repetition-for-learning/) | Qisqa dars, tez feedback, xatoga keyinroq qaytish, odatni ko‘rsatish | Streak’ni bilim darajasi deb ko‘rsatish, uyaltiruvchi xabar, o‘rganishni to‘sadigan jazo |
| [Babbel — Vocab workout](https://support.babbel.com/hc/en-gb/articles/205600228-Vocab-workout-Review) | Takrorlashni yangi darsdan aniq ajratish, javobga qarab interval | Ularning interval jadvalini bizdagi tarixga sinovsiz ko‘chirish |
| [Anki — Deck Options](https://docs.ankiweb.net/manual/deck-options) | Kunlik yuklama chegarasi, due kartalar, alohida relearning va shaffof reja | Yangi o‘quvchiga algoritm sozlamalarini yuklash, butun tarixni birdan reschedule qilish |
| [Memrise — rasmiy metod sahifasi](https://www.memrise.com/) | So‘zni real iborada eshitish, kontekst va qayta eslash | Litsenziyasiz videolar, tekshirilmagan audio, ushbu bosqichda AI chat |
| Momente/Blitz manba PDF | Haqiqiy Lektion raqami va berilgan tartib | Noma’lum dars natijasi yoki CEFR sertifikatini o‘ylab topish |

### Pedagogik mahsulot qarorlari

- Asosiy dars: 5–10 yangi birlik → qisqa tanishish → ma’noni ajratish → yordamsiz esga tushirish → xatolarni oralatib qaytarish → natija. Ko‘pi bilan bir ekranda bir asosiy vazifa.
- Harf tugmalari yordam hisoblanadi. Yordam bilan to‘g‘ri javobni yordamsiz uzoq muddatli eslash bilan teng baholamaymiz; keyingi recall savoli orqali tekshiramiz.
- Ot: artikl + ot + ko‘plik yoki tekshirilgan birlik/ko‘plik istisnosi. Fe’l/sifatga artikl qo‘shilmaydi. PDF’dagi plural qisqartmasi taxmin bilan to‘liq shaklga almashtirilmaydi.
- 60 soniya mezoni — onboarding va birinchi darsni boshlashgacha. 10 so‘zni shu muddatda barqaror o‘zlashtirish va’dasi berilmaydi. Darhol natija va ertasi kungi yordamsiz recall alohida o‘lchanadi.
- Sessiya soni va vaqt maqsadi ajratiladi: yangi maqsad 5/10/15/20 daqiqa; mavjud so‘z/kun limiti migratsiyasiz daqiqa deb qayta talqin qilinmaydi.
- Rejalashtirilgan scheduler — SM-2, chunki to‘rt baho bilan sodda va deterministik. Avval alohida pure modul + test; keyin versioned migratsiya va server/native event mosligi. Hozirgi Leitner due_at va review_log tarixi saqlanadi. Recognition va vaqtli o‘yin natijasidan avtomatik Easy chiqarilmaydi.
- Taymer faqat ixtiyoriy mustahkamlashda. Boshlovchi yangi so‘zni o‘rganishda vaqt bosimi yo‘q. XP bilim/CEFR natijasining o‘rnini bosmaydi.
- Tekshirilmagan misol/tarjima/mnemonika faqat proposal va needs_review. Mavjud ichki pilot saqlanadi; yangi public gate audio, rasm yoki ma’noli visual, misol jufti, noun metadata, review va tarqatish huquqini tekshiradi.

## 3. Yangilangan sahifalar xaritasi

Besh asosiy tab: **Bosh sahifa · O‘rganish · Takrorlash · Lug‘at · Profil**. Katta “Bugungi dars” CTA bosh sahifa markazida; oltinchi navigatsiya elementi qo‘shilmaydi. Web’dagi mavjud URL’lar redirect/deep-link mosligi bilan saqlanadi.

```text
/                             Bosh sahifa: Bugungi dars, davom ettirish, due, kichik missiya
/onboarding                   UI til → maqsad/daraja → vaqt; guest start; placement ixtiyoriy
/study                        Uch katta karta: Kategoriyalar / Darslar / Artikllar
/study/categories             Mavzu kartalari → mavjud category detail URL → so‘zlar/dars
/study/lessons                Lektion kartalari → mavjud lesson detail URL → dars
/study/articles               Uch rang+belgi, qoida to‘plamlari, artikl mashqlari
/study/review                 Takrorlash tabi: due, qiyin so‘zlar, navbat; tugagan holat
/study/session                Tanishish → mashqlar → feedback → xatolar → natija
/games                        Ixtiyoriy mashq katalogi; O‘rganish ichidan kiriladi
/words                        Qidiruv, kategoriya/yangi/xatolar kartalari, natijalar
/words/[id]                   Qisqa karta; misollar/grammatika/birikmalar ochiladigan bloklar
/profile                      Haqiqiy progress, tarix, yutuqlar
/profile/settings             Maqsad, theme, shrift, audio, til, eksport/o‘chirish
/login                        Darsdan keyingi ixtiyoriy progress saqlash
/admin                        Rolga qarab review navbati, source diff, media va nashr gate
```

Native moslik: `(tabs)/index`, `study`, yangi `review`, `library`, `profile`; `games` stack ichiga ko‘chadi. `collection/[id]`, `word/[id]`, `session` saqlanadi. Review tab va dars sessiyasining navigatsiya holati aralashmaydi. v2/v3 grammar va mock exam yo‘nalishlari kontent tayyor bo‘lgach qo‘shiladi; hozir bo‘sh B1/B2 kurslari tayyor deb ko‘rsatilmaydi.

### Ekran holatlari va dizayn shartnomasi

Har asosiy ekranda loading skeleton, bo‘sh, retry error, offline va resumed holati bo‘ladi. Asosiy ekranlar: onboarding, home, hub, category list/detail, lesson list/detail, article collection/rule, review queue, session preview/question/feedback/summary, dictionary, word detail, profile, settings, login/merge, admin queue/editor/publish preview.

4/8 spacing; radius 12/20/28; body 16px, label 14px, secondary 12px; 44px minimal touch target. Semantik tokenlar: canvas/surface/text/muted/border/primary/success/error va article-der/die/das. Light/dark palitralar alohida kontrast bilan o‘lchanadi. der ■ ko‘k, die ▲ qizil, das ● yashil. Rang yagona signal emas. Web desktop konteyneri, native safe-area va tizim font scaling’i hurmat qilinadi. Feedback 150–200ms transform/opacity; reduced-motion bo‘lsa flip/shake/confetti yo‘q. Maskot ixcham original SVG komponent sifatida onboarding va natijada ishlatiladi; topshiriq matni yoki tugmaning o‘rnini olmaydi.

### Mashq → maqsad → baholash

| Mashq | O‘quv vazifasi | Sifat sharti |
| --- | --- | --- |
| Ma’noni tanlash | Tanish birlikni ajratish | Chalg‘ituvchilar bir-biridan farqli; variant o‘rni aralash |
| DE/UZ recall, typing | Yordamsiz yozib eslash | Artiklsiz/bosh harfsiz otga tushunarli feedback; lenient alternativalar testlangan |
| Harflardan yig‘ish | Imlo va harf tartibi | Aynan javob harflari, takroriy harflar ham; yordam ishlatilgani qayd etiladi |
| Juftlash | DE–UZ bog‘lanishini mustahkamlash | Kichik 4–6 juft; taxminiy bosish recall o‘rniga o‘tmaydi |
| Artikl va qoida | Genderni so‘z bilan bog‘lash | Tekshirilgan qoida va istisno; faqat noun pool |
| Eshitib yozish | Ovozdan yozuvga o‘tish | Review’dan o‘tgan audio; qayta/sekinda eshitish |
| Rasmdan so‘z | Ma’nodan so‘zni chaqirish | Aniq ma’noli tekshirilgan rasm; noaniq mavhum so‘zga majburiy rasm yo‘q |
| Gap yig‘ish / cloze | Kontekst va tartib | Nashr qilingan DE–UZ misol va qabul qilinadigan variantlar; hozir 0 misol sabab ochilmaydi |
| 60 soniya raund | Tanish materialni tez qaytarish | Ixtiyoriy; yangi so‘zlar va yuqori SRS bahosi uchun ishlatilmaydi |

## 4. Bajarish bosqichlari va chiqish mezonlari

| Bosqich | Konkret ish | Tugash dalili |
| --- | --- | --- |
| A — audit/reja (shu bosqich) | Kod/DB audit, referens, sitemap, pedagogik qarorlar | Ushbu hisobot + kontent sonlari + baseline test natijasi |
| B — dizayn/layout/Study Hub (keyingi) | Web/native semantik tokenlar, 5 tab, due badge, uch katta selektor, CTA, native dark theme/font, holatlar | 360/390/430 va desktop; light/dark, reduced-motion, klaviatura/safe-area; navigatsiya e2e; Android jonli tekshiruv |
| C — karta/SRS/o‘yinlar | Progress saqlaydigan SM-2 migratsiyasi, yordam metrikasi, word detail, xatolar navbati; faqat tayyor kontentga mos o‘yinlar | Pure unit testlar, midnight/dedup/rollback; server→DB→native parity; hech bir mavjud progress yo‘qolmaydi |
| D — onboarding/profil/retention | Daqiqa maqsadi, guest→account, native xavfsiz sync, haqiqiy XP/yutuq/missiya | Qayta ochish, uzilgan tarmoq, ikki marta yuborish va merge testlari; onboarding start ≤60s o‘lchanadi |
| E — kontent/media/admin | Source QA va review queue; examples/media publication gate; TTS variantlarini 25 so‘zda taqqoslash | Provider tanlashdan oldin 25 test fayli; needs_review kontent ochilmaydi; nashr preview va audit/RLS testi |
| F — offline/analytics/release | SW/manifest, tanlangan dars/media kesh, replay, privacy/export/delete, opt-in eslatma, performance | Airplane-mode qayta ochish; event dedup; export/delete e2e; yangi Lighthouse va Android/iPhone qurilma dalili |

Har bosqich kichik va ishlaydigan holda topshiriladi; undan keyin egasining “continue” xabari kutiladi. TTS bo‘yicha eski taqqoslash sharti saqlanadi; bu auditda billing, kalit yoki tashqi akkaunt o‘zgartirilmadi. Liga/referral va to‘liq sertifikat kursi asosiy o‘quv oqimi barqaror bo‘lgandan keyin. 10 savollik placement test faqat tekshirilgan savollar bilan; sertifikat darajasi deb e’lon qilinmaydi.

### Qabul mezonlarining haqiqiy holati

Audio/rasm/misol har so‘zda: bajarilmagan. Installable/offline PWA: bajarilmagan. Native server sync va iPhone device test: bajarilmagan. Streak/XP: web’da poydevor mavjud, to‘liq retention hali yo‘q. `docs/phase2-performance.json` oldingi o‘lchovida Performance 90, Accessibility 100 bo‘lsa ham LCP taxminan 3.47s; bu yangi build uchun 4G’da LCP <2.5s tasdig‘i emas. Yangi auditda Lighthouse qayta o‘lchanmadi. “Nol bug” yoki barcha so‘zlar o‘zlashtirilishi kafolati o‘rniga core-flow regressiya va haqiqiy recall natijalari o‘lchanadi.

### Ushbu bosqichni tekshirish

`npx vitest run --maxWorkers=2`: 20 fayl, 161 test o‘tdi. Kod/DB faqat o‘qildi; yozilgan fayllar ushbu audit, metrikalar va eski rejaga yangi reja havolasidir. Oldingi UI testlari yangi dizayn bajarildi degan dalil sifatida ishlatilmadi.

## B bosqich holati — 2026-11-19

Dizayn/layout/Study Hub amalga oshirildi. Dalil va cheklovlar: [B bosqich tekshiruvi](design-phase-b-verification.md). Keyingi ish — C bosqich; avvalgi kontent va progress saqlandi.

## C bosqich holati — 2026-11-19

So‘z kartasi, yangi SM-2 word assessment’lari, yordam dalili va yordamsiz mustahkamlash raundi amalga oshirildi. Eski progress saqlandi. [C bosqich dalillari](learning-phase-c-verification.md). Keyingi — D bosqich.

## D bosqich holati — 2026-11-20

Shaxsiy reja, alohida daqiqalik maqsad, haqiqiy progress/missiyalar/yutuqlar, native email login va hisoblar bo‘yicha ajratilgan xavfsiz sync amalga oshirildi. [D bosqich tekshiruvi va cheklovlar](profile-phase-d-verification.md). Native Google/Telegram va production email recovery release ishida qoladi; push/liga/referral shu bosqichda qo‘shilmadi. Keyingi E ishida kontent review va admin ko‘rib chiqiladi; ovoz generatsiyasi egasining so‘roviga ko‘ra to‘xtatilgan.

## E1 holati — 2026-11-20

E bosqichining review/nashr qismi ishlaydi: [E1 dalillari va chegaralari](content-phase-e1-verification.md). 1056 qator o‘qib tekshirildi; 710 ichki pilot, 346 needs_review, 0 public-ready. Source, taklif, teacher approval, audit va media/license gate mavjud. E hali to‘liq yakunlanmagan: keyingi E2 — CSV intake, kategoriya/qoidalar CRUD, bulk review/statistika; native kontent yangilash/revocation release oldidan talab qilinadi. Audio generatsiyasi pauzada.

## E2 holati — 2026-11-20

CSV preview/private intake, kategoriya va article_rules CRUD, Lektion bo‘yicha atomik approval va admin statistikasi qo‘shildi. [E2 dalillari](admin-phase-e2-verification.md). Asl lug‘at/progress o‘zgarmadi. Actual CSV faqat preview qilindi; canonical promotion, real teacher/license/media review va native content refresh hali alohida ish. Keyingi F — offline/privacy/release. Audio pauzada qoladi.
