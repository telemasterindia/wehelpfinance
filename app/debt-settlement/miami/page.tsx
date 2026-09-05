import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import { CityGuidePage } from "@/components/CityGuidePage";
import { faqJsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/schema";
import { CITY_GUIDES } from "@/lib/cityGuideData";

const CITY = CITY_GUIDES.miami;

export const metadata: Metadata = {
  title: "Debt Settlement in Miami, FL: Options, Risks & Florida Law | WeHelpFinance",
  description:
    "A plain-language guide to debt settlement for Miami-Dade residents: how it works, Florida's legal framework, real risks, alternatives, and free local resources.",
  alternates: { canonical: "https://www.wehelpfinance.com/debt-settlement/miami" },
  openGraph: {
    title: "Debt Settlement in Miami, FL | WeHelpFinance",
    description:
      "How debt settlement works, Florida law, risks, and alternatives for Miami-Dade County residents. Free educational guide.",
    url: "https://www.wehelpfinance.com/debt-settlement/miami",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Debt Settlement in Miami, FL | WeHelpFinance",
    description: "Florida law, risks, and alternatives for Miami-Dade residents considering debt settlement.",
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const BREADCRUMBS = [
  { name: "Home", path: "https://www.wehelpfinance.com/" },
  { name: "Debt Settlement", path: "https://www.wehelpfinance.com/debt-settlement" },
  { name: "Miami", path: "https://www.wehelpfinance.com/debt-settlement/miami" },
];

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(CITY.faqs)) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd(BREADCRUMBS)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            serviceJsonLd({
              name: "Debt Relief Education & Connection — Miami, FL",
              description:
                "Educational information about debt settlement for Miami-Dade County residents, with a free option to connect with an independent service provider.",
              path: "/debt-settlement/miami",
              serviceType: "Debt Relief Education",
            }),
          ),
        }}
      />
      <CityGuidePage city={CITY} faqs={CITY.faqs} />
    </>
  );
}
