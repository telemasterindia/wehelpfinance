import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin } from "lucide-react";
import { breadcrumbJsonLd, collectionPageJsonLd } from "@/lib/schema";
import { CITIES_BY_STATE, TOTAL_CITY_COUNT } from "@/lib/cityDirectory";

const CANONICAL = "https://www.wehelpfinance.com/debt-settlement/cities";

export const metadata: Metadata = {
  title: "Debt Relief by City — Local Resources Across the U.S. | WeHelpFinance",
  description:
    `Find WeHelpFinance debt relief and debt settlement resources for ${TOTAL_CITY_COUNT} U.S. cities, organized by state. Free, no-obligation specialist consultation.`,
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Debt Relief by City | WeHelpFinance",
    description:
      `Browse WeHelpFinance's debt relief resources for ${TOTAL_CITY_COUNT} U.S. cities, organized by state.`,
    url: CANONICAL,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Debt Relief by City | WeHelpFinance",
    description: `Debt relief resources for ${TOTAL_CITY_COUNT} U.S. cities, organized by state.`,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

export default function CitiesDirectoryPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "https://www.wehelpfinance.com/" },
              {
                name: "Debt Settlement",
                path: "https://www.wehelpfinance.com/debt-settlement",
              },
              { name: "Cities", path: CANONICAL },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            collectionPageJsonLd({
              name: "Debt Relief by City",
              description:
                "A directory of WeHelpFinance debt relief and debt settlement educational resources, organized by U.S. state and city.",
              path: "/debt-settlement/cities",
              itemNames: CITIES_BY_STATE.flatMap((group) =>
                group.cities.map((c) => `${c.city}, ${c.stateAbbr}`),
              ),
            }),
          ),
        }}
      />

      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-4xl py-12 lg:py-16">
          <nav className="breadcrumb-nav" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/debt-settlement" className="hover:text-primary">Debt Settlement</Link>
            <span className="mx-2">/</span>
            <span data-current="true">Cities</span>
          </nav>

          <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            Local Resources
          </span>

          <h1 className="mt-4">Debt Relief by City</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            WeHelpFinance publishes city-specific debt relief and debt
            settlement information for {TOTAL_CITY_COUNT} U.S. cities,
            covering local cost-of-living context and state consumer
            protection law. Find your city below, organized by state, or
            start with the <Link href="/debt-relief" className="text-primary underline">Debt Relief overview</Link>{" "}
            if your city isn&apos;t listed yet.
          </p>
        </div>
      </section>

      <div className="container-page max-w-5xl py-12 pb-24">
        <div className="grid gap-x-10 gap-y-12 sm:grid-cols-2">
          {CITIES_BY_STATE.map((group) => (
            <section key={group.state}>
              <h2 className="mb-4 flex items-center gap-2 text-base font-display font-semibold text-foreground">
                {group.state}
                {group.statePageSlug && (
                  <Link
                    href={`/debt-relief/${group.statePageSlug}`}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    (state overview)
                  </Link>
                )}
              </h2>
              <ul className="flex flex-wrap gap-2">
                {group.cities.map((city) => (
                  <li key={city.slug}>
                    <Link
                      href={`/debt-settlement/${city.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary hover:text-primary"
                    >
                      {city.city}, {city.stateAbbr}
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section className="mt-16 rounded-3xl border border-border bg-card p-8">
          <h2 className="text-xl">Don&apos;t See Your City?</h2>
          <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
            WeHelpFinance is gradually adding city-level resources; this
            directory lists every city page that&apos;s currently live.
            If your city isn&apos;t here yet, the{" "}
            <Link href="/debt-relief" className="text-primary hover:underline">
              Debt Relief overview
            </Link>{" "}
            and, where available, your{" "}
            <Link href="/debt-relief" className="text-primary hover:underline">
              state&apos;s debt relief page
            </Link>{" "}
            cover the same information at a national or state level, and a
            free consultation is available regardless of whether your
            specific city has its own page.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              href="/debt-settlement"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              Debt Settlement Overview <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/debt-relief"
              className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
            >
              Debt Relief Overview <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
