import {
  ArrowUpRight,
  Award,
  Camera,
  Frame,
  MessageCircle,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { CtaBanner } from "@/components/public/CtaBanner";
import { GalleryExplorer } from "@/components/public/GalleryExplorer";
import { Reveal } from "@/components/public/Reveal";
import { SafeImage } from "@/components/public/SafeImage";
import {
  formatInr,
  pickText,
  PRODUCT_CATEGORY_LABELS,
  productServiceKeyForCategory,
} from "@/lib/i18n";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

const CRAFT_PILLS = [
  { en: "Wedding Candid", te: "వెడ్డింగ్ క్యాండిడ్" },
  { en: "4K Cinematic Films", te: "4K సినిమాటిక్ వీడియోలు" },
  { en: "Bridal Portraits", te: "బ్రైడల్ పోర్ట్రెయిట్స్" },
  { en: "Wooden Photo Frames", te: "వుడెన్ ఫోటో ఫ్రేమ్స్" },
  { en: "Sparkle Laminations", te: "స్పార్కిల్ లామినేషన్లు" },
  { en: "Flex & Star Banners", te: "ఫ్లెక్స్ & స్టార్ బ్యానర్లు" },
  { en: "Karizma Albums", te: "కరిష్మా ఆల్బమ్స్" },
] as const;

export default async function HomePage() {
  const [{ lang }, catalog] = await Promise.all([getUiPreferences(), getPublicCatalog()]);
  const { settings, services, products, gallery, testimonials, offers } = catalog;

  const featuredServices = services.slice(0, 3);
  const featuredGallery = gallery.slice(0, 3);
  const featuredProducts = ["frames", "lamination", "flex"]
    .map((cat) => products.find((p) => p.category === cat))
    .filter((x): x is NonNullable<typeof x> => Boolean(x));

  const waDigits = /^\d{8,15}$/.test(settings.whatsappNumber) ? settings.whatsappNumber : "919441974711";
  const makeWaHref = (msg: string) =>
    `https://wa.me/${waDigits}?text=${encodeURIComponent(msg)}`;
  const heroWaHref = makeWaHref(
    `Hello ${settings.studioName}! I would like to enquire about photography, films, frames, or flex banners.`
  );

  const pillars = [
    {
      icon: Camera,
      enTitle: "Personal direction",
      teTitle: "వ్యక్తిగత శ్రద్ధ",
      enDesc: "Every wedding and portrait session is guided calmly by our senior Malikipuram crew.",
      teDesc: "ప్రతి వివాహం మరియు పోర్ట్రెయిట్ షూట్‌ను మా అనుభవజ్ఞులైన బృందం జాగ్రత్తగా నిర్వహిస్తుంది.",
    },
    {
      icon: Frame,
      enTitle: "In-house frames & flex",
      teTitle: "ఇన్-హౌస్ ఫ్రేమ్స్ & ఫ్లెక్స్",
      enDesc: "Custom framing, glossy/matte laminations, and sharp Telugu/English event banners crafted directly.",
      teDesc: "కస్టమ్ ఫ్రేమింగ్, గ్లాసీ/మ్యాట్ లామినేషన్ మరియు తెలుగు/ఇంగ్లీష్ ఫ్లెక్స్ ప్రింటింగ్ నేరుగా స్టూడియోలో.",
    },
    {
      icon: Sparkles,
      enTitle: "Clear package pricing",
      teTitle: "స్పష్టమైన ధరలు",
      enDesc: "Upfront starting rates, transparent deliverables, and direct studio WhatsApp quotes.",
      teDesc: "ముందస్తు ప్రారంభ ధరలు, స్పష్టమైన డెలివరీలు మరియు తక్షణ WhatsApp కొటేషన్.",
    },
  ];

  return (
    <>
      {/* Editorial Multi-Frame Glassy Hero */}
      <section className="relative overflow-x-clip py-8 sm:py-12 lg:py-16">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: "var(--hero-glow)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 top-16 h-72 w-72 rounded-full opacity-35 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--accent-gold) 0%, transparent 72%)" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-16 bottom-12 h-64 w-64 rounded-full opacity-25 blur-3xl"
          style={{ background: "radial-gradient(circle, var(--accent) 0%, transparent 72%)" }}
        />

        <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr] xl:gap-16">
            {/* Left Editorial Column */}
            <div>
              <div
                className="glass-pill inline-flex w-fit items-center gap-2 rounded-full border px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                style={{ color: "var(--accent-strong)" }}
              >
                <span className="h-2 w-2 rounded-full" style={{ backgroundColor: "var(--accent)" }} />
                <span className="tabular-nums">17+</span>
                <span>{pickText(lang, "Years · Malikipuram", "సంవత్సరాలు · మలికిపురం")}</span>
              </div>

              <h1 className="font-display mt-5 text-5xl font-medium leading-[1.04] tracking-tight sm:text-6xl lg:text-[4.5rem] xl:text-[5rem]">
                {pickText(lang, settings.headlineEn, settings.headlineTe)}
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed sm:text-[17px]" style={{ color: "var(--muted)" }}>
                {pickText(
                  lang,
                  "Honest emotions, 4K cinematic wedding films, handcrafted photo frames, laminations, and custom flex banners under one roof.",
                  "మరపురాని వివాహ ఫోటోలు, 4K సినిమాటిక్ వీడియోలు, చెక్క ఫోటో ఫ్రేమ్స్, లామినేషన్లు మరియు కస్టమ్ ఫ్లెక్స్ బ్యానర్లు ఒకే చోట."
                )}
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <Link
                  href="/gallery"
                  className="group inline-flex min-h-[48px] items-center gap-2 rounded-full px-6 py-3 text-sm font-bold transition hover:-translate-y-0.5"
                  style={{
                    backgroundColor: "var(--accent)",
                    color: "var(--on-accent)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  <span>{pickText(lang, "Explore our work", "మా ఫోటోలు చూడండి")}</span>
                  <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
                <a
                  href={heroWaHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass-pill inline-flex min-h-[48px] items-center gap-2 rounded-full border px-6 py-3 text-sm font-bold transition hover:border-[var(--accent)]"
                >
                  <MessageCircle className="h-4 w-4" style={{ color: "var(--accent-strong)" }} />
                  <span>{pickText(lang, "WhatsApp studio", "WhatsApp సంప్రదించండి")}</span>
                </a>
              </div>

              {/* 3-Metric Glassy Credential Row */}
              <div className="mt-9 grid grid-cols-3 gap-3">
                <div className="glass-surface rounded-2xl border px-4 py-3.5">
                  <strong className="font-display tabular-nums block text-2xl font-medium sm:text-3xl" style={{ color: "var(--accent-strong)" }}>
                    17+
                  </strong>
                  <span className="mt-0.5 block text-xs" style={{ color: "var(--muted)" }}>
                    {pickText(lang, "Years legacy", "సంవత్సరాల అనుభవం")}
                  </span>
                </div>
                <div className="glass-surface rounded-2xl border px-4 py-3.5">
                  <strong className="font-display block text-2xl font-medium sm:text-3xl" style={{ color: "var(--accent-strong)" }}>
                    4K
                  </strong>
                  <span className="mt-0.5 block text-xs" style={{ color: "var(--muted)" }}>
                    {pickText(lang, "Cinema & candid", "సినిమా & క్యాండిడ్")}
                  </span>
                </div>
                <div className="glass-surface rounded-2xl border px-4 py-3.5">
                  <strong className="font-display block text-2xl font-medium sm:text-3xl" style={{ color: "var(--accent-strong)" }}>
                    {pickText(lang, "Studio", "స్టూడియో")}
                  </strong>
                  <span className="mt-0.5 block text-xs" style={{ color: "var(--muted)" }}>
                    {pickText(lang, "Frames & flex", "ఫ్రేమ్స్ & ఫ్లెక్స్")}
                  </span>
                </div>
              </div>
            </div>

            {/* Right Asymmetric 3-Photo Bento Collage */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-[1.12fr_0.88fr]">
              <div
                className="group relative min-h-[300px] overflow-hidden rounded-3xl border sm:min-h-[450px] lg:min-h-[520px] xl:min-h-[580px]"
                style={{
                  backgroundColor: "var(--surface-soft)",
                  borderColor: "var(--glass-border)",
                  boxShadow: "var(--shadow-soft)",
                }}
              >
                <SafeImage
                  samplePhoto="wedding"
                  alt={pickText(lang, "South Indian wedding ceremony", "దక్షిణ భారత వివాహ వేడుక")}
                  fill
                  priority
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 55vw, 32vw"
                  className="object-cover transition duration-700 group-hover:scale-[1.03]"
                />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-[#140e09]/80 via-[#140e09]/25 to-transparent" />
                <div className="glass-dark absolute bottom-3.5 left-3.5 right-3.5 flex items-center gap-3 rounded-2xl border px-3.5 py-2.5">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#d4a857]/20 text-[#e2be79]">
                    <Award className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 text-[#fff8ed]">
                    <strong className="block truncate text-xs font-bold tracking-wide">
                      {pickText(lang, "17+ Years Trusted Studio", "17+ సంవత్సరాల నమ్మకమైన స్టూడియో")}
                    </strong>
                    <span className="block truncate text-[11px] text-[#d9c7b4]">
                      {pickText(lang, "Wedding stories · Malikipuram", "వివాహ కథలు · మలికిపురం")}
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 sm:grid-cols-1">
                <div
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border sm:aspect-auto sm:min-h-[224px] xl:min-h-[280px]"
                  style={{
                    backgroundColor: "var(--surface-soft)",
                    borderColor: "var(--glass-border)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  <SafeImage
                    samplePhoto="bridal"
                    alt={pickText(lang, "Telugu bridal portrait", "తెలుగు వధువు పోర్ట్రెయిట్")}
                    fill
                    priority
                    sizes="(max-width: 640px) 48vw, (max-width: 1024px) 40vw, 24vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/65 to-transparent" />
                  <span className="glass-dark absolute bottom-2.5 left-2.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide text-[#fff8ed]">
                    {pickText(lang, "Bridal Portraits", "బ్రైడల్ పోర్ట్రెయిట్స్")}
                  </span>
                </div>

                <Link
                  href="/products"
                  className="group relative aspect-[4/3] overflow-hidden rounded-2xl border sm:aspect-auto sm:min-h-[224px] xl:min-h-[280px]"
                  style={{
                    backgroundColor: "var(--surface-soft)",
                    borderColor: "var(--glass-border)",
                    boxShadow: "var(--shadow-card)",
                  }}
                >
                  <SafeImage
                    samplePhoto="frames"
                    alt={pickText(lang, "Handcrafted photo frames and studio prints", "ఫోటో ఫ్రేమ్స్ మరియు స్టూడియో ప్రింట్స్")}
                    fill
                    priority
                    sizes="(max-width: 640px) 48vw, (max-width: 1024px) 40vw, 24vw"
                    className="object-cover transition duration-700 group-hover:scale-[1.04]"
                  />
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/70 to-transparent" />
                  <div className="glass-dark absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide text-[#fff8ed]">
                    <span className="truncate">{pickText(lang, "Frames & Flex", "ఫ్రేమ్స్ & ఫ్లెక్స్")}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Full-Bleed Craft Specialties Glassy Marquee Strip */}
        <div
          className="relative mt-12 w-full border-y py-5"
          style={{ borderColor: "var(--line)" }}
        >
          <div className="flex w-full items-center gap-4">
            <div className="craft-marquee min-w-0 flex-1">
              <div className="craft-marquee-track">
                <div className="flex shrink-0 items-center gap-2.5 pr-2.5">
                  {CRAFT_PILLS.map((pill) => (
                    <span
                      key={pill.en}
                      className="glass-pill shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      {pickText(lang, pill.en, pill.te)}
                    </span>
                  ))}
                </div>
                <div
                  aria-hidden="true"
                  className="craft-marquee-dup flex shrink-0 items-center gap-2.5 pr-2.5"
                >
                  {CRAFT_PILLS.map((pill) => (
                    <span
                      key={`dup-${pill.en}`}
                      className="glass-pill shrink-0 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-medium"
                      style={{ color: "var(--muted)" }}
                    >
                      {pickText(lang, pill.en, pill.te)}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href="/about"
              className="glass-pill group mr-4 inline-flex min-h-[38px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-bold transition hover:-translate-y-0.5 hover:border-[var(--accent)] sm:mr-6 lg:mr-10 xl:mr-14"
              style={{ color: "var(--accent-strong)" }}
            >
              <span>{pickText(lang, "Meet the studio", "స్టూడియో గురించి")}</span>
              <span className="grid h-6 w-6 place-items-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent-strong)] transition-colors group-hover:border-[var(--accent)] group-hover:bg-[var(--accent)] group-hover:text-[var(--on-accent)]">
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" strokeWidth={2.5} />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* 01 · Featured Services */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div
                  className="glass-pill mb-3 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--accent-strong)" }}
                >
                  <span
                    className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                  >
                    01
                  </span>
                  <span>{pickText(lang, "Our services", "మా సేవలు")}</span>
                </div>
                <h2 className="font-display text-4xl font-medium sm:text-5xl">
                  {pickText(lang, "Every occasion, a story.", "ప్రతి వేడుక ఒక కథ.")}
                </h2>
              </div>
              <Link
                href="/services"
                className="glass-pill group inline-flex w-fit items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition hover:border-[var(--accent)]"
                style={{ color: "var(--accent-strong)" }}
              >
                <span>{pickText(lang, "View all services", "అన్ని సేవలు చూడండి")}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredServices.map((s, idx) => (
              <Reveal key={s.id} delayMs={idx * 90}>
                <article className="atelier-card glass-surface group flex h-full flex-col overflow-hidden rounded-2xl border">
                  <div className="relative aspect-[4/3] overflow-hidden" style={{ backgroundColor: "var(--surface-soft)" }}>
                    <SafeImage
                      src={s.imageUrl}
                      samplePhoto={s.samplePhoto}
                      alt={pickText(lang, s.nameEn, s.nameTe)}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition duration-500 group-hover:scale-[1.04]"
                    />
                    <span className="glass-dark tabular-nums absolute left-3 top-3 rounded-full border px-2.5 py-0.5 text-[11px] font-bold text-[#fff8ed]">
                      0{idx + 1}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-6">
                    <h3 className="font-display text-2xl font-medium">
                      {pickText(lang, s.nameEn, s.nameTe)}
                    </h3>
                    <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                      {pickText(lang, s.descriptionEn, s.descriptionTe)}
                    </p>
                    <Link
                      href={`/contact?service=${encodeURIComponent(s.slugKey)}`}
                      className="glass-pill group/link mt-auto inline-flex min-h-[40px] w-fit items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold transition hover:-translate-y-0.5 hover:border-[var(--accent)]"
                      style={{ color: "var(--accent-strong)" }}
                    >
                      <span>{pickText(lang, "Enquire now", "విచారణ చేయండి")}</span>
                      <span className="grid h-6 w-6 place-items-center rounded-full border border-[var(--accent)]/35 bg-[var(--accent-soft)] text-[var(--accent-strong)] transition-colors group-hover/link:border-[var(--accent)] group-hover/link:bg-[var(--accent)] group-hover/link:text-[var(--on-accent)]">
                        <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-0.5 group-hover/link:translate-x-0.5" strokeWidth={2.5} />
                      </span>
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 02 · Behind the Lens Story */}
      <section
        className="border-y py-14 sm:py-20"
        style={{ backgroundColor: "color-mix(in srgb, var(--surface-soft) 55%, transparent)", borderColor: "var(--line)" }}
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
              <div
                className="relative aspect-[5/4] overflow-hidden rounded-3xl border"
                style={{
                  backgroundColor: "var(--surface-soft)",
                  borderColor: "var(--glass-border)",
                  boxShadow: "var(--shadow-soft)",
                }}
              >
                <SafeImage
                  samplePhoto="studio"
                  alt={pickText(lang, "Anantha Digital Studio camera and album desk", "అనంత డిజిటల్ స్టూడియో")}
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
                    {pickText(lang, "Malikipuram · Est. 2009", "మలికిపురం")}
                  </span>
                </div>
              </div>

              <div>
                <div
                  className="glass-pill mb-3 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--accent-strong)" }}
                >
                  <span
                    className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                  >
                    02
                  </span>
                  <span>{pickText(lang, "Behind the lens", "కెమెరా వెనుక")}</span>
                </div>
                <h2 className="font-display text-4xl font-medium sm:text-5xl">
                  {pickText(lang, "More than a photograph.", "ఒక ఫోటో కంటే ఎక్కువ.")}
                </h2>
                <p className="mt-4 text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
                  {pickText(
                    lang,
                    "Led by proprietor Nagaraju with 17 years of trusted craft in Malikipuram, we combine personal storytelling with precision photo framing, laminations, and flex printing.",
                    "మలికిపురం లో నాగరాజు గారి 17 సంవత్సరాల అనుభవంతో, మీ వేడుకల కథలను అందంగా బంధించడమే కాకుండా ఫ్రేమింగ్, లామినేషన్ మరియు ఫ్లెక్స్ ప్రింటింగ్ సేవలను అందిస్తున్నాము."
                  )}
                </p>

                <div className="mt-6 grid gap-3.5">
                  {pillars.map((pillar) => {
                    const Icon = pillar.icon;
                    return (
                      <div key={pillar.enTitle} className="glass-surface flex items-start gap-3.5 rounded-2xl border p-4">
                        <span
                          className="grid h-9 w-9 shrink-0 place-items-center rounded-xl"
                          style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <strong className="block text-sm font-bold">
                            {pickText(lang, pillar.enTitle, pillar.teTitle)}
                          </strong>
                          <p className="mt-0.5 text-xs leading-relaxed" style={{ color: "var(--muted)" }}>
                            {pickText(lang, pillar.enDesc, pillar.teDesc)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <Link
                  href="/about"
                  className="glass-pill group mt-6 inline-flex min-h-[44px] items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition hover:border-[var(--accent)]"
                >
                  <span>{pickText(lang, "Read our full story", "మా పూర్తి కథ చదవండి")}</span>
                  <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 03 · Gallery Preview */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div
                  className="glass-pill mb-3 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--accent-strong)" }}
                >
                  <span
                    className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                  >
                    03
                  </span>
                  <span>{pickText(lang, "Gallery", "గ్యాలరీ")}</span>
                </div>
                <h2 className="font-display text-4xl font-medium sm:text-5xl">
                  {pickText(lang, "A glimpse of our work", "మా పనికి చిన్న పరిచయం")}
                </h2>
              </div>
              <Link
                href="/gallery"
                className="glass-pill group inline-flex w-fit items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition hover:border-[var(--accent)]"
                style={{ color: "var(--accent-strong)" }}
              >
                <span>{pickText(lang, "View full gallery", "పూర్తి గ్యాలరీ చూడండి")}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <Reveal delayMs={80}>
            <GalleryExplorer items={featuredGallery} lang={lang} showFilters={false} />
          </Reveal>
        </div>
      </section>

      {/* 04 · Products, Frames & Flex Spotlight */}
      <section
        className="border-y py-14 sm:py-20"
        style={{ backgroundColor: "color-mix(in srgb, var(--surface-soft) 55%, transparent)", borderColor: "var(--line)" }}
      >
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div
                  className="glass-pill mb-3 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--accent-strong)" }}
                >
                  <span
                    className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                  >
                    04
                  </span>
                  <span>{pickText(lang, "Prints & framing", "ప్రింట్స్ & ఫ్రేమింగ్")}</span>
                </div>
                <h2 className="font-display text-4xl font-medium sm:text-5xl">
                  {pickText(lang, "Frames, lamination & flex banners", "ఫోటో ఫ్రేమ్స్, లామినేషన్ & ఫ్లెక్స్")}
                </h2>
              </div>
              <Link
                href="/products"
                className="glass-pill group inline-flex w-fit items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold transition hover:border-[var(--accent)]"
                style={{ color: "var(--accent-strong)" }}
              >
                <span>{pickText(lang, "View all products", "అన్ని ఉత్పత్తులు చూడండి")}</span>
                <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {featuredProducts.map((p, idx) => {
              const catPair = PRODUCT_CATEGORY_LABELS[p.category] ?? ["Products", "ఉత్పత్తులు"];
              const serviceKey = productServiceKeyForCategory(p.category);
              const priceLabel = formatInr(p.priceInr);
              const productWaHref = makeWaHref(
                `Hello ${settings.studioName}! I would like to order or enquire about: ${p.nameEn}.`
              );
              return (
                <Reveal key={p.id} delayMs={idx * 90}>
                  <article className="atelier-card glass-surface group flex h-full flex-col overflow-hidden rounded-2xl border">
                    <div className="relative aspect-[4/3] overflow-hidden" style={{ backgroundColor: "var(--surface-soft)" }}>
                      <SafeImage
                        src={p.imageUrl}
                        samplePhoto={p.samplePhoto}
                        alt={pickText(lang, p.nameEn, p.nameTe)}
                        fill
                        sizes="(max-width: 768px) 100vw, 33vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                      <span className="glass-dark tabular-nums absolute right-3 top-3 rounded-full border px-3 py-1 text-xs font-bold text-[#fff8ed]">
                        {lang === "te" ? `${priceLabel} నుండి` : `From ${priceLabel}`}
                      </span>
                    </div>
                    <div className="flex flex-1 flex-col gap-2.5 p-6">
                      <span
                        className="text-[11px] font-bold uppercase tracking-[0.12em]"
                        style={{ color: "var(--accent-strong)" }}
                      >
                        {pickText(lang, catPair[0], catPair[1])}
                      </span>
                      <h3 className="font-display text-2xl font-medium">
                        {pickText(lang, p.nameEn, p.nameTe)}
                      </h3>
                      {(p.sizesEn || p.sizesTe) && (
                        <div
                          className="glass-pill w-fit rounded-md border px-2.5 py-0.5 text-[11px] font-semibold tabular-nums"
                          style={{ color: "var(--muted)" }}
                        >
                          {pickText(lang, p.sizesEn, p.sizesTe)}
                        </div>
                      )}
                      <p className="text-sm leading-relaxed" style={{ color: "var(--muted)" }}>
                        {pickText(lang, p.descriptionEn, p.descriptionTe)}
                      </p>
                      <div className="mt-auto flex flex-wrap items-center gap-3 pt-2">
                        <Link
                          href={`/contact?service=${encodeURIComponent(serviceKey)}&product=${encodeURIComponent(p.nameEn)}`}
                          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition hover:opacity-90"
                          style={{ backgroundColor: "var(--accent)", color: "var(--on-accent)" }}
                        >
                          <span>{pickText(lang, "Enquire now", "విచారణ చేయండి")}</span>
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                        <a
                          href={productWaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="glass-pill inline-flex min-h-[38px] items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition hover:border-[var(--accent)]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" style={{ color: "var(--accent-strong)" }} />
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

      {/* 05 · Testimonials */}
      <section className="py-14 sm:py-20">
        <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
          <Reveal>
            <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <div
                  className="glass-pill mb-3 inline-flex w-fit items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em]"
                  style={{ color: "var(--accent-strong)" }}
                >
                  <span
                    className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[10px] font-bold"
                    style={{ backgroundColor: "var(--accent-soft)", color: "var(--accent-strong)" }}
                  >
                    05
                  </span>
                  <span>{pickText(lang, "Testimonials", "అభిప్రాయాలు")}</span>
                </div>
                <h2 className="font-display text-4xl font-medium sm:text-5xl">
                  {pickText(lang, "Trusted by families", "కుటుంబాల నమ్మకం")}
                </h2>
              </div>
              <div
                className="glass-pill inline-flex w-fit items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-bold"
                style={{ color: "var(--ink)" }}
              >
                <span className="tracking-wider" style={{ color: "#d99a26" }}>★★★★★</span>
                <span className="tabular-nums" style={{ color: "var(--accent-strong)" }}>5.0</span>
                <span style={{ color: "var(--muted)" }}>
                  {pickText(lang, "· 17+ Years Trusted", "· 17+ ఏళ్ల నమ్మకం")}
                </span>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {testimonials.slice(0, 4).map((t, idx) => {
              const clientName = pickText(lang, t.clientNameEn, t.clientNameTe);
              const initial = clientName.trim().charAt(0).toUpperCase() || "A";
              const stars = Math.max(1, Math.min(5, t.rating));
              return (
                <Reveal key={t.id} delayMs={idx * 70}>
                  <article className="atelier-card glass-surface group relative flex h-full flex-col overflow-hidden rounded-3xl border p-7 sm:p-9">
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[2px]"
                      style={{
                        background:
                          "linear-gradient(90deg, transparent 0%, var(--accent-gold) 45%, var(--accent) 70%, transparent 100%)",
                      }}
                    />
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-20 blur-3xl transition-opacity duration-300 group-hover:opacity-35"
                      style={{ background: "radial-gradient(circle, var(--accent-gold) 0%, transparent 70%)" }}
                    />
                    <span
                      aria-hidden="true"
                      className="font-display pointer-events-none absolute right-7 top-4 text-8xl leading-none opacity-15 transition-transform duration-300 group-hover:scale-110"
                      style={{ color: "var(--accent-gold)" }}
                    >
                      “
                    </span>

                    <div className="relative flex items-center gap-2">
                      <div
                        className="inline-flex w-fit items-center gap-1.5 rounded-full border px-3.5 py-1 text-xs"
                        style={{
                          backgroundColor: "var(--accent-soft)",
                          borderColor: "color-mix(in srgb, var(--accent) 30%, transparent)",
                        }}
                      >
                        <span className="tracking-widest" style={{ color: "#d99a26" }}>
                          {"★".repeat(stars)}
                        </span>
                        <span className="tabular-nums font-bold" style={{ color: "var(--accent-strong)" }}>
                          {stars}.0
                        </span>
                      </div>
                    </div>

                    <blockquote className="font-display relative mt-5 text-2xl font-medium leading-[1.35] sm:text-[1.65rem]">
                      {pickText(lang, t.quoteEn, t.quoteTe)}
                    </blockquote>

                    <div
                      className="relative mt-auto flex items-center gap-3.5 border-t pt-5"
                      style={{ borderColor: "var(--line)" }}
                    >
                      <span
                        className="font-display grid h-11 w-11 shrink-0 place-items-center rounded-full border text-lg font-semibold"
                        style={{
                          backgroundColor: "var(--accent-soft)",
                          borderColor: "var(--accent)",
                          color: "var(--accent-strong)",
                          boxShadow: "0 0 14px color-mix(in srgb, var(--accent-gold) 28%, transparent)",
                        }}
                      >
                        {initial}
                      </span>
                      <div className="min-w-0">
                        <strong className="block truncate text-sm font-bold tracking-wide">
                          {clientName}
                        </strong>
                        <span className="block text-[11px] font-medium uppercase tracking-[0.12em]" style={{ color: "var(--muted)" }}>
                          {pickText(lang, "Verified studio client", "నిర్ధారిత స్టూడియో కస్టమర్")}
                        </span>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Active Offers */}
      {offers.length > 0 && (
        <section
          className="border-t py-12"
          style={{ backgroundColor: "color-mix(in srgb, var(--surface-soft) 55%, transparent)", borderColor: "var(--line)" }}
        >
          <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
            <Reveal>
              <h2 className="font-display text-3xl font-medium">
                {pickText(lang, "Special studio offers", "ప్రత్యేక ఆఫర్లు")}
              </h2>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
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
                          className="glass-pill rounded border px-2 py-0.5 font-mono font-bold"
                        >
                          {o.couponCode}
                        </span>
                      </div>
                    )}
                  </article>
                ))}
              </div>
            </Reveal>
          </div>
        </section>
      )}

      <CtaBanner lang={lang} />
    </>
  );
}
