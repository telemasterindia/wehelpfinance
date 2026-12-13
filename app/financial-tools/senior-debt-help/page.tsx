import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { SeniorDebtFinder } from "@/components/tools/SeniorDebtFinder";
import { SeniorHelpResources } from "@/components/tools/SeniorHelpResources";
import { FAQ } from "@/components/FAQ";
import { RelatedResources, type ResourceGroup } from "@/components/RelatedResources";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/senior-debt-help";
const TITLE = "Debt Help for Seniors: Free Step-by-Step Finder | WeHelpFinance";
const DESCRIPTION =
  "Older adult with debt you can't afford? Answer 8 simple questions and get a plain-language plan: stop collector calls, protect Social Security, and what to do if you're sued. Free, private.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  {
    q: "Can debt collectors take my Social Security?",
    a: "Ordinary debt collectors, like credit card companies and debt buyers, cannot take Social Security, SSI, or VA benefits. If a collector gets a court order against your bank account, the bank must automatically protect up to two months of federal benefits that were direct deposited. Different rules apply to federal debts like back taxes and defaulted federal student loans, and to child support.",
  },
  {
    q: "How do I stop debt collectors from calling me?",
    a: "Send a third-party debt collector a written letter asking it to stop contacting you, or to contact you only by mail. After it receives your letter, it generally may contact you only to say it is stopping or that it may take a specific action, such as a lawsuit. For automated calls and texts from your original bank or card company, withdraw your consent in writing and use the opt-out method the company gives you, such as replying STOP. The National Do Not Call Registry does not stop calls about debts.",
  },
  {
    q: "Should I change my address or phone number to avoid collectors?",
    a: "No. Changing your address can cause you to miss court papers. If you are sued and don't respond, the collector can win automatically and ask the court to take money from your bank account. Using a stop-contact letter is a safer way to get peace and quiet.",
  },
  {
    q: "Should I put my house or savings in a trust or LLC to protect them?",
    a: "Not after you already have debt. Moving property to a trust, an LLC, or a family member when you owe money can be undone by a court as a fraudulent transfer, can remove protections you already have (such as your state's homestead protection), and can affect Medicaid eligibility. Most older adults' main assets, like Social Security, retirement plans, and some home equity, are already protected by law.",
  },
  {
    q: "What should I do if I'm sued over a debt?",
    a: "Don't ignore it. You usually have 14 to 30 days, depending on your state and court, to file a written answer. Contact the court's self-help center for answer forms and talk to our team right away for a free review of your options. Common defenses include asking the creditor to prove it owns the debt and checking whether the debt is too old to sue on.",
  },
  {
    q: "Do I have to pay for this tool or give my contact details?",
    a: "No. The Debt Help Finder is free, has no sign-up, and your answers stay in your browser. We don't collect or sell your answers.",
  },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "Tools for older adults",
    links: [
      { href: "/financial-tools/am-i-protected", label: "Am I Protected? checker" },
      { href: "/financial-tools/letter-generator/judgment-proof", label: "Judgment-proof letter" },
      { href: "/financial-tools/letter-generator/stop-contact", label: "Stop-contact letter" },
      { href: "/financial-tools/letter-generator/debt-validation", label: "Debt validation letter" },
    ],
  },
  {
    heading: "Know your rights",
    links: [
      { href: "/fdcpa-rights", label: "FDCPA rights" },
      { href: "/collection-agency-rights", label: "Collection agency rights" },
      { href: "/debt-validation", label: "Debt validation guide" },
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
              { name: "Debt Help for Seniors", path: CANONICAL },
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
            name: "Debt Help Finder for Seniors",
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
            <span className="text-foreground">Debt Help for Seniors</span>
          </nav>
          <h1>Debt help for older adults</h1>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            Living on Social Security or a pension and can&rsquo;t keep up with debts? Answer 8 simple questions,
            one at a time, and see what you can do next, in plain words.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {["Free", "No sign-up", "We never sell your answers"].map((b) => (
              <li key={b} className="flex items-center gap-2 text-lg text-foreground/90">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-10" aria-label="Debt Help Finder">
        <SeniorDebtFinder />
      </section>

      <div className="print:hidden">
        <SeniorHelpResources />
        <FAQ items={FAQS} />
        <RelatedResources groups={RELATED} />
      </div>
    </>
  );
}
