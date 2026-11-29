import { design, type Palette } from "../shared/design/tokens";
import { z } from "zod";
export const appearanceSchema = z.object({
  theme: z.enum(["light", "dark", "system"]).default("system"),
  diagnostics: z.boolean().default(false),
  largeText: z.boolean().default(false),
});
export type AppearanceSettings = z.infer<typeof appearanceSchema>;
export const lightColors = design.light;
export type Colors = Palette;
export const darkColors: Colors = design.dark;
export function resolveTheme(
  theme: AppearanceSettings["theme"],
  system: string | null | undefined,
) {
  return theme === "system" ? (system === "dark" ? "dark" : "light") : theme;
}
