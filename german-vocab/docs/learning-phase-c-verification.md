# C bosqich — so‘z kartasi, baholash va eslab qolish

2026-11-19. [Mahsulot rejasi](product-upgrade-2026-11-19.md) dagi so‘z kartasi/SRS/mashq bosqichi. Web va Android kodi yangilandi; lug‘at matnlari o‘zgartirilmadi.

## O‘quvchiga ko‘rinadigan natija

- Flashcard javobi ochilgach **Qayta / Qiyin / Yaxshi / Oson** baholari chiqadi. Android’da ular ikki qatorli, katta bosiladigan tugmalar. Eski `known/unknown` hodisalari va swipe xatti-harakati ham o‘qiladi.
- Yozish savolida avval yordamsiz javob beriladi. **Harflardan yordam** tugmasi savolning aynan nemischa javobidagi aralashtirilgan harflarni ochadi; artikl, bo‘sh joy va takroriy harflar saqlanadi. Yordam ochilgani hodisaga yoziladi. Oddiy umlaut klaviaturasi javobni ochadigan yordam deb hisoblanmaydi.
- Birinchi raund tugagach **Yordamsiz eslab ko‘rish** orqali ayni so‘zlar bilan typing mustahkamlash raundi boshlanadi. Bu tavsiya qilingan keyingi bosqich; majburiy to‘siq emas. Unda XP va birinchi baholar qayta hisoblanmaydi. Xatolar navbati ham saqlangan.
- So‘z sahifasida mavjud manbadagi artikl+belgi, ko‘plik/istisno, POS, daraja, mavjud verb shakllari, rasm, o‘rganish holati va Tashkent bo‘yicha keyingi takrorlash sanasi ko‘rsatiladi. Native’da kartochka mashqini shu so‘zdan boshlash mumkin. Web’dagi so‘zdan ochilgan kartochka faqat o‘sha so‘zni oladigan erkin mustahkamlashdir.
- Yetishmayotgan misol, tarjima, rasm yoki fe’l shakli o‘ylab topilmadi. Manba qisqartmalari avtomatik kengaytirilmadi. Media va misol kontenti keyingi review bosqichiga tegishli.

## SRS qarori va moslik

Yangi so‘z javoblari `scheduler_version=sm2-v1` bilan yoziladi. Yadro `lib/srs/sm2.ts` ichida pure funksiyalar; native nusxasi generatsiya qilinib, hash testi bilan solishtiriladi. Asos: [SuperMemo original SM-2 algoritmi](https://super-memory.com/english/ol/sm2.htm). Mahsulot adaptatsiyalari: Tashkent kun chegarasi, o‘sha sessiyadagi qayta mashq, 10 yillik yuqori interval chegarasi, yordamni alohida dalil sifatida hisoblash.

| Dalil | SM-2 quality |
| --- | ---: |
| Noto‘g‘ri javob / Qayta | 1 |
| To‘g‘ri, javob harflari yordami ochilgan | 2 |
| To‘g‘ri tanlash/juftlash/yig‘ish yoki Qiyin | 3 |
| Yordamsiz typing/listening/cloze yoki Yaxshi | 4 |
| Faqat flashcard’da Oson | 5 |

Yordamli javob birinchi raundda to‘g‘ri deb ko‘rsatilishi mumkin, lekin yangi retention bosqichini ko‘tarmaydi va o‘zlashtirilgan holat bermaydi. Bu avtomatik talaffuz/til darajasi bahosi emas. Yordam haqidagi dalil mijoz tomonidan bildiriladi; server javobning o‘zini qayta tekshiradi va intervalni o‘zi hisoblaydi.

SM-2 muvaffaqiyatli davrlari 1 kun, 6 kun, keyin oldingi interval × oldingi ease (yuqoriga yaxlitlash). Due va streak kuni Asia/Tashkent. Muddati kelmasdan muvaffaqiyatli qayta ishlash intervalni yoki mastery’ni ko‘paytirmaydi. Javob qayta yuborilsa, SQL idempotency/revision guard ikkinchi marta baholamaydi.

Eski hodisalar belgisi bo‘lmasa, ularning avvalgi Leitner replay’i aynan saqlanadi. Eski account holatiga migratsiya due sanasi kelgach yangi bahoda asta qo‘llanadi; dastlabki ease/repetition parametrlari ehtiyotkor default’dan boshlanadi, tarixiy SM-2 statistikasi o‘ylab topilmaydi. Oldingi mastery to‘g‘ri javobda yo‘qolmaydi. Birinchi ko‘rilgan sana saqlanadi. Artikl SRS’i alohida va hozircha avvalgi Leitner algoritmida; oddiy so‘z SRS’i bilan aralashtirilmadi.

## Bazadagi o‘zgarishlar

- `202611190012_sm2.sql`: `user_word_state.sm2` uchun nullable, validatsiyalangan JSON; avvalgi atomik word-review RPC moslashtirildi.
- `202611190013_review_evidence.sql`: review tarixida scheduler versiyasi, yordam bayrog‘i va quality. Tarixiy qatorlarning noma’lum dalillari NULL; qayta baho berilmadi.
- Har ikkala migratsiya faqat lokal Supabase’ga qo‘llandi. RPC oldingidek service_role bilan cheklangan; brauzerga interval hisoblash huquqi yoki server kaliti berilmadi.
- Migratsiyadan oldingi va keyingi mavjud state/review qatorlarining asl ustunlari bo‘yicha son va tartiblangan nazorat summalari teng. Avvalgi due, mastery, XP yoki review tarixi qayta yozilmadi. Native/local guest hodisalari o‘chirilmagan.

## Tekshirish

- `npm run check`: ESLint, strict TypeScript va **182 test / 22 fayl** o‘tdi. Test worker’lari ikki bilan cheklangan: Android emulyatori yonida DB testlari ortiqcha xotira talab qilmaydi.
- Web Playwright: yakuniy to‘liq yugurishda **73 / 73** o‘tdi. Bir oldingi yugurishdagi rasm o‘yini HMR vaqtida uzilgan; barqaror kod bilan qayta to‘liq yugurish o‘tdi. Test susaytirilmadi, o‘yin kodi shu sabab o‘zgartirilmadi.
- Native web renderer: **6 / 6** oqim o‘tdi. Flashcard, barcha to‘rt baho, reload, SM-2 event marker’i va erkin recall’da event ikki marta yozilmasligi tekshirildi. Ikki qatorli yakuniy tugmalar bilan flashcard testi yana o‘tdi.
- Haqiqiy Supabase: **3 / 3** live oqim, jumladan browser → API → word state va review evidence jadvali. RLS/publication chegarasi va guest/account preference merge tekshiruvlari saqlangan. Faqat vaqtinchalik test hisoblari ishlatilib, yakunda tozalangan.
- Pure testlar: legacy replay, 1/6/15 interval, 00:00 Tashkent, early practice, lapse/ease minimum, helper cap, legacy mastery va first-seen saqlanishi; SQL testlar: JSON validatsiyasi, atomik SM-2/evidence saqlash va duplicate event.
- Web production build hamda Android/iOS Hermes/web export o‘tdi. Native lint/typecheck o‘tdi. Bu imzolangan APK/IPA yoki iPhone qurilma sinovi emas.

## Ishlayotgan ko‘rinish va keyingi ish

Ubuntu’dagi mavjud Android launcher va shu oynadagi `http://127.0.0.1:8094/` ishlaydi. Metro 8082, web ichki preview 3013 da qayta ishga tushirilgan. Audio generatsiyasi, yangi tarjimalar yoki tashqi providerga yuborish bajarilmadi.

Keyingi D bosqich: onboarding/profil/retention va native hisob bilan xavfsiz progress sinxronizatsiyasi. Manba review’i va audio/misollar E bosqichda, PWA/offline reliz tekshiruvi F bosqichda qoladi. Ushbu bosqich butun mahsulotning yakuniy DoD’i bajarildi degani emas.

## Android ekran dalili

Haqiqiy emulyatorda `das Buch` manba kartasi, javobni ochish va to‘rt baholash varianti qo‘l bilan ochildi. Namunaviy baho bosilmadi.

![Android flashcard va SM-2 baholari](screenshots/flashcard-sm2-android.png)
