"use client";

import { Calendar, ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { pickText, type Lang } from "@/lib/i18n";

const MONTHS_EN = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_TE = [
  "జనవరి", "ఫిబ్రవరి", "మార్చి", "ఏప్రిల్", "మే", "జూన్",
  "జూలై", "ఆగస్టు", "సెప్టెంబర్", "అక్టోబర్", "నవంబర్", "డిసెంబర్",
];
const DAYS_EN = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const DAYS_TE = ["ఆది", "సోమ", "మంగళ", "బుధ", "గురు", "శుక్ర", "శని"];

function toIso(year: number, monthIndex: number, day: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

function parseIso(iso: string): { year: number; month: number; day: number } | null {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]) - 1;
  const day = Number(m[3]);
  if (month < 0 || month > 11 || day < 1 || day > 31) return null;
  return { year, month, day };
}

function formatDisplay(iso: string, lang: Lang): string {
  const parsed = parseIso(iso);
  if (!parsed) return "";
  const monthName = (lang === "te" ? MONTHS_TE : MONTHS_EN)[parsed.month] ?? "";
  return `${String(parsed.day).padStart(2, "0")} ${monthName.slice(0, lang === "te" ? 6 : 3)} ${parsed.year}`;
}

export function StudioDatePicker({
  id,
  value,
  onChange,
  lang,
  placeholder,
}: {
  id?: string;
  value: string;
  onChange: (isoDate: string) => void;
  lang: Lang;
  placeholder?: string;
}) {
  const now = new Date();
  const todayIso = toIso(now.getFullYear(), now.getMonth(), now.getDate());
  const parsedValue = parseIso(value);

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(parsedValue?.year ?? now.getFullYear());
  const [viewMonth, setViewMonth] = useState(parsedValue?.month ?? now.getMonth());
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 320,
  });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const popoverRef = useRef<HTMLDivElement | null>(null);

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.min(324, window.innerWidth - 24);
    const estHeight = 385;
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < estHeight && rect.top > estHeight;
    const top = openAbove
      ? Math.max(12, rect.top - estHeight - 8)
      : Math.min(window.innerHeight - estHeight - 12, rect.bottom + 8);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    setCoords({ top: Math.max(12, top), left, width });
  }, []);

  useEffect(() => {
    if (!open) return;
    const p = parseIso(value);
    if (p) {
      setViewYear(p.year);
      setViewMonth(p.month);
    }
    updatePosition();

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        popoverRef.current &&
        !popoverRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    function handleViewportChange() {
      updatePosition();
    }

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    window.addEventListener("scroll", handleViewportChange, true);
    window.addEventListener("resize", handleViewportChange);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("scroll", handleViewportChange, true);
      window.removeEventListener("resize", handleViewportChange);
    };
  }, [open, value, updatePosition]);

  const cells = useMemo(() => {
    const firstDay = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const prevMonthDays = new Date(viewYear, viewMonth, 0).getDate();

    const list: Array<{ day: number; iso: string; current: boolean }> = [];
    for (let i = firstDay - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      list.push({ day: d, iso: toIso(py, pm, d), current: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      list.push({ day: d, iso: toIso(viewYear, viewMonth, d), current: true });
    }
    const remaining = 42 - list.length;
    for (let d = 1; d <= remaining; d++) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      list.push({ day: d, iso: toIso(ny, nm, d), current: false });
    }
    return list;
  }, [viewYear, viewMonth]);

  function stepMonth(delta: number) {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  }

  const display = formatDisplay(value, lang);
  const monthLabel = (lang === "te" ? MONTHS_TE : MONTHS_EN)[viewMonth] ?? "";
  const dayHeaders = lang === "te" ? DAYS_TE : DAYS_EN;

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        id={id}
        type="button"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((v) => !v)}
        className="studio-input flex min-h-[45px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm outline-none"
        style={{
          backgroundColor: "var(--bg)",
          borderColor: open ? "var(--accent)" : "var(--line-strong)",
          color: display ? "var(--ink)" : "var(--muted)",
          boxShadow: open
            ? "0 0 0 3px rgba(184, 138, 68, 0.22), 0 0 22px rgba(212, 168, 87, 0.3)"
            : undefined,
        }}
      >
        <span className="tabular-nums truncate">
          {display || placeholder || pickText(lang, "Select date", "తేదీ ఎంచుకోండి")}
        </span>
        <Calendar className="h-4 w-4 shrink-0" style={{ color: "var(--accent-strong)" }} />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={pickText(lang, "Choose event date", "వేడుక తేదీ ఎంచుకోండి")}
            className="glass-surface studio-dropdown fixed z-[80] max-h-[calc(100vh-24px)] overflow-y-auto rounded-2xl border p-4"
            style={{
              top: coords.top,
              left: coords.left,
              width: coords.width,
              backgroundColor: "var(--surface-elevated)",
              borderColor: "var(--accent)",
            }}
          >
            <div className="mb-3 flex items-center justify-between gap-2">
              <strong className="font-display tabular-nums text-lg font-medium">
                {monthLabel} {viewYear}
              </strong>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => stepMonth(-1)}
                  aria-label={pickText(lang, "Previous month", "మునుపటి నెల")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition hover:border-[var(--accent)]"
                  style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => stepMonth(1)}
                  aria-label={pickText(lang, "Next month", "తరువాతి నెల")}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full border transition hover:border-[var(--accent)]"
                  style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="mb-1.5 grid grid-cols-7 gap-1 text-center text-[10px] font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
              {dayHeaders.map((dh) => (
                <span key={dh} className="py-1">{dh}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {cells.map((cell) => {
                const isSelected = cell.iso === value;
                const isToday = cell.iso === todayIso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    onClick={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                    className="tabular-nums flex h-9 items-center justify-center rounded-lg text-xs font-semibold transition hover:bg-[var(--accent-soft)]"
                    style={{
                      backgroundColor: isSelected ? "var(--accent)" : "transparent",
                      color: isSelected
                        ? "var(--on-accent)"
                        : cell.current
                          ? "var(--ink)"
                          : "var(--muted)",
                      opacity: cell.current || isSelected ? 1 : 0.45,
                      border: isToday && !isSelected ? "1.5px solid var(--accent)" : "1.5px solid transparent",
                    }}
                  >
                    {cell.day}
                  </button>
                );
              })}
            </div>

            <div
              className="mt-3 flex items-center justify-between border-t pt-3 text-xs font-bold"
              style={{ borderColor: "var(--line)" }}
            >
              <button
                type="button"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
                className="rounded-full px-3 py-1 transition hover:bg-[var(--accent-soft)]"
                style={{ color: "var(--muted)" }}
              >
                {pickText(lang, "Clear", "తొలగించు")}
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(todayIso);
                  setOpen(false);
                }}
                className="rounded-full border px-3 py-1 transition hover:border-[var(--accent)]"
                style={{
                  borderColor: "var(--line-strong)",
                  color: "var(--accent-strong)",
                  backgroundColor: "var(--accent-soft)",
                }}
              >
                {pickText(lang, "Today", "ఈ రోజు")}
              </button>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
