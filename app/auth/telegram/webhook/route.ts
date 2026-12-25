import {
  botUpdateSchema,
  codeDigest,
  constantEqual,
  deliveryCode,
  opaqueSchema,
} from "@/lib/auth/bot-code";
import { consumeTelegramLinkToken } from "@/lib/auth/bot-deep-link";
import { botConfig, limitedBody, noStore } from "@/lib/auth/bot-server";
import { createAdmin } from "@/lib/supabase/admin";
import { appOrigin } from "@/lib/auth/http";
async function sendBotMessage(
  token: string,
  chatId: number,
  text: string,
  keyboard?: unknown[][],
) {
  return fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      protect_content: true,
      ...(keyboard ? { reply_markup: { inline_keyboard: keyboard } } : {}),
    }),
  });
}

async function sendDailyWord(token: string, chatId: number, origin: string) {
  const admin = createAdmin();
  const { data } = await admin
    .from("words")
    .select("lemma, article, plural, translation_uz, example_de, example_uz")
    .limit(40);
  const pool = Array.isArray(data) ? data : [];
  if (!pool.length) {
    return sendBotMessage(
      token,
      chatId,
      "📖 Kun so‘zi hozircha mavjud emas. Mini App orqali barcha so‘zlarni ko‘ring!",
      [[{ text: "📚 So‘zlarni ochish", web_app: { url: `${origin}/words` } }]],
    );
  }
  const w = pool[Math.floor(Math.random() * pool.length)];
  const head = w.article ? `${w.article} ${w.lemma}` : w.lemma;
  const lines = [
    `📖 Kun so‘zi: ${head}`,
    w.plural ? `Ko‘plik: ${w.plural}` : null,
    `🇺🇿 Ma’nosi: ${w.translation_uz}`,
    w.example_de ? `\n💬 Misol: ${w.example_de}` : null,
    w.example_uz ? `(${w.example_uz})` : null,
  ].filter(Boolean);
  return sendBotMessage(token, chatId, lines.join("\n"), [
    [
      {
        text: "🚀 Mini App’da mashq qilish",
        web_app: { url: `${origin}/words` },
      },
    ],
    [{ text: "🔄 Boshqa so‘z", callback_data: "word:next" }],
  ]);
}

async function sendMiniQuiz(token: string, chatId: number, origin: string) {
  const admin = createAdmin();
  const { data } = await admin
    .from("words")
    .select("id, lemma, article, translation_uz")
    .limit(50);
  const pool = Array.isArray(data)
    ? data.filter((item) => item.lemma && item.translation_uz)
    : [];
  if (pool.length < 4) {
    return sendBotMessage(
      token,
      chatId,
      "🎯 Tezkor savol hozircha tayyor emas. Mini App testlaridan foydalaning!",
      [[{ text: "📝 Testlarni ochish", web_app: { url: `${origin}/tests` } }]],
    );
  }
  const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 4);
  const target = shuffled[0];
  const options = [...shuffled].sort(() => Math.random() - 0.5);
  const head = target.article
    ? `${target.article} ${target.lemma}`
    : target.lemma;
  const keyboard = options.map((opt) => {
    const isCorrect = opt.id === target.id ? "1" : "0";
    const ans = target.translation_uz.slice(0, 40);
    return [
      {
        text: opt.translation_uz,
        callback_data: `quiz:${isCorrect}:${ans}`,
      },
    ];
  });
  return sendBotMessage(
    token,
    chatId,
    `🎯 Tezkor savol:\n\n“${head}” so‘zining o‘zbekcha ma’nosi nima?`,
    keyboard,
  );
}

export async function POST(request: Request) {
  try {
    const cfg = botConfig();
    if (
      !constantEqual(
        request.headers.get("x-telegram-bot-api-secret-token") ?? "",
        cfg.webhook,
      )
    )
      return new Response(null, { status: 401 });
    const raw = await limitedBody(request, 16384);
    const parsed = botUpdateSchema.safeParse(JSON.parse(raw));
    if (!parsed.success)
      return Response.json({ ok: true }, { headers: noStore });

    if (parsed.data.callback_query) {
      const cq = parsed.data.callback_query;
      const chatId = cq.message?.chat.id;
      const data = cq.data ?? "";
      const origin = appOrigin();
      await fetch(
        `https://api.telegram.org/bot${cfg.token}/answerCallbackQuery`,
        {
          method: "POST",
          signal: AbortSignal.timeout(10000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ callback_query_id: cq.id }),
        },
      ).catch(() => undefined);
      if (chatId) {
        if (data === "word:next") {
          await sendDailyWord(cfg.token, chatId, origin);
        } else if (data === "quiz:next") {
          await sendMiniQuiz(cfg.token, chatId, origin);
        } else if (data.startsWith("quiz:")) {
          const [, flag, ...rest] = data.split(":");
          const correct = rest.join(":");
          const replyText =
            flag === "1"
              ? `✅ Barakalla! To‘g‘ri javob: ${correct}`
              : `❌ Xato! To‘g‘ri javob: ${correct}`;
          await sendBotMessage(cfg.token, chatId, replyText, [
            [{ text: "🎯 Yana savol", callback_data: "quiz:next" }],
            [
              {
                text: "📝 To‘liq testlar",
                web_app: { url: `${origin}/tests` },
              },
            ],
          ]);
        } else if (data.startsWith("goal:")) {
          const slug = data.slice("goal:".length);
          const goalLabels: Record<string, string> = {
            ausbildung: "Ausbildung / kasb-hunar",
            viza: "Viza / Germaniyaga ko‘chish",
            imtihon: "Goethe / TestDaF imtihoni",
            boshqa: "Boshqa maqsad",
          };
          const label = goalLabels[slug];
          if (label) {
            const admin = createAdmin();
            try {
              await admin.rpc("set_bot_user_goal", {
                p_telegram_id: cq.from.id,
                p_goal: slug,
              });
            } catch {
              // Best-effort; still greet the user below even if this failed.
            }
            await sendBotMessage(
              cfg.token,
              chatId,
              `✅ Rahmat! Maqsadingiz: ${label}.\n\nEndi shu maqsadga mos darslarni boshlaymiz:`,
              [[{ text: "🚀 Ilovani ochish", web_app: { url: origin } }]],
            );
          }
        }
      }
      return Response.json({ ok: true }, { headers: noStore });
    }

    if (!parsed.data.message)
      return Response.json({ ok: true }, { headers: noStore });
    const { update_id, message } = parsed.data;
    if (message.chat.id !== message.from.id) return Response.json({ ok: true });
    const text = (message.text ?? "").trim();
    const match = /^\/start(?:@[A-Za-z0-9_]+)? ([A-Za-z0-9_-]{43})$/.exec(text);
    const linkMatch =
      /^\/start(?:@[A-Za-z0-9_]+)? link_([A-Za-z0-9_-]{16,64})$/.exec(text);
    const sourceMatch =
      /^\/start(?:@[A-Za-z0-9_]+)? src_([A-Za-z0-9_-]{1,64})$/.exec(text);
    const cmdMatch =
      /^\/(start|help|words|tests|profile|word|quiz|stop|mute)(?:@[A-Za-z0-9_]+)?$/.exec(
        text,
      );
    const hasOwnContact = Boolean(
      message.contact?.phone_number &&
      (!message.contact.user_id || message.contact.user_id === message.from.id),
    );
    if (
      !hasOwnContact &&
      !cmdMatch &&
      !linkMatch &&
      !sourceMatch &&
      (!match || !opaqueSchema.safeParse(match[1]).success)
    )
      return Response.json({ ok: true });
    const user = String(message.from.id),
      admin = createAdmin();
    const limited = await admin.rpc("consume_rate_limit", {
      p_key: `bot-login:${user}`,
      p_limit: 8,
      p_seconds: 60,
    });
    if (limited.error || limited.data !== true)
      return Response.json({ ok: true });

    const rawUsername = message.from.username
      ? message.from.username.replace(/^@+/, "").trim()
      : null;
    const source = sourceMatch
      ? sourceMatch[1].toLowerCase().slice(0, 64)
      : null;
    const trackBotUser = async (command: string) => {
      try {
        const res = await admin.rpc("track_bot_start", {
          p_telegram_id: message.from.id,
          p_username: rawUsername,
          p_first_name: message.from.first_name ?? null,
          p_source: source,
          p_command: command,
        });
        return (res.data ?? null) as { goal: string | null } | null;
      } catch {
        // Best-effort analytics tracking; never block the bot reply on it.
        return null;
      }
    };
    const sharedPhone =
      hasOwnContact && message.contact?.phone_number
        ? message.contact.phone_number.startsWith("+")
          ? message.contact.phone_number.trim()
          : `+${message.contact.phone_number.replace(/\D/g, "")}`
        : null;

    if (
      (rawUsername || sharedPhone) &&
      typeof (admin as { from?: unknown }).from === "function"
    ) {
      try {
        const { data: existingUser } = await admin
          .from("users")
          .select("id, username")
          .eq("telegram_id", message.from.id)
          .maybeSingle();
        if (existingUser?.id) {
          if (rawUsername && !existingUser.username) {
            await admin
              .from("users")
              .update({
                username: rawUsername
                  .replace(/[^a-zA-Z0-9_]/g, "_")
                  .toLowerCase()
                  .slice(0, 30),
              })
              .eq("id", existingUser.id);
          }
          if (typeof admin.auth?.admin?.updateUserById === "function") {
            const authUserRes = await admin.auth.admin
              .getUserById(existingUser.id)
              .catch(() => null);
            const prevMeta = (authUserRes?.data?.user?.user_metadata ??
              {}) as Record<string, unknown>;
            await admin.auth.admin.updateUserById(existingUser.id, {
              ...(sharedPhone ? { phone: sharedPhone } : {}),
              user_metadata: {
                ...prevMeta,
                ...(rawUsername
                  ? { username: rawUsername, telegram_username: rawUsername }
                  : {}),
                ...(sharedPhone ? { phone: sharedPhone } : {}),
              },
            });
          }
        }
      } catch {
        // Ignore best-effort Telegram contact/username sync errors
      }
    }

    if (sharedPhone) {
      await trackBotUser("contact");
      await sendBotMessage(
        cfg.token,
        message.chat.id,
        `✅ Telefon raqamingiz (${sharedPhone}) profilingizga biriktirildi.`,
      );
      return Response.json({ ok: true }, { headers: noStore });
    }

    if (linkMatch) {
      await trackBotUser("link");
      const origin = appOrigin();
      const linkResult = await consumeTelegramLinkToken({
        rawToken: linkMatch[1],
        telegramId: message.from.id,
        chatId: message.chat.id,
        username: rawUsername,
      });
      const linkText = linkResult.ok
        ? "✅ Telegram hisobingiz Lummeo profilingizga muvaffaqiyatli bog‘landi! Endi eslatmalar va tezkor kirish tugmalari ishlaydi.\n\n🔕 Eslatmalarni o‘chirish: /stop"
        : linkResult.reason === "already_bound"
          ? "⚠️ Ushbu Telegram akkaunti allaqachon boshqa Lummeo hisobiga ulangan. Takroriy hisob yaratish cheklangan."
          : "⏳ Bog‘lash havolasi eskirgan yoki ishlatilgan. Saytdagi profil yoki sozlash sahifasidan yangi havola oling.";
      const sent = await sendBotMessage(cfg.token, message.chat.id, linkText, [
        [{ text: "🚀 Ilovani ochish", web_app: { url: origin } }],
      ]);
      return sent.ok
        ? Response.json({ ok: true }, { headers: noStore })
        : new Response(null, { status: 503 });
    }

    if (!match) {
      const origin = appOrigin();
      const cmd = cmdMatch?.[1] ?? "start";
      const tracked = await trackBotUser(cmd);
      const showGoalPrompt =
        cmd === "start" && Boolean(tracked) && !tracked?.goal;
      const canQueryUsers =
        typeof (admin as { from?: unknown }).from === "function";
      if (cmd === "stop" || cmd === "mute") {
        if (canQueryUsers) {
          try {
            await admin
              .from("users")
              .update({ notifications_enabled: false })
              .eq("telegram_id", message.from.id);
          } catch {
            // Ignore best-effort opt-out DB sync errors in constrained environments
          }
        }
        const sent = await sendBotMessage(
          cfg.token,
          message.chat.id,
          "🔕 Eslatma xabarlari to‘xtatildi. Xohlagan paytingizda /start bosib qayta yoqishingiz mumkin.",
        );
        return sent.ok
          ? Response.json({ ok: true }, { headers: noStore })
          : new Response(null, { status: 503 });
      }
      if (cmd === "start" && canQueryUsers) {
        try {
          await admin
            .from("users")
            .update({
              notifications_enabled: true,
              bot_blocked: false,
              telegram_chat_id: message.chat.id,
            })
            .eq("telegram_id", message.from.id);
        } catch {
          // Ignore best-effort re-subscribe DB sync errors
        }
      }
      if (cmd === "word") {
        const sent = await sendDailyWord(cfg.token, message.chat.id, origin);
        return sent.ok
          ? Response.json({ ok: true }, { headers: noStore })
          : new Response(null, { status: 503 });
      }
      if (cmd === "quiz") {
        const sent = await sendMiniQuiz(cfg.token, message.chat.id, origin);
        return sent.ok
          ? Response.json({ ok: true }, { headers: noStore })
          : new Response(null, { status: 503 });
      }
      const copy: Record<string, { text: string; keyboard: unknown[][] }> = {
        start: {
          text:
            "🇩🇪 Lummeo’ga xush kelibsiz!\n\n" +
            "Bu yerda nemis tili so‘zlarini mavzular bo‘yicha o‘rganishingiz, talaffuzni tinglashingiz, testlar yechib XP to‘plashingiz mumkin.\n\n" +
            "Pastdagi tugmalar orqali ilovani oching yoki tezkor mashq qiling:",
          keyboard: [
            [{ text: "🌐 Saytga kirish", url: `${origin}/login` }],
            [
              {
                text: "🚀 Ilovani ochish (Mini App)",
                web_app: { url: origin },
              },
            ],
            [
              { text: "📖 Kun so‘zi", callback_data: "word:next" },
              { text: "🎯 Tezkor savol", callback_data: "quiz:next" },
            ],
            [
              { text: "📚 So‘zlar", web_app: { url: `${origin}/words` } },
              { text: "📝 Testlar", web_app: { url: `${origin}/tests` } },
            ],
          ],
        },
        help: {
          text:
            "ℹ️ Lummeo yordam\n\n" +
            "• /start — Asosiy menyu va Mini App\n" +
            "• /word — Kun so‘zi (artikl, tarjima, misol)\n" +
            "• /quiz — Chat ichida tezkor savol\n" +
            "• /words — Mavzular bo‘yicha nemischa so‘zlar\n" +
            "• /tests — Bilimni tekshirish testlari\n" +
            "• /profile — Statistika, XP va daraja\n\n" +
            "Saytga kirish uchun saytdagi «Telegram bilan kirish» tugmasini bosing va botdagi havolani tasdiqlang.",
          keyboard: [[{ text: "🚀 Ilovani ochish", web_app: { url: origin } }]],
        },
        words: {
          text: "📚 Nemis tili so‘zlari va talaffuz mashqlarini ochish:",
          keyboard: [
            [
              {
                text: "📚 So‘zlar bo‘limini ochish",
                web_app: { url: `${origin}/words` },
              },
            ],
          ],
        },
        tests: {
          text: "📝 Interaktiv testlar bilan bilimingizni sinab ko‘ring:",
          keyboard: [
            [
              {
                text: "📝 Testlarni boshlash",
                web_app: { url: `${origin}/tests` },
              },
            ],
          ],
        },
        profile: {
          text: "👤 Profilingiz, kunlik maqsad va XP darajangiz:",
          keyboard: [
            [
              {
                text: "👤 Profilni ochish",
                web_app: { url: `${origin}/profile` },
              },
            ],
          ],
        },
      };
      const reply = copy[cmd] ?? copy.start;
      const goalRow = [
        { text: "🎓 Ausbildung", callback_data: "goal:ausbildung" },
        { text: "✈️ Viza", callback_data: "goal:viza" },
        { text: "📝 Imtihon", callback_data: "goal:imtihon" },
      ];
      const keyboard = showGoalPrompt
        ? [...reply.keyboard, goalRow]
        : reply.keyboard;
      const text = showGoalPrompt
        ? `${reply.text}\n\nMaqsadingizni tanlang, shunga mos darslarni tavsiya qilamiz:`
        : reply.text;
      const sent = await fetch(
        `https://api.telegram.org/bot${cfg.token}/sendMessage`,
        {
          method: "POST",
          signal: AbortSignal.timeout(10000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: message.chat.id,
            text,
            protect_content: true,
            reply_markup: { inline_keyboard: keyboard },
          }),
        },
      );
      return sent.ok
        ? Response.json({ ok: true }, { headers: noStore })
        : new Response(null, { status: 503 });
    }
    const id = match[1];
    const code = deliveryCode(cfg.pepper, id, user, update_id);
    const issued = await admin.rpc("issue_telegram_login_code", {
      p_id: id,
      p_telegram_id: user,
      p_name: message.from.first_name,
      p_update: update_id,
      p_hash: codeDigest(cfg.pepper, id, code),
    });
    if (issued.error) return new Response(null, { status: 503 });
    if (issued.data !== true) {
      const sent = await fetch(
        `https://api.telegram.org/bot${cfg.token}/sendMessage`,
        {
          method: "POST",
          signal: AbortSignal.timeout(10000),
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            chat_id: message.chat.id,
            text: "Yangi kod hozir berilmadi. Kirish oynasiga qayting va oxirgi kodingizni tekshiring. So‘rov eskirgan yoki urinishlar tugagan bo‘lsa, kirishni qaytadan boshlang.",
            protect_content: true,
          }),
        },
      );
      return sent.ok
        ? Response.json({ ok: true }, { headers: noStore })
        : new Response(null, { status: 503 });
    }
    const sent = await fetch(
      `https://api.telegram.org/bot${cfg.token}/sendMessage`,
      {
        method: "POST",
        signal: AbortSignal.timeout(10000),
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chat_id: message.chat.id,
          text: `✅ Tasdiqlandi! Saytga qayting — avtomatik tizimga kirasiz.\n\n(Agar avtomatik kirmasa, Lummeo kirish kodi: ${code})`,
          protect_content: true,
        }),
      },
    );
    if (!sent.ok) return new Response(null, { status: 503 });
    return Response.json({ ok: true }, { headers: noStore });
  } catch {
    return new Response(null, { status: 503 });
  }
}
