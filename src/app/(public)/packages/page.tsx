import { ArrowUpRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { CtaBanner } from "@/components/public/CtaBanner";
import { PageHero } from "@/components/public/PageHero";
import { Reveal } from "@/components/public/Reveal";
import { UpiQrCard } from "@/components/public/UpiQrCard";
import { formatInr, pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function PackagesPage() {
  const [{ lang }, catalog] = await Promise.all([getUiPreferences(), getPublicCatalog()]);
  const { packages, offers, settings } = catalog;

  return (
    <>
      <PageHero
        lang={lang}
        titleEn="Packages & pricing"
        titleTe="ప్యాకేజీలు & ధరలు"
        subtitleEn="Choose the photography or film coverage that suits your occasion. Custom quotes depend on schedule & deliverables."
        subtitleTe="మీ వేడుకకు తగిన కవరేజ్ ఎంచుకోండి. మీ అవసరాలను బట్టి తుది ధర నిర్ణయించబడుతుంది."
      />

      <section className="py-12 sm:py-16">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {packages.map((pkg, idx) => {
              const linesEn = pkg.featuresEn.split("\n").filter(Boolean);
              const linesTe = pkg.featuresTe.split("\n").filter(Boolean);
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
                    <Link
                      href={`/contact?service=${encodeURIComponent(pkg.serviceKey)}&product=${encodeURIComponent(pkg.nameEn)}`}
                      className="group inline-flex min-h-[46px] items-center justify-center gap-2 rounded-full px-5 py-3 text-xs font-bold transition hover:-translate-y-0.5"
                      style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                    >
                      <span>{pickText(lang, "Enquire about package", "ప్యాకేజీ గురించి అడగండి")}</span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </Link>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {offers.length > 0 && (
            <Reveal className="mt-14">
              <div>
                <h2 className="font-display mb-5 text-3xl font-medium">
                  {pickText(lang, "Active studio offers", "ప్రస్తుత ఆఫర్లు")}
                </h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {offers.map((o) => (
                    <article key={o.id} className="atelier-card glass-surface rounded-2xl border p-6">
                      <div className="tabular-nums text-2xl font-bold" style={{ color: "var(--accent-strong)" }}>
                        {o.discountPercent}% {pickText(lang, "OFF", "తగ్గింపు")}
                      </div>
                      <h3 className="font-display mt-2 text-2xl font-medium">
                        {pickText(lang, o.titleEn, o.titleTe)}
                      </h3>
                      <p className="mt-1.5 text-sm" style={{ color: "var(--muted)" }}>
                        {pickText(lang, o.descriptionEn, o.descriptionTe)}
                      </p>
                      {o.couponCode && (
                        <div className="mt-3 text-xs font-semibold">
                          {pickText(lang, "Code:", "కోడ్:")}{" "}
                          <span
                            className="rounded border px-2 py-0.5 font-mono font-bold"
                            style={{ backgroundColor: "var(--surface-soft)", borderColor: "var(--line-strong)" }}
                          >
                            {o.couponCode}
                          </span>
                        </div>
                      )}
                    </article>
                  ))}
                </div>
              </div>
            </Reveal>
          )}

          {settings.upiQrEnabled && (settings.upiQrImageUrl || settings.upiId) && (
            <Reveal className="mt-14">
              <UpiQrCard settings={settings} lang={lang} />
            </Reveal>
          )}
        </div>
      </section>

      <CtaBanner lang={lang} />
    </>
  );
}
