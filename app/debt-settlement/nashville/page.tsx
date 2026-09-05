import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import { CityGuidePage } from "@/components/CityGuidePage";
import { faqJsonLd, breadcrumbJsonLd, serviceJsonLd } from "@/lib/schema";
import { CITY_GUIDES } from "@/lib/cityGuideData";

const CITY = CITY_GUIDES.nashville;

export const metadata: Metadata = {
  title: "Debt Settlement in Nashville, TN: What to Know | WeHelpFinance",
  description:
    "Tennessee's new Debt Resolution Services Act, statute of limitations, wage garnishment rules, and a plain-language look at how debt settlement works for Nashville-area residents.",
  alternates: { canonical: "https://www.wehelpfinance.com/debt-settlement/nashville" },
  openGraph: {
    title: "Debt Settlement in Nashville, TN | WeHelpFinance",
    description:
      "Tennessee law, Nashville-area context, real risks, and alternatives for residents considering debt settlement.",
    url: "https://www.wehelpfinance.com/debt-settlement/nashville",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Debt Settlement in Nashville, TN | WeHelpFinance",
    description: "Tennessee law, risks, and alternatives for Nashville-area residents considering debt settlement.",
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const BREADCRUMBS = [
  { name: "Home", path: "https://www.wehelpfinance.com/" },
  { name: "Debt Settlement", path: "https://www.wehelpfinance.com/debt-settlement" },
  { name: "Nashville", path: "https://www.wehelpfinance.com/debt-settlement/nashville" },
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
              name: "Debt Relief Education & Connection — Nashville, TN",
              description:
                "Educational information about debt settlement for Nashville/Davidson County residents, with a free option to connect with an independent service provider.",
              path: "/debt-settlement/nashville",
              serviceType: "Debt Relief Education",
            }),
          ),
        }}
      />
      <CityGuidePage city={CITY} faqs={CITY.faqs} />
    </>
  );
}
