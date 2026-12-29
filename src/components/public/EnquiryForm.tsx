"use client";

import { CheckCircle2, Send } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Script from "next/script";
import { useEffect, useState } from "react";
import { WhatsAppIcon } from "@/components/public/WhatsAppIcon";
import { StudioDatePicker } from "@/components/ui/StudioDatePicker";
import { StudioSelect } from "@/components/ui/StudioSelect";
import type { PublicServiceDTO, PublicSettingsDTO } from "@/lib/default-catalog";
import { pickText, type Lang } from "@/lib/i18n";
import { SERVICE_KEY_ALLOWLIST } from "@/lib/validation";

declare global {
  interface Window {
    turnstile?: {
      render: (container: HTMLElement, options: { sitekey: string; callback: (token: string) => void }) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

export function EnquiryForm({
  services,
  settings,
  lang,
}: {
  services: PublicServiceDTO[];
  settings: PublicSettingsDTO;
  lang: Lang;
}) {
  const searchParams = useSearchParams();
  const initialService = searchParams.get("service") ?? "";
  const initialProduct = searchParams.get("product") ?? "";

  const isAllowedService = (val: string) =>
    (SERVICE_KEY_ALLOWLIST as readonly string[]).includes(val);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [serviceKey, setServiceKey] = useState(
    isAllowedService(initialService) ? initialService : "Wedding"
  );
  const [productName, setProductName] = useState(initialProduct.slice(0, 120));
  const [eventDate, setEventDate] = useState("");
  const [location, setLocation] = useState("");
  const [notes, setNotes] = useState(
    initialProduct
      ? `${pickText(lang, "Interested in: ", "ఆసక్తి ఉన్న ఉత్పత్తి: ")}${initialProduct}`
      : ""
  );
  const [website, setWebsite] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [referenceCode, setReferenceCode] = useState("");

  const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

  useEffect(() => {
    if (initialService && isAllowedService(initialService)) {
      setServiceKey(initialService);
    }
    if (initialProduct) {
      setProductName(initialProduct.slice(0, 120));
    }
  }, [initialService, initialProduct]);

  const serviceOptions: Array<{ value: string; en: string; te: string }> = [];
  const seen = new Set<string>();
  for (const s of services) {
    if (isAllowedService(s.slugKey) && !seen.has(s.slugKey)) {
      seen.add(s.slugKey);
      serviceOptions.push({ value: s.slugKey, en: s.nameEn, te: s.nameTe });
    }
  }
  const extraOptions: Array<[string, string, string]> = [
    ["Photo frames", "Photo frames", "ఫోటో ఫ్రేమ్స్"],
    ["Photo lamination", "Photo lamination", "ఫోటో లామినేషన్"],
    ["Flex banners", "Flex banners & digital printing", "ఫ్లెక్స్ బ్యానర్లు & ప్రింటింగ్"],
    ["Other", "Other studio service", "ఇతర సేవ"],
  ];
  for (const [value, en, te] of extraOptions) {
    if (!seen.has(value)) {
      seen.add(value);
      serviceOptions.push({ value, en, te });
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          serviceKey,
          productName,
          eventDate,
          location,
          notes,
          website,
          turnstileToken,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; referenceCode?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? pickText(lang, "Unable to submit enquiry.", "విచారణ పంపడం సాధ్యం కాలేదు."));
        return;
      }
      setReferenceCode(data.referenceCode ?? "SUBMITTED");
    } catch {
      setError(pickText(lang, "Network error. Please try WhatsApp below.", "నెట్‌వర్క్ లోపం. దయచేసి WhatsApp ఉపయోగించండి."));
    } finally {
      setSubmitting(false);
    }
  }

  const waDigits = /^\d{8,15}$/.test(settings.whatsappNumber) ? settings.whatsappNumber : "919441974711";
  const waMessage = [
    `Hello ${settings.studioName}!`,
    `Service: ${serviceKey}`,
    productName ? `Product: ${productName}` : "",
    name ? `Name: ${name}` : "",
    eventDate ? `Date: ${eventDate}` : "",
    location ? `Location: ${location}` : "",
    notes ? `Details: ${notes}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const inputClass =
    "studio-input min-h-[45px] w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none";
  const inputStyle = {
    backgroundColor: "var(--bg)",
    borderColor: "var(--line-strong)",
    color: "var(--ink)",
  };

  if (referenceCode) {
    return (
      <div className="glass-surface rounded-2xl border p-6 sm:p-10">
        <div className="flex items-center gap-3" style={{ color: "var(--green)" }}>
          <CheckCircle2 className="h-6 w-6" />
          <h3 className="font-display text-2xl font-medium">
            {pickText(lang, "Enquiry received", "విచారణ అందింది")}
          </h3>
        </div>
        <p className="mt-3 text-sm" style={{ color: "var(--muted)" }}>
          {pickText(
            lang,
            "Thank you for contacting Anantha Digital Studio. Save your reference code and our team will reach out shortly.",
            "అనంత డిజిటల్ స్టూడియోను సంప్రదించినందుకు ధన్యవాదాలు. మీ రిఫరెన్స్ కోడ్ భద్రపరుచుకోండి; మా బృందం త్వరలో మిమ్మల్ని సంప్రదిస్తుంది."
          )}
        </p>
        <div
          className="mt-4 inline-block rounded-xl border px-4 py-2 font-mono text-sm font-bold"
          style={{ backgroundColor: "var(--surface-soft)", borderColor: "var(--line)" }}
        >
          {referenceCode}
        </div>
        <div className="mt-6 flex flex-wrap gap-3">
          <a
            href={`https://wa.me/${waDigits}?text=${encodeURIComponent(`${waMessage}\nRef: ${referenceCode}`)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#246747] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#19583b]"
          >
            <WhatsAppIcon className="h-4 w-4" />
            <span>{pickText(lang, "Follow up on WhatsApp", "WhatsApp లో షేర్ చేయండి")}</span>
          </a>
          <button
            type="button"
            onClick={() => {
              setReferenceCode("");
              setName("");
              setPhone("");
              setEmail("");
              setNotes("");
            }}
            className="inline-flex min-h-[44px] items-center rounded-full border px-5 py-2.5 text-sm font-bold"
            style={{ borderColor: "var(--line-strong)" }}
          >
            {pickText(lang, "Send another enquiry", "మరో విచారణ పంపండి")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="glass-surface grid grid-cols-1 gap-4 rounded-2xl border p-6 sm:grid-cols-2 sm:p-9"
    >
      {turnstileSiteKey && (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      )}

      <div className="sm:col-span-2">
        <h3 className="font-display text-3xl font-medium">
          {pickText(lang, "Booking & print enquiry", "బుకింగ్ & ప్రింట్ విచారణ")}
        </h3>
        <p className="mt-1.5 text-sm" style={{ color: "var(--muted)" }}>
          {pickText(
            lang,
            "Share your event dates, framing specs, or flex banner details. We respond promptly from Malikipuram.",
            "మీ వేడుక తేదీలు, ఫ్రేమింగ్ లేదా ఫ్లెక్స్ బ్యానర్ వివరాలు పంపండి. మలికిపురం స్టూడియో నుంచి త్వరగా స్పందిస్తాము."
          )}
        </p>
      </div>

      {/* Honeypot anti-spam trap */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="enquiry-website">Website</label>
        <input
          id="enquiry-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={website}
          onChange={(e) => setWebsite(e.target.value)}
        />
      </div>

      <div>
        <label htmlFor="enq-name" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
          {pickText(lang, "Your name *", "మీ పేరు *")}
        </label>
        <input
          id="enq-name"
          type="text"
          required
          maxLength={100}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={pickText(lang, "Full name", "పూర్తి పేరు")}
          className={inputClass}
          style={inputStyle}
        />
      </div>

      <div>
        <label htmlFor="enq-phone" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
          {pickText(lang, "Phone / WhatsApp *", "ఫోన్ / WhatsApp *")}
        </label>
        <input
          id="enq-phone"
          type="tel"
          required
          maxLength={25}
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="+91 98XXXXXXXX"
          className={inputClass}
          style={inputStyle}
        />
      </div>

      <div>
        <label htmlFor="enq-email" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
          {pickText(lang, "Email (optional)", "ఇమెయిల్ (ఐచ్ఛికం)")}
        </label>
        <input
          id="enq-email"
          type="email"
          maxLength={120}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="you@example.com"
          className={inputClass}
          style={inputStyle}
        />
      </div>

      <div>
        <label htmlFor="enq-service" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
          {pickText(lang, "Service / product *", "సేవ / ఉత్పత్తి *")}
        </label>
        <StudioSelect
          id="enq-service"
          value={serviceKey}
          onChange={setServiceKey}
          options={serviceOptions.map((opt) => ({
            value: opt.value,
            label: pickText(lang, opt.en, opt.te),
          }))}
        />
      </div>

      <div>
        <label htmlFor="enq-date" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
          {pickText(lang, "Preferred date", "వేడుక తేదీ")}
        </label>
        <StudioDatePicker
          id="enq-date"
          value={eventDate}
          onChange={setEventDate}
          lang={lang}
          placeholder={pickText(lang, "dd-mm-yyyy", "తేదీ ఎంచుకోండి")}
        />
      </div>

      <div>
        <label htmlFor="enq-location" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
          {pickText(lang, "Event town / venue", "ఊరు / వేదిక")}
        </label>
        <input
          id="enq-location"
          type="text"
          maxLength={120}
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          placeholder={pickText(lang, "Malikipuram or venue", "మలికిపురం లేదా వేదిక")}
          className={inputClass}
          style={inputStyle}
        />
      </div>

      <div className="sm:col-span-2">
        <label htmlFor="enq-notes" className="mb-1.5 block text-xs font-bold uppercase tracking-wider">
          {pickText(lang, "Details (size, coverage, timing)", "వివరాలు (సైజు, కవరేజ్, సమయం)")}
        </label>
        <textarea
          id="enq-notes"
          rows={4}
          maxLength={1500}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder={pickText(
            lang,
            "Tell us about your ceremony, frame sizes, lamination, or flex banner dimensions...",
            "మీ వేడుక, ఫోటో ఫ్రేమ్ సైజులు లేదా ఫ్లెక్స్ బ్యానర్ వివరాలు రాయండి..."
          )}
          className={inputClass}
          style={inputStyle}
        />
      </div>

      {turnstileSiteKey && (
        <div
          className="cf-turnstile sm:col-span-2"
          data-sitekey={turnstileSiteKey}
          ref={(el) => {
            if (el && window.turnstile && !el.dataset.rendered) {
              el.dataset.rendered = "1";
              window.turnstile.render(el, {
                sitekey: turnstileSiteKey,
                callback: (token) => setTurnstileToken(token),
              });
            }
          }}
        />
      )}

      {error && (
        <p role="alert" className="sm:col-span-2 text-sm font-semibold" style={{ color: "var(--red)" }}>
          {error}
        </p>
      )}

      <div className="flex flex-wrap items-center gap-3 pt-1 sm:col-span-2">
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5 disabled:opacity-60"
          style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
        >
          <Send className="h-4 w-4" />
          <span>
            {submitting
              ? pickText(lang, "Sending...", "పంపుతున్నాం...")
              : pickText(lang, "Submit enquiry", "విచారణ పంపండి")}
          </span>
        </button>

        <a
          href={`https://wa.me/${waDigits}?text=${encodeURIComponent(waMessage)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[46px] items-center gap-2 rounded-full border px-5 py-3 text-sm font-bold transition hover:border-[var(--accent)]"
          style={{ borderColor: "var(--line-strong)" }}
        >
          <WhatsAppIcon className="h-4 w-4 text-[#25D366]" />
          <span>{pickText(lang, "WhatsApp directly", "నేరుగా WhatsApp")}</span>
        </a>
      </div>
    </form>
  );
}
