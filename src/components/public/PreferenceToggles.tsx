"use client";

import { Loader2, Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useTransition } from "react";
import type { Lang, Theme } from "@/lib/i18n";

function setPreferenceCookie(name: string, value: string) {
  const secure = window.location.protocol === "https:" ? "; Secure" : "";
  document.cookie = `${name}=${encodeURIComponent(value)}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax${secure}`;
}

export function PreferenceToggles({
  lang,
  theme,
}: {
  lang: Lang;
  theme: Theme;
}) {
  const router = useRouter();
  const [currentTheme, setCurrentTheme] = useState<Theme>(theme);
  const [langPending, startLangTransition] = useTransition();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.body.dataset.lang = lang;
  }, [lang]);

  useEffect(() => {
    setCurrentTheme(theme);
  }, [theme]);

  function handleLanguageToggle() {
    const nextLang: Lang = lang === "en" ? "te" : "en";
    setPreferenceCookie("anantha_lang", nextLang);
    startLangTransition(() => {
      router.refresh();
    });
  }

  function handleThemeToggle() {
    const nextTheme: Theme = currentTheme === "dark" ? "light" : "dark";
    setCurrentTheme(nextTheme);
    document.documentElement.dataset.theme = nextTheme;
    setPreferenceCookie("anantha_theme", nextTheme);
  }

  return (
    <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2">
      <button
        type="button"
        disabled={langPending}
        onClick={handleLanguageToggle}
        aria-label={lang === "en" ? "Switch language to Telugu" : "Switch language to English"}
        className="inline-flex h-9 min-w-[48px] items-center justify-center gap-1 rounded-full border px-2 text-[11px] font-bold tracking-wide transition hover:border-[var(--accent)] disabled:opacity-70 min-[360px]:h-10 min-[360px]:min-w-[54px] min-[360px]:px-3 min-[360px]:text-xs"
        style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
      >
        {langPending ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" style={{ color: "var(--accent-strong)" }} />
        ) : lang === "en" ? (
          "తెలుగు"
        ) : (
          "EN"
        )}
      </button>
      <button
        type="button"
        onClick={handleThemeToggle}
        aria-label={currentTheme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition hover:border-[var(--accent)] min-[360px]:h-10 min-[360px]:w-10"
        style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
      >
        {currentTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </div>
  );
}
