import { pickText, type Lang } from "@/lib/i18n";

export function PageHero({
  lang,
  titleEn,
  titleTe,
  subtitleEn,
  subtitleTe,
}: {
  lang: Lang;
  titleEn: string;
  titleTe: string;
  subtitleEn: string;
  subtitleTe: string;
}) {
  return (
    <section
      className="relative overflow-x-clip border-b py-12 sm:py-16"
      style={{ backgroundColor: "var(--surface)", borderColor: "var(--line)" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-75"
        style={{ backgroundImage: "var(--hero-glow)" }}
      />
      <div className="relative mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div className="grid gap-6 lg:grid-cols-[1.15fr_0.7fr] lg:items-end">
          <div>
            <h1 className="font-display text-4xl font-medium leading-[1.06] tracking-tight sm:text-5xl lg:text-6xl">
              {pickText(lang, titleEn, titleTe)}
            </h1>
          </div>
          <p className="text-sm leading-relaxed sm:text-base" style={{ color: "var(--muted)" }}>
            {pickText(lang, subtitleEn, subtitleTe)}
          </p>
        </div>
      </div>
    </section>
  );
}
