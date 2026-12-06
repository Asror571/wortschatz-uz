import { CleanHome } from "@/components/home/clean-home";

/**
 * Telegram Mini App entry point (/tg).
 * Global TelegramMiniAppProvider handles SDK ready/expand, disableVerticalSwipes,
 * theme/header sync, native BackButton with haptics, startapp deep-links, and initData auth.
 */
export default function TelegramMiniAppPage() {
  return <CleanHome />;
}
