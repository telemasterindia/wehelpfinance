import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { ProtectedBenefitsCalculator } from "@/components/tools/ProtectedBenefitsCalculator";
import { TrustSignals } from "@/components/TrustSignals";
import { TrustBox } from "@/components/TrustBox";
import { FAQ } from "@/components/FAQ";
import { RelatedResources } from "@/components/RelatedResources";
import type { ResourceGroup } from "@/components/RelatedResources";
import { KeyTakeaway, CommonMistakes, NextSteps } from "@/components/ContentAuthorityBlocks";
import { faqJsonLd, breadcrumbJsonLd, howToJsonLd } from "@/lib/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/social-security-garnishment-calculator";
const TITLE = "Can Collectors Take Social Security From My Bank? Free Calculator | WeHelpFinance";
const DESCRIPTION =
  "Free calculator for seniors and anyone on Social Security, SSI or VA benefits: see how much of your bank balance a debt collector's garnishment can't touch under the federal two-month rule.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  { q: "Can a credit card company take my Social Security?", a: "Not by garnishing your benefits. Social Security, SSI and VA benefits are generally protected from private creditors like credit card companies, medical billers and debt buyers. If a creditor sues and gets a court order for your bank account, the bank must protect up to two months of benefits that were direct-deposited." },
  { q: "How much of my bank account is protected?", a: "The smaller of two numbers: the federal benefits direct-deposited into the account during the two-month lookback period, or your balance on the day the bank reviews the account. This calculator does that math for you." },
  { q: "Which benefits count?", a: "Payments from the Social Security Administration (Social Security and SSI), the Department of Veterans Affairs, the Office of Personnel Management (federal civil service retirement) and the Railroad Retirement Board, when paid by direct deposit." },
  { q: "Does this protect me from the IRS or federal student loans?", a: "Not always. The federal government and state child support agencies can use different collection rules, and the bank may not apply the automatic protection to their orders." },
  { q: "Do I need to do anything to get the protection?", a: "No. The bank must apply it on its own when it gets a garnishment order. Keep your bank's notice if your account is ever frozen." },
];

const HOWTO_STEPS = [
  { name: "Enter your balance", text: "The current balance of the account your benefits are paid into." },
  { name: "Enter your monthly benefits", text: "Social Security, SSI, VA, federal retirement or Railroad Retirement." },
  { name: "Pick the type of debt", text: "Private debts get the automatic protection; federal debts and child support may not." },
  { name: "Read your result", text: "See how much is protected and how much may be at risk." },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "More tools for seniors",
    links: [
      { href: "/financial-tools/senior-debt-help", label: "Debt Help Finder for seniors" },
      { href: "/financial-tools/retirement-income-debt-calculator", label: "Retirement income debt calculator" },
      { href: "/financial-tools/401k-withdrawal-to-pay-debt-calculator", label: "401(k) withdrawal cost calculator" },
      { href: "/financial-tools/am-i-protected", label: "Am I Protected? checker" },
    ],
  },
  {
    heading: "Get help",
    links: [
      { href: "/get-help", label: "Free debt review" },
      { href: "/debt-relief", label: "Debt Relief" },
      { href: "/financial-tools", label: "All Financial Tools" },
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
              { name: "Social Security Garnishment Calculator", path: CANONICAL },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            howToJsonLd({
              name: "How to use the Social Security Garnishment Calculator",
              description: DESCRIPTION,
              steps: HOWTO_STEPS,
            })
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Social Security Garnishment Calculator",
            url: CANONICAL,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            provider: { "@type": "Organization", name: "WeHelpFinance", url: "https://www.wehelpfinance.com" },
          }),
        }}
      />

      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-4xl py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 text-base text-muted-foreground">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools" className="hover:text-primary">Financial Tools</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools#seniors" className="hover:text-primary">For Seniors</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Social Security Garnishment Calculator</span>
          </nav>
          <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Free Tool for Seniors · No Sign-Up
          </span>
          <h1 className="mt-4">Can a debt collector take Social Security from my bank account?</h1>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            Enter your balance and the benefits paid into your account. See how much the bank must protect if a collector gets a court order, and how much may be at risk.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {["Based on the federal two-month rule", "Social Security, SSI, VA and federal pensions", "Nothing saved or submitted"].map((b) => (
              <li key={b} className="flex items-center gap-2 text-lg text-foreground/90">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page max-w-4xl pt-8">
        <div className="rounded-2xl border border-border bg-card p-5 text-base leading-relaxed text-foreground/90">
          <p className="!m-0">
            <strong>Short answer:</strong> Usually not. When a private creditor sends your bank a garnishment order, the bank must look back two months and protect the federal benefits that were direct-deposited in that time, up to your balance. You don&rsquo;t have to ask for it. Example: $1,600 a month of Social Security and a $4,000 balance means $3,200 is protected and $800 could be frozen.
          </p>
        </div>
      </section>

      <section className="container-page py-10" aria-label="Social Security Garnishment Calculator">
        <ProtectedBenefitsCalculator />
      </section>

      <section className="container-page max-w-5xl pb-4">
        <TrustSignals variant="compact" />
      </section>

      <section className="container-page max-w-4xl py-10">
        <div className="prose prose-slate max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-p:text-foreground/90 prose-p:text-lg prose-p:leading-relaxed">
          <h2>How the two-month rule works</h2>
          <p>
            A federal rule from the Treasury Department (31 CFR Part 212) covers bank accounts that receive Social Security, SSI, VA benefits, federal civil service retirement or Railroad Retirement by direct deposit. Within two business days of getting a garnishment order, the bank must review the account. It adds up the benefit payments deposited in the last two months and protects the smaller of that total or your balance. You keep full use of that money.
          </p>

          <h2>What isn&rsquo;t covered automatically</h2>
          <p>
            Money above two months of benefits, like savings from earlier years or other deposits, isn&rsquo;t protected by this rule. Your state may still protect some of it, but you may have to claim that yourself. Benefits paid by paper check, or cashed and deposited by you, don&rsquo;t get the automatic review either. Orders for federal debts or child support follow their own rules.
          </p>

          <h2>Why seniors are often surprised</h2>
          <p>
            Many older adults keep a few months of benefits in one account as a cushion. A frozen account can then hold up rent and medicine money for days. Knowing your protected amount ahead of time helps you plan, and talking to someone early about the debt itself can stop it from reaching court at all.
          </p>
        </div>

        <KeyTakeaway>
          Two months of direct-deposited federal benefits are protected from a private creditor&rsquo;s bank garnishment, automatically. Anything above that may be frozen, so it helps to know your number before a collector gets that far.
        </KeyTakeaway>

        <CommonMistakes
          items={[
            { mistake: "Thinking all the money in the account is safe", reality: "Only up to two months of benefit deposits is automatically protected. Older savings in the same account can be frozen." },
            { mistake: "Assuming a paper check gets the same protection", reality: "The automatic review only covers benefits paid by direct deposit." },
            { mistake: "Waiting until the account is frozen", reality: "Talking to someone about the debt early can keep it from turning into a court order." },
          ]}
        />

        <p className="mt-6 text-sm text-muted-foreground">
          The rule this tool follows is the Treasury regulation at 31 CFR Part 212, Garnishment of Accounts Containing Federal Benefit Payments. Educational estimate only, not legal or tax advice. WeHelpFinance is not a law firm.
        </p>

        <NextSteps
          steps={[
            { label: "Find out what else is protected", href: "/financial-tools/am-i-protected" },
            { label: "Get a step-by-step plan for seniors", href: "/financial-tools/senior-debt-help" },
            { label: "Talk to our team for free", href: "/get-help" },
          ]}
        />
      </section>

      <FAQ items={FAQS} />

      <RelatedResources groups={RELATED} />
      <TrustBox />
    </>
  );
}
