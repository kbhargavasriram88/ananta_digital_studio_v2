"use client";

import {
  CalendarDays,
  Camera,
  ChevronDown,
  ExternalLink,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageSquareQuote,
  Package,
  Percent,
  Settings,
  ShoppingBag,
  TicketCheck,
  UserCog,
  X,
} from "lucide-react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { PreferenceToggles } from "@/components/public/PreferenceToggles";
import { SafeImage } from "@/components/public/SafeImage";
import { pickText, type Lang, type Theme } from "@/lib/i18n";
import { normalizeImageUrl } from "@/lib/media-security";

const NAV_GROUPS = [
  {
    en: "Overview",
    te: "అవలోకనం",
    items: [
      { href: "/admin", en: "Dashboard", te: "డ్యాష్‌బోర్డ్", icon: LayoutDashboard },
    ],
  },
  {
    en: "Operations",
    te: "కార్యకలాపాలు",
    items: [
      { href: "/admin/enquiries", en: "Customer enquiries", te: "కస్టమర్ విచారణలు", icon: Inbox },
      { href: "/admin/bookings", en: "Bookings", te: "బుకింగ్స్", icon: TicketCheck },
      { href: "/admin/calendar", en: "Booking calendar", te: "బుకింగ్ క్యాలెండర్", icon: CalendarDays },
    ],
  },
  {
    en: "Website content",
    te: "వెబ్‌సైట్ కంటెంట్",
    items: [
      { href: "/admin/services", en: "Services", te: "సేవలు", icon: Camera },
      { href: "/admin/products", en: "Products & flex", te: "ఉత్పత్తులు & ఫ్లెక్స్", icon: ShoppingBag },
      { href: "/admin/packages", en: "Packages & pricing", te: "ప్యాకేజీలు & ధరలు", icon: Package },
      { href: "/admin/gallery", en: "Gallery", te: "గ్యాలరీ", icon: ImageIcon },
      { href: "/admin/testimonials", en: "Testimonials", te: "అభిప్రాయాలు", icon: MessageSquareQuote },
      { href: "/admin/offers", en: "Offers & discounts", te: "ఆఫర్లు & తగ్గింపులు", icon: Percent },
    ],
  },
  {
    en: "Configuration",
    te: "సెట్టింగ్స్",
    items: [
      { href: "/admin/settings", en: "Settings & UPI QR", te: "సెట్టింగ్స్ & UPI QR", icon: Settings },
      { href: "/admin/profile", en: "Admin profile", te: "అడ్మిన్ ప్రొఫైల్", icon: UserCog },
    ],
  },
] as const;

export function AdminShell({
  lang,
  theme,
  actorEmail,
  actorName,
  actorAvatarUrl,
  pageTitle,
  children,
}: {
  lang: Lang;
  theme: Theme;
  actorEmail: string;
  actorName?: string;
  actorAvatarUrl?: string;
  pageTitle: string;
  children: React.ReactNode;
}) {
  const displayName = actorName?.trim() || actorEmail.split("@")[0] || "Admin";
  const avatarInitial = displayName.charAt(0).toUpperCase();
  const safeAvatar = normalizeImageUrl(actorAvatarUrl);
  const pathname = usePathname();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const group of NAV_GROUPS) {
      initial[group.en] = true;
    }
    return initial;
  });

  useEffect(() => {
    setDrawerOpen(false);
    const activeGroup = NAV_GROUPS.find((g) => g.items.some((item) => item.href === pathname));
    if (activeGroup) {
      setOpenGroups((prev) => ({ ...prev, [activeGroup.en]: true }));
    }
  }, [pathname]);

  function toggleGroup(key: string) {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const sidebarContent = (
    <div className="flex h-full flex-col px-3.5 py-5">
      <div className="mb-5 flex items-center justify-between gap-2 px-2">
        <Link href="/admin" className="flex items-center gap-2.5">
          <span
            className="font-display grid h-9 w-9 shrink-0 -rotate-6 place-items-center rounded-full border text-xl italic"
            style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
          >
            A
          </span>
          <span>
            <span className="font-display brand-wordmark block text-xl font-semibold leading-none">
              ANANTHA
            </span>
            <span className="mt-1 block text-[9px] uppercase tracking-[0.2em]" style={{ color: "var(--muted)" }}>
              {pickText(lang, "Studio admin", "స్టూడియో అడ్మిన్")}
            </span>
          </span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label={pickText(lang, "Close navigation", "నావిగేషన్ మూసివేయండి")}
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border lg:hidden"
          style={{ borderColor: "var(--line-strong)" }}
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <nav className="flex-1 space-y-2.5 overflow-y-auto" aria-label="Admin navigation">
        {NAV_GROUPS.map((group) => {
          const isOpen = openGroups[group.en] ?? true;
          const hasActive = group.items.some((item) => pathname === item.href);
          return (
            <div key={group.en} className="rounded-xl">
              <button
                type="button"
                onClick={() => toggleGroup(group.en)}
                aria-expanded={isOpen}
                className="flex min-h-[34px] w-full items-center justify-between gap-2 rounded-lg px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.14em] transition hover:bg-[var(--bg)]"
                style={{
                  color: hasActive ? "var(--accent-strong)" : "var(--muted)",
                }}
              >
                <span className="truncate">{pickText(lang, group.en, group.te)}</span>
                <ChevronDown
                  className={`h-3.5 w-3.5 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-0" : "-rotate-90"}`}
                />
              </button>
              {isOpen && (
                <div className="mt-1 grid gap-1 pl-0.5">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const active = pathname === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        aria-current={active ? "page" : undefined}
                        className="flex min-h-[42px] items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-semibold transition hover:bg-[var(--bg)]"
                        style={
                          active
                            ? {
                                backgroundColor: "var(--accent-soft)",
                                color: "var(--accent-strong)",
                                boxShadow: "inset 3px 0 0 var(--accent)",
                              }
                            : { color: "var(--muted)" }
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" />
                        <span>{pickText(lang, item.en, item.te)}</span>
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="mt-4 border-t pt-4 text-xs" style={{ borderColor: "var(--line)" }}>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-[40px] items-center gap-2 rounded-lg px-3 font-semibold hover:bg-[var(--bg)]"
          style={{ color: "var(--muted)" }}
        >
          <ExternalLink className="h-4 w-4" />
          <span>{pickText(lang, "View public website", "వెబ్‌సైట్ చూడండి")}</span>
        </Link>
        <button
          type="button"
          onClick={() => signOut({ callbackUrl: "/admin/login" })}
          className="flex min-h-[40px] w-full items-center gap-2 rounded-lg px-3 text-left font-semibold hover:bg-[var(--bg)]"
          style={{ color: "var(--red)" }}
        >
          <LogOut className="h-4 w-4" />
          <span>{pickText(lang, "Sign out", "లాగ్ అవుట్")}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[248px_minmax(0,1fr)]">
      {/* Desktop Sidebar */}
      <aside className="glass-surface sticky top-0 hidden h-screen border-r lg:block">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside
            role="dialog"
            aria-modal="true"
            aria-label="Admin navigation"
            className="glass-surface relative z-10 h-full w-[280px] max-w-[85vw] rounded-r-2xl border-r shadow-2xl"
          >
            {sidebarContent}
          </aside>
        </div>
      )}

      <div className="min-w-0 flex-1">
        <header className="glass-bar sticky top-0 z-20 flex min-h-[68px] items-center justify-between gap-3 border-b px-4 sm:px-8">
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label={pickText(lang, "Open admin navigation", "అడ్మిన్ నావిగేషన్ తెరవండి")}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border lg:hidden"
              style={{ borderColor: "var(--line-strong)" }}
            >
              <Menu className="h-4 w-4" />
            </button>
            <div
              className="truncate rounded-full border px-3 py-1 text-xs"
              style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)", color: "var(--muted)" }}
            >
              {pickText(lang, "Studio admin", "స్టూడియో అడ్మిన్")} /{" "}
              <span className="font-semibold" style={{ color: "var(--ink)" }}>
                {pageTitle}
              </span>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-3">
            <PreferenceToggles lang={lang} theme={theme} />
            <Link
              href="/admin/profile"
              className="glass-pill group flex items-center gap-2.5 rounded-full border py-1 pl-1.5 pr-1.5 transition hover:border-[var(--accent)] sm:pr-3.5"
              title={actorEmail}
            >
              <span
                className="font-display relative grid h-8 w-8 shrink-0 place-items-center overflow-hidden rounded-full border text-sm font-semibold"
                style={{
                  backgroundColor: "var(--accent-soft)",
                  borderColor: "var(--accent)",
                  color: "var(--accent-strong)",
                }}
              >
                {safeAvatar ? (
                  <SafeImage
                    src={safeAvatar}
                    samplePhoto="studio"
                    alt={displayName}
                    fill
                    sizes="32px"
                    className="object-cover"
                  />
                ) : (
                  avatarInitial
                )}
              </span>
              <span className="hidden min-w-0 text-left leading-tight sm:block">
                <strong className="block max-w-[140px] truncate text-xs font-bold" style={{ color: "var(--ink)" }}>
                  {displayName}
                </strong>
                <span className="block max-w-[160px] truncate text-[10px]" style={{ color: "var(--muted)" }}>
                  {actorEmail}
                </span>
              </span>
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-[1440px] px-4 py-7 sm:px-8">{children}</main>
      </div>
    </div>
  );
}
