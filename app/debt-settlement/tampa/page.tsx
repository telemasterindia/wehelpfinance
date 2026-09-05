import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import { CityGuidePage } from "@/components/CityGuidePage";
import { faqJsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/schema";
import { CITY_GUIDES } from "@/lib/cityGuideData";

const CITY = CITY_GUIDES.tampa;

export const metadata: Metadata = {
  title: "Understanding Debt Settlement in Tampa, FL | WeHelpFinance",
  description:
    "Rising insurance costs and living expenses in Tampa Bay? Learn how debt settlement actually works, Florida's legal protections, the real risks, and alternatives worth considering first.",
  alternates: { canonical: "https://www.wehelpfinance.com/debt-settlement/tampa" },
  openGraph: {
    title: "Debt Settlement in Tampa, FL | WeHelpFinance",
    description:
      "A local guide to debt settlement for Tampa Bay residents: how it works, Florida law, risks, and alternatives.",
    url: "https://www.wehelpfinance.com/debt-settlement/tampa",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Debt Settlement in Tampa, FL | WeHelpFinance",
    description: "Florida law, risks, and alternatives for Tampa Bay residents considering debt settlement.",
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const BREADCRUMBS = [
  { name: "Home", path: "https://www.wehelpfinance.com/" },
  { name: "Debt Settlement", path: "https://www.wehelpfinance.com/debt-settlement" },
  { name: "Tampa", path: "https://www.wehelpfinance.com/debt-settlement/tampa" },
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
              name: "Debt Relief Education & Connection — Tampa, FL",
              description:
                "Educational information about debt settlement for Tampa Bay-area residents, with a free option to connect with an independent service provider.",
              path: "/debt-settlement/tampa",
              serviceType: "Debt Relief Education",
            }),
          ),
        }}
      />
      <CityGuidePage city={CITY} faqs={CITY.faqs} />
    </>
  );
}
