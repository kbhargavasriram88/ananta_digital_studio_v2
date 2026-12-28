import { FloatingWhatsApp } from "@/components/public/FloatingWhatsApp";
import { SiteFooter } from "@/components/public/SiteFooter";
import { SiteHeader } from "@/components/public/SiteHeader";
import { getUiPreferences } from "@/lib/preferences";
import { getPublicCatalog } from "@/lib/public-data";

export const dynamic = "force-dynamic";

export default async function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [{ lang, theme }, catalog] = await Promise.all([
    getUiPreferences(),
    getPublicCatalog(),
  ]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:border focus:bg-[var(--surface)] focus:px-4 focus:py-2 focus:text-sm focus:font-bold"
      >
        Skip to content
      </a>
      <SiteHeader studioName={catalog.settings.studioName} lang={lang} theme={theme} />
      <main id="main-content" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={catalog.settings} lang={lang} />
      <FloatingWhatsApp
        whatsappNumber={catalog.settings.whatsappNumber}
        studioName={catalog.settings.studioName}
      />
    </div>
  );
}
