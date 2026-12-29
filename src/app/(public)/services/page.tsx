import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { WhatsAppIcon } from "@/components/public/WhatsAppIcon";
import { CtaBanner } from "@/components/public/CtaBanner";
import { PageHero } from "@/components/public/PageHero";
import { Reveal } from "@/components/public/Reveal";
import { SafeImage } from "@/components/public/SafeImage";
import { pickText } from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const [{ lang }, catalog] = await Promise.all([getUiPreferences(), getPublicCatalog()]);
  const waDigits = /^\d{8,15}$/.test(catalog.settings.whatsappNumber)
    ? catalog.settings.whatsappNumber
    : "919441974711";

  return (
    <>
      <PageHero
        lang={lang}
        titleEn="Photography, made personal."
        titleTe="వ్యక్తిగత శ్రద్ధతో ఫోటోగ్రఫీ."
        subtitleEn="Browse our core photography, cinematic video, framing, lamination, and flex printing services."
        subtitleTe="మా ఫోటోగ్రఫీ, సినిమాటిక్ వీడియో, ఫ్రేమింగ్, లామినేషన్ మరియు ఫ్లెక్స్ ప్రింటింగ్ సేవలను చూడండి."
      />

      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {catalog.services.map((s, idx) => {
              const serviceWaHref = `https://wa.me/${waDigits}?text=${encodeURIComponent(
                `Hello ${catalog.settings.studioName}! I would like to enquire about ${s.nameEn}.`
              )}`;
              return (
                <Reveal key={s.id} delayMs={(idx % 3) * 80}>
                  <article className="atelier-card glass-surface group flex h-full flex-col overflow-hidden rounded-2xl border">
                    <div className="relative aspect-[4/3] overflow-hidden" style={{ backgroundColor: "var(--surface-soft)" }}>
                      <SafeImage
                        src={s.imageUrl}
                        samplePhoto={s.samplePhoto}
                        alt={pickText(lang, s.nameEn, s.nameTe)}
                        fill
                        sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="glass-dark tabular-nums absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-bold text-[#fff8ed]">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-3 p-6">
                      <h2 className="font-display text-2xl font-medium">
                        {pickText(lang, s.nameEn, s.nameTe)}
                      </h2>
                      <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                        {pickText(lang, s.descriptionEn, s.descriptionTe)}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
                        <Link
                          href={`/contact?service=${encodeURIComponent(s.slugKey)}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition hover:opacity-90"
                          style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                        >
                          <span>{pickText(lang, "Enquire now", "విచారణ చేయండి")}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <a
                          href={serviceWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition hover:border-[var(--accent)]"
                          style={{ borderColor: "var(--line-strong)" }}
                        >
                          <WhatsAppIcon className="h-3.5 w-3.5 text-[#25D366]" />
                          <span>WhatsApp</span>
                        </a>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <CtaBanner lang={lang} />
    </>
  );
}
