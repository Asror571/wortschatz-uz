export const PANEL_ENTERED_COOKIE = "lummeo_entered";

/**
 * Marks that the visitor has entered the Lummeo learning panel (via sign-up,
 * onboarding, Telegram Mini App, or guest entry) so subsequent visits to "/"
 * open the main dashboard directly instead of the marketing landing page.
 */
export function markPanelEntered(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${PANEL_ENTERED_COOKIE}=1; Path=/; Max-Age=31536000; SameSite=Lax`;
}

/**
 * Clears the panel entry cookie (e.g., on explicit logout) so "/" returns
 * cleanly to the public landing page.
 */
export function clearPanelEntered(): void {
  if (typeof document === "undefined") return;
  document.cookie = `${PANEL_ENTERED_COOKIE}=; Path=/; Max-Age=0; SameSite=Lax`;
}
