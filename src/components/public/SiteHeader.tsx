"use client";

import { ArrowUpRight, Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PreferenceToggles } from "@/components/public/PreferenceToggles";
import { pickText, type Lang, type Theme } from "@/lib/i18n";

const NAV_ITEMS = [
  { href: "/", en: "Home", te: "హోమ్" },
  { href: "/about", en: "About", te: "మా గురించి" },
  { href: "/services", en: "Services", te: "సేవలు" },
  { href: "/products", en: "Products", te: "ఉత్పత్తులు" },
  { href: "/gallery", en: "Gallery", te: "గ్యాలరీ" },
  { href: "/packages", en: "Packages", te: "ప్యాకేజీలు" },
  { href: "/contact", en: "Contact", te: "సంప్రదించండి" },
] as const;

export function SiteHeader({
  studioName,
  lang,
  theme,
}: {
  studioName: string;
  lang: Lang;
  theme: Theme;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const shortBrand = studioName.trim().toUpperCase().startsWith("ANANTHA")
    ? "ANANTHA"
    : studioName;

  return (
    <header className="glass-bar sticky top-0 z-30 border-b">
      <div className="mx-auto flex min-h-[72px] max-w-[1600px] items-center justify-between gap-1.5 px-2.5 min-[360px]:gap-2 min-[360px]:px-3.5 sm:gap-4 sm:px-6 lg:px-10 xl:px-14">
        <Link
          href="/"
          className="flex min-w-0 shrink items-center gap-1.5 min-[360px]:gap-2 sm:gap-3"
          aria-label={`${studioName} home`}
        >
          <span
            className="font-display grid h-7 w-7 shrink-0 -rotate-6 place-items-center rounded-full border text-lg italic min-[360px]:h-8 min-[360px]:w-8 min-[360px]:text-xl sm:h-10 sm:w-10 sm:text-2xl"
            style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
          >
            A
          </span>
          <span className="min-w-0">
            <span className="font-display brand-wordmark block text-[15px] font-semibold leading-none tracking-wide min-[360px]:text-[17px] sm:text-2xl">
              {shortBrand}
            </span>
            <span
              className="mt-1 block text-[7px] uppercase tracking-[0.14em] sm:text-[9px] sm:tracking-[0.24em]"
              style={{ color: "var(--muted)" }}
            >
              {pickText(lang, "Digital Studio", "డిజిటల్ స్టూడియో")}
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex xl:gap-1.5" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className="relative whitespace-nowrap rounded-full px-3 py-1.5 text-[13px] font-semibold transition-colors hover:text-[var(--ink)]"
                style={{
                  color: active ? "var(--accent-strong)" : "var(--muted)",
                  backgroundColor: active ? "var(--accent-soft)" : "transparent",
                }}
              >
                {pickText(lang, item.en, item.te)}
              </Link>
            );
          })}
        </nav>

        <div className="flex shrink-0 items-center gap-1 min-[360px]:gap-1.5 sm:gap-2.5">
          <PreferenceToggles lang={lang} theme={theme} />
          <Link
            href="/contact"
            className="group hidden whitespace-nowrap rounded-full px-4 py-2 text-xs font-bold transition hover:-translate-y-0.5 xl:inline-flex xl:items-center xl:gap-1.5"
            style={{
              backgroundColor: "var(--accent)",
              color: "var(--on-accent)",
            }}
          >
            <span>{pickText(lang, "Book a shoot", "షూట్ బుక్ చేయండి")}</span>
            <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-public-nav"
            aria-label={open ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border min-[360px]:h-10 min-[360px]:w-10 lg:hidden"
            style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-public-nav"
          aria-label="Mobile navigation"
          className="glass-surface rounded-b-2xl border-t px-4 py-3 shadow-lg lg:hidden"
        >
          <div className="flex flex-col">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className="flex min-h-[44px] items-center justify-between border-b text-sm font-semibold"
                  style={{
                    borderColor: "var(--line)",
                    color: active ? "var(--accent-strong)" : "var(--ink)",
                  }}
                >
                  <span>{pickText(lang, item.en, item.te)}</span>
                  <ArrowUpRight className="h-4 w-4 opacity-70" aria-hidden="true" />
                </Link>
              );
            })}
            <Link
              href="/contact"
              onClick={() => setOpen(false)}
              className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 text-sm font-bold"
              style={{
                backgroundColor: "var(--accent)",
                color: "var(--on-accent)",
              }}
            >
              <span>{pickText(lang, "Book a shoot", "షూట్ బుక్ చేయండి")}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
