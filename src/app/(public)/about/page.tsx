import { CtaBanner } from "@/components/public/CtaBanner";
import { PageHero } from "@/components/public/PageHero";
import { Reveal } from "@/components/public/Reveal";
import { SafeImage } from "@/components/public/SafeImage";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function AboutPage() {
  const [{ lang }, catalog] = await Promise.all([getUiPreferences(), getPublicCatalog()]);
  const { settings, testimonials } = catalog;

  const steps = [
    {
      num: "01",
      enTitle: "Tell us your story",
      teTitle: "మీ కథ చెప్పండి",
      enDesc: "Share your event date, venue, or custom framing & flex banner requirements.",
      teDesc: "మీ వేడుక తేదీ, ప్రదేశం లేదా ఫ్రేమ్స్ & ఫ్లెక్స్ బ్యానర్ వివరాలు చెప్పండి.",
    },
    {
      num: "02",
      enTitle: "Plan coverage & finish",
      teTitle: "వివరాలను ప్లాన్ చేయండి",
      enDesc: "We align on photography coverage, film style, print sizes, and transparent pricing.",
      teDesc: "ఫోటోగ్రఫీ కవరేజ్, వీడియో స్టైల్, ప్రింట్ సైజులు మరియు ధరపై స్పష్టంగా చర్చిస్తాం.",
    },
    {
      num: "03",
      enTitle: "Capture & deliver",
      teTitle: "చిత్రీకరణ & డెలివరీ",
      enDesc: "Celebrate stress-free while our team crafts your photographs, albums, frames, and banners.",
      teDesc: "మీ వేడుకను ఆనందించండి; మా బృందం మీ జ్ఞాపకాలను అందంగా సిద్ధం చేస్తుంది.",
    },
  ];

  return (
    <>
      <PageHero
        lang={lang}
        titleEn="About the studio"
        titleTe="మా స్టూడియో గురించి"
        subtitleEn={`17 years of thoughtful photography, cinematic films & print craftsmanship in ${settings.locationEn}.`}
        subtitleTe={`${settings.locationTe} లో 17 సంవత్సరాల శ్రద్ధతో కూడిన ఫోటోగ్రఫీ, సినిమాటిక్ వీడియోలు మరియు ప్రింట్ సేవలు.`}
      />

      <section className="py-14 sm:py-20">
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
                  samplePhoto="studio"
                  alt={pickText(lang, "Studio albums and photography equipment", "స్టూడియో కెమెరా మరియు ఆల్బమ్")}
                  fill
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-cover"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 to-transparent" />
                <div className="glass-dark absolute bottom-4 left-4 right-4 flex items-center justify-between gap-3 rounded-2xl border px-4 py-3">
                  <div className="text-[#fff8ed]">
                    <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-[#e2be79]">
                      {pickText(lang, "Proprietor", "నిర్వాహకులు")}
                    </span>
                    <strong className="font-display text-lg font-medium">Nagaraju</strong>
                  </div>
                  <span className="text-right text-xs text-[#d9c7b4]">
                    {pickText(lang, "Malikipuram · 17+ Yrs", "మలికిపురం · 17+ సం.")}
                  </span>
                </div>
              </div>

              <div>
                <div
                  className="mb-3 flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em]"
                  style={{ color: "var(--accent-strong)" }}
                >
                  <span className="inline-block h-[1px] w-7 bg-current" />
                  <span>{pickText(lang, "Our legacy", "మా ప్రస్థానం")}</span>
                </div>
                <h2 className="font-display text-4xl font-medium sm:text-5xl">
                  {pickText(lang, "Crafted with care. Remembered forever.", "శ్రద్ధతో సృష్టించి, ఎప్పటికీ గుర్తుండేలా.")}
                </h2>
                <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
                  {pickText(
                    lang,
                    "Founded and led by Proprietor Nagaraju in Malikipuram, Anantha Digital Studio has been part of generations of family weddings, milestones, and local celebrations across Andhra Pradesh.",
                    "మలికిపురం లో నాగరాజు గారి ఆధ్వర్యంలో నడుస్తున్న అనంత డిజిటల్ స్టూడియో ఎన్నో కుటుంబాల వివాహాలు, శుభకార్యాలు మరియు ప్రత్యేక వేడుకలకు నమ్మకమైన భాగస్వామిగా ఉంది."
                  )}
                </p>
                <div className="mt-7 grid grid-cols-2 gap-4">
                  <div className="glass-surface rounded-2xl border p-4">
                    <strong className="font-display block text-2xl font-medium" style={{ color: "var(--accent-strong)" }}>
                      Nagaraju
                    </strong>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                      {pickText(lang, "Proprietor · 17+ years", "నిర్వాహకులు · 17+ సంవత్సరాలు")}
                    </span>
                  </div>
                  <div className="glass-surface rounded-2xl border p-4">
                    <strong className="font-display block text-2xl font-medium" style={{ color: "var(--accent-strong)" }}>
                      Malikipuram
                    </strong>
                    <span className="text-xs" style={{ color: "var(--muted)" }}>
                      {pickText(lang, "Andhra Pradesh", "ఆంధ్రప్రదేశ్")}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="border-y py-14 sm:py-20" style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}>
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <div className="mb-10">
              <div
                className="mb-2 flex items-center gap-2.5 text-[11px] font-bold uppercase tracking-[0.16em]"
                style={{ color: "var(--accent-strong)" }}
              >
                <span className="inline-block h-[1px] w-7 bg-current" />
                <span>{pickText(lang, "Our process", "మా విధానం")}</span>
              </div>
              <h2 className="font-display text-4xl font-medium sm:text-5xl">
                {pickText(lang, "From first hello to final frame", "మొదటి పరిచయం నుంచి చివరి ఫ్రేమ్ వరకు")}
              </h2>
            </div>
          </Reveal>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {steps.map((s, idx) => (
              <Reveal key={s.num} delayMs={idx * 80}>
                <article className="atelier-card glass-surface flex h-full flex-col rounded-2xl border p-7">
                  <span
                    className="tabular-nums w-fit rounded-full border px-3 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: "var(--accent-soft)",
                      borderColor: "var(--line-strong)",
                      color: "var(--accent-strong)",
                    }}
                  >
                    {s.num}
                  </span>
                  <h3 className="font-display mt-4 text-2xl font-medium">
                    {pickText(lang, s.enTitle, s.teTitle)}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                    {pickText(lang, s.enDesc, s.teDesc)}
                  </p>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <h2 className="font-display mb-8 text-4xl font-medium">
              {pickText(lang, "Client words", "కస్టమర్ల అభిప్రాయాలు")}
            </h2>
          </Reveal>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            {testimonials.map((t, idx) => (
              <Reveal key={t.id} delayMs={idx * 70}>
                <article className="glass-surface relative flex h-full flex-col overflow-hidden rounded-2xl border p-7">
                  <span
                    aria-hidden="true"
                    className="font-display pointer-events-none absolute right-6 top-3 text-7xl leading-none opacity-15"
                    style={{ color: "var(--accent)" }}
                  >
                    “
                  </span>
                  <div
                    className="w-fit rounded-full border px-3 py-0.5 text-xs tracking-widest"
                    style={{
                      backgroundColor: "var(--surface-soft)",
                      borderColor: "var(--line)",
                      color: "var(--accent)",
                    }}
                  >
                    {"★".repeat(Math.max(1, Math.min(5, t.rating)))}
                  </div>
                  <blockquote className="font-display relative mt-4 text-2xl font-medium leading-snug">
                    {pickText(lang, t.quoteEn, t.quoteTe)}
                  </blockquote>
                  <div className="mt-auto pt-5 text-xs font-bold uppercase tracking-wider" style={{ color: "var(--muted)" }}>
                    — {pickText(lang, t.clientNameEn, t.clientNameTe)}
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      <CtaBanner lang={lang} />
    </>
  );
}
