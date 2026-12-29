"use client";

import { Check, ChevronDown } from "lucide-react";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";

export type StudioSelectOption = {
  value: string;
  label: string;
};

export function StudioSelect({
  id,
  value,
  options,
  onChange,
  placeholder = "Select an option",
  className = "",
}: {
  id?: string;
  value: string;
  options: StudioSelectOption[];
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [highlighted, setHighlighted] = useState(0);
  const [coords, setCoords] = useState<{ top: number; left: number; width: number }>({
    top: 0,
    left: 0,
    width: 240,
  });
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxRef = useRef<HTMLUListElement | null>(null);
  const listboxId = useId();

  const selectedIndex = options.findIndex((o) => o.value === value);
  const selectedOption = selectedIndex >= 0 ? options[selectedIndex] : null;

  const updatePosition = useCallback(() => {
    const el = triggerRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const width = Math.min(rect.width, window.innerWidth - 24);
    const estHeight = Math.min(260, Math.max(120, options.length * 42 + 16));
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < estHeight && rect.top > estHeight;
    const top = openAbove
      ? Math.max(12, rect.top - estHeight - 8)
      : Math.min(window.innerHeight - estHeight - 12, rect.bottom + 8);
    const left = Math.max(12, Math.min(rect.left, window.innerWidth - width - 12));
    setCoords({ top: Math.max(12, top), left, width });
  }, [options.length]);

  useEffect(() => {
    if (!open) return;
    setHighlighted(selectedIndex >= 0 ? selectedIndex : 0);
    updatePosition();

    function handleClickOutside(e: MouseEvent) {
      const target = e.target as Node;
      if (
        triggerRef.current &&
        !triggerRef.current.contains(target) &&
        listboxRef.current &&
        !listboxRef.current.contains(target)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setHighlighted((prev) => (prev + 1) % Math.max(1, options.length));
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setHighlighted((prev) => (prev - 1 + options.length) % Math.max(1, options.length));
      } else if (e.key === "Enter" || e.key === " ") {
        const opt = options[highlighted];
        if (opt) {
          e.preventDefault();
          onChange(opt.value);
          setOpen(false);
        }
      }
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
  }, [open, options, highlighted, onChange, selectedIndex, updatePosition]);

  return (
    <div className={`relative ${className}`.trim()}>
      <button
        ref={triggerRef}
        id={id}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={listboxId}
        onClick={() => setOpen((v) => !v)}
        className="studio-input flex min-h-[45px] w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left text-sm outline-none"
        style={{
          backgroundColor: "var(--bg)",
          borderColor: open ? "var(--accent)" : "var(--line-strong)",
          color: selectedOption ? "var(--ink)" : "var(--muted)",
          boxShadow: open
            ? "0 0 0 3px rgba(184, 138, 68, 0.22), 0 0 22px rgba(212, 168, 87, 0.3)"
            : undefined,
        }}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
          style={{ color: "var(--accent-strong)" }}
        />
      </button>

      {open &&
        typeof document !== "undefined" &&
        createPortal(
          <ul
            ref={listboxRef}
            id={listboxId}
            role="listbox"
            className="glass-surface studio-dropdown fixed z-[80] max-h-64 overflow-y-auto rounded-2xl border p-1.5"
            style={{
              top: coords.top,
              left: coords.left,
              width: coords.width,
              backgroundColor: "var(--surface-elevated)",
              borderColor: "var(--accent)",
            }}
          >
            {options.map((opt, idx) => {
              const isSelected = opt.value === value;
              const isHighlighted = idx === highlighted;
              return (
                <li
                  key={opt.value}
                  role="option"
                  aria-selected={isSelected}
                  onMouseEnter={() => setHighlighted(idx)}
                  onClick={() => {
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-3.5 py-2.5 text-sm transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? "var(--accent-soft)"
                      : isHighlighted
                        ? "color-mix(in srgb, var(--accent-soft) 65%, transparent)"
                        : "transparent",
                    color: isSelected ? "var(--accent-strong)" : "var(--ink)",
                    fontWeight: isSelected ? 700 : 500,
                  }}
                >
                  <span className="truncate">{opt.label}</span>
                  {isSelected && (
                    <Check className="h-4 w-4 shrink-0" style={{ color: "var(--accent-strong)" }} />
                  )}
                </li>
              );
            })}
          </ul>,
          document.body
        )}
    </div>
  );
}
