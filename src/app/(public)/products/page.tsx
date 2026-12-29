import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { CtaBanner } from "@/components/public/CtaBanner";
import { PageHero } from "@/components/public/PageHero";
import { ProductsExplorer } from "@/components/public/ProductsExplorer";
import { Reveal } from "@/components/public/Reveal";
import { SafeImage } from "@/components/public/SafeImage";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const [{ lang }, catalog] = await Promise.all([getUiPreferences(), getPublicCatalog()]);

  return (
    <>
      <PageHero
        lang={lang}
        titleEn="Photo frames, laminations & flex banners."
        titleTe="ఫోటో ఫ్రేమ్స్, లామినేషన్లు & ఫ్లెక్స్ బ్యానర్లు."
        subtitleEn="Custom photo framing, durable laminations, wedding & shop flex banners, layflat albums, and keepsake photo gifts."
        subtitleTe="వివాహ ఆల్బమ్స్, ఫ్రేమింగ్, లామినేషన్, ఫ్లెక్స్ ప్రింటింగ్ మరియు కస్టమ్ ఫోటో గిఫ్ట్స్ అన్నీ ఒకే చోట."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div
            className="glass-surface mb-8 flex items-center gap-3 rounded-2xl border px-4 py-3 text-xs sm:text-sm"
            style={{ color: "var(--muted)" }}
          >
            <span
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full"
              style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
            >
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span>
              {pickText(
                lang,
                "Starting rates shown below vary by exact print size, frame material, and custom finish.",
                "దిగువ చూపిన ప్రారంభ ధరలు ప్రింట్ సైజు, ఫ్రేమ్ మెటీరియల్ మరియు ఫినిష్ ప్రకారం మారుతాయి."
              )}
            </span>
          </div>

          <Reveal>
            <ProductsExplorer products={catalog.products} lang={lang} />
          </Reveal>
        </div>
      </section>

      {/* Flex Banners Feature Highlight */}
      <section className="border-y py-14 sm:py-20" style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}>
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div
                className="relative aspect-[5/4] overflow-hidden rounded-3xl border"
                style={{
                  backgroundColor: "var(--surface-soft)",
                  borderColor: "var(--line)",
                  boxShadow: "var(--shadow-soft)",
                }}
              >
                <SafeImage
                  samplePhoto="flex"
                  alt={pickText(lang, "Wedding welcome flex banner and standee", "వివాహ ఫ్లెక్స్ బ్యానర్ మరియు స్టాండీ")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
              </div>
              <div>
                <div
                  className="glass-pill mb-3 inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--accent-strong)" }}
                >
                  <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                  <span>{pickText(lang, "Flex & custom printing", "ఫ్లెక్స్ & కస్టమ్ ప్రింటింగ్")}</span>
                </div>
                <h2 className="font-display text-4xl font-medium sm:text-5xl">
                  {pickText(lang, "Wedding & shop flex banners.", "వివాహ & షాప్ ఫ్లెక్స్ బ్యానర్లు.")}
                </h2>
                <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
                  {pickText(
                    lang,
                    "From traditional wedding welcome boards and birthday backdrops to commercial star flex signage and roll-up standees, we design and print crisp Telugu & English layouts tailored to your occasion.",
                    "వివాహ స్వాగత బోర్డులు, పుట్టినరోజు ఫ్లెక్స్ బ్యానర్లు, దుకాణాల స్టార్ ఫ్లెక్స్ బోర్డులు మరియు పోర్టబుల్ స్టాండీలను తెలుగు & ఇంగ్లీష్‌లో కస్టమ్ డిజైన్‌తో ప్రింట్ చేస్తాము."
                  )}
                </p>
                <div className="mt-6 grid grid-cols-2 gap-4">
                  <div
                    className="rounded-2xl border p-4"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
                  >
                    <strong className="font-display block text-xl font-medium" style={{ color: "var(--accent-strong)" }}>
                      {pickText(lang, "Telugu & English", "తెలుగు & ఇంగ్లీష్")}
                    </strong>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                      {pickText(lang, "Custom typography & layouts", "కస్టమ్ డిజైన్ & ఫాంట్లు")}
                    </span>
                  </div>
                  <div
                    className="rounded-2xl border p-4"
                    style={{ backgroundColor: "var(--bg)", borderColor: "var(--line)" }}
                  >
                    <strong className="font-display block text-xl font-medium" style={{ color: "var(--accent-strong)" }}>
                      {pickText(lang, "Fast turnaround", "వేగవంతమైన డెలివరీ")}
                    </strong>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                      {pickText(lang, "Events & business signage", "వేడుకలు & బిజినెస్ బ్యానర్లు")}
                    </span>
                  </div>
                </div>
                <Link
                  href="/contact?service=Flex%20banners"
                  className="group mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--on-accent)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  <span>{pickText(lang, "Enquire for flex banners", "ఫ్లెక్స్ బ్యానర్ల కోసం అడగండి")}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBanner lang={lang} />
    </>
  );
}
