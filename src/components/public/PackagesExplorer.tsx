"use client";

import { ArrowUpRight, CheckCircle2, MessageCircle, ScrollText, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Reveal } from "@/components/public/Reveal";
import type { PublicPackageDTO, PublicSettingsDTO } from "@/lib/default-catalog";
import { formatInr, pickText, type Lang } from "@/lib/i18n";

function splitLines(raw: string): string[] {
  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

export function PackagesExplorer({
  packages,
  settings,
  lang,
}: {
  packages: PublicPackageDTO[];
  settings: PublicSettingsDTO;
  lang: Lang;
}) {
  const router = useRouter();
  const [selectedPkg, setSelectedPkg] = useState<PublicPackageDTO | null>(null);
  const [accepted, setAccepted] = useState(false);

  const waDigits = /^\d{8,15}$/.test(settings.whatsappNumber)
    ? settings.whatsappNumber
    : "919441974711";

  function getActiveRules(pkg: PublicPackageDTO): { en: string[]; te: string[] } {
    const pkgEn = splitLines(pkg.rulesEn);
    const pkgTe = splitLines(pkg.rulesTe);
    if (pkgEn.length > 0 || pkgTe.length > 0) {
      return { en: pkgEn.length ? pkgEn : pkgTe, te: pkgTe.length ? pkgTe : pkgEn };
    }
    const defEn = splitLines(settings.packageRulesEn);
    const defTe = splitLines(settings.packageRulesTe);
    return { en: defEn.length ? defEn : defTe, te: defTe.length ? defTe : defEn };
  }

  function handleSelectPackage(pkg: PublicPackageDTO) {
    const contactHref = `/contact?service=${encodeURIComponent(pkg.serviceKey)}&product=${encodeURIComponent(pkg.nameEn)}`;
    const rules = getActiveRules(pkg);
    if (!settings.packageRulesEnabled || rules.en.length === 0) {
      router.push(contactHref);
      return;
    }
    setAccepted(false);
    setSelectedPkg(pkg);
  }

  useEffect(() => {
    if (!selectedPkg) {
      delete document.body.dataset.modalOpen;
      return;
    }
    const prevOverflow = document.body.style.overflow;
    document.body.dataset.modalOpen = "true";
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPkg(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      delete document.body.dataset.modalOpen;
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [selectedPkg]);

  const activeRules = selectedPkg ? getActiveRules(selectedPkg) : null;
  const bookingHref = selectedPkg
    ? `/contact?service=${encodeURIComponent(selectedPkg.serviceKey)}&product=${encodeURIComponent(selectedPkg.nameEn)}`
    : "/contact";
  const waHref = selectedPkg
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello ${settings.studioName}! I selected the "${selectedPkg.nameEn}" package (${formatInr(selectedPkg.priceInr)}) and would like to confirm availability.`
      )}`
    : `https://wa.me/${waDigits}`;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {packages.map((pkg, idx) => {
          const linesEn = splitLines(pkg.featuresEn);
          const linesTe = splitLines(pkg.featuresTe);
          return (
            <Reveal key={pkg.id} delayMs={(idx % 3) * 80}>
              <article
                className="atelier-card glass-surface flex h-full flex-col rounded-3xl border p-8"
                style={
                  pkg.featured
                    ? {
                        borderColor: "var(--accent)",
                        boxShadow: "inset 0 1px 0 var(--glass-highlight), var(--shadow-soft)",
                      }
                    : undefined
                }
              >
                <span
                  className="inline-flex w-fit items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em]"
                  style={
                    pkg.featured
                      ? {
                          backgroundColor: "var(--accent-soft)",
                          borderColor: "var(--accent)",
                          color: "var(--accent-strong)",
                        }
                      : {
                          backgroundColor: "var(--surface-soft)",
                          borderColor: "var(--line)",
                          color: "var(--muted)",
                        }
                  }
                >
                  {pkg.featured && <Sparkles className="h-3 w-3" />}
                  <span>
                    {pkg.featured
                      ? pickText(lang, "Popular choice", "అందరి ఎంపిక")
                      : pickText(lang, "Studio package", "స్టూడియో ప్యాకేజీ")}
                  </span>
                </span>

                <h2 className="font-display mt-4 text-3xl font-medium">
                  {pickText(lang, pkg.nameEn, pkg.nameTe)}
                </h2>
                <div
                  className="font-display tabular-nums my-5 text-4xl font-medium"
                  style={{ color: "var(--accent-strong)" }}
                >
                  {formatInr(pkg.priceInr)}
                </div>
                <ul className="mb-7 flex-1 text-sm" style={{ color: "var(--muted)" }}>
                  {linesEn.map((line, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 border-b py-2.5"
                      style={{ borderColor: "var(--line)" }}
                    >
                      <span style={{ color: "var(--accent-strong)" }}>✓</span>
                      <span>{pickText(lang, line, linesTe[i] ?? line)}</span>
                    </li>
                  ))}
                </ul>
                <button
                  type="button"
                  onClick={() => handleSelectPackage(pkg)}
                  className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition hover:-translate-y-0.5"
                  style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                >
                  <span>{pickText(lang, "Select package", "ప్యాకేజీని ఎంచుకోండి")}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </button>
              </article>
            </Reveal>
          );
        })}
      </div>

      {selectedPkg &&
        activeRules &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="package-rules-title"
            onClick={(e) => {
              if (e.target === e.currentTarget) setSelectedPkg(null);
            }}
            className="fixed inset-0 z-[60] flex items-center justify-center bg-[#0e0c0a]/80 p-4 backdrop-blur-md sm:p-6"
          >
            <div
              className="glass-surface flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
              style={{
                backgroundColor: "var(--surface)",
                borderColor: "var(--line-strong)",
                color: "var(--ink)",
              }}
            >
              <div
                className="flex items-start justify-between gap-4 border-b px-6 py-5"
                style={{ borderColor: "var(--line)" }}
              >
                <div className="min-w-0">
                  <span
                    className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold uppercase tracking-[0.12em]"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      borderColor: "var(--accent)",
                      color: "var(--accent-strong)",
                    }}
                  >
                    <ScrollText className="h-3.5 w-3.5" />
                    <span>{pickText(lang, "Rules & Conditions", "నియమాలు & షరతులు")}</span>
                  </span>
                  <h2 id="package-rules-title" className="font-display mt-2.5 text-2xl font-medium sm:text-3xl">
                    {pickText(lang, selectedPkg.nameEn, selectedPkg.nameTe)}
                  </h2>
                  <p className="font-display tabular-nums mt-0.5 text-xl font-medium" style={{ color: "var(--accent-strong)" }}>
                    {formatInr(selectedPkg.priceInr)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedPkg(null)}
                  aria-label={pickText(lang, "Close", "మూసివేయండి")}
                  className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition hover:border-[var(--accent)]"
                  style={{ borderColor: "var(--line-strong)", color: "var(--ink)" }}
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto px-6 py-5">
                <p className="mb-4 text-sm" style={{ color: "var(--muted)" }}>
                  {pickText(
                    lang,
                    "Please review our booking rules and conditions before proceeding with this package:",
                    "ఈ ప్యాకేజీని బుక్ చేసుకునే ముందు మా నియమాలు మరియు షరతులను దయచేసి చదవండి:"
                  )}
                </p>

                <ol className="grid gap-3">
                  {activeRules.en.map((ruleEn, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-3 rounded-2xl border p-3.5 text-sm leading-relaxed"
                      style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
                    >
                      <span
                        className="tabular-nums grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold"
                        style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                      >
                        {i + 1}
                      </span>
                      <span>{pickText(lang, ruleEn, activeRules.te[i] ?? ruleEn)}</span>
                    </li>
                  ))}
                </ol>

                <label
                  className="mt-5 flex cursor-pointer items-start gap-3 rounded-2xl border p-4 text-sm font-semibold"
                  style={{
                    backgroundColor: accepted ? "var(--accent-soft)" : "var(--bg)",
                    borderColor: accepted ? "var(--accent)" : "var(--line-strong)",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={accepted}
                    onChange={(e) => setAccepted(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-[var(--accent)]"
                  />
                  <span>
                    {pickText(
                      lang,
                      "I have read and agree to the package rules & conditions.",
                      "ప్యాకేజీ నియమాలు & షరతులను చదివి అంగీకరిస్తున్నాను."
                    )}
                  </span>
                </label>
              </div>

              <div
                className="flex flex-wrap items-center justify-between gap-3 border-t px-6 py-4"
                style={{ borderColor: "var(--line)" }}
              >
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition hover:border-[var(--accent)]"
                  style={{ borderColor: "var(--line-strong)" }}
                >
                  <MessageCircle className="h-4 w-4" style={{ color: "var(--accent-strong)" }} />
                  <span>{pickText(lang, "Ask on WhatsApp", "WhatsApp లో అడగండి")}</span>
                </a>

                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setSelectedPkg(null)}
                    className="inline-flex min-h-[44px] items-center rounded-full border px-4 py-2 text-xs font-bold transition hover:border-[var(--accent)]"
                    style={{ borderColor: "var(--line-strong)" }}
                  >
                    {pickText(lang, "Cancel", "రద్దు చేయండి")}
                  </button>
                  {accepted ? (
                    <Link
                      href={bookingHref}
                      onClick={() => setSelectedPkg(null)}
                      className="inline-flex min-h-[44px] items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold transition hover:-translate-y-0.5"
                      style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{pickText(lang, "Continue to booking", "బుకింగ్ కొనసాగించండి")}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex min-h-[44px] cursor-not-allowed items-center gap-2 rounded-full px-5 py-2.5 text-xs font-bold opacity-50"
                      style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      <span>{pickText(lang, "Continue to booking", "బుకింగ్ కొనసాగించండి")}</span>
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}
