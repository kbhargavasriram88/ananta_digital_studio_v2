import Link from "next/link";
import type { PublicSettingsDTO } from "@/lib/default-catalog";
import { pickText, type Lang } from "@/lib/i18n";
import { safeHttpsLink } from "@/lib/media-security";

export function SiteFooter({
  settings,
  lang,
}: {
  settings: PublicSettingsDTO;
  lang: Lang;
}) {
  const instaUrl = safeHttpsLink(settings.instagramUrl);
  const waDigits = /^\d{8,15}$/.test(settings.whatsappNumber) ? settings.whatsappNumber : "";
  const waHref = waDigits
    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(
        `Hello ${settings.studioName}! I would like to enquire about your photography & studio services.`
      )}`
    : "/contact";

  return (
    <footer
      className="border-t pt-12 pb-24 sm:pb-20"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
    >
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="grid gap-10 md:grid-cols-[1.4fr_0.7fr_0.9fr]">
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <span
                className="font-display grid h-10 w-10 -rotate-6 place-items-center rounded-full border text-2xl italic"
                style={{ borderColor: "var(--accent)", color: "var(--accent)" }}
              >
                A
              </span>
              <span>
                <span className="font-display brand-wordmark block text-2xl font-semibold leading-none">
                  ANANTHA
                </span>
                <span
                  className="mt-1 block text-[9px] uppercase tracking-[0.24em]"
                  style={{ color: "var(--muted)" }}
                >
                  Digital Studio
                </span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm" style={{ color: "var(--muted)" }}>
              {pickText(
                lang,
                "17 years of wedding photography, cinematic films, custom photo frames, laminations & flex printing in Malikipuram, Andhra Pradesh.",
                "ఆంధ్రప్రదేశ్ మలికిపురం లో 17 సంవత్సరాల వివాహ ఫోటోగ్రఫీ, సినిమాటిక్ వీడియోలు, ఫోటో ఫ్రేమ్స్, లామినేషన్లు & ఫ్లెక్స్ ప్రింటింగ్ సేవలు."
              )}
            </p>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest">
              {pickText(lang, "Explore", "విభాగాలు")}
            </h3>
            <ul className="mt-4 grid gap-2 text-sm" style={{ color: "var(--muted)" }}>
              <li>
                <Link href="/about" className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]">
                  {pickText(lang, "About", "మా గురించి")}
                </Link>
              </li>
              <li>
                <Link href="/services" className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]">
                  {pickText(lang, "Services", "సేవలు")}
                </Link>
              </li>
              <li>
                <Link href="/products" className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]">
                  {pickText(lang, "Products", "ఉత్పత్తులు")}
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]">
                  {pickText(lang, "Gallery", "గ్యాలరీ")}
                </Link>
              </li>
              <li>
                <Link href="/packages" className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]">
                  {pickText(lang, "Packages", "ప్యాకేజీలు")}
                </Link>
              </li>
              <li>
                <Link href="/contact" className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]">
                  {pickText(lang, "Contact", "సంప్రదించండి")}
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest">
              {pickText(lang, "Connect", "సంప్రదించండి")}
            </h3>
            <div className="mt-4 grid gap-2.5 text-sm" style={{ color: "var(--muted)" }}>
              {instaUrl && (
                <a
                  href={instaUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]"
                >
                  Instagram (@anantha_digitalstudio) ↗
                </a>
              )}
              <a
                href={waHref}
                target={waDigits ? "_blank" : undefined}
                rel={waDigits ? "noopener noreferrer" : undefined}
                className="inline-flex min-h-[36px] items-center hover:text-[var(--accent-strong)]"
              >
                {pickText(lang, "WhatsApp", "WhatsApp")}: {settings.phoneDisplay}
              </a>
              <a
                href={`mailto:${settings.email}`}
                className="inline-flex min-h-[36px] items-center break-all hover:text-[var(--accent-strong)]"
              >
                {settings.email}
              </a>
              <span>{pickText(lang, settings.locationEn, settings.locationTe)}</span>
            </div>
          </div>
        </div>

        <div
          className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t pt-6 text-xs"
          style={{ borderColor: "var(--line)", color: "var(--muted)" }}
        >
          <span>© {new Date().getFullYear()} {settings.studioName}</span>
          <span>
            {pickText(
              lang,
              "Proprietor: Nagaraju · Malikipuram, Andhra Pradesh",
              "నిర్వాహకులు: నాగరాజు · మలికిపురం, ఆంధ్రప్రదేశ్"
            )}
          </span>
        </div>
      </div>
    </footer>
  );
}
