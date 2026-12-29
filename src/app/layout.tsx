import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope, Noto_Sans_Telugu } from "next/font/google";
import { Suspense } from "react";
import { TopLoadingBar } from "@/components/public/TopLoadingBar";
import { getUiPreferences } from "@/lib/preferences";
import "./globals.css";

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-manrope",
  display: "swap",
});

const notoTelugu = Noto_Sans_Telugu({
  subsets: ["telugu"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-telugu",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Anantha Digital Studio | Photography, Films, Frames & Flex",
    template: "%s | Anantha Digital Studio",
  },
  description:
    "17 years of wedding photography, cinematic videography, custom photo frames, laminations, and flex banners in Malikipuram, Andhra Pradesh.",
  icons: {
    icon: "/favicon.svg",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { lang, theme } = await getUiPreferences();

  return (
    <html
      lang={lang}
      data-theme={theme}
      className={`${cormorant.variable} ${manrope.variable} ${notoTelugu.variable}`}
    >
      <body data-lang={lang} className="min-h-screen antialiased">
        <Suspense fallback={null}>
          <TopLoadingBar />
        </Suspense>
        {children}
      </body>
    </html>
  );
}
