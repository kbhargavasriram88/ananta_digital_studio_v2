import { CtaBanner } from "@/components/public/CtaBanner";
import { PackagesExplorer } from "@/components/public/PackagesExplorer";
import { PageHero } from "@/components/public/PageHero";
import { Reveal } from "@/components/public/Reveal";
import { UpiQrCard } from "@/components/public/UpiQrCard";
import { pickText } from "@/lib/i18n";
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
          <PackagesExplorer packages={packages} settings={settings} lang={lang} />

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
