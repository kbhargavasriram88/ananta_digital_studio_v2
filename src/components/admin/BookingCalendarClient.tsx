"use client";

import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { BOOKING_STATUS_LABELS, pickText, type Lang } from "@/lib/i18n";
import { BOOKING_STATUSES } from "@/lib/validation";

export type CalendarBookingItem = {
  id: number;
  referenceCode: string;
  customerName: string;
  phone: string;
  serviceName: string;
  eventDate: string;
  location: string;
  notes: string;
  status: string;
  amountInr: number;
  paymentStatus: string;
};

export type CalendarEnquiryItem = {
  id: number;
  referenceCode: string;
  name: string;
  phone: string;
  serviceKey: string;
  eventDate: string;
  location: string;
  notes: string;
  status: string;
};

const MONTHS: Array<[string, string]> = [
  ["January", "జనవరి"],
  ["February", "ఫిబ్రవరి"],
  ["March", "మార్చి"],
  ["April", "ఏప్రిల్"],
  ["May", "మే"],
  ["June", "జూన్"],
  ["July", "జులై"],
  ["August", "ఆగస్టు"],
  ["September", "సెప్టెంబర్"],
  ["October", "అక్టోబర్"],
  ["November", "నవంబర్"],
  ["December", "డిసెంబర్"],
];

const WEEKDAYS: Array<[string, string]> = [
  ["Sun", "ఆది"],
  ["Mon", "సోమ"],
  ["Tue", "మంగళ"],
  ["Wed", "బుధ"],
  ["Thu", "గురు"],
  ["Fri", "శుక్ర"],
  ["Sat", "శని"],
];

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

function statusDotColor(status: string): string {
  if (status === "Confirmed") return "var(--green)";
  if (status === "Pending") return "var(--amber)";
  if (status === "Completed") return "var(--blue)";
  if (status === "Cancelled") return "var(--red)";
  return "var(--muted)";
}

export function BookingCalendarClient({
  lang,
  bookings,
  enquiries,
}: {
  lang: Lang;
  bookings: CalendarBookingItem[];
  enquiries: CalendarEnquiryItem[];
}) {
  const router = useRouter();
  const todayStr = new Date().toISOString().slice(0, 10);
  const [year, setYear] = useState(() => Number(todayStr.slice(0, 4)));
  const [month, setMonth] = useState(() => Number(todayStr.slice(5, 7)) - 1);
  const [selectedDate, setSelectedDate] = useState(todayStr);
  const [addOpen, setAddOpen] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [serviceName, setServiceName] = useState("Wedding photography");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState("");

  const ym = `${year}-${pad2(month + 1)}`;
  const firstWeekday = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const byDate = new Map<string, { bookings: CalendarBookingItem[]; enquiries: CalendarEnquiryItem[] }>();
  const ensureDay = (d: string) => {
    let entry = byDate.get(d);
    if (!entry) {
      entry = { bookings: [], enquiries: [] };
      byDate.set(d, entry);
    }
    return entry;
  };

  let monthBookings = 0;
  let monthConfirmed = 0;
  let monthPending = 0;
  let monthEnquiries = 0;

  for (const b of bookings) {
    if (!b.eventDate) continue;
    ensureDay(b.eventDate).bookings.push(b);
    if (b.eventDate.startsWith(ym)) {
      monthBookings++;
      if (b.status === "Confirmed") monthConfirmed++;
      if (b.status === "Pending") monthPending++;
    }
  }
  for (const e of enquiries) {
    if (!e.eventDate) continue;
    ensureDay(e.eventDate).enquiries.push(e);
    if (e.eventDate.startsWith(ym)) monthEnquiries++;
  }

  let busyDays = 0;
  for (const [d, v] of byDate.entries()) {
    if (
      d.startsWith(ym) &&
      v.bookings.filter((b) => b.status === "Pending" || b.status === "Confirmed").length >= 2
    ) {
      busyDays++;
    }
  }

  const upcomingBooking = bookings
    .filter((b) => b.eventDate >= todayStr && (b.status === "Pending" || b.status === "Confirmed"))
    .sort((a, b) => a.eventDate.localeCompare(b.eventDate))[0];

  const dayAgenda = byDate.get(selectedDate) ?? { bookings: [], enquiries: [] };

  async function updateBookingStatus(id: number, status: string) {
    const res = await fetch(`/api/admin/bookings/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setToast(pickText(lang, "Booking status updated.", "బుకింగ్ స్థితి నవీకరించబడింది."));
      setTimeout(() => setToast(""), 3000);
      router.refresh();
    }
  }

  async function createBookingOnDate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch("/api/admin/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          phone,
          serviceName,
          eventDate: selectedDate,
          location,
          notes,
          status: "Pending",
          amountInr: 0,
          paymentStatus: "Unpaid",
        }),
      });
      if (res.ok) {
        setAddOpen(false);
        setCustomerName("");
        setPhone("");
        setLocation("");
        setNotes("");
        setToast(pickText(lang, "Booking added.", "బుకింగ్ జోడించబడింది."));
        setTimeout(() => setToast(""), 3000);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium sm:text-4xl">
            {pickText(lang, "Booking calendar", "బుకింగ్ క్యాలెండర్")}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            {pickText(
              lang,
              "View monthly shoot schedules, spot multi-booking dates, and manage day agendas.",
              "నెలవారీ షూట్ షెడ్యూల్, రద్దీ తేదీలు మరియు రోజువారీ బుకింగ్‌లను చూడండి."
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setAddOpen(true)}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2 text-xs font-bold transition hover:-translate-y-0.5"
          style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
        >
          <Plus className="h-4 w-4" />
          <span>{pickText(lang, "Book this date", "ఈ తేదీలో బుక్")}</span>
        </button>
      </div>

      {toast && (
        <div
          role="status"
          className="mb-4 rounded-xl border px-4 py-2 text-xs font-bold"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--accent)" }}
        >
          {toast}
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1.35fr_1fr]">
        {/* Month Grid */}
        <section className="glass-surface overflow-hidden rounded-2xl border">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5" style={{ borderColor: "var(--line)" }}>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label={pickText(lang, "Previous month", "గత నెల")}
                onClick={() => {
                  const nextMonth = month === 0 ? 11 : month - 1;
                  const nextYear = month === 0 ? year - 1 : year;
                  setMonth(nextMonth);
                  setYear(nextYear);
                  setSelectedDate(`${nextYear}-${pad2(nextMonth + 1)}-01`);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border"
                style={{ borderColor: "var(--line-strong)" }}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <h2 className="min-w-[140px] text-center text-base font-bold">
                {pickText(lang, MONTHS[month]?.[0] ?? "", MONTHS[month]?.[1] ?? "")} {year}
              </h2>
              <button
                type="button"
                aria-label={pickText(lang, "Next month", "తరువాతి నెల")}
                onClick={() => {
                  const nextMonth = month === 11 ? 0 : month + 1;
                  const nextYear = month === 11 ? year + 1 : year;
                  setMonth(nextMonth);
                  setYear(nextYear);
                  setSelectedDate(`${nextYear}-${pad2(nextMonth + 1)}-01`);
                }}
                className="inline-flex h-9 w-9 items-center justify-center rounded-md border"
                style={{ borderColor: "var(--line-strong)" }}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setYear(Number(todayStr.slice(0, 4)));
                  setMonth(Number(todayStr.slice(5, 7)) - 1);
                  setSelectedDate(todayStr);
                }}
                className="min-h-[36px] rounded-md border px-3 text-xs font-bold"
                style={{ borderColor: "var(--line-strong)" }}
              >
                {pickText(lang, "Today", "నేడు")}
              </button>
              {upcomingBooking && (
                <button
                  type="button"
                  onClick={() => {
                    setYear(Number(upcomingBooking.eventDate.slice(0, 4)));
                    setMonth(Number(upcomingBooking.eventDate.slice(5, 7)) - 1);
                    setSelectedDate(upcomingBooking.eventDate);
                  }}
                  className="min-h-[36px] rounded-md border px-3 text-xs font-bold"
                  style={{ borderColor: "var(--line-strong)", color: "var(--accent-strong)" }}
                >
                  {pickText(lang, "Next booking", "తదుపరి బుకింగ్")}
                </button>
              )}
            </div>
          </div>

          <div
            className="tabular-nums flex flex-wrap gap-x-5 gap-y-1 border-b px-4 py-2.5 text-xs"
            style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)", color: "var(--muted)" }}
          >
            <span>
              {pickText(lang, "Bookings:", "బుకింగ్స్:")} <strong style={{ color: "var(--ink)" }}>{monthBookings}</strong>
            </span>
            <span>
              {pickText(lang, "Confirmed:", "నిర్ధారిత:")} <strong style={{ color: "var(--ink)" }}>{monthConfirmed}</strong>
            </span>
            <span>
              {pickText(lang, "Pending:", "పెండింగ్:")} <strong style={{ color: "var(--ink)" }}>{monthPending}</strong>
            </span>
            <span>
              {pickText(lang, "Enquiries:", "విచారణలు:")} <strong style={{ color: "var(--ink)" }}>{monthEnquiries}</strong>
            </span>
            {busyDays > 0 && (
              <span className="font-bold" style={{ color: "var(--amber)" }}>
                {busyDays} {pickText(lang, "multi-booking day(s)", "రద్దీ రోజు(లు)")}
              </span>
            )}
          </div>

          <div className="grid grid-cols-7 border-b text-center text-[11px] font-bold uppercase" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)", color: "var(--muted)" }}>
            {WEEKDAYS.map((w) => (
              <div key={w[0]} className="py-2">
                {pickText(lang, w[0], w[1])}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-[1px]" style={{ backgroundColor: "var(--line)" }}>
            {Array.from({ length: firstWeekday }).map((_, idx) => (
              <div key={`empty-${idx}`} className="min-h-[56px] sm:min-h-[68px]" style={{ backgroundColor: "var(--bg)" }} />
            ))}
            {Array.from({ length: daysInMonth }).map((_, idx) => {
              const day = idx + 1;
              const dateStr = `${ym}-${pad2(day)}`;
              const entry = byDate.get(dateStr);
              const activeCount =
                entry?.bookings.filter((b) => b.status === "Pending" || b.status === "Confirmed").length ?? 0;
              const isToday = dateStr === todayStr;
              const isSelected = dateStr === selectedDate;
              return (
                <button
                  key={dateStr}
                  type="button"
                  onClick={() => setSelectedDate(dateStr)}
                  aria-pressed={isSelected}
                  className="flex min-h-[56px] flex-col items-start justify-between p-1.5 text-left transition sm:min-h-[68px] sm:p-2"
                  style={{
                    backgroundColor: isSelected ? "var(--surface-soft)" : "var(--surface)",
                    boxShadow: isSelected ? "inset 0 0 0 2px var(--accent)" : undefined,
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={`tabular-nums text-xs font-bold ${isToday ? "rounded-full px-1.5 py-0.5 text-[11px]" : ""}`}
                      style={
                        isToday
                          ? { backgroundColor: "var(--accent)", color: "var(--on-accent)" }
                          : undefined
                      }
                    >
                      {day}
                    </span>
                    {activeCount >= 2 && (
                      <span className="tabular-nums text-[10px] font-bold" style={{ color: "var(--amber)" }}>
                        {activeCount}×
                      </span>
                    )}
                  </div>
                  {entry && (entry.bookings.length > 0 || entry.enquiries.length > 0) && (
                    <div className="flex flex-wrap gap-1">
                      {entry.bookings.slice(0, 3).map((b) => (
                        <span
                          key={b.id}
                          className="h-2 w-2 rounded-full"
                          style={{ backgroundColor: statusDotColor(b.status) }}
                        />
                      ))}
                      {entry.enquiries.slice(0, 2).map((e) => (
                        <span
                          key={e.id}
                          className="h-2 w-2 rounded-full border"
                          style={{ borderColor: "var(--accent-strong)" }}
                        />
                      ))}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </section>

        {/* Day Agenda Panel */}
        <section className="glass-surface overflow-hidden rounded-2xl border">
          <div className="flex items-center justify-between gap-3 border-b px-5 py-4" style={{ borderColor: "var(--line)" }}>
            <div>
              <h2 className="tabular-nums text-lg font-bold">{selectedDate}</h2>
              <p className="tabular-nums text-xs" style={{ color: "var(--muted)" }}>
                {dayAgenda.bookings.length} {pickText(lang, "bookings", "బుకింగ్స్")} ·{" "}
                {dayAgenda.enquiries.length} {pickText(lang, "enquiries", "విచారణలు")}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="min-h-[38px] rounded-full border px-3.5 text-xs font-bold transition hover:border-[var(--accent)]"
              style={{ borderColor: "var(--line-strong)" }}
            >
              + {pickText(lang, "Add", "జోడించు")}
            </button>
          </div>

          <div className="grid gap-3 p-4">
            {dayAgenda.bookings.length === 0 && dayAgenda.enquiries.length === 0 ? (
              <p className="py-8 text-center text-sm" style={{ color: "var(--muted)" }}>
                {pickText(lang, "No bookings or enquiries scheduled on this date.", "ఈ తేదీలో బుకింగ్స్ లేదా విచారణలు లేవు.")}
              </p>
            ) : (
              <>
                {dayAgenda.bookings.map((b) => (
                  <article
                    key={b.id}
                    className="grid gap-2 rounded-xl border p-3.5"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <strong className="text-sm">{b.customerName}</strong>
                        <div className="text-xs" style={{ color: "var(--muted)" }}>
                          {b.referenceCode} · {b.serviceName}
                        </div>
                      </div>
                      <select
                        value={b.status}
                        aria-label={`Status for ${b.customerName}`}
                        onChange={(e) => updateBookingStatus(b.id, e.target.value)}
                        className="min-h-[36px] rounded-lg border px-2 text-xs font-bold"
                        style={{ backgroundColor: "var(--surface)", borderColor: "var(--line-strong)" }}
                      >
                        {BOOKING_STATUSES.map((st) => {
                          const pair = BOOKING_STATUS_LABELS[st] ?? [st, st];
                          return (
                            <option key={st} value={st}>
                              {pickText(lang, pair[0], pair[1])}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    {b.location && (
                      <div className="text-xs" style={{ color: "var(--muted)" }}>
                        {b.location}
                      </div>
                    )}
                    {b.notes && <div className="text-xs">{b.notes}</div>}
                  </article>
                ))}

                {dayAgenda.enquiries.map((e) => (
                  <article
                    key={e.id}
                    className="grid gap-1.5 rounded-xl border p-3.5"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <strong className="text-sm">{e.name}</strong>
                      <StatusBadge value={e.status} />
                    </div>
                    <div className="text-xs" style={{ color: "var(--muted)" }}>
                      {e.referenceCode} · {e.serviceKey}
                    </div>
                    {e.notes && <div className="text-xs">{e.notes}</div>}
                  </article>
                ))}
              </>
            )}
          </div>
        </section>
      </div>

      {addOpen && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setAddOpen(false);
          }}
        >
          <form
            onSubmit={createBookingOnDate}
            className="w-full max-w-md rounded-2xl border p-5 shadow-2xl"
            style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
          >
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl font-medium">
                {pickText(lang, `Book ${selectedDate}`, `${selectedDate} బుకింగ్`)}
              </h2>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                aria-label="Close"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border"
                style={{ borderColor: "var(--line-strong)" }}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid gap-3">
              <input
                type="text"
                required
                placeholder={pickText(lang, "Customer name *", "కస్టమర్ పేరు *")}
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="min-h-[42px] rounded-xl border px-3 text-sm"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
              <input
                type="tel"
                placeholder={pickText(lang, "Phone number", "ఫోన్ నంబర్")}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-[42px] rounded-xl border px-3 text-sm"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
              <input
                type="text"
                required
                placeholder={pickText(lang, "Service / package *", "సేవ / ప్యాకేజీ *")}
                value={serviceName}
                onChange={(e) => setServiceName(e.target.value)}
                className="min-h-[42px] rounded-xl border px-3 text-sm"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
              <input
                type="text"
                placeholder={pickText(lang, "Venue / location", "ప్రదేశం")}
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="min-h-[42px] rounded-xl border px-3 text-sm"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
              <textarea
                rows={3}
                placeholder={pickText(lang, "Notes", "గమనికలు")}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                className="rounded-xl border px-3 py-2 text-sm"
                style={{ backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" }}
              />
              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] rounded-full px-4 text-sm font-bold"
                style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
              >
                {saving ? pickText(lang, "Saving...", "సేవ్ అవుతోంది...") : pickText(lang, "Save booking", "బుకింగ్ సేవ్ చేయండి")}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
