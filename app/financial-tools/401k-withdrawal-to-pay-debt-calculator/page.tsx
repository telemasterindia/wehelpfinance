import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { RetirementWithdrawalCalculator } from "@/components/tools/RetirementWithdrawalCalculator";
import { TrustSignals } from "@/components/TrustSignals";
import { TrustBox } from "@/components/TrustBox";
import { FAQ } from "@/components/FAQ";
import { RelatedResources } from "@/components/RelatedResources";
import type { ResourceGroup } from "@/components/RelatedResources";
import { KeyTakeaway, CommonMistakes, NextSteps } from "@/components/ContentAuthorityBlocks";
import { faqJsonLd, breadcrumbJsonLd, howToJsonLd } from "@/lib/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/401k-withdrawal-to-pay-debt-calculator";
const TITLE = "Should I Use My 401(k) or IRA to Pay Off Debt? Cost Calculator | WeHelpFinance";
const DESCRIPTION =
  "See the real cost of cashing out a 401(k), 403(b) or IRA to pay credit cards: federal and state tax, the 10% early withdrawal tax, 20% withholding and growth you give up. Free, private.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  { q: "Is it smart to use my 401(k) to pay off credit card debt?", a: "It can cost much more than it looks, because the withdrawal is taxed and may include a 10% additional tax before age 59½. The money also loses the protection it had inside the account. Compare the full cost with other debt options first." },
  { q: "How much tax will I pay on a 401(k) withdrawal?", a: "Your federal income tax rate on the withdrawal, plus any state income tax, plus a 10% additional tax if you're under 59½ and no exception applies. This calculator adds them up." },
  { q: "Why did my plan only send me 80%?", a: "Workplace plans must withhold 20% for federal tax on a taxable distribution paid to you. It counts toward your tax bill when you file." },
  { q: "Does this calculator work for a Roth IRA?", a: "No. Qualified Roth withdrawals follow different rules, so this tool covers traditional accounts only." },
  { q: "Can collectors take my 401(k) or IRA?", a: "Retirement accounts are usually protected from ordinary debt collectors while the money stays in the account. Use our Am I Protected checker to see what else is protected." },
];

const HOWTO_STEPS = [
  { name: "Enter the debt", text: "The amount you want to pay off." },
  { name: "Pick the account and your age", text: "Workplace plan or traditional IRA, and whether you're under 59½." },
  { name: "Pick your tax bracket", text: "Add your state income tax rate if your state taxes retirement income." },
  { name: "Read your result", text: "See the withdrawal needed, the taxes and the growth you'd give up." },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "More tools for seniors",
    links: [
      { href: "/financial-tools/senior-debt-help", label: "Debt Help Finder for seniors" },
      { href: "/financial-tools/social-security-garnishment-calculator", label: "Social Security garnishment calculator" },
      { href: "/financial-tools/retirement-income-debt-calculator", label: "Retirement income debt calculator" },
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
              { name: "401(k) Withdrawal to Pay Debt Calculator", path: CANONICAL },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            howToJsonLd({
              name: "How to use the 401(k) Withdrawal to Pay Debt Calculator",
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
            name: "401(k) Withdrawal to Pay Debt Calculator",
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
            <span className="text-foreground">401(k) Withdrawal to Pay Debt Calculator</span>
          </nav>
          <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Free Tool for Seniors · No Sign-Up
          </span>
          <h1 className="mt-4">What does it cost to pay debt from my 401(k) or IRA?</h1>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            Enter the debt you want to clear and your tax bracket. See how much you&rsquo;d really have to take out, what goes to taxes, and the growth you&rsquo;d give up.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {["Federal, state and 10% early withdrawal tax", "Shows the 20% workplace plan withholding", "Nothing saved or submitted"].map((b) => (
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
            <strong>Short answer:</strong> More than the debt itself. A traditional 401(k) or IRA withdrawal counts as taxable income, and before age 59½ a 10% additional tax may apply. Example: to clear $10,000 of debt in the 12% bracket with a 5% state tax, a 62-year-old would take out about $12,048, and about $2,048 goes to taxes.
          </p>
        </div>
      </section>

      <section className="container-page py-10" aria-label="401(k) Withdrawal to Pay Debt Calculator">
        <RetirementWithdrawalCalculator />
      </section>

      <section className="container-page max-w-5xl pb-4">
        <TrustSignals variant="compact" />
      </section>

      <section className="container-page max-w-4xl py-10">
        <div className="prose prose-slate max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-p:text-foreground/90 prose-p:text-lg prose-p:leading-relaxed">
          <h2>Why the withdrawal is bigger than the debt</h2>
          <p>
            The IRS counts money taken from a traditional 401(k), 403(b) or IRA as income for the year. To have $10,000 left after taxes you have to take out more than $10,000. Under age 59½, a 10% additional tax usually applies on top, unless an exception like a qualifying disability fits.
          </p>

          <h2>The 20% withholding surprise</h2>
          <p>
            A workplace plan has to hold back 20% for federal tax when it pays the money to you. That isn&rsquo;t your final tax. You might owe more when you file, or get some back. Either way, plan for receiving less than you ask for.
          </p>

          <h2>What else seniors should weigh</h2>
          <p>
            A larger taxable income can make more of your Social Security taxable. And money inside a retirement account is usually protected from ordinary debt collectors, but once you move it to your bank account to pay a card, that protection can be lost. Before using savings, it&rsquo;s worth comparing other ways to handle the debt.
          </p>
        </div>

        <KeyTakeaway>
          Paying credit cards from a traditional retirement account usually costs more than the balance itself, and it uses savings that collectors usually can&rsquo;t touch. Check the full cost first, then compare other options.
        </KeyTakeaway>

        <CommonMistakes
          items={[
            { mistake: "Taking out exactly the amount of the debt", reality: "Taxes come out of the withdrawal, so you'd come up short. Plan for the gross amount the calculator shows." },
            { mistake: "Forgetting state income tax", reality: "Many states tax retirement withdrawals. Enter your state's rate if it has one." },
            { mistake: "Treating the 20% withheld as the final tax", reality: "It's a prepayment. Your real tax depends on your whole year." },
          ]}
        />

        <p className="mt-6 text-sm text-muted-foreground">
          The tax rules this tool follows are in the IRS 401(k) Resource Guide on general distribution rules and IRS Publication 590-B for IRAs. Educational estimate only, not legal or tax advice. WeHelpFinance is not a law firm.
        </p>

        <NextSteps
          steps={[
            { label: "Check what you can afford on a fixed income", href: "/financial-tools/retirement-income-debt-calculator" },
            { label: "See what's protected from collectors", href: "/financial-tools/am-i-protected" },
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
