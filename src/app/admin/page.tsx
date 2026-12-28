import {
  ArrowUpRight,
  CalendarDays,
  Image as ImageIcon,
  Inbox,
  Package,
  Settings,
  ShoppingBag,
  TicketCheck,
} from "lucide-react";
import Link from "next/link";
import { AdminShell } from "@/components/admin/AdminShell";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { loadAdminSnapshot } from "@/lib/admin-data";
import { BOOKING_STATUS_LABELS, pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { requireAdmin } from "@/lib/require-admin";
import { BOOKING_STATUSES } from "@/lib/validation";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const [actor, { lang, theme }, data] = await Promise.all([
    requireAdmin(),
    getUiPreferences(),
    loadAdminSnapshot(),
  ]);

  const todayStr = new Date().toISOString().slice(0, 10);
  const newEnquiries = data.enquiries.filter((e) => e.status === "New").length;
  const activeBookings = data.bookings.filter((b) => b.status === "Pending" || b.status === "Confirmed").length;
  const publishedProducts = data.products.filter((p) => p.published).length;
  const publishedGallery = data.gallery.filter((g) => g.published).length;
  const latestEnquiries = data.enquiries.slice(0, 5);
  const upcomingShoots = data.bookings
    .filter((b) => b.eventDate >= todayStr && (b.status === "Pending" || b.status === "Confirmed"))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))
    .slice(0, 4);

  const kpis = [
    {
      href: "/admin/enquiries",
      icon: Inbox,
      tone: "var(--blue)",
      labelEn: "New enquiries",
      labelTe: "కొత్త విచారణలు",
      value: newEnquiries,
      footEn: "Needs response",
      footTe: "సమీక్ష అవసరం",
    },
    {
      href: "/admin/bookings",
      icon: TicketCheck,
      tone: "var(--green)",
      labelEn: "Active bookings",
      labelTe: "యాక్టివ్ బుకింగ్స్",
      value: activeBookings,
      footEn: "Pending & confirmed",
      footTe: "పెండింగ్ & నిర్ధారిత",
    },
    {
      href: "/admin/products",
      icon: ShoppingBag,
      tone: "var(--accent-strong)",
      labelEn: "Published products",
      labelTe: "ప్రచురిత ఉత్పత్తులు",
      value: publishedProducts,
      footEn: "Frames, lamination & flex",
      footTe: "ఫ్రేమ్స్, లామినేషన్ & ఫ్లెక్స్",
    },
    {
      href: "/admin/gallery",
      icon: ImageIcon,
      tone: "var(--amber)",
      labelEn: "Gallery items",
      labelTe: "గ్యాలరీ అంశాలు",
      value: publishedGallery,
      footEn: "Photos & video links",
      footTe: "ఫోటోలు & వీడియో లింక్స్",
    },
  ];

  const quickLinks = [
    { href: "/admin/calendar", icon: CalendarDays, en: "Booking calendar", te: "బుకింగ్ క్యాలెండర్" },
    { href: "/admin/enquiries", icon: Inbox, en: "Customer enquiries", te: "కస్టమర్ విచారణలు" },
    { href: "/admin/products", icon: ShoppingBag, en: "Products & flex", te: "ఉత్పత్తులు & ఫ్లెక్స్" },
    { href: "/admin/gallery", icon: ImageIcon, en: "Gallery media", te: "గ్యాలరీ" },
    { href: "/admin/packages", icon: Package, en: "Packages & pricing", te: "ప్యాకేజీలు" },
    { href: "/admin/settings", icon: Settings, en: "Settings & UPI QR", te: "సెట్టింగ్స్ & UPI QR" },
  ];

  return (
    <AdminShell
      lang={lang}
      theme={theme}
      actorEmail={actor.email}
      pageTitle={pickText(lang, "Dashboard", "డ్యాష్‌బోర్డ్")}
    >
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium sm:text-4xl">
            {pickText(lang, "Studio overview", "స్టూడియో అవలోకనం")}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            {pickText(
              lang,
              `Welcome back, ${actor.name}. Manage enquiries, calendar schedules, catalog, and UPI settings.`,
              `స్వాగతం, ${actor.name}. విచారణలు, క్యాలెండర్ షెడ్యూల్, ఉత్పత్తులు మరియు UPI సెట్టింగ్స్ నిర్వహించండి.`
            )}
          </p>
        </div>
        <Link
          href="/admin/calendar"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full px-5 py-2 text-xs font-bold transition hover:-translate-y-0.5"
          style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
        >
          <CalendarDays className="h-3.5 w-3.5" />
          <span>{pickText(lang, "Open calendar", "క్యాలెండర్ తెరవండి")}</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.labelEn}
              href={kpi.href}
              className="atelier-card glass-surface group rounded-2xl border p-5"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: "var(--muted)" }}>
                  {pickText(lang, kpi.labelEn, kpi.labelTe)}
                </span>
                <span
                  className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
                  style={{
                    color: kpi.tone,
                    backgroundColor: `color-mix(in srgb, ${kpi.tone} 14%, transparent)`,
                  }}
                >
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="font-display tabular-nums my-2 text-4xl font-medium tracking-tight">
                {kpi.value}
              </div>
              <div className="flex items-center justify-between text-xs" style={{ color: "var(--muted)" }}>
                <span>{pickText(lang, kpi.footEn, kpi.footTe)}</span>
                <ArrowUpRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mb-6 grid gap-5 lg:grid-cols-[1.45fr_1fr]">
        <section className="glass-surface overflow-hidden rounded-2xl border">
          <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
            <h2 className="text-base font-bold">
              {pickText(lang, "Recent enquiries", "ఇటీవలి విచారణలు")}
            </h2>
            <Link href="/admin/enquiries" className="text-xs font-bold hover:underline" style={{ color: "var(--accent-strong)" }}>
              {pickText(lang, "View all ↗", "అన్నీ చూడండి ↗")}
            </Link>
          </div>
          {latestEnquiries.length === 0 ? (
            <p className="p-8 text-center text-sm" style={{ color: "var(--muted)" }}>
              {pickText(lang, "No enquiries yet.", "ఇంకా విచారణలు లేవు.")}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[460px] text-left text-sm">
                <thead>
                  <tr className="border-b text-[11px] uppercase" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)", color: "var(--muted)" }}>
                    <th className="px-4 py-2.5">{pickText(lang, "Customer", "కస్టమర్")}</th>
                    <th className="px-4 py-2.5">{pickText(lang, "Service", "సేవ")}</th>
                    <th className="px-4 py-2.5">{pickText(lang, "Status", "స్థితి")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: "var(--line)" }}>
                  {latestEnquiries.map((e) => (
                    <tr key={e.id} className="hover:bg-[var(--surface-soft)]/40">
                      <td className="px-4 py-3">
                        <strong className="block">{e.name}</strong>
                        <small className="font-mono text-xs" style={{ color: "var(--muted)" }}>{e.referenceCode}</small>
                      </td>
                      <td className="px-4 py-3">{e.serviceKey}</td>
                      <td className="px-4 py-3">
                        <StatusBadge value={e.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <div className="grid gap-5">
          {/* Upcoming Shoots Card */}
          <section className="glass-surface overflow-hidden rounded-2xl border">
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
              <h2 className="text-base font-bold">
                {pickText(lang, "Upcoming shoots", "రాబోయే షూట్లు")}
              </h2>
              <Link href="/admin/calendar" className="text-xs font-bold hover:underline" style={{ color: "var(--accent-strong)" }}>
                {pickText(lang, "Calendar ↗", "క్యాలెండర్ ↗")}
              </Link>
            </div>
            {upcomingShoots.length === 0 ? (
              <p className="p-6 text-center text-sm" style={{ color: "var(--muted)" }}>
                {pickText(lang, "No upcoming shoots scheduled.", "రాబోయే షూట్లు లేవు.")}
              </p>
            ) : (
              <div className="divide-y" style={{ borderColor: "var(--line)" }}>
                {upcomingShoots.map((b) => (
                  <div key={b.id} className="flex items-center justify-between gap-3 px-5 py-3.5 text-sm">
                    <div className="min-w-0">
                      <strong className="block truncate">{b.customerName}</strong>
                      <span className="block truncate text-xs" style={{ color: "var(--muted)" }}>
                        <span className="tabular-nums font-semibold">{b.eventDate}</span> · {b.serviceName}
                      </span>
                    </div>
                    <StatusBadge value={b.status} />
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="glass-surface overflow-hidden rounded-2xl border">
            <div className="flex items-center justify-between border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
              <h2 className="text-base font-bold">
                {pickText(lang, "Booking status", "బుకింగ్ స్థితి")}
              </h2>
              <Link href="/admin/bookings" className="text-xs font-bold hover:underline" style={{ color: "var(--accent-strong)" }}>
                {pickText(lang, "Manage ↗", "నిర్వహించండి ↗")}
              </Link>
            </div>
            <div className="grid gap-4 p-5">
              {BOOKING_STATUSES.map((st) => {
                const count = data.bookings.filter((b) => b.status === st).length;
                const pct = data.bookings.length > 0 ? Math.round((count / data.bookings.length) * 100) : 0;
                const pair = BOOKING_STATUS_LABELS[st] ?? [st, st];
                return (
                  <div key={st} className="grid grid-cols-[95px_1fr_28px] items-center gap-3 text-xs">
                    <span style={{ color: "var(--muted)" }}>{pickText(lang, pair[0], pair[1])}</span>
                    <div className="h-2 overflow-hidden rounded-full" style={{ backgroundColor: "var(--bg)" }}>
                      <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: "var(--accent)" }} />
                    </div>
                    <strong className="tabular-nums text-right">{count}</strong>
                  </div>
                );
              })}
            </div>
          </section>
        </div>
      </div>

      <section className="glass-surface rounded-2xl border p-5">
        <h2 className="mb-4 text-base font-bold">{pickText(lang, "Quick access", "త్వరిత యాక్సెస్")}</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {quickLinks.map((q) => {
            const Icon = q.icon;
            return (
              <Link
                key={q.href}
                href={q.href}
                className="group flex items-center gap-3 rounded-xl border p-4 text-sm font-bold transition hover:border-[var(--accent)]"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
              >
                <span
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-lg"
                  style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="truncate">{pickText(lang, q.en, q.te)}</div>
                  <span className="mt-0.5 block text-xs font-medium" style={{ color: "var(--muted)" }}>
                    {pickText(lang, "Open ↗", "తెరవండి ↗")}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </AdminShell>
  );
}
