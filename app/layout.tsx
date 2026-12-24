import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { OG_IMAGE, SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "@/lib/site";
import { StructuredData } from "@/components/structured-data";
import { LanguageProvider } from "@/components/language-provider";
import "./globals.css";

const spaceGrotesk = localFont({
  src: "./fonts/SpaceGrotesk-VariableFont_wght.ttf",
  weight: "300 700",
  variable: "--font-space-grotesk",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: "SHEGA — Moments that move you", template: `%s — ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  keywords: [
    "event organizer Addis Ababa", "event organizer Ethiopia", "concert production Ethiopia",
    "event planning Addis Ababa", "brand activation Ethiopia", "festival organizer Ethiopia",
    "የዝግጅት አዘጋጅ አዲስ አበባ", "ኮንሰርት ኢትዮጵያ", "Shega Events",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    locale: "en_US",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE.url],
  },
  robots: { index: true, follow: true },
};
export const viewport: Viewport = { themeColor: "#0A0A0A" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={spaceGrotesk.variable}>
      <body>
        <a className="skip-link" href="#about">Skip to content</a>
        <LanguageProvider>{children}</LanguageProvider>
        <StructuredData />
      </body>
    </html>
  );
}
