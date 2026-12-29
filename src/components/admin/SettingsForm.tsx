"use client";

import { Download, MapPin, QrCode, Save, ScrollText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CloudinaryUploader } from "@/components/admin/CloudinaryUploader";
import { SafeImage } from "@/components/public/SafeImage";
import type { PublicSettingsDTO } from "@/lib/default-catalog";
import { pickText, type Lang } from "@/lib/i18n";
import { normalizeGoogleMapsEmbedUrl, normalizeImageUrl } from "@/lib/media-security";

function toSettingsPayload(s: PublicSettingsDTO): PublicSettingsDTO {
  return {
    studioName: s.studioName,
    locationEn: s.locationEn,
    locationTe: s.locationTe,
    whatsappNumber: s.whatsappNumber,
    phoneDisplay: s.phoneDisplay,
    email: s.email,
    instagramUrl: s.instagramUrl,
    hoursEn: s.hoursEn,
    hoursTe: s.hoursTe,
    headlineEn: s.headlineEn,
    headlineTe: s.headlineTe,
    upiId: s.upiId,
    upiPayeeName: s.upiPayeeName,
    upiQrImageUrl: s.upiQrImageUrl,
    upiQrEnabled: s.upiQrEnabled,
    googleMapsEmbedUrl: s.googleMapsEmbedUrl,
    googleMapsLinkUrl: s.googleMapsLinkUrl,
    googleMapsEnabled: s.googleMapsEnabled,
    packageRulesEn: s.packageRulesEn,
    packageRulesTe: s.packageRulesTe,
    packageRulesEnabled: s.packageRulesEnabled,
  };
}

export function SettingsForm({
  lang,
  initial,
}: {
  lang: Lang;
  initial: PublicSettingsDTO;
}) {
  const router = useRouter();
  const [form, setForm] = useState<PublicSettingsDTO>(() => toSettingsPayload(initial));
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage("");
    setError("");
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(toSettingsPayload(form)),
      });
      const data = (await res.json()) as { settings?: PublicSettingsDTO; error?: string };
      if (!res.ok) {
        setError(data.error ?? pickText(lang, "Failed to save settings.", "సెట్టింగ్స్ సేవ్ కాలేదు."));
        return;
      }
      if (data.settings) {
        setForm(toSettingsPayload(data.settings));
      }
      setMessage(pickText(lang, "Studio settings saved.", "స్టూడియో సెట్టింగ్స్ సేవ్ అయ్యాయి."));
      router.refresh();
    } catch {
      setError(pickText(lang, "Network error.", "నెట్‌వర్క్ లోపం."));
    } finally {
      setSaving(false);
    }
  }

  const inputCls =
    "min-h-[42px] w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]";
  const inputStyle = { backgroundColor: "var(--bg)", borderColor: "var(--line-strong)" };
  const qrPreview = normalizeImageUrl(form.upiQrImageUrl);
  const mapPreview = normalizeGoogleMapsEmbedUrl(form.googleMapsEmbedUrl);

  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-medium sm:text-4xl">
            {pickText(lang, "Studio settings & UPI QR", "స్టూడియో సెట్టింగ్స్ & UPI QR")}
          </h1>
          <p className="mt-1 text-sm" style={{ color: "var(--muted)" }}>
            {pickText(
              lang,
              "Manage public contact details, bilingual copy, payment QR visibility, and backups.",
              "ప్రజా సంప్రదింపు వివరాలు, రెండు భాషల సమాచారం, UPI QR మరియు బ్యాకప్ నిర్వహించండి."
            )}
          </p>
        </div>

        <a
          href="/api/admin/export"
          className="inline-flex min-h-[44px] items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition hover:border-[var(--accent)]"
          style={{ backgroundColor: "var(--surface)", borderColor: "var(--line-strong)" }}
        >
          <Download className="h-4 w-4" />
          <span>{pickText(lang, "Export JSON backup", "JSON బ్యాకప్ డౌన్‌లోడ్")}</span>
        </a>
      </div>

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-2">
        <section className="glass-surface rounded-2xl border p-6">
          <h2 className="mb-4 text-base font-bold">
            {pickText(lang, "Business details", "బిజినెస్ వివరాలు")}
          </h2>
          <div className="grid gap-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Studio name *</label>
              <input
                required
                value={form.studioName}
                onChange={(e) => setForm((p) => ({ ...p, studioName: e.target.value }))}
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Location (English) *</label>
              <input
                required
                value={form.locationEn}
                onChange={(e) => setForm((p) => ({ ...p, locationEn: e.target.value }))}
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Location (Telugu) *</label>
              <input
                required
                value={form.locationTe}
                onChange={(e) => setForm((p) => ({ ...p, locationTe: e.target.value }))}
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">WhatsApp digits (e.g. 919441974711) *</label>
              <input
                required
                value={form.whatsappNumber}
                onChange={(e) => setForm((p) => ({ ...p, whatsappNumber: e.target.value }))}
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Display phone *</label>
              <input
                required
                value={form.phoneDisplay}
                onChange={(e) => setForm((p) => ({ ...p, phoneDisplay: e.target.value }))}
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Email *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Instagram HTTPS URL</label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) => setForm((p) => ({ ...p, instagramUrl: e.target.value }))}
                className={inputCls}
                style={inputStyle}
              />
            </div>
          </div>
        </section>

        <div className="grid gap-6">
          <section className="glass-surface rounded-2xl border p-6">
            <h2 className="mb-4 text-base font-bold">
              {pickText(lang, "Website copy", "వెబ్‌సైట్ సమాచారం")}
            </h2>
            <div className="grid gap-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Home headline (English) *</label>
                <input
                  required
                  value={form.headlineEn}
                  onChange={(e) => setForm((p) => ({ ...p, headlineEn: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Home headline (Telugu) *</label>
                <input
                  required
                  value={form.headlineTe}
                  onChange={(e) => setForm((p) => ({ ...p, headlineTe: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Hours (English) *</label>
                <input
                  required
                  value={form.hoursEn}
                  onChange={(e) => setForm((p) => ({ ...p, hoursEn: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider">Hours (Telugu) *</label>
                <input
                  required
                  value={form.hoursTe}
                  onChange={(e) => setForm((p) => ({ ...p, hoursTe: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
            </div>
          </section>

          <section className="glass-surface rounded-2xl border p-6">
            <div className="mb-3 flex items-center gap-2 text-sm font-bold">
              <QrCode className="h-4 w-4" style={{ color: "var(--accent-strong)" }} />
              <h2>{pickText(lang, "UPI QR & Payment Setup", "UPI QR & చెల్లింపు సెటప్")}</h2>
            </div>
            <div className="grid gap-3.5">
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider">UPI Payee Name</label>
                <input
                  value={form.upiPayeeName}
                  onChange={(e) => setForm((p) => ({ ...p, upiPayeeName: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider">UPI ID (e.g. ananthastudio@upi)</label>
                <input
                  value={form.upiId}
                  onChange={(e) => setForm((p) => ({ ...p, upiId: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-bold uppercase tracking-wider">UPI QR Image HTTPS URL</label>
                <input
                  type="url"
                  value={form.upiQrImageUrl}
                  onChange={(e) => setForm((p) => ({ ...p, upiQrImageUrl: e.target.value }))}
                  className={inputCls}
                  style={inputStyle}
                />
              </div>
              <CloudinaryUploader
                folder="anantha-studio/upi-qr"
                lang={lang}
                onUploaded={(url) => setForm((p) => ({ ...p, upiQrImageUrl: url }))}
              />
              {qrPreview && (
                <div className="relative h-32 w-32 overflow-hidden rounded border bg-white p-1.5">
                  <SafeImage src={qrPreview} samplePhoto="studio" alt="UPI QR preview" fill sizes="128px" className="object-contain" />
                </div>
              )}
              <label className="flex min-h-[40px] items-center gap-2 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={form.upiQrEnabled}
                  onChange={(e) => setForm((p) => ({ ...p, upiQrEnabled: e.target.checked }))}
                  className="h-4 w-4"
                />
                <span>{pickText(lang, "Show UPI QR on Packages & Contact pages", "ప్యాకేజీలు & సంప్రదింపు పేజీలలో UPI QR చూపండి")}</span>
              </label>
              {form.upiQrEnabled && !qrPreview && !form.upiId.trim() && (
                <p className="text-xs font-medium" style={{ color: "var(--amber)" }}>
                  {pickText(
                    lang,
                    "Upload a UPI QR image or enter a UPI ID so the payment card appears on public pages.",
                    "పబ్లిక్ పేజీలలో కనిపించడానికి UPI QR చిత్రాన్ని అప్‌లోడ్ చేయండి లేదా UPI ID నమోదు చేయండి."
                  )}
                </p>
              )}
            </div>
          </section>
        </div>

        <section className="glass-surface rounded-2xl border p-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold">
            <MapPin className="h-4 w-4" style={{ color: "var(--accent-strong)" }} />
            <h2>{pickText(lang, "Google Maps & Directions", "Google Maps & దిశలు")}</h2>
          </div>
          <p className="mb-4 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
            {pickText(
              lang,
              "In Google Maps, click Share → Embed a map → Copy HTML and paste either the full <iframe> code or the https://www.google.com/maps/embed... URL.",
              "Google Maps లో Share → Embed a map → Copy HTML క్లిక్ చేసి పూర్తి <iframe> కోడ్ లేదా https://www.google.com/maps/embed... లింక్ పేస్ట్ చేయండి."
            )}
          </p>
          <div className="grid gap-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
                Google Maps Embed URL / iframe
              </label>
              <textarea
                rows={3}
                value={form.googleMapsEmbedUrl}
                onChange={(e) => setForm((p) => ({ ...p, googleMapsEmbedUrl: e.target.value }))}
                placeholder="https://www.google.com/maps/embed?pb=..."
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
                Google Maps Directions Link (optional)
              </label>
              <input
                type="url"
                value={form.googleMapsLinkUrl}
                onChange={(e) => setForm((p) => ({ ...p, googleMapsLinkUrl: e.target.value }))}
                placeholder="https://maps.app.goo.gl/..."
                className={inputCls}
                style={inputStyle}
              />
            </div>
            <label className="flex min-h-[40px] items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.googleMapsEnabled}
                onChange={(e) => setForm((p) => ({ ...p, googleMapsEnabled: e.target.checked }))}
                className="h-4 w-4"
              />
              <span>{pickText(lang, "Show embedded Google Map on Contact page", "సంప్రదింపు పేజీలో Google Map చూపండి")}</span>
            </label>
            {form.googleMapsEmbedUrl.trim() && mapPreview === null && (
              <p className="text-xs font-medium" style={{ color: "var(--red)" }}>
                {pickText(
                  lang,
                  "Please paste a valid HTTPS Google Maps embed URL or <iframe> snippet.",
                  "దయచేసి సరైన HTTPS Google Maps embed URL లేదా <iframe> కోడ్ పేస్ట్ చేయండి."
                )}
              </p>
            )}
            {mapPreview && (
              <div className="studio-map-card overflow-hidden rounded-xl border" style={{ borderColor: "var(--line-strong)" }}>
                <iframe
                  src={mapPreview}
                  title="Google Maps preview"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="studio-map-frame h-48 w-full border-0"
                />
              </div>
            )}
          </div>
        </section>

        <section className="glass-surface rounded-2xl border p-6">
          <div className="mb-3 flex items-center gap-2 text-sm font-bold">
            <ScrollText className="h-4 w-4" style={{ color: "var(--accent-strong)" }} />
            <h2>{pickText(lang, "Package Rules & Conditions", "ప్యాకేజీ నియమాలు & షరతులు")}</h2>
          </div>
          <p className="mb-4 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
            {pickText(
              lang,
              "Shown to customers after selecting a package before booking (one rule per line). You can also override rules for individual packages in Admin → Packages.",
              "కస్టమర్లు ప్యాకేజీని ఎంచుకున్న తర్వాత బుకింగ్‌కు ముందు చూపబడతాయి (ఒక్కో లైన్‌లో ఒక నియమం). Admin → Packages లో ప్రత్యేక ప్యాకేజీ నియమాలు కూడా జోడించవచ్చు."
            )}
          </p>
          <div className="grid gap-3.5">
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
                Default rules &amp; conditions (English, one per line)
              </label>
              <textarea
                rows={5}
                value={form.packageRulesEn}
                onChange={(e) => setForm((p) => ({ ...p, packageRulesEn: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                style={inputStyle}
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-bold uppercase tracking-wider">
                Default rules &amp; conditions (Telugu, one per line)
              </label>
              <textarea
                rows={5}
                value={form.packageRulesTe}
                onChange={(e) => setForm((p) => ({ ...p, packageRulesTe: e.target.value }))}
                className="w-full rounded-xl border px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                style={inputStyle}
              />
            </div>
            <label className="flex min-h-[40px] items-center gap-2 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.packageRulesEnabled}
                onChange={(e) => setForm((p) => ({ ...p, packageRulesEnabled: e.target.checked }))}
                className="h-4 w-4"
              />
              <span>
                {pickText(
                  lang,
                  "Require customers to review & accept rules after selecting a package",
                  "ప్యాకేజీ ఎంచుకున్న తర్వాత నియమాలు & షరతుల అంగీకారం తప్పనిసరి చేయండి"
                )}
              </span>
            </label>
          </div>
        </section>

        <div className="flex flex-wrap items-center gap-4 lg:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5"
            style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
          >
            <Save className="h-4 w-4" />
            <span>{saving ? pickText(lang, "Saving...", "సేవ్ అవుతోంది...") : pickText(lang, "Save settings", "సెట్టింగ్స్ సేవ్ చేయండి")}</span>
          </button>
          {message && <span className="text-sm font-semibold" style={{ color: "var(--green)" }}>{message}</span>}
          {error && <span className="text-sm font-semibold" style={{ color: "var(--red)" }}>{error}</span>}
        </div>
      </form>
    </div>
  );
}
