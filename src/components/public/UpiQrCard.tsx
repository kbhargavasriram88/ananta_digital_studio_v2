"use client";

import { Check, Copy, QrCode } from "lucide-react";
import { useState } from "react";
import { WhatsAppIcon } from "@/components/public/WhatsAppIcon";
import { SafeImage } from "@/components/public/SafeImage";
import type { PublicSettingsDTO } from "@/lib/default-catalog";
import { pickText, type Lang } from "@/lib/i18n";
import { normalizeImageUrl } from "@/lib/media-security";

export function UpiQrCard({
  settings,
  lang,
}: {
  settings: PublicSettingsDTO;
  lang: Lang;
}) {
  const [copied, setCopied] = useState(false);

  const qrUrl = normalizeImageUrl(settings.upiQrImageUrl);
  const upiId = settings.upiId.trim();
  const hasUpiId = Boolean(upiId);
  if (!settings.upiQrEnabled || (!qrUrl && !hasUpiId)) {
    return null;
  }

  const waDigits = /^\d{8,15}$/.test(settings.whatsappNumber)
    ? settings.whatsappNumber
    : "919441974711";
  const waHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
    `Hello ${settings.studioName}! I have paid the booking advance via UPI and am sharing the payment screenshot here.`
  )}`;

  async function handleCopyUpi() {
    if (!upiId) return;
    try {
      await navigator.clipboard.writeText(upiId);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div
      className={`glass-surface grid items-center gap-6 rounded-3xl border p-6 sm:p-8 ${
        qrUrl ? "lg:grid-cols-[1.2fr_auto]" : ""
      }`}
    >
      <div>
        <div
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em]"
          style={{ color: "var(--accent-strong)" }}
        >
          <QrCode className="h-4 w-4" />
          <span>{pickText(lang, "UPI Payment", "UPI చెల్లింపు")}</span>
        </div>

        <h3 className="font-display mt-2 text-2xl font-medium sm:text-3xl">
          {pickText(lang, "Pay booking advance via UPI", "UPI ద్వారా అడ్వాన్స్ చెల్లించండి")}
        </h3>

        <p className="mt-2 max-w-xl text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
          {pickText(
            lang,
            "Scan the verified studio QR or pay via UPI ID after confirming your date or print quote, then share the screenshot on WhatsApp.",
            "మీ తేదీ లేదా ప్రింట్ కొటేషన్ నిర్ధారించిన తర్వాత స్టూడియో QR కోడ్ స్కాన్ చేసి లేదా UPI ID ద్వారా చెల్లించి, WhatsApp లో స్క్రీన్‌షాట్ పంపండి."
          )}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-2.5 text-xs">
          <span
            className="glass-pill inline-flex min-h-[38px] items-center rounded-full border px-3.5 py-1.5 font-bold"
            style={{ color: "var(--ink)" }}
          >
            {settings.upiPayeeName || settings.studioName}
          </span>

          {hasUpiId && (
            <button
              type="button"
              onClick={handleCopyUpi}
              className="glass-pill inline-flex min-h-[38px] items-center gap-2 rounded-full border px-3.5 py-1.5 font-mono font-semibold transition hover:border-[var(--accent)]"
              aria-label={pickText(lang, "Copy UPI ID", "UPI ID కాపీ చేయండి")}
            >
              <span>{upiId}</span>
              {copied ? (
                <Check className="h-3.5 w-3.5" style={{ color: "var(--green)" }} />
              ) : (
                <Copy className="h-3.5 w-3.5" style={{ color: "var(--accent-strong)" }} />
              )}
              <span className="font-sans text-[11px] font-bold" style={{ color: copied ? "var(--green)" : "var(--accent-strong)" }}>
                {copied ? pickText(lang, "Copied", "కాపీ అయింది") : pickText(lang, "Copy", "కాపీ")}
              </span>
            </button>
          )}

          <a
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 font-bold transition hover:-translate-y-0.5"
            style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
          >
            <WhatsAppIcon className="h-3.5 w-3.5" />
            <span>{pickText(lang, "Share receipt on WhatsApp", "WhatsApp లో రసీదు పంపండి")}</span>
          </a>
        </div>
      </div>

      {qrUrl && (
        <div
          className="flex flex-col items-center justify-center rounded-2xl border p-3.5"
          style={{ borderColor: "var(--line)", backgroundColor: "var(--surface-soft)" }}
        >
          <div
            className="relative h-40 w-40 overflow-hidden rounded-xl border bg-white p-2.5 shadow-sm sm:h-44 sm:w-44"
            style={{ borderColor: "var(--line)" }}
          >
            <SafeImage
              src={qrUrl}
              samplePhoto="studio"
              alt={`${settings.upiPayeeName || settings.studioName} UPI QR code`}
              fill
              sizes="176px"
              className="object-contain"
            />
          </div>
          <span className="mt-2 text-[11px] font-semibold" style={{ color: "var(--muted)" }}>
            {pickText(lang, "Scan with any UPI app", "ఏదైనా UPI యాప్‌తో స్కాన్ చేయండి")}
          </span>
        </div>
      )}
    </div>
  );
}
