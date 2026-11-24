import { TelegramCode } from "@/components/learning/telegram-code";
import { botConfig, browserTransaction } from "@/lib/auth/bot-server";
export const dynamic = "force-dynamic";
export default async function Page() {
  let botUrl: string | null = null, username = "";
  try {
    const config = botConfig(), transaction = await browserTransaction();
    username = config.username;
    if (transaction) botUrl = `https://t.me/${username}?start=${transaction.id}`;
  } catch { /* Disabled or expired flows offer a fresh, safe start. */ }
  return <TelegramCode botUrl={botUrl} username={username} />;
}
