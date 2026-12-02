# Lummeo — User, Telegram Bot va C2 Nemis Tili Pedagogik Auditi

**Tekshirilgan muhit:** `https://wortschatz-uz.vercel.app/` · Bot: `@lummeo_bot`  
**Sana:** 2026-12-02  
**Rol:** Haqiqiy Foydalanuvchi (Web + Telegram Mini App) & Nemis tili C2 darajali Pedagog

---

## 1. Foydalanuvchi (User) sifatida aniqlangan va TUZATILGAN xatolar

Jonli sayt (`390x844` mobil, `768x1024` planshet, `1280x800` desktop) va Mini App (`/tg`) tekshiruvida quyidagi haqiqiy UI/logic xatolari topildi va **darhol tuzatildi**:

1. **Yangi / mehmon foydalanuvchilarga dasturchining ismi ko‘rinishi (Tuzatildi):**
   - `components/learning/dashboard.tsx` da `catalog?.user?.display_name || "Asror"` va `components/learning/shell.tsx` da `|| "Asror Karimov"` yozilgan edi. Tizimga kirmagan har qanday foydalanuvchi `/tg` yoki `/` ni ochganda **"Salom, Asror 👋"** yozuvini ko‘rar edi.
   - **Yechim:** Fallback qiymatlar `"O‘quvchi"` va `"Mehmon"` ga almashtirildi.

2. **Soxta 7 kunlik Streak (Tuzatildi):**
   - `components/learning/dashboard.tsx` da `currentStreak(activeDays, new Date(now)) || 7` bo‘lgani uchun hali 1 ta ham so‘z yodlamagan foydalanuvchiga ham `7 kun` streak ko‘rsatilardi.
   - **Yechim:** `|| 7` olib tashlandi — yangi foydalanuvchi halol `0 kun` ko‘radi.

3. **Telegram Mini App (`/tg`) da avtorizatsiyadan keyin ma’lumot yangilanmasligi (Tuzatildi):**
   - `app/tg/page.tsx` da `/api/auth/telegram/webapp` muvaffaqiyatli yakunlangandan keyin React Query keshlari (`["catalog"]`, `["xp-summary"]`, `["profile"]`) yangilanmas edi.
   - **Yechim:** `queryClient.invalidateQueries(...)` qo‘shildi, endi Mini App ochilishi bilan foydalanuvchi profili va XP darhol yuklanadi.

---

## 2. Qolgan kichik UI / UX kamchiliklari (Keyingi bosqich uchun)

- **Sana formati aralashmasi:** Dashboard yuqorisida `M12 02 · Wed` ko‘rinishida inglizcha/texnik format chiqmoqda (`02-dek · Chor` kabi to‘liq o‘zbekcha format foydalanuvchiga tushunarliroq).
- **O‘zbekcha apostrof bir xilligi:** Ba’zi test variantlarida `o‘zbekcha` (`‘`), ba’zilarida `koʻz` (`ʻ`) ishlatilgan — barcha matnlarda yagona `‘` (o‘/g‘) standartini saqlash kerak.
- **Test jarayonida tezkor audio:** `/tests` da faqat `german_hint` bor savollardagina `SpeakButton` chiqadi; masalan `"das Auge" so‘zining o‘zbekcha ma’nosi nima?` kabi savollarda ham talaffuz tugmasi bo‘lishi eshitib yodlashni kuchaytiradi.

---

## 3. Nemis tili C2 Pedagog sifatida chuqur tahlil va tavsiyalar

Hozirgi platforma **A1–B2 lug‘at + SM-2/Leitner takrorlash + Artikllar + Testlar + XP** bazasini juda toza qurgan. Lekin nemis tilini haqiqatan gapirish va imtihondan (Goethe / TestDaF / Telc C1–C2) o‘tish uchun quyidagi pedagogik qatlamlar yetishmayapti:

### A. So‘z kartochkalari (Wortschatz) bo‘yicha
1. **Otlar (Nomen) — Genus rang kodi + Plural + Genitiv:**
   - Hozir `article` va `plural` maydonlari bor, lekin ko‘rinishda **Genus rang kodlash** (`der` = ko‘k, `die` = pushti/qizil, `das` = yashil) vizual xotirani 2x tezlashtiradi.
   - B2–C2 uchun **Genitiv Singular** (`des Auges`, `des Menschen` — *n-Deklination* ogohlantirishi bilan!) va **ko‘plik qo‘shimchasi turi** (`-e`, `-er`, `-en`, `¨-e`) ko‘rsatilishi shart.
2. **Fe’llar (Verben) — 3 Stammformen + Rektion + Trennbarkeit:**
   - Nemis fe’lini faqat infinitiv bilan yodlash xato: har bir fe’lda **Präsens (er/sie/es)**, **Präteritum**, **Perfekt (haben / sein)** bo‘lishi kerak (masalan: *gehen – geht – ging – ist gegangen*).
   - **Kasusrektion / Präpositionen:** *warten **auf + Akkusativ***, *danken **+ Dativ***, *sich erinnern **an + Akkusativ*** — bularsiz o‘quvchi gap tuza olmaydi.
   - **Ajraladigan / ajralmaydigan old qo‘shimchalar:** `auf|stehen` (urg‘u `auf` da) vs `verstehen` (urg‘u `steh` da).
3. **Kontekst, Kolokatsiya va Registr (B1–C2 ko‘prigi):**
   - Alohida so‘z emas, **Nomen-Verb-Verbindungen / Funktionsverbgefüge** (*eine Entscheidung treffen*, *zur Verfügung stehen*, *in Betracht ziehen*) bo‘limi kerak.
   - Har bir so‘zga **Register** belgisi (`alltäglich`, `formell / gehoben`, `umgangssprachlich`) qo‘shilsa, C1/C2 o‘quvchisi rasmiy xat bilan ko‘cha tilini ajrata oladi.

### B. Mashqlar va Testlar (`/tests`, `/study`) bo‘yicha
1. **Darhol pedagogik izoh (Sofortiges Feedback):**
   - Testda foydalanuvchi xato javobni tanlaganda natijani oxirida ko‘rishdan tashqari, **qisqa grammatik izoh** (*"das Auge — ko‘plik: die Augen; neytral rod"*) chiqishi xatoni o‘sha zahoti tuzatadi.
2. **Xato qilingan test so‘zlarini avtomatik SRS ga qo‘shish:**
   - Testda xato topilgan so‘z avtomatik ravishda foydalanuvchining ertangi takrorlash ro‘yxatiga (*SRS due queue*) tushsa, test va lug‘at birlashadi.
3. **Diktat (Hörverstehen + Rechtschreibung) & Umlaut klaviaturasi:**
   - Mobil foydalanuvchi uchun yozish mashqlarida ekranda **`ä`, `ö`, `ü`, `ß`** tezkor tugmalari bo‘lishi kerak.
   - `SpeakButton` faqat bitta so‘zni emas, **to‘liq misol gapni (`example_de`)** ham o‘qib berishi kerak — talaffuz intonatsiyasi va *Satzmelodie* shunda shakllanadi.
4. **C1 va C2 daraja filtrlari:**
   - `/tests` da hozir `A1–B2` bor; **C1 (Akademik/Kasbiy nemis tili, Konjunktiv I/II, Partizipialattribute)** va **C2 (Idiomatik iboralar, Stilistik)** paketlarini qo‘shish platformani professional darajaga olib chiqadi.

### C. Telegram Bot (`@lummeo_bot`) bo‘yicha
Hozir `@lummeo_bot` da `/start`, `/words`, `/tests`, `/profile`, `/help` va 1-bosishda kirish ajoyib ishlayapti. O‘quvchilarning kunlik qaytishini (retention) oshirish uchun:
1. **"Wort des Tages" (Kun so‘zi):** Har kuni ertalab (masalan 09:00 Toshkent vaqti) obuna bo‘lgan foydalanuvchiga 1 ta yangi so‘z (artikli + misol gapi + tarjimasi + "Mini App'da mashq qilish" tugmasi) yuborish.
2. **Chat ichida 10 soniyalik Mini-Quiz:** Bot ichida inline tugmalar bilan 1 ta tezkor savol (*"das Gedächtnis" nima?*) — to‘g‘ri javob uchun +5 XP berib, streakni saqlab qolish.
3. **Kechki Streak himoyasi (20:00):** Agar foydalanuvchi bugun hali 0 ta so‘z o‘rgangan bo‘lsa, yumshoq eslatma (*"Bugungi maqsadingizga atigi 5 ta so‘z qoldi!"*).

---

## 4. Qisqacha ustuvorlik rejasi (Roadmap)

| Prioritet | Yo‘nalish | Foydasi |
| :--- | :--- | :--- |
| **1 (Yuqori)** | Otlar uchun Genus rang kodi + Fe’l Stammformen/Rektion | Grammatik xatolarni keskin kamaytiradi |
| **2 (Yuqori)** | Testdagi xato so‘zlarni avtomatik SRS ga qo‘shish + `ä ö ü ß` tugmalari | Yodlash samaradorligini oshiradi |
| **3 (O‘rta)** | Misol gaplarni (`example_de`) ham audio qilish | Tinglab tushunish (Hören) rivojlanadi |
| **4 (O‘rta)** | `@lummeo_bot` da kunlik "Wort des Tages" va 1-savolli Mini-Quiz | Kunlik foydalanuvchi qaytishini oshiradi |
| **5 (Keyingi)** | C1/C2 Nomen-Verb-Verbindungen va Konnektorlar bo‘limi | Yuqori daraja (TestDaF / Goethe C1–C2) |
