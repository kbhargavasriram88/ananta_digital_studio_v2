"use client";

import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { SafeImage } from "@/components/public/SafeImage";
import type { PublicProductDTO } from "@/lib/default-catalog";
import {
  formatInr,
  pickText,
  PRODUCT_CATEGORY_LABELS,
  productServiceKeyForCategory,
  type Lang,
} from "@/lib/i18n";

const FILTERS = [
  { key: "all", en: "All", te: "అన్నీ" },
  { key: "frames", en: "Photo frames", te: "ఫోటో ఫ్రేమ్స్" },
  { key: "lamination", en: "Laminations", te: "లామినేషన్లు" },
  { key: "flex", en: "Flex banners", te: "ఫ్లెక్స్ బ్యానర్లు" },
  { key: "albums-gifts", en: "Albums & gifts", te: "ఆల్బమ్స్ & గిఫ్ట్స్" },
] as const;

export function ProductsExplorer({
  products,
  lang,
}: {
  products: PublicProductDTO[];
  lang: Lang;
}) {
  const [activeFilter, setActiveFilter] = useState<string>("all");

  const visibleProducts = products.filter((p) => {
    if (activeFilter === "all") return true;
    if (activeFilter === "albums-gifts") {
      return p.category === "albums" || p.category === "gifts";
    }
    return p.category === activeFilter;
  });

  return (
    <div>
      <div className="mb-8 flex flex-wrap gap-2.5" role="group" aria-label="Product filters">
        {FILTERS.map((f) => {
          const active = activeFilter === f.key;
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setActiveFilter(f.key)}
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
              {pickText(lang, f.en, f.te)}
            </button>
          );
        })}
      </div>

      {visibleProducts.length === 0 ? (
        <p className="py-12 text-center text-sm" style={{ color: "var(--muted)" }}>
          {pickText(lang, "No products in this category yet.", "ఈ వర్గంలో ఇంకా ఉత్పత్తులు లేవు.")}
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visibleProducts.map((p) => {
            const catPair = PRODUCT_CATEGORY_LABELS[p.category] ?? ["Products", "ఉత్పత్తులు"];
            const serviceKey = productServiceKeyForCategory(p.category);
            const priceLabel = formatInr(p.priceInr);
            return (
              <article
                key={p.id}
                className="atelier-card glass-surface group flex flex-col overflow-hidden rounded-2xl border"
              >
                <div className="relative aspect-[4/3] overflow-hidden" style={{ backgroundColor: "var(--surface-soft)" }}>
                  <SafeImage
                    src={p.imageUrl}
                    samplePhoto={p.samplePhoto}
                    alt={pickText(lang, p.nameEn, p.nameTe)}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                  <span className="glass-dark tabular-nums absolute right-3 top-3 rounded-full border px-3 py-1 text-xs font-bold text-[#fff8ed]">
                    {lang === "te" ? `${priceLabel} నుండి` : `From ${priceLabel}`}
                  </span>
                </div>
                <div className="flex flex-1 flex-col gap-3 p-6">
                  <span
                    className="text-[11px] font-bold uppercase tracking-[0.12em]"
                    style={{ color: "var(--accent-strong)" }}
                  >
                    {pickText(lang, catPair[0], catPair[1])}
                  </span>

                  <h3 className="font-display text-2xl font-medium leading-tight">
                    {pickText(lang, p.nameEn, p.nameTe)}
                  </h3>

                  {(p.sizesEn || p.sizesTe) && (
                    <div
                      className="w-fit rounded-md border px-2.5 py-0.5 text-xs font-semibold tabular-nums"
                      style={{
                        backgroundColor: "var(--surface-soft)",
                        borderColor: "var(--line)",
                      }}
                    >
                      {pickText(lang, p.sizesEn, p.sizesTe)}
                    </div>
                  )}

                  <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    {pickText(lang, p.descriptionEn, p.descriptionTe)}
                  </p>

                  <Link
                    href={`/contact?service=${encodeURIComponent(serviceKey)}&product=${encodeURIComponent(p.nameEn)}`}
                    className="mt-auto inline-flex min-h-[38px] w-fit items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition hover:opacity-90"
                    style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                  >
                    <span>{pickText(lang, "Enquire now", "విచారణ చేయండి")}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
