// app/sitemap.ts
//
// Sprint C — technical SEO fix. This replaces two hand-maintained static
// XML files (public/sitemap.xml, plus a stray, never-served root-level
// sitemap.xml) that had drifted out of sync with the actual route
// architecture and used the wrong hostname:
//
//   - public/sitemap.xml (the one actually served at /sitemap.xml) used
//     the non-www hostname (https://wehelpfinance.com/...) while every
//     page's canonical/OG tag uses https://www.wehelpfinance.com — and
//     it was missing 17 real routes (5 debt-settlement-calculator-era
//     tool pages, /debt-relief-guide, /financial-tools, and 11 newer
//     city pages added after the file was last hand-edited).
//   - the stray root sitemap.xml had the right hostname but was still
//     missing the 11 newer city pages, and isn't served by Next.js at
//     all (only files under public/ are) — it was dead weight.
//
// A hand-written list of URLs will drift again the next time a page is
// added. This file instead builds the sitemap from the SAME data
// sources that already drive page generation (CITIES, STATES,
// RESEARCH_REPORTS, blog ARTICLES) wherever a source of truth already
// exists, so adding a city/state/article does not require a second,
// separate sitemap edit. The remaining standalone pages (this file's
// STATIC_ROUTES) have no such shared data source to derive from and are
// listed explicitly.
//
// Excluded on purpose (see app/robots.txt equivalent + Sprint C report):
//   - /thank-you and /credit-repair — both carry `robots: { index: false }`
//     in their own metadata; a noindex page has no business in the sitemap.
//   - anything not in the app/ route tree — this file only lists routes
//     that actually exist; it never invents a page to fill out the map.

import type { MetadataRoute } from "next";
import { ALL_CITY_SLUGS } from "@/lib/cityData";
import { CITY_GUIDE_SLUGS } from "@/lib/cityGuideData";
import { STATES } from "@/lib/stateData";
import { RESEARCH_REPORTS } from "@/lib/researchData";
import { BLOG_ARTICLES } from "@/lib/blogData";
import { LETTER_SLUGS } from "@/lib/letters/letters";

export const BASE_URL = "https://www.wehelpfinance.com";

// Every standalone, indexable page that isn't generated from a shared
// city/state/article data source. Verified against the actual app/
// route tree — see Sprint C report for the route inventory this was
// checked against.
const STATIC_ROUTES: Array<{ path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }> = [
  { path: "/", priority: 1.0, changeFrequency: "weekly" },

  // Core service overviews
  { path: "/debt-relief", priority: 0.9, changeFrequency: "weekly" },
  { path: "/debt-settlement", priority: 0.9, changeFrequency: "weekly" },
  { path: "/debt-settlement/cities", priority: 0.7, changeFrequency: "monthly" },
  { path: "/personal-loans", priority: 0.9, changeFrequency: "weekly" },
  { path: "/tax-relief", priority: 0.9, changeFrequency: "weekly" },
  { path: "/debt-consolidation", priority: 0.8, changeFrequency: "monthly" },
  { path: "/credit-card-debt-relief", priority: 0.7, changeFrequency: "monthly" },
  { path: "/irs-debt-relief", priority: 0.7, changeFrequency: "monthly" },
  { path: "/back-taxes-help", priority: 0.7, changeFrequency: "monthly" },
  { path: "/debt-relief-guide", priority: 0.8, changeFrequency: "monthly" },

  // Calculator / tool
  { path: "/debt-settlement-calculator", priority: 0.9, changeFrequency: "monthly" },
  { path: "/financial-tools", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/senior-debt-help", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/am-i-protected", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/social-security-garnishment-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/retirement-income-debt-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/401k-withdrawal-to-pay-debt-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/collector-tracker", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/multi-letter-builder", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/debt-payoff-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/personal-loan-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/dti-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/budget-planner", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/debt-freedom-planner", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/debt-solutions-comparison", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/financial-health-score", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/mortgage-refinance-calculator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/consumer-rights-wizard", priority: 0.7, changeFrequency: "monthly" },
  { path: "/financial-tools/letter-generator", priority: 0.8, changeFrequency: "monthly" },
  { path: "/financial-tools/insolvency-calculator", priority: 0.8, changeFrequency: "monthly" },

  // Comparisons / education
  { path: "/debt-settlement-vs-bankruptcy", priority: 0.6, changeFrequency: "monthly" },
  { path: "/debt-settlement-vs-debt-consolidation", priority: 0.6, changeFrequency: "monthly" },
  { path: "/debt-relief-vs-personal-loan", priority: 0.6, changeFrequency: "monthly" },
  { path: "/debt-consolidation-vs-personal-loan", priority: 0.6, changeFrequency: "monthly" },

  // Consumer rights
  { path: "/consumer-rights", priority: 0.6, changeFrequency: "monthly" },
  { path: "/fdcpa-rights", priority: 0.6, changeFrequency: "monthly" },
  { path: "/debt-validation", priority: 0.6, changeFrequency: "monthly" },
  { path: "/debt-validation-letter", priority: 0.6, changeFrequency: "monthly" },
  { path: "/collection-agency-rights", priority: 0.6, changeFrequency: "monthly" },

  // Content hubs
  { path: "/blog", priority: 0.7, changeFrequency: "weekly" },
  { path: "/research", priority: 0.7, changeFrequency: "weekly" },

  // Company / conversion / legal
  { path: "/about", priority: 0.5, changeFrequency: "yearly" },
  { path: "/contact", priority: 0.5, changeFrequency: "yearly" },
  { path: "/get-help", priority: 0.8, changeFrequency: "yearly" },
  { path: "/editorial-policy", priority: 0.4, changeFrequency: "yearly" },
  { path: "/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/terms", priority: 0.3, changeFrequency: "yearly" },
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const r of STATIC_ROUTES) {
    entries.push({
      url: `${BASE_URL}${r.path}`,
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    });
  }

  // Letter generator pages — one per letter template (Dec 2026).
  for (const slug of LETTER_SLUGS) {
    entries.push({
      url: `${BASE_URL}/financial-tools/letter-generator/${slug}`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  // City pages — every /debt-settlement/{city} page that actually exists
  // (this is currently the ONLY vertical with city-level pages; see
  // Sprint C report Phase 10 for the approved URL architecture).
  //
  // Sprint G.3 added 5 more cities (Miami, Tampa, Orlando, Nashville,
  // Memphis) built from a separate data source (cityGuideData.ts, not
  // cityData.ts — see that file's header comment for why) but at the
  // same /debt-settlement/{city} URL pattern, so both slug lists are
  // combined here rather than hand-adding 5 more URLs to this file.
  for (const slug of [...ALL_CITY_SLUGS, ...CITY_GUIDE_SLUGS]) {
    entries.push({
      url: `${BASE_URL}/debt-settlement/${slug}`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  // State pages — only the 5 states with real pages (STATES record is
  // the same source CityServicePage checks before linking to a state
  // page; see src/lib/stateData.ts).
  for (const stateSlug of Object.keys(STATES)) {
    for (const vertical of ["debt-relief", "personal-loans", "tax-relief"] as const) {
      entries.push({
        url: `${BASE_URL}/${vertical}/${stateSlug}`,
        changeFrequency: "monthly",
        priority: 0.7,
      });
    }
  }

  // Research articles
  for (const report of RESEARCH_REPORTS) {
    entries.push({
      url: `${BASE_URL}/research/${report.slug}`,
      // Dec 2026 audit: use the visible "Updated" date when a report has
      // one, so lastmod matches the page instead of the June publish date.
      lastModified: report.updatedDate ?? report.publishedDate,
      changeFrequency: "yearly",
      priority: 0.6,
    });
  }

  // Blog articles
  for (const article of BLOG_ARTICLES) {
    entries.push({
      url: `${BASE_URL}/blog/${article.slug}`,
      lastModified: article.updated ?? article.date,
      changeFrequency: "yearly",
      priority: 0.6,
    });
  }

  return entries;
}
