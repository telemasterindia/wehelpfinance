import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata, Viewport } from "next";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { Fraunces, Inter } from "next/font/google";
import { Analytics as MarketingAnalytics } from "@/components/Analytics";
import { SiteLayout } from "@/components/SiteLayout";
import { organizationJsonLd, websiteJsonLd } from "@/lib/organizationConfig";
import "@/styles.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-heading",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-body",
  display: "swap",
});

const title = "WeHelpFinance — Debt Relief, Tax Relief & Personal Loan Help";
const description =
  "WeHelpFinance connects Americans with independent specialists for debt relief, tax relief, and personal loans. Free, with no obligation.";
const siteUrl = "https://www.wehelpfinance.com";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  authors: [{ name: "WeHelpFinance", url: siteUrl }],
  creator: "WeHelpFinance",
  publisher: "WeHelpFinance",
  applicationName: "WeHelpFinance",
  category: "Finance",
  manifest: "/site.webmanifest",
  icons: {
    icon: [{ url: "/favicon.svg", type: "image/svg+xml" }],
    other: [{ rel: "mask-icon", url: "/favicon.svg", color: "#0b4d3b" }],
  },
  verification: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION
    ? { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION }
    : undefined,
  openGraph: {
    siteName: "WeHelpFinance",
    type: "website",
    locale: "en_US",
    url: siteUrl,
    title,
    description,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [DEFAULT_TWITTER_IMAGE],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0b4d3b",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={`${fraunces.variable} ${inter.variable}`}>
      <head>
        <meta name="msapplication-TileColor" content="#0b4d3b" />
      </head>
      <body>
        <script
          id="organization-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationJsonLd()),
          }}
        />
        <script
          id="website-json-ld"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd()) }}
        />
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-2 focus:top-2 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground"
        >
          Skip to main content
        </a>
        {/* Must stay BEFORE <SiteLayout>: React runs the effects of earlier
            siblings first, so GA4 (window.gtag) is set up before any page
            or form sends its on-load event. When this came after the page,
            on-load events on a direct landing were silently dropped
            (Dec 2026 form audit, D6). */}
        <MarketingAnalytics />
        <SiteLayout>{children}</SiteLayout>
        <VercelAnalytics />
      </body>
    </html>
  );
}
