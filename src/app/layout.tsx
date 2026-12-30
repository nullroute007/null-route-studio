import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Inter, Instrument_Serif, JetBrains_Mono } from "next/font/google";
import SmoothScroll from "@/components/motion/SmoothScroll";
import { SITE, PROJECTS, buildAlternates } from "@/lib/site";
import "lenis/dist/lenis.css";
import "./globals.css";

const sans = Inter({ subsets: ["latin"], variable: "--font-sans" });
const serif = Instrument_Serif({
  subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-serif",
});
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

const title = `${SITE.name}: Creative Tech & Engineering`;

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: title, template: `%s | ${SITE.name}` },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.founder }],
  creator: SITE.founder,
  // Har sub-page apna buildAlternates("/path") export kare
  alternates: buildAlternates("/"),
  openGraph: {
    type: "website", siteName: SITE.name, locale: "en_US",
    url: SITE.url, title, description: SITE.description,
  },
  twitter: { card: "summary_large_image", title, description: SITE.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#0A0A0A", colorScheme: "dark" };

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${SITE.url}/#org`,
      name: SITE.name,
      url: SITE.url,
      email: SITE.email,
      description: SITE.description,
      founder: { "@type": "Person", name: SITE.founder },
      sameAs: SITE.socials,
    },
    ...PROJECTS.map((p) => ({
      "@type": "CreativeWork",
      name: p.name,
      url: `https://github.com/nullroute007/${p.repo}`,
      creator: { "@id": `${SITE.url}/#org` },
    })),
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en-US" className={`${sans.variable} ${serif.variable} ${mono.variable}`}>
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
        <SmoothScroll>{children}</SmoothScroll>
      </body>
    </html>
  );
}