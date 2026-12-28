"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Play, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SafeImage } from "@/components/public/SafeImage";
import type { PublicGalleryDTO } from "@/lib/default-catalog";
import { GALLERY_CATEGORY_LABELS, pickText, type Lang } from "@/lib/i18n";
import { normalizeImageUrl, parseVideoUrl } from "@/lib/media-security";

const FILTER_ORDER = ["all", "wedding", "engagement", "events", "portrait", "studio", "videos"] as const;

export function GalleryExplorer({
  items,
  lang,
  showFilters = true,
}: {
  items: PublicGalleryDTO[];
  lang: Lang;
  showFilters?: boolean;
}) {
  const [activeFilter, setActiveFilter] = useState<string>("all");
  const [activeId, setActiveId] = useState<number | null>(null);

  const visibleItems = items.filter((g) => activeFilter === "all" || g.category === activeFilter);
  const currentIndex = activeId !== null ? visibleItems.findIndex((g) => g.id === activeId) : -1;
  const currentItem = currentIndex >= 0 ? visibleItems[currentIndex] : null;

  const close = useCallback(() => setActiveId(null), []);
  const step = useCallback(
    (dir: number) => {
      if (visibleItems.length === 0 || currentIndex < 0) return;
      const nextIdx = (currentIndex + dir + visibleItems.length) % visibleItems.length;
      const next = visibleItems[nextIdx];
      if (next) setActiveId(next.id);
    },
    [visibleItems, currentIndex]
  );

  useEffect(() => {
    if (!currentItem) {
      delete document.body.dataset.modalOpen;
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.dataset.modalOpen = "true";
    document.body.style.overflow = "hidden";
    return () => {
      delete document.body.dataset.modalOpen;
      document.body.style.overflow = prevOverflow;
    };
  }, [currentItem]);

  useEffect(() => {
    if (!currentItem) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [currentItem, close, step]);

  const parsedVideo =
    currentItem && currentItem.mediaType === "video" && currentItem.videoUrl
      ? parseVideoUrl(currentItem.videoUrl)
      : null;

  const currentCategoryPair = currentItem
    ? (GALLERY_CATEGORY_LABELS[currentItem.category] ?? [currentItem.category, currentItem.category])
    : null;

  return (
    <div>
      {showFilters && (
        <div className="mb-8 flex flex-wrap gap-2" role="group" aria-label="Gallery filters">
          {FILTER_ORDER.map((cat) => {
            const active = activeFilter === cat;
            const pair =
              cat === "all"
                ? (["All", "అన్నీ"] as const)
                : GALLERY_CATEGORY_LABELS[cat] ?? [cat, cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveFilter(cat)}
                aria-pressed={active}
                className="min-h-[44px] rounded-full border px-4 py-2 text-xs font-semibold transition sm:text-sm"
                style={
                  active
                    ? {
                        backgroundColor: "var(--ink)",
                        color: "var(--bg)",
                        borderColor: "var(--ink)",
                      }
                    : {
                        backgroundColor: "transparent",
                        color: "var(--muted)",
                        borderColor: "var(--line-strong)",
                      }
                }
              >
                {pickText(lang, pair[0], pair[1])}
              </button>
            );
          })}
        </div>
      )}

      {visibleItems.length === 0 ? (
        <p className="py-12 text-center text-sm" style={{ color: "var(--muted)" }}>
          {pickText(lang, "No gallery items yet.", "గ్యాలరీలో ఇంకా చిత్రాలు లేవు.")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {visibleItems.map((g) => {
            const isVideo = g.mediaType === "video";
            const vid = isVideo && g.videoUrl ? parseVideoUrl(g.videoUrl) : null;
            const thumb = normalizeImageUrl(g.imageUrl) || vid?.thumbUrl || "";
            const catPair = GALLERY_CATEGORY_LABELS[g.category] ?? [g.category, g.category];
            return (
              <button
                key={g.id}
                type="button"
                onClick={() => setActiveId(g.id)}
                className="atelier-card glass-surface group relative flex flex-col overflow-hidden rounded-2xl border text-left"
              >
                <div className="relative aspect-[5/4] w-full overflow-hidden" style={{ backgroundColor: "var(--surface-soft)" }}>
                  <SafeImage
                    src={thumb}
                    samplePhoto={g.samplePhoto}
                    alt={pickText(lang, g.titleEn, g.titleTe)}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/35 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
                  <span className="glass-dark absolute right-3 top-3 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#fff8ed]">
                    {pickText(lang, catPair[0], catPair[1])}
                  </span>
                  {isVideo && (
                    <span className="glass-dark absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold tracking-wide text-[#fff8ed]">
                      <Play className="h-3 w-3 fill-current" />
                      <span>{pickText(lang, "Video", "వీడియో")}</span>
                    </span>
                  )}
                </div>
                <div className="flex w-full items-center justify-between gap-3 px-4 py-3.5">
                  <strong className="font-display text-lg font-medium leading-snug sm:text-xl">
                    {pickText(lang, g.titleEn, g.titleTe)}
                  </strong>
                  <span
                    aria-hidden="true"
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border transition group-hover:border-[var(--accent)]"
                    style={{ borderColor: "var(--line-strong)", color: "var(--accent-strong)" }}
                  >
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {currentItem &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-label={pickText(lang, currentItem.titleEn, currentItem.titleTe)}
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
            className="fixed inset-0 z-[60] flex flex-col bg-[#0e0c0a]/92 p-4 text-white backdrop-blur-md sm:p-6"
          >
            <div className="mx-auto flex w-full max-w-[1100px] shrink-0 items-center justify-between gap-4 pb-3">
              <div className="flex items-center gap-3">
                <span className="tabular-nums text-xs font-semibold tracking-wider text-white/75">
                  {currentIndex + 1} / {visibleItems.length}
                </span>
                {currentCategoryPair && (
                  <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#fff8ed]">
                    {pickText(lang, currentCategoryPair[0], currentCategoryPair[1])}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={close}
                aria-label={pickText(lang, "Close preview", "మూసివేయండి")}
                className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              onClick={(e) => {
                if (e.target === e.currentTarget) close();
              }}
              className="flex min-h-0 flex-1 items-center justify-center"
            >
              {parsedVideo?.kind === "iframe" ? (
                <div className="aspect-video max-h-[74vh] w-full max-w-[1040px] overflow-hidden rounded-2xl border border-white/15 bg-black">
                  <iframe
                    key={currentItem.id}
                    src={parsedVideo.embedUrl}
                    title={pickText(lang, currentItem.titleEn, currentItem.titleTe)}
                    referrerPolicy="strict-origin-when-cross-origin"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ) : parsedVideo?.kind === "video" ? (
                <div className="aspect-video max-h-[74vh] w-full max-w-[1040px] overflow-hidden rounded-2xl border border-white/15 bg-black">
                  <video
                    key={currentItem.id}
                    src={parsedVideo.src}
                    controls
                    playsInline
                    preload="metadata"
                    className="h-full w-full"
                  />
                </div>
              ) : (
                <div className="flex w-full max-w-[1100px] flex-col items-center gap-4">
                  <div
                    className={`relative w-full overflow-hidden rounded-2xl border border-white/15 bg-black/50 ${
                      parsedVideo?.kind === "external" ? "h-[min(64vh,600px)]" : "h-[min(72vh,680px)]"
                    }`}
                  >
                    <SafeImage
                      src={normalizeImageUrl(currentItem.imageUrl) || parsedVideo?.thumbUrl || ""}
                      samplePhoto={currentItem.samplePhoto}
                      alt={pickText(lang, currentItem.titleEn, currentItem.titleTe)}
                      fill
                      sizes="95vw"
                      className="object-contain"
                    />
                  </div>
                  {parsedVideo?.kind === "external" && (
                    <a
                      href={parsedVideo.openUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#fff8ed] px-5 py-2.5 text-sm font-bold text-[#211b16] transition hover:opacity-90"
                    >
                      <Play className="h-4 w-4 fill-current" />
                      <span>{pickText(lang, "Watch video", "వీడియో చూడండి")} ↗</span>
                    </a>
                  )}
                </div>
              )}
            </div>

            <div className="mx-auto flex w-full max-w-[1100px] shrink-0 items-center justify-between gap-4 pt-3">
              <span className="font-display truncate text-base font-medium text-[#fff8ed] sm:text-lg">
                {pickText(lang, currentItem.titleEn, currentItem.titleTe)}
              </span>
              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => step(-1)}
                  aria-label={pickText(lang, "Previous item", "మునుపటిది")}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => step(1)}
                  aria-label={pickText(lang, "Next item", "తరువాతిది")}
                  className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </div>
  );
}
