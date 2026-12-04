# Wisdom Lug‘ati — To‘liq Mahsulot va UX Auditi

**Audit sanasi:** 2026-12-04  
**Tekshirilgan manba:** `https://wisdomlugati.uz` (Desktop `1280px` va Mobil `390px` Playwright + Chrome DevTools orqali) hamda Wisdom mobil ilovasi (iOS/Android) ochiq ma’lumotlari.  
**Eslatma:** Ushbu hujjat faqat funksional va UX tamoyillarini o‘rganish uchun yozilgan; Wisdom kontenti, tarjimalari, dizayni yoki brend elementlari nusxalanmaydi.

---

## (a) Ekranlar xaritasi (Web + Mobil ilova)

### Web (`wisdomlugati.uz`)

1. **Bosh sahifa (`/`):** Hero qidiruv satri (`So'zni qidirish`), til yo‘nalishi (`EN | UZ`), 3 ta tezkor rejim (`So'z`, `Grammatika`, `Kollokatsiyalar`), platforma yuklab olish (Windows/macOS/Android/iOS), qiymat kartochkalari, tariflar bloki.
2. **So‘z sahifasi (`/word/<id>`):** Breadcrumb, Orqaga tugmasi, Sarlavha (`<h1>`), Saqlash (bookmark), US/UK talaffuz + IPA, POS va CEFR (`A1`–`C2`) nishoni, AI illyustratsiya, ko‘p ma’noli akkordeon (`Ma'nolari`), har ma’noda `Ta'rif`, ikki tilli misollar, `Ko'proq misollar`, Premium qulflangan `Sinonimlar` va `Grammatika`, ochiluvchi `So'z birikmalari` (Kollokatsiyalar) va `Tezaurus`.
3. **Kollokatsiya (`/collocation`):** A–Z alifbo filtri va sahifalangan birikmalar katalogi.
4. **Grammatika (`/grammar`):** A–Z harflar filtri bilan so‘zga bog‘langan grammatik qoidalar.
5. **AI Tarjimon (`/ai-translate`):** Natural, Formal, Informal, IELTS uslublarida matn va ovozli tarjima.
6. **Mening so‘zlarim (`/my-profile/my-words`):** Shaxsiy so‘z to‘plamlari va saqlangan ma’nolar.
7. **Premium (`/wisdom-pro`):** Oylik (`19 000 so‘m`), 6 oylik (`90 000 so‘m`, 21% chegirma), Yillik (`144 000 so‘m`, 37% chegirma).

### Mobil ilova oqimlari

- **Onboarding** → **Tez qidiruv (matn + ovoz)** → **So‘z kartochkasi** → **My Words (shaxsiy guruhlar, rasm/ikonka)** → **Picture Vocabulary** → **Flashcards & Spelling Game** → **Top 15k & reyting** → **Shorts so‘z kartalari** → **Bildirishnomalar** → **Offline lug‘at** → **Premium**.

---

## (b) Har bir asosiy funksiya

- **Ikki yo‘nalishli qidiruv (`EN ↔ UZ`):** Jonli autocomplete ro‘yxatida so‘z + so‘z turkumi + CEFR + o‘zbekcha qisqa tarjima.
- **Ko‘p ma’noli akkordeon:** 1-ma’no ochiq, keyingilari yig‘ilgan; har bir ma’noda `+` tugmasi bilan darhol `My Words` ga qo‘shish.
- **Kollokatsiyalar va Tezaurus:** So‘zni to‘g‘ri juftlikda ishlatish (`VERBS`, `book + NOUN`) va aloqador so‘zlar kartalari.
- **AI Tarjimon:** Uslub tanlash (Natural / Formal / Informal / Imtihon) + ovozli kiritish.
- **O‘rganish vositalari:** Flashcard, spelling game, rasmli lug‘at, Top chastotali so‘zlar.

---

## (c) Premium’da nima yopiq?

Haqiqiy sayt tahlilida quyidagilar `Wisdom Pro` ostida qulflangan:

1. **Sinonimlar (nuance-izohli):** Blur qilingan qulf bloki (_"Sinonimlar faqat Premium foydalanuvchilar uchun"_).
2. **Grammatika (Xato vs To‘g‘ri qoidalar):** Blur qilingan qulf bloki (_"Grammatika faqat Premium foydalanuvchilar uchun"_).
3. **Oflayn rejim** (internetsiz lug‘at va materiallar).
4. **Reklamasiz foydalanish.**
5. **Cheksiz so‘z to‘plamlari** va kengaytirilgan AI tarjimon / etimologiya.

---

## (d) UX kuchli va zaif tomonlari

**Kuchli tomonlar:**

- Bosh sahifaga kirgandanoq 1-ekranda katta qidiruv satri va `So'z / Grammatika / Kollokatsiyalar` tanlovi.
- Autocomplete satrlari juda informativ (so‘z + POS + CEFR + o‘zbekcha ma’no).
- Ko‘p ma’noli akkordeon uzun sahifani chiroyli ixchamlaydi; `+` tugmasi ma’noni 1 tegishda saqlaydi.
- Narxlar O‘zbekiston bozoriga mos va yillik tarif vizual ajratib ko‘rsatilgan.

**Zaif tomonlar:**

- Web versiya to‘liq CSR (JavaScript) bo‘lgani uchun qidiruv tizimlari (Google SEO) uchun so‘z sahifalari zaif indekslanadi.
- `/collocation` va `/grammar` sahifalari A–Z ro‘yxat ko‘rinishida — boshlang‘ich (A0/A1) o‘quvchi uchun qaysi mavzudan boshlash noaniq.
- Mutlaq 0 dan boshlovchilar uchun bosqichma-bosqich A0 yo‘li va 4 ko‘nikmali CEFR daraja testlari yo‘q.

---

## (e) Wisdom’da yo‘q, lekin Lummeo’da bo‘lishi shart bo‘lgan nemischa ustunliklar

1. **Rangli artikl tizimi:** `der` (ko‘k), `die` (marjon/qizil), `das` (yashil) har bir ot, qidiruv va mashqda bir xil rangda.
2. **Nemis grammatikasi chuqurligi:** `Plural`, `Genus` qo‘shimcha qoidalari, fe’llar uchun `Präsens / Präteritum / Perfekt (haben/sein)` va `trennbar` (ajraladigan) belgi, predlog + kelishik (`Rektion`: `warten auf + Akk`).
3. **Umlaut & Fuzzy qidiruv:** `horen → hören`, `uber/ueber → über`, `strasse → Straße`, `Entsheidung → Entscheidung` hamda `ä ö ü ß` tezkor tugmalari.
4. **O‘zbek o‘quvchilari uchun maxsus "Farqlar":** `lernen vs studieren`, `wissen vs kennen`, `arbeiten vs funktionieren`, `zu Hause vs nach Hause`, `hören vs zuhören`.
5. **"Tekshirilgan" (`reviewed`) ishonch belgisi:** AI qoralama (`draft`) va o‘qituvchi tekshirgan (`reviewed`) yozuvlarni aniq ajratish.
6. **0 dan boshlash (A0 → A1) + 4 ko‘nikmali CEFR imtihonlar (Goethe / ÖSD / telc formati) + SSR SEO (`/de/<so'z>`).**
