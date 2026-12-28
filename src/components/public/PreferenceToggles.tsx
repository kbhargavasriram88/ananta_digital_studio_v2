"use client";

import { Moon, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Lang, Theme } from "@/lib/i18n";

export function PreferenceToggles({
  lang,
  theme,
}: {
  lang: Lang;
  theme: Theme;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  async function updatePreference(payload: { lang?: Lang; theme?: Theme }) {
    if (payload.theme) {
      document.documentElement.dataset.theme = payload.theme;
    }
    if (payload.lang) {
      document.documentElement.lang = payload.lang;
      document.body.dataset.lang = payload.lang;
    }
    await fetch("/api/preferences", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    startTransition(() => {
      router.refresh();
    });
  }

  const nextLang: Lang = lang === "en" ? "te" : "en";
  const nextTheme: Theme = theme === "dark" ? "light" : "dark";

  return (
    <div className="flex items-center gap-1 min-[360px]:gap-1.5 sm:gap-2">
      <button
        type="button"
        disabled={pending}
        onClick={() => updatePreference({ lang: nextLang })}
        aria-label={lang === "en" ? "Switch language to Telugu" : "Switch language to English"}
        className="inline-flex h-9 min-w-[44px] items-center justify-center rounded-full border px-2 text-[11px] font-bold tracking-wide transition hover:border-[var(--accent)] min-[360px]:h-10 min-[360px]:min-w-[48px] min-[360px]:px-3 min-[360px]:text-xs"
        style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
      >
        {lang === "en" ? "తెలుగు" : "EN"}
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => updatePreference({ theme: nextTheme })}
        aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
        className="inline-flex h-9 w-9 items-center justify-center rounded-full border transition hover:border-[var(--accent)] min-[360px]:h-10 min-[360px]:w-10"
        style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
      >
        {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      </button>
    </div>
  );
}
