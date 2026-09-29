import type { Metadata } from "next";

export const DEFAULT_OG_IMAGE = {
  url: "https://www.wehelpfinance.com/og-default.png",
  width: 1200,
  height: 630,
  alt: "WeHelpFinance - Financial Help Made Human",
};

export const DEFAULT_TWITTER_IMAGE = DEFAULT_OG_IMAGE.url;

/**
 * Root-cause fix (SEO/technical hardening sprint): several pages defined
 * `openGraph` but never `twitter`. In Next.js App Router, a metadata field
 * a page doesn't specify at all is inherited from the nearest parent layout
 * that does define it — not derived from the page's own openGraph — so
 * those pages were silently showing the ROOT layout's sitewide Twitter
 * card (homepage title/description) instead of their own. This helper
 * guarantees canonical, openGraph, and twitter are always populated
 * together from the same title/description, so that specific bug class
 * can't recur on any page that adopts it. Existing pages that already set
 * their own complete metadata (city/state/blog/research templates, etc.)
 * were left as-is rather than migrated, to avoid touching already-correct,
 * already-tested pages during this hardening pass.
 */
export function buildMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: typeof DEFAULT_OG_IMAGE;
  type?: "website" | "article";
}): Metadata {
  const url = `https://www.wehelpfinance.com${path}`;
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      type,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}
