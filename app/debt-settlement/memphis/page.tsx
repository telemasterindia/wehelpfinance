import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import { CityGuidePage } from "@/components/CityGuidePage";
import { faqJsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/schema";
import { CITY_GUIDES } from "@/lib/cityGuideData";

const CITY = CITY_GUIDES.memphis;

export const metadata: Metadata = {
  title: "Memphis, TN Debt Settlement: Options & Tennessee Law | WeHelpFinance",
  description:
    "A plain-language guide for Shelby County residents: how debt settlement works, Tennessee's new debt resolution registration law, real risks, and alternatives to consider first.",
  alternates: { canonical: "https://www.wehelpfinance.com/debt-settlement/memphis" },
  openGraph: {
    title: "Debt Settlement in Memphis, TN | WeHelpFinance",
    description:
      "Tennessee law, Memphis-area context, real risks, and alternatives for residents considering debt settlement.",
    url: "https://www.wehelpfinance.com/debt-settlement/memphis",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Debt Settlement in Memphis, TN | WeHelpFinance",
    description: "Tennessee law, risks, and alternatives for Memphis-area residents considering debt settlement.",
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const BREADCRUMBS = [
  { name: "Home", path: "https://www.wehelpfinance.com/" },
  { name: "Debt Settlement", path: "https://www.wehelpfinance.com/debt-settlement" },
  { name: "Memphis", path: "https://www.wehelpfinance.com/debt-settlement/memphis" },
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
              name: "Debt Relief Education & Connection — Memphis, TN",
              description:
                "Educational information about debt settlement for Memphis/Shelby County residents, with a free option to connect with an independent service provider.",
              path: "/debt-settlement/memphis",
              serviceType: "Debt Relief Education",
            }),
          ),
        }}
      />
      <CityGuidePage city={CITY} faqs={CITY.faqs} />
    </>
  );
}
