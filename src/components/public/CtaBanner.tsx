import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { pickText, type Lang } from "@/lib/i18n";

export function CtaBanner({ lang }: { lang: Lang }) {
  return (
    <section className="py-12 sm:py-16">
      <div className="mx-auto max-w-[1600px] px-4 sm:px-6 lg:px-10 xl:px-14">
        <div
          className="relative overflow-hidden rounded-3xl border p-8 sm:p-12 lg:p-14"
          style={{
            backgroundColor: "var(--dark-band)",
            borderColor: "rgba(212, 168, 87, 0.28)",
            color: "#fff8eb",
            boxShadow: "inset 0 1px 0 rgba(255, 248, 235, 0.12), var(--shadow-soft)",
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full opacity-35 blur-3xl"
            style={{ background: "radial-gradient(circle, #d4a857 0%, transparent 70%)" }}
          />
          <div className="relative flex flex-col items-start justify-between gap-7 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <div className="mb-3 inline-flex w-fit items-center gap-2 rounded-full border border-[#e2be79]/30 bg-white/10 px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#e2be79] backdrop-blur-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#e2be79]" />
                <span>{pickText(lang, "Let’s create together", "కలిసి సృష్టిద్దాం")}</span>
              </div>
              <h2 className="font-display text-4xl font-medium tracking-tight sm:text-5xl">
                {pickText(lang, "Your moments. Our craft.", "మీ క్షణాలు. మా కళ.")}
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#d9c7b4] sm:text-base">
                {pickText(
                  lang,
                  "Tell us what you’re celebrating — from 4K wedding films to handcrafted photo frames & custom flex banners.",
                  "మీ వేడుక గురించి చెప్పండి — 4K వివాహ వీడియోల నుంచి చేతితో తయారు చేసిన ఫోటో ఫ్రేమ్స్ & ఫ్లెక్స్ బ్యానర్ల వరకు సహాయపడతాం."
                )}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="group inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full bg-[#fff8ed] px-6 py-3 text-sm font-bold text-[#211b16] transition hover:-translate-y-0.5"
              >
                <span>{pickText(lang, "Start an enquiry", "విచారణ ప్రారంభించండి")}</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
              </Link>
              <Link
                href="/packages"
                className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-6 py-3 text-sm font-semibold text-[#fff8ed] backdrop-blur-md transition hover:border-[#e2be79] hover:text-[#e2be79]"
              >
                <span>{pickText(lang, "View packages", "ప్యాకేజీలు చూడండి")}</span>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
