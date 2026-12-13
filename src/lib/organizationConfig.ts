export const SITE_URL = "https://www.wehelpfinance.com";

/** Shared site-wide Open Graph / Twitter card image (also used by layout). */
export const DEFAULT_OG_IMAGE = "/og-default.png";

export const ORGANIZATION = {
  name: "WeHelpFinance",
  legalName: "WeHelpFinance",
  url: SITE_URL,
  logo: `${SITE_URL}/og-default.png`,
  description:
    "Free service that connects consumers with independent debt relief, tax relief, and personal loan specialists.",
  // Dec 2026 SEO/GEO audit: foundingDate ("2005") removed. It was kept
  // here on the basis of About-page text ("founded in 2005 with over 21
  // years of experience") that no longer exists anywhere on the site, so
  // the schema made a claim no visible page supports. Add it back only
  // with a date the business confirms AND visible text that states it.
  address: {
    "@type": "PostalAddress",
    streetAddress: "539 W. Commerce St #4251",
    addressLocality: "Dallas",
    addressRegion: "TX",
    postalCode: "75208",
    addressCountry: "US",
  },
  contactPoint: {
    "@type": "ContactPoint",
    telephone: "+1-718-360-4806",
    contactType: "customer service",
    // Sprint E fix: every visible page (Contact, Terms, Privacy, About,
    // Research, Editorial Policy) uses help@wehelpfinance.com — the site
    // moved off hello@ on 2026-07-02 ("Revised Mail Address") but this
    // structured-data value was never updated, so search engines and any
    // consumer of this schema saw a contradicting, defunct address.
    email: "help@wehelpfinance.com",
    areaServed: "US",
    availableLanguage: ["English"],
  },
  knowsAbout: [
    "Debt Relief",
    "Debt Settlement",
    "Debt Consolidation",
    "Personal Loans",
    "Tax Relief",
    "Consumer Financial Rights",
    "Fair Debt Collection Practices Act",
  ],
  areaServed: {
    "@type": "Country",
    name: "United States",
  },
  sameAs: [
    "https://youtube.com/@wehelpfinance",
    "https://linkedin.com/company/wehelpfinance",
    "https://facebook.com/wehelpfinance",
    "https://instagram.com/wehelpfinance",
  ],
};

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: ORGANIZATION.name,
    legalName: ORGANIZATION.legalName,
    url: ORGANIZATION.url,
    logo: ORGANIZATION.logo,
    description: ORGANIZATION.description,
    address: ORGANIZATION.address,
    contactPoint: ORGANIZATION.contactPoint,
    knowsAbout: ORGANIZATION.knowsAbout,
    areaServed: ORGANIZATION.areaServed,
    ...(ORGANIZATION.sameAs.length > 0 && { sameAs: ORGANIZATION.sameAs }),
  };
}

export function websiteJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    name: ORGANIZATION.name,
    url: ORGANIZATION.url,
    publisher: {
      "@type": "Organization",
      name: ORGANIZATION.name,
      logo: ORGANIZATION.logo,
    },
    // Dec 2026 SEO/GEO audit: SearchAction removed. It pointed at
    // /search?q=..., a route that does not exist (returns 404 in
    // production), and Google retired the sitelinks search box in 2024.
  };
}
