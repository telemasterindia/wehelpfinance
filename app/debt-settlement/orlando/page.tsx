import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import { CityGuidePage } from "@/components/CityGuidePage";
import { faqJsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/schema";
import { CITY_GUIDES } from "@/lib/cityGuideData";

const CITY = CITY_GUIDES.orlando;

export const metadata: Metadata = {
  title: "Debt Relief Options for Orlando, FL Residents | WeHelpFinance",
  description:
    "Working hourly or seasonal hours in Orlando's tourism economy and falling behind on credit cards? A plain-language guide to debt settlement, Florida law, risks, and alternatives.",
  alternates: { canonical: "https://www.wehelpfinance.com/debt-settlement/orlando" },
  openGraph: {
    title: "Debt Settlement in Orlando, FL | WeHelpFinance",
    description:
      "How debt settlement works for Orange County residents, Florida's legal framework, real risks, and alternatives to consider.",
    url: "https://www.wehelpfinance.com/debt-settlement/orlando",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Debt Settlement in Orlando, FL | WeHelpFinance",
    description: "Florida law, risks, and alternatives for Orlando-area residents considering debt settlement.",
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const BREADCRUMBS = [
  { name: "Home", path: "https://www.wehelpfinance.com/" },
  { name: "Debt Settlement", path: "https://www.wehelpfinance.com/debt-settlement" },
  { name: "Orlando", path: "https://www.wehelpfinance.com/debt-settlement/orlando" },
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
              name: "Debt Relief Education & Connection — Orlando, FL",
              description:
                "Educational information about debt settlement for Orlando/Orange County residents, with a free option to connect with an independent service provider.",
              path: "/debt-settlement/orlando",
              serviceType: "Debt Relief Education",
            }),
          ),
        }}
      />
      <CityGuidePage city={CITY} faqs={CITY.faqs} />
    </>
  );
}
