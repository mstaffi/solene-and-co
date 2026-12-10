import type { Metadata } from "next";
import { Cormorant_Garamond, Fraunces, Italiana, Outfit, Pinyon_Script } from "next/font/google";
import { BRAND_MARK, BRAND_NAME } from "@/lib/brand";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  axes: ["SOFT", "WONK", "opsz"],
  variable: "--font-fraunces",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
});

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
});

const italiana = Italiana({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-italiana-face",
});

const pinyon = Pinyon_Script({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-pinyon",
});

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: `${BRAND_NAME} · Digital invitations`,
  description:
    "Luxury animated digital invitations for weddings and celebrations. Browse templates, open a live demo, and make it yours.",
  icons: { icon: BRAND_MARK },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fraunces.variable} ${cormorant.variable} ${outfit.variable} ${italiana.variable} ${pinyon.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-cream text-charcoal">{children}</body>
    </html>
  );
}
