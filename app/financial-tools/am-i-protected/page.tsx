import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { AssetProtectionChecker } from "@/components/tools/AssetProtectionChecker";
import { SeniorHelpResources } from "@/components/tools/SeniorHelpResources";
import { FAQ } from "@/components/FAQ";
import { RelatedResources, type ResourceGroup } from "@/components/RelatedResources";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/am-i-protected";
const TITLE = "Am I Protected From Debt Collectors? Free Checker for Seniors | WeHelpFinance";
const DESCRIPTION =
  "See which of your income and assets are usually safe from debt collectors: Social Security, VA benefits, 401(k), IRA, your home and car. Free, private, plain-language checker.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  {
    q: "What does \"judgment-proof\" mean?",
    a: "You are judgment-proof when a creditor could not collect anything even if it sued you and won, because all your income and property are protected by law. Many older adults whose only income is Social Security, SSI, or VA benefits, and who own only protected basics, are in this position.",
  },
  {
    q: "Are my 401(k) and IRA safe from creditors?",
    a: "Employer retirement plans such as 401(k)s, 403(b)s, and pensions are protected from creditors with no dollar limit. IRAs and Roth IRAs are protected in bankruptcy up to $1,711,975 (the amount set for April 2025 through March 2028), and most states also protect IRAs from collectors. Once you withdraw the money, it generally loses that protection, so don't cash out retirement savings to pay credit cards.",
  },
  {
    q: "Can a creditor take my house?",
    a: "Every state protects some equity in your main home through a \"homestead exemption,\" but the amount varies widely. A few states, including Florida and Texas, protect the home's full value within acreage limits. Others protect a set dollar amount. Mortgage lenders and tax authorities follow different rules. Our debt specialists can go over your state's rules with you for free.",
  },
  {
    q: "Should I move my assets into a trust or LLC?",
    a: "Not if you already owe money. A transfer made to avoid creditors can be reversed by a court, and bankruptcy courts can look back two years for most transfers and up to ten years for transfers into a trust that benefits yourself. Moving your home into an LLC or trust can also cost you the homestead protection you already have, and transfers can affect Medicaid eligibility.",
  },
  {
    q: "Are these results guaranteed?",
    a: "No. This checker gives general information based on federal rules and broad state patterns. Exact protections depend on your state's law and your situation. Talk to our debt specialists for free about your situation.",
  },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "Tools for older adults",
    links: [
      { href: "/financial-tools/senior-debt-help", label: "Debt Help Finder for seniors" },
      { href: "/financial-tools/letter-generator/judgment-proof", label: "Judgment-proof letter" },
      { href: "/financial-tools/letter-generator/stop-contact", label: "Stop-contact letter" },
      { href: "/financial-tools/letter-generator/stop-robocalls", label: "Stop-robocalls letter" },
    ],
  },
  {
    heading: "Know your rights",
    links: [
      { href: "/fdcpa-rights", label: "FDCPA rights" },
      { href: "/consumer-rights", label: "Consumer rights hub" },
      { href: "/debt-settlement-vs-bankruptcy", label: "Debt settlement vs. bankruptcy" },
    ],
  },
];

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "https://www.wehelpfinance.com/" },
              { name: "Financial Tools", path: "https://www.wehelpfinance.com/financial-tools" },
              { name: "Am I Protected?", path: CANONICAL },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Am I Protected? Debt Collection Protection Checker",
            url: CANONICAL,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            provider: { "@type": "Organization", name: "WeHelpFinance", url: "https://www.wehelpfinance.com" },
          }),
        }}
      />

      <section className="bg-gradient-to-b from-primary-soft/40 to-background print:hidden">
        <div className="container-page max-w-4xl py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 text-base text-muted-foreground">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools" className="hover:text-primary">Financial Tools</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Am I Protected?</span>
          </nav>
          <h1>Is my money protected from debt collectors?</h1>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            Most of what many older adults own is already protected by law. Tell us what you have, and we&rsquo;ll
            show what is usually safe and what may be at risk.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {["Free", "No sign-up", "Answers stay on your device"].map((b) => (
              <li key={b} className="flex items-center gap-2 text-lg text-foreground/90">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-10" aria-label="Am I Protected checker">
        <AssetProtectionChecker />
      </section>

      <div className="print:hidden">
        <SeniorHelpResources />
        <FAQ items={FAQS} />
        <RelatedResources groups={RELATED} />
      </div>
    </>
  );
}
