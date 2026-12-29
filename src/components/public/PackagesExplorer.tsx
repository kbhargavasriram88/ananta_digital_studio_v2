"use client";

import { ArrowUpRight, Check, CheckCircle2, ScrollText, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { Reveal } from "@/components/public/Reveal";
import { WhatsAppIcon } from "@/components/public/WhatsAppIcon";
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
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-3 lg:gap-7">
        {packages.map((pkg, idx) => {
          const linesEn = splitLines(pkg.featuresEn);
          const linesTe = splitLines(pkg.featuresTe);
          const cardWaHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
            `Hello ${settings.studioName}! I would like details about the "${pkg.nameEn}" package (${formatInr(pkg.priceInr)}).`
          )}`;
          return (
            <Reveal key={pkg.id} delayMs={(idx % 3) * 80} className="h-full">
              <article
                className={`atelier-card glass-surface group relative flex h-full flex-col overflow-hidden rounded-3xl border p-7 sm:p-8 ${
                  pkg.featured ? "lg:-translate-y-2" : ""
                }`}
                style={
                  pkg.featured
                    ? {
                        borderColor: "var(--accent)",
                        borderWidth: "1.5px",
                        boxShadow:
                          "inset 0 1px 0 var(--glass-highlight), 0 0 30px color-mix(in srgb, var(--accent-gold) 24%, transparent), var(--shadow-soft)",
                      }
                    : undefined
                }
              >
                {pkg.featured && (
                  <>
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[3px]"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent 0%, var(--accent-gold) 35%, var(--accent) 65%, transparent 100%)",
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-14 -top-14 h-44 w-44 rounded-full opacity-25 blur-3xl"
                      style={{ background: "radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)" }}
                    />
                  </>
                )}

                <div className="relative flex items-center justify-between gap-2">
                  <span
                    className="inline-flex w-fit items-center gap-1.5 rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.12em]"
                    style={
                      pkg.featured
                        ? {
                            backgroundColor: "var(--accent-soft)",
                            borderColor: "var(--accent)",
                            color: "var(--accent-strong)",
                          }
                        : {
                            backgroundColor: "var(--surface-soft)",
                            borderColor: "var(--line-strong)",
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
                  <span
                    className="tabular-nums text-[11px] font-bold uppercase tracking-wider"
                    style={{ color: "var(--muted)" }}
                  >
                    0{idx + 1}
                  </span>
                </div>

                <h2 className="font-display relative mt-5 text-3xl font-medium leading-tight">
                  {pickText(lang, pkg.nameEn, pkg.nameTe)}
                </h2>

                <div
                  className="relative my-5 flex items-baseline gap-2 border-y py-4"
                  style={{ borderColor: "var(--line)" }}
                >
                  <span className="text-[11px] font-semibold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    {pickText(lang, "From", "ప్రారంభ ధర")}
                  </span>
                  <strong
                    className="font-display tabular-nums text-4xl font-medium sm:text-[2.75rem]"
                    style={{ color: "var(--accent-strong)" }}
                  >
                    {formatInr(pkg.priceInr)}
                  </strong>
                </div>

                <span
                  className="mb-3 block text-[10px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: "var(--muted)" }}
                >
                  {pickText(lang, "What’s included", "ఈ ప్యాకేజీలో ఉన్నవి")}
                </span>

                <ul className="mb-8 flex-1 space-y-3 text-sm" style={{ color: "var(--muted)" }}>
                  {linesEn.map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5 leading-snug">
                      <span
                        className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border"
                        style={{
                          backgroundColor: "var(--accent-soft)",
                          borderColor: "color-mix(in srgb, var(--accent) 40%, transparent)",
                          color: "var(--accent-strong)",
                        }}
                      >
                        <Check className="h-3 w-3" strokeWidth={2.75} />
                      </span>
                      <span style={{ color: "var(--ink)" }}>{pickText(lang, line, linesTe[i] ?? line)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-auto flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => handleSelectPackage(pkg)}
                    className="group/btn inline-flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition hover:-translate-y-0.5"
                    style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                  >
                    <span>{pickText(lang, "Select package", "ప్యాకేజీని ఎంచుకోండి")}</span>
                    <ArrowUpRight className="h-4 w-4 transition-transform group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
                  </button>
                  <a
                    href={cardWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={pickText(lang, `Ask about ${pkg.nameEn} on WhatsApp`, `${pkg.nameTe} గురించి WhatsApp లో అడగండి`)}
                    className="grid h-[46px] w-[46px] shrink-0 place-items-center rounded-full border border-[#25D366]/45 bg-[#25D366]/12 text-[#16a34a] transition hover:-translate-y-0.5 hover:border-[#25D366] hover:bg-[#25D366] hover:text-white"
                  >
                    <WhatsAppIcon className="h-5 w-5" />
                  </a>
                </div>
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
                  <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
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
