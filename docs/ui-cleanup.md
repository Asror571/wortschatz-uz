# Lummeo — UI Tozalash va Soddalashtirish Rejasi

**Sana:** 2026-12-04  
**Maqsad:** Har bir ekranda bitta asosiy harakat, 1 tegishda qidiruv, mobil ergonomika (`>= 44px` tap targets), WCAG AA kontrast va ortiqcha shovqinsiz tajriba.

---

## 1. Olib tashlangan keraksiz va takrorlanuvchi elementlar

- **Sidebar (`/dev/components`):** Ommaviy navigatsiyadan texnik ishlab chiqish havolasi olib tashlandi (`components/learning/shell.tsx`).
- **Header (dekorativ qo‘ng‘iroqcha):** Ishlamaydigan bildirishnoma tugmasi olib tashlandi (`components/learning/shell.tsx`).
- **Dashboard (`Mock Imtihonlar / Tez kunda`):** O‘lik (dead-end) karta olib tashlanib, jonli `Hören (A1–C2)` va `1 tegishda qidiruv` blokiga almashtirildi (`components/learning/dashboard.tsx`).
- **Lektion ichidagi og‘ir filtr bloki:** O‘quvchini chalg‘ituvchi ortiqcha tartiblash/filtr panellari soddalashtirilib, asosiy "Mashqni boshlash" tugmasiga fokus berildi (`components/study/detail.tsx`).
- **Lug‘at sahifasidagi takroriy qidiruv inputi:** Oddiy qidiruv maydoni olib tashlanib, yagona Wisdom-uslubidagi `DE | UZ | DE↔UZ` + `So‘z / Grammatika / Kollokatsiyalar` + ovozli qidiruv paneliga birlashtirildi (`components/learning/dictionary.tsx`).

---

## 2. Mobil navigatsiya va ergonomika qoidalari

- **Pastki navigatsiya (max 5 band, `56–64px`, `safe-area-inset-bottom`):**
  1. `Bosh sahifa` (`/`)
  2. `O‘rganish` (`/study` va `/a0`)
  3. `O‘yinlar` (`/games`)
  4. `Lug‘at` (`/words`)
  5. `Profil` (`/profile`)
- **Bosh sahifada 1 tegishda qidiruv:** Dashboard tepasida ovozli tugmali qidiruv satri qo‘shildi — foydalanuvchi 1 tegishda istalgan nemischa/o‘zbekcha so‘zni qidira oladi.
- **So‘z kartochkasi akkordeon iyerarxiyasi:** Yuqorida faqat Artikl + So‘z + IPA + Audio + Tarjima + `Tekshirilgan` belgisi; pastda yig‘iladigan akkordeonlar (`Ma’nolari`, `So‘z birikmalari`, `Tezaurus`, `Grammatika`, `Farqlar`).
- **Tap targets & Kontrast:** Barcha tugmalar kamida `44×44px` (`min-h-11`), asosiy CTA `52–54px`, `der` (`#2563EB`), `die` (`#E11D48`), `das` (`#16A34A`) ranglari barcha ekranlarda yagona.
