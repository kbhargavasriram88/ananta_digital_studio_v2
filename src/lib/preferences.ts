import "server-only";
import { cookies } from "next/headers";
import type { Lang, Theme } from "@/lib/i18n";

export const LANG_COOKIE = "anantha_lang";
export const THEME_COOKIE = "anantha_theme";

export async function getUiPreferences(): Promise<{ lang: Lang; theme: Theme }> {
  const store = await cookies();
  const rawLang = store.get(LANG_COOKIE)?.value;
  const rawTheme = store.get(THEME_COOKIE)?.value;
  return {
    lang: rawLang === "te" ? "te" : "en",
    theme: rawTheme === "dark" ? "dark" : "light",
  };
}
