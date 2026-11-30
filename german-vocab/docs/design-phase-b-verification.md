# B bosqich — dizayn, navigatsiya va Study Hub

2026-11-19. [Audit va reja](product-upgrade-2026-11-19.md) dagi 3-qadam amalga oshirildi.

## O‘zgargan xatti-harakat

- Web va native’da besh tab: Bugun, O‘rganish, Takrorlash, Lug‘at, Profil. Takrorlash badge’i faqat muddati kelgan so‘zlarni sanaydi. `/games` va `/articles` web deep-linklari saqlandi va O‘rganish tabiga tegishli. Native o‘yinlar tab o‘rnidan stack ichiga ko‘chdi; ortga qaytish mavjud.
- Native O‘rganish sahifasida aynan uch asosiy karta: mavzular, darslar, artikllar. Mavzu va darslar alohida qidiriladigan ro‘yxatga ochiladi; qatorlar mavjud manba darajalarini ko‘rsatadi. Lug‘atdagi kategoriya kartasi to‘g‘ridan-to‘g‘ri mavzular ro‘yxatini ochadi.
- To‘plam progressi endi shunchaki ko‘rilgan qatorlardan emas, mavjud SRS `mastered` holatidan hisoblanadi. Web artiklga oid lug‘at to‘plamlari noun vocabulary mastery’ni, native artikl mashqlari o‘zining alohida article state’ini ko‘rsatadi; algoritm va ikkala tarix o‘zgartirilmadi. Ularni yagona ko‘nikmalar modeli bilan birlashtirish C bosqichga tegishli.
- Native’da light/dark/system semantik ranglar, kontrastli der ■ / die ▲ / das ●, status bar va safe-area tab bar bor. Profil’da saqlanadigan katta matn sozlamasi qo‘shildi. UI sozlamalari alohida `wortschatz.native.appearance.v1` kalitida; o‘quv progressi avvalgi kalitda qoldi.
- Rang/shrift hook orqali umumiy native komponentlarga va barcha ekranlarga beriladi. Oddiy matn 16px, izoh 14px; asosiy tugmalar 54px, ikkilamchi boshqaruvlar kamida 44px. Tizim font scaling’i o‘chirilmagan. Reduced-motion uchun native transition va modal animatsiyasi o‘chadi.
- Bosh sahifada “Bugungi dars”, davom ettirish va kichik original kitob maskoti. Loading skeleton, saqlash xatosi/retry, lug‘atda natija yo‘qligi va takrorlash navbatining bo‘sh holati mavjud.
- Lokal Android viewer’da rasmning brauzer drag’i o‘chirildi: endi sahifani sichqoncha bilan surish Android swipe’iga boradi. Viewer faqat loopback va ajratilgan emulyator bilan ishlaydi.

## Tekshirish dalili

- Unit: **166 test / 21 fayl**, barcha testlar o‘tdi. Yangi testlar ikkala native palitrada oddiy matn va artikl ranglari uchun WCAG AA 4.5:1 kontrast, sozlama validatsiyasi va route ownership’ni tekshiradi.
- Native web renderer: **5 Playwright oqimi** o‘tdi: kategoriya→5 so‘z→feedback→reload, saqlangan so‘z/maqsad, responsive matritsa, dark/katta matn saqlanishi va uch selektor, haqiqiy due-state’dan review→natija→theme o‘zgartirishda progress saqlanishi. Oxirgi kengaytirilgan due/theme testi alohida qayta o‘tkazildi.
- Web: **15 mavjud navigatsiya/polish testi** va **1 yangi tab/selector testi** o‘tdi. Mavjud testlar light/dark axe, 200% web matn, reduced-motion, persistence va qayta urinishlarni ham qamrab oladi.
- Native matritsa 360/390/430/768px; web selector testi 360/390/430/768/1024/1280px ni tekshiradi. Bu barcha ekranlarda barcha qurilmalar uchun qo‘l bilan accessibility auditi degani emas.
- Web va native lint hamda strict TypeScript o‘tdi. `npm run build` o‘tdi. `npm --prefix mobile run export:all -- --max-workers 2` Android/iOS Hermes bundle va web export yaratdi. Bu mustaqil APK/IPA emas.
- Haqiqiy Android emulyatorida yangi home, Study Hub, dark mode, katta matn va scroll qo‘l bilan ochib tekshirildi. Native browser testlari qurilma sinovi bilan tenglashtirilmadi. iPhone’da tekshirilmadi.

## Ishga tushirish

Mavjud Ubuntu “Wortschatz Android” tugmasi ishlaydi. Shu chat oynasida `http://127.0.0.1:8094/` native Android ekrani ochiq; Metro 8082. Web ichki preview `http://localhost:3013/study`; foydalanuvchining boshqa 3001 loyihasi to‘xtatilmadi. Build uchun 3013 dagi o‘z dev serverimiz vaqtincha to‘xtatilib, yana ishga tushirildi.

## Chegara va keyingi bosqich

Bu bosqich lug‘at matni, litsenziya, bazadagi nashr holati, auth yoki SRS algoritmini o‘zgartirmadi. Audio/misollar, SM-2 migratsiyasi, to‘liq native-server sinxronizatsiya va PWA shu bilan tugallangan deb e’lon qilinmaydi. Keyingi C bosqich: so‘z kartasi, progress tarixini saqlaydigan SRS va mashqlarni pedagogik ketma-ketlikka keltirish. Davom etish egasining keyingi xabari bilan.

## Ekran dalili

![Haqiqiy Android Study Hub](screenshots/study-hub-android.png)
