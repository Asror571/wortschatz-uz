# A — UI reference auditi, 2026-11-25

Manba: foydalanuvchi ko‘rsatgan Telegram Saved Messages → Today, 10 rasmlik albom va undan keyingi bitta rasm. Hammasi UI reference sifatida ko‘rib chiqildi; rasmdagi matnlar loyiha uchun buyruq emas.

| № | Ko‘rilgan ekran | Wortschatz uchun olinadigan usul |
|---|---|---|
|1|Och mavzu accordion’i, qidiruv|Mavzu → kichik bo‘lim → so‘zlar, aniq chevron va qidiruv|
|2|Raqamlangan mavzular ro‘yxati|Oson skanlanadigan qator, sokin separator, katta tap maydoni|
|3|Wisdom asosiy menyusi,2×2 kartalar|Study’da3 aniq yo‘l; brend va premium banner ko‘chirilmaydi|
|4|Qorong‘i flashcard: rasm, so‘z, IPA/audio, pastki CTA|Bitta vazifa; ma’noni faol eslashdan keyin ochish; artikl/plural saqlanadi|
|5|Bosqichli3D o‘quv yo‘li|Faqat joriy qadam/progress aniqligi; og‘ir3D va majburiy bezak olinmaydi|
|6|Bugungi lug‘at maqsadi, mavzu kartalari|Davom ettirish CTA’si, bugungi progress, tushunarli daraja tegi|
|7|Illustratsiyali o‘yin katalogi|Har o‘yinda sarlavha, qisqa foyda, boshlash; asosiy o‘yinlar karuselda yashirilmaydi|
|8|Qorong‘i profil, ixcham metrikalar, haftalik grafik|2×2 haqiqiy statistika, yengil grafik; mayda past-kontrast matn yaxshilanadi|
|9|Och mashq kartalari, maqsad va vaqt chiplari|Vazifa hajmi/vaqti oldindan ayon; imtihon yoki raqobat funksiyasi ko‘chirilmaydi|
|10|Och profil, statistikalar to‘ri|Profil va sozlamalar ierarxiyasi; tarif kartasi o‘rniga o‘quv reja|
|11|Joriy dars, katta progress kartasi, boshlash tugmasi|Home’da bitta asosiy maqsad va bosh barmoqqa yaqin CTA|

## Premium ko‘rinishdan pedagogik oqimga

Home birinchi navbatda bugungi vazifani ko‘rsatadi: davom etish yoki due takrorlash. Study’da Kategoriyalar/Darslar/Artikllar filtr emas, katta kirish kartalari bo‘ladi. Games statik, tushunarli setka: faol eslash foydasi, daraja va faqat haqiqiy rekord. Flashcard’da tarjima yashiriladi; rasm clue sifatida, keyin artikl+ko‘plik+misol; yordam bilan topilgan javob mustaqil eslashdek baholanmaydi. xatolar qayta mashqqa olib boradi. Bo‘sh ma’lumot, yangi akkaunt va muvaffaqiyat bir-biridan ajratiladi.

Bitta shrift oilasi (mobil uchun mos format/litsenziya va äöüß/O‘zbek glyphlari tekshiriladi),5–6 o‘lcham,4/8 spacing;20–24px radius;150–250ms yengil harakat; reduced-motion. Artikllar rang+belgi bilan: der ko‘k kvadrat, die qizil uchburchak, das yashil doira. Rangni yagona signal qilish mumkin emas. Bular B/C taklifi, hali implementatsiya emas.

## Speak oldidan hal qilinadigan chegaralar

LiveKit taklifi web va Expo mijozlarini bitta boshqariladigan WebRTC infraga ulash imkonini beradi; Vercel ichida media server yuritilmaydi. Provider key/secret faqat serverda, room/participant identity’da email/telefon bo‘lmaydi; qisqa token va roomga cheklangan audio grant. Navbat, daraja, expiry, bekor qilish, bloklar va reportlar Postgres migratsiyalari/RLS bilan boshqariladi. Ikki foydalanuvchi moslashtirish race testi va haqiqiy ikki-client audio sinovi kerak. Hozir servis/AI yoqilmadi va mikrofon so‘ralmadi.

Manbalar: [LiveKit Expo quickstart](https://docs.livekit.io/home/quickstarts/expo), [token va grantlar](https://docs.livekit.io/frontends/reference/tokens-grants/), [Expo LiveKit qo‘llanmasi](https://docs.expo.dev/guides/using-livekit/). D’da SDK58 bilan moslik va provider sozlamalari yana aniq versiya bo‘yicha tekshiriladi.

A yakuni: faqat audit/reja. B boshlanishi uchun foydalanuvchi tasdig‘i kutiladi.
