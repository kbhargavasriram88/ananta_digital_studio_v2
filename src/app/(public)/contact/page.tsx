import { ArrowUpRight, Clock, Instagram, Mail, MapPin, Phone } from "lucide-react";
import { Suspense } from "react";
import { EnquiryForm } from "@/components/public/EnquiryForm";
import { PageHero } from "@/components/public/PageHero";
import { Reveal } from "@/components/public/Reveal";
import { UpiQrCard } from "@/components/public/UpiQrCard";
import { EnquiryFormSkeleton } from "@/components/ui/Skeletons";
import { pickText } from "@/lib/i18n";
import { normalizeGoogleMapsEmbedUrl, safeHttpsLink } from "@/lib/media-security";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function ContactPage() {
  const [{ lang }, catalog] = await Promise.all([getUiPreferences(), getPublicCatalog()]);
  const { settings, services } = catalog;
  const instaUrl = safeHttpsLink(settings.instagramUrl);
  const mapEmbedUrl = settings.googleMapsEnabled
    ? normalizeGoogleMapsEmbedUrl(settings.googleMapsEmbedUrl)
    : null;
  const mapLinkUrl = safeHttpsLink(settings.googleMapsLinkUrl);

  const faqs = [
    {
      qEn: "How do I book a shoot or custom print order?",
      qTe: "షూట్ లేదా కస్టమ్ ప్రింట్ ఆర్డర్ ఎలా బుక్ చేయాలి?",
      aEn: "Submit the enquiry form or message us on WhatsApp (+91 9441974711). We confirm date availability, dimensions, and share a quote.",
      aTe: "విచారణ ఫారం పంపండి లేదా WhatsApp (+91 9441974711) లో సంప్రదించండి. తేదీ అందుబాటు మరియు ధరను నిర్ధారిస్తాము.",
    },
    {
      qEn: "Do you design custom Telugu & English flex banners?",
      qTe: "తెలుగు & ఇంగ్లీష్‌లో కస్టమ్ ఫ్లెక్స్ బ్యానర్లు డిజైన్ చేస్తారా?",
      aEn: "Yes. We design and print wedding welcome flex boards, birthday banners, shop star flex, and standees in custom sizes.",
      aTe: "అవును. వివాహ స్వాగత బోర్డులు, పుట్టినరోజు బ్యానర్లు, షాప్ స్టార్ ఫ్లెక్స్ మరియు స్టాండీలను కస్టమ్ సైజుల్లో డిజైన్ చేసి ప్రింట్ చేస్తాము.",
    },
    {
      qEn: "What frame and lamination sizes are available?",
      qTe: "ఏ ఏ సైజుల్లో ఫోటో ఫ్రేమ్స్ మరియు లామినేషన్లు లభిస్తాయి?",
      aEn: "Standard sizes from A4, 8×12, 10×15, 12×18, 16×24 up to 20×30 inches in wooden, glass, acrylic, glossy, matte, and sparkle finishes.",
      aTe: "A4, 8×12, 10×15, 12×18, 16×24 నుంచి 20×30 అంగుళాల వరకు చెక్క, గ్లాస్, అక్రిలిక్ ఫ్రేమ్స్ మరియు గ్లాసీ, మ్యాట్, స్పార్కిల్ లామినేషన్లు లభిస్తాయి.",
    },
  ];

  return (
    <>
      <PageHero
        lang={lang}
        titleEn="Let’s plan your shoot."
        titleTe="మీ షూట్‌ను ప్లాన్ చేద్దాం."
        subtitleEn="Reach out for wedding photography, cinematic films, photo frames, laminations, and flex banners."
        subtitleTe="వివాహ ఫోటోగ్రఫీ, సినిమాటిక్ వీడియోలు, ఫోటో ఫ్రేమ్స్, లామినేషన్లు మరియు ఫ్లెక్స్ బ్యానర్ల కోసం సంప్రదించండి."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid items-start gap-8 lg:grid-cols-[0.82fr_1.18fr]">
            <Reveal>
              <aside className="glass-surface rounded-2xl border p-7">
                <h2 className="font-display text-3xl font-medium">
                  {pickText(lang, "Get in touch", "సంప్రదించండి")}
                </h2>

                <div className="mt-5 grid gap-3.5 text-sm">
                  <div className="flex items-start gap-3 rounded-xl border p-3.5" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}>
                      <MapPin className="h-4 w-4" />
                    </span>
                    <div>
                      <strong className="block text-[11px] uppercase tracking-wider">
                        {pickText(lang, "Studio address", "స్టూడియో చిరునామా")}
                      </strong>
                      <p className="mt-0.5 text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
                        {pickText(lang, settings.locationEn, settings.locationTe)}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border p-3.5" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}>
                      <Phone className="h-4 w-4" />
                    </span>
                    <div>
                      <strong className="block text-[11px] uppercase tracking-wider">
                        {pickText(lang, "Phone & WhatsApp", "ఫోన్ & WhatsApp")}
                      </strong>
                      <a
                        href={`tel:${settings.phoneDisplay.replace(/\s+/g, "")}`}
                        className="mt-0.5 inline-block font-semibold"
                        style={{ color: "var(--accent-strong)" }}
                      >
                        {settings.phoneDisplay}
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 rounded-xl border p-3.5" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}>
                      <Mail className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <strong className="block text-[11px] uppercase tracking-wider">
                        {pickText(lang, "Email", "ఇమెయిల్")}
                      </strong>
                      <a
                        href={`mailto:${settings.email}`}
                        className="mt-0.5 inline-block break-all font-semibold"
                        style={{ color: "var(--accent-strong)" }}
                      >
                        {settings.email}
                      </a>
                    </div>
                  </div>

                  {instaUrl && (
                    <div className="flex items-start gap-3 rounded-xl border p-3.5" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}>
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}>
                        <Instagram className="h-4 w-4" />
                      </span>
                      <div>
                        <strong className="block text-[11px] uppercase tracking-wider">Instagram</strong>
                        <a
                          href={instaUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="mt-0.5 inline-block font-semibold"
                          style={{ color: "var(--accent-strong)" }}
                        >
                          @anantha_digitalstudio ↗
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="flex items-start gap-3 rounded-xl border p-3.5" style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}>
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg" style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}>
                      <Clock className="h-4 w-4" />
                    </span>
                    <div>
                      <strong className="block text-[11px] uppercase tracking-wider">
                        {pickText(lang, "Availability", "అందుబాటు")}
                      </strong>
                      <p className="mt-0.5 text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
                        {pickText(lang, settings.hoursEn, settings.hoursTe)}
                      </p>
                    </div>
                  </div>
                </div>
              </aside>
            </Reveal>

            <Reveal delayMs={80}>
              <Suspense fallback={<EnquiryFormSkeleton />}>
                <EnquiryForm services={services} settings={settings} lang={lang} />
              </Suspense>
            </Reveal>
          </div>

          {mapEmbedUrl && (
            <Reveal className="mt-10">
              <section className="studio-map-card glass-surface relative overflow-hidden rounded-3xl border">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full opacity-25 blur-3xl"
                  style={{ background: "radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)" }}
                />
                <div
                  className="relative flex flex-wrap items-center justify-between gap-4 border-b px-6 py-5 sm:px-8"
                  style={{ borderColor: "var(--line)" }}
                >
                  <div className="flex items-start gap-3.5">
                    <span
                      className="studio-pin-glow grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
                      style={{
                        backgroundColor: "var(--accent-soft)",
                        borderColor: "var(--accent)",
                        color: "var(--accent-strong)",
                      }}
                    >
                      <MapPin className="h-5 w-5" />
                    </span>
                    <div>
                      <h2 className="font-display text-2xl font-medium sm:text-3xl">
                        {pickText(lang, "Find our studio", "మా స్టూడియోను కనుగొనండి")}
                      </h2>
                      <p className="mt-1 text-xs sm:text-sm" style={{ color: "var(--muted)" }}>
                        {pickText(
                          lang,
                          "Anantha Digital Studio, Opposite SKFC · Malikipuram",
                          "అనంత డిజిటల్ స్టూడియో, SKFC ఎదురుగా · మలికిపురం"
                        )}
                      </p>
                    </div>
                  </div>
                  {mapLinkUrl && (
                    <a
                      href={mapLinkUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="glass-pill inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                    >
                      <span>{pickText(lang, "Open in Google Maps", "Google Maps లో తెరవండి")}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
                <div className="relative h-[340px] w-full overflow-hidden sm:h-[420px]" style={{ backgroundColor: "var(--surface-soft)" }}>
                  <iframe
                    src={mapEmbedUrl}
                    title={pickText(lang, `${settings.studioName} on Google Maps`, `${settings.studioName} Google Maps`)}
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    allowFullScreen
                    className="studio-map-frame h-full w-full border-0"
                  />
                </div>
              </section>
            </Reveal>
          )}

          {settings.upiQrEnabled && (settings.upiQrImageUrl || settings.upiId) && (
            <Reveal className="mt-10">
              <UpiQrCard settings={settings} lang={lang} />
            </Reveal>
          )}
        </div>
      </section>

      <section className="border-t py-14" style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}>
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <Reveal>
            <h2 className="font-display mb-6 text-4xl font-medium">
              {pickText(lang, "Frequently asked questions", "తరచుగా అడిగే ప్రశ్నలు")}
            </h2>
            <div className="grid gap-3.5">
              {faqs.map((item, idx) => (
                <details key={idx} className="glass-surface rounded-2xl border p-5">
                  <summary className="cursor-pointer text-sm font-bold sm:text-base">
                    {pickText(lang, item.qEn, item.qTe)}
                  </summary>
                  <p className="mt-2.5 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    {pickText(lang, item.aEn, item.aTe)}
                  </p>
                </details>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
