import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/SiteHeader";
import { photos, site } from "@/config/site";
import "./globals.css";

/* Self-hosted and trimmed by scripts/brand/make-web-fonts.py: Latin, Latin-1, typographic
   punctuation and the ₹. Fraunces is fixed at semibold, half soft, never wonky, with its
   optical size kept between 18 and 72; Libre Franklin keeps weights 400 to 600. */
const display = localFont({
  variable: "--font-serif",
  src: [
    { path: "./fonts/fraunces-600-soft.woff2", weight: "600", style: "normal" },
    { path: "./fonts/fraunces-600-soft-italic.woff2", weight: "600", style: "italic" },
  ],
  display: "swap",
  // Both faces are preloaded and small (about 30 KB each), so the plain Georgia and system
  // fallbacks in the CSS stacks are enough; no extra metric-matched fallback faces.
  adjustFontFallback: false,
});

const text = localFont({
  variable: "--font-sans",
  src: "./fonts/libre-franklin.woff2",
  weight: "400 600",
  display: "swap",
  adjustFontFallback: false,
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: site.title,
  description: site.description,
  openGraph: {
    title: site.title,
    description: site.description,
    siteName: site.name,
    type: "website",
    images: [{ url: photos.attaBiscuit.src, width: photos.attaBiscuit.width, height: photos.attaBiscuit.height }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  themeColor: "#1B140F",
  // The dark header and footer reach the screen edges in iPhone landscape;
  // --pad keeps the content clear of the notch.
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en-IN" className={`${display.variable} ${text.variable}`}>
      <body>
        <SiteHeader />
        {/* Each page renders its own <main> and its closing footer. */}
        {children}
      </body>
    </html>
  );
}
