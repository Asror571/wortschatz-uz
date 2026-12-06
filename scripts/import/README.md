# Lummeo Content Import Pipeline (`scripts/import/`)

Ochiq litsenziyali manbalardan nemischa so‘zlar va misol gaplarni import qilib, `status: "draft"` holatida `review_queue` ga yozadigan pipeline.

## Qadamlar
1. **Wiktionary (kaikki.org — CC BY-SA 4.0):** so‘z, artikl (`der`/`die`/`das`), ko‘plik, IPA va Wikimedia Commons audio havolasini ajratadi.
2. **Leipzig Corpora (CC BY 4.0):** chastota TSV bo‘yicha eng zarur so‘zlarni yuqoriga chiqaradi.
3. **Tatoeba (CC BY 2.0 FR / CC0):** har bir so‘zga 1–2 ta qisqa nemischa misol gap biriktiradi.
4. **Audio:** Wikimedia Commons audiosi bo‘lsa uni, aks holda `/api/tts` (yoki Piper TTS) havolasini biriktiradi.
5. **O‘zbekcha draft (`--translate=claude`):** `ANTHROPIC_API_KEY` berilganda Claude orqali o‘zbekcha `draft` tarjima yaratadi.
6. **Tekshiruv (`/admin/review`):** faqat til mutaxassisi **Tasdiqlash** tugmasini bosgach `status: "verified"` ga o‘tadi.

## Ishga tushirish
```bash
node scripts/import/pipeline.mjs \
  --wiktionary=./downloads/kaikki-german.jsonl \
  --freq=./downloads/deu_news_words.tsv \
  --tatoeba=./downloads/tatoeba-de-en.tsv \
  --limit=200 \
  --translate=dry-run \
  --out=data/review_queue.json
```
