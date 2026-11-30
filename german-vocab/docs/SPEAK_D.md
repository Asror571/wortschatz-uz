# D — Speak va AI kutish ro‘yxati

## Oqim
“Gaplashishni boshlash” → mikrofon roziligi → auth tekshirilgan `/api/speak` → atomik Postgres navbati → anonim, faqat mikrofon huquqli LiveKit tokeni → ikki foydalanuvchining audio xonasi. AI ro‘yxati alohida rozilikli DB yozuvidir; model chaqirilmaydi.

`lib/speak/schema.ts/controller.ts/media.ts` web/RN uchun umumiy; web audio dinamik yuklanadi; RN `src/lib/speak-audio.ts`, web preview `.web.ts`. Server token va xona amallari `lib/speak/server.ts/token.ts`; SDK server kalitlari clientga bormaydi. `lib/ai/provider.ts` hozir faqat o‘chiq interfeys.

## Xavfsizlik va holatlar
- Faqat tizimga kirganlar; server literal `adult=true`ni talab qiladi. Bu yoshni hujjat bilan tekshirish emas, foydalanuvchi attestatsiyasi.
- Nemis tili, A1–C2, bir xil daraja; global admission lock, bitta hisobga bitta faol sessiya. Navbat/ishtirokchi lease45s; heartbeat3s kutishda,10s suhbatda;5min cheklov.
- Kamera, screen share, data publish va recording token huquqlari yo‘q. Ism/email/telefon va auth UID suhbatdoshga berilmaydi. Faqat xona uchun tasodifiy ID.
- Report/block faqat haqiqiy sessiya a’zoligidan; report qayta juftlashishni ham bloklaydi. RLS ostidagi navbat, blok, shikoyat va waitlist jadvallarini client bevosita o‘qiy olmaydi.
- Mikrofon rad etilishi, kutish/bekor qilish, kam onlayn holati, mute/unmute, autoplay, tarmoq uzilishi, retry, suhbat tugashi va baholash UI’da bor. Ekrandan chiqish/RN fon rejimi capture’ni to‘xtatadi.
- Savollar mavjud ko‘rinadigan manba so‘zlaridan olinadi; yangi lug‘at, misol yoki tarjima yaratilmaydi.
- AI_ENABLED=false; ro‘yxatga kirish/chiqish haqiqiy saqlanadi. SMTP/push hali yo‘q; UI xabar yetkazishni va’da qilmaydi.

## Mahalliy sinov va ishga tushirish
Migratsiya: `supabase/migrations/202611250027_speak_and_waitlist.sql`; faqat local bazaga qo‘llandi. Cloud bazasi o‘zgartirilmadi.
Mahalliy LiveKit official Docker digest: `sha256:25cd902de7cacbd5f1f779f6a6ac1eae20ba8f56b0935934ce6b0ab80d1e3d20`. Faqat127.0.0.1:7880/7881/7882UDP; kalitlar repodan tashqaridagi konfiguratsiya va gitignored `.env.local`da. Official manba: https://docs.livekit.io/transport/self-hosting/local/.
Web: `APP_URL=http://localhost:3015 npm run dev -- --hostname 127.0.0.1 --port 3015`.
Worker: `APP_URL=http://localhost:3015 npm run speak:cleanup`. Worker har15s eskirgan xonalarni yopadi. Oddiy token TTL o‘zi faol qo‘ng‘iroqni tugatmaydi: production’da persistent worker yoki teng davriylikdagi scheduler majburiy.
`npm run test:speak` Node24 test runnerini ishlatadi; local Supabase/LiveKit kerak. Test akkauntlari vaqtinchalik va testdan keyin o‘chiriladi. Node22.17’dagi SDK/ESM yuklash xatosi Node24 bilan chetlab o‘tildi, SDK xavfsizligi pasaytirilmadi.

## Dalillar
- Ikki izolyatsiyalangan sessiya real SFU/WebRTC orqali test ovozini almashdi: ikki tomonda live audio track va peak>0.001. Oxirgi o‘lchov A=1.01293 / B=1.01588; bu inson suhbati yozuvi emas, test signalining xotiradagi amplituda o‘lchovi.
- Uch end-to-end sinov: audio/mute/report/block/waitlist; auth/18+/origin/mikrofon rad etilishi; navigatsiyada cancel/network restore/server expiry — passed.
-7 DB test: daraja, ikki tab, cancel-race, lease/expiry, report membership/block, consent withdraw, RLS va parallel admission.3 schema/token/AI flag testi. Full-suite sonlari PROJECT_NOTES’da.
- Expo Android/iOS/web JS export, strict TS va lint tekshirildi. Native config introspection’da kamera descriptioni yo‘q, mikrofon descriptioni bor; Android CAMERA/overlay permissionlari bloklangan.
- RNweb account loginni emulyatsiya qilmaydi. Haqiqiy Android/iPhone audio va signed build sinovi F’da; Expo Go native LiveKit modulini qo‘llamaydi: https://docs.livekit.io/home/quickstarts/expo/.

## Release darvozasi
Cloud LiveKit/WSS va server environment yo‘q, shuning uchun production Speak defaultfalse. F’da provider, cleanup scheduler, mobil binary va haqiqiy qurilma sinovi tasdiqlanmaguncha production’da yoqilmaydi. Push/deploy yoki yangi xizmat/to‘lov bajarilmadi. E’da kod/CI/i18n/monitoring va dependency audit davom etadi.
