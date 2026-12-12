import type { Metadata } from "next";
import Link from "next/link";
import { InsolvencyCalculator } from "@/components/tools/InsolvencyCalculator";
import { TrustSignals } from "@/components/TrustSignals";
import { TrustBox } from "@/components/TrustBox";
import { FAQ } from "@/components/FAQ";
import { RelatedResources } from "@/components/RelatedResources";
import type { ResourceGroup } from "@/components/RelatedResources";
import { KeyTakeaway, CommonMistakes, NextSteps } from "@/components/ContentAuthorityBlocks";
import { faqJsonLd, breadcrumbJsonLd, howToJsonLd } from "@/lib/schema";
import { CheckCircle2 } from "lucide-react";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/insolvency-calculator";

export const metadata: Metadata = {
  title: "1099-C Insolvency Calculator — Is Canceled Debt Taxable? | WeHelpFinance",
  description:
    "Free insolvency calculator for canceled or settled debt. Uses the IRS Pub 4681 worksheet to estimate how much may be excluded with Form 982 and how much may be taxable.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Free 1099-C Insolvency Calculator | WeHelpFinance",
    description:
      "Settled a debt and got a 1099-C? Check whether you were insolvent and how much of the canceled debt may be excluded from income. Free, private, no sign-up.",
    url: CANONICAL,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "1099-C Insolvency Calculator | WeHelpFinance",
    description: "Is your canceled debt taxable? Run the IRS insolvency test in minutes, no sign-up.",
  },
};

const FAQS = [
  {
    q: "Is canceled or settled debt taxable?",
    a: "Generally, yes. When a creditor forgives part of what you owe — for example, you settle a $10,000 card balance for $4,000 — the IRS treats the $6,000 canceled as income. You must report it even if you don't receive a Form 1099-C, unless an exception or exclusion applies. Insolvency is one of the most common exclusions for people who settle debt.",
  },
  {
    q: "What does insolvent mean for taxes?",
    a: "Under IRS rules, you were insolvent to the extent your total liabilities were more than the fair market value of your total assets immediately before the debt was canceled. If you owed $50,000 and everything you owned was worth $40,000, you were insolvent by $10,000.",
  },
  {
    q: "How much canceled debt can the insolvency exclusion cover?",
    a: "Up to the amount you were insolvent by, and never more than the debt canceled. If $6,000 was canceled and you were insolvent by $4,000, you can exclude $4,000; the other $2,000 is generally taxable. If you were insolvent by $8,000, all $6,000 can be excluded.",
  },
  {
    q: "Do retirement accounts count as assets for insolvency?",
    a: "Yes. IRS Publication 4681 says assets include the value of everything you own, including interests in retirement accounts and pension plans — even though creditors usually can't reach those accounts. Leaving out a 401(k) or IRA is one of the most common reasons an insolvency claim is wrong.",
  },
  {
    q: "How do I claim the insolvency exclusion?",
    a: "Attach Form 982 to your federal tax return. Check the box on line 1b (insolvency) and enter the excluded amount on line 2. Excluding canceled debt generally means reducing certain tax attributes in Part II of the form. Keep your worksheet and the values you used as records.",
  },
  {
    q: "What if I didn't get a Form 1099-C?",
    a: "Creditors must file Form 1099-C when they cancel $600 or more of a debt. If less was canceled, or the form never arrived, the canceled amount is still income you must report unless an exclusion such as insolvency applies. If you expected a form and didn't get one, ask the creditor.",
  },
  {
    q: "Does this apply to debt canceled in bankruptcy?",
    a: "No. Debt canceled in a Chapter 7, 11, or 13 bankruptcy case falls under the bankruptcy exclusion instead, and the insolvency exclusion doesn't apply to it. Mortgage debt on your main home and qualified farm or business real property debt also have their own rules. Ask a tax professional if any of these fit your situation.",
  },
];

const HOWTO_STEPS = [
  { name: "Enter the canceled amount", text: "Use box 2 of your Form 1099-C, or the balance owed minus what you paid to settle it." },
  { name: "List every debt you had right before the cancellation", text: "Credit cards (including the full balance of the canceled debt), mortgages, car loans, medical bills, student loans, past-due bills, taxes owed, judgments, and any other debts." },
  { name: "List what everything you owned was worth", text: "Use fair market value on the same date: cash, real estate, vehicles, retirement and pension accounts, investments, life insurance cash value, and household belongings." },
  { name: "Read your result", text: "See how much you were insolvent by, how much of the canceled debt may be excluded on Form 982, and how much may still be taxable." },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "More Tools",
    links: [
      { href: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
      { href: "/financial-tools/letter-generator", label: "Debt Letter Generator" },
      { href: "/financial-tools", label: "All Financial Tools" },
    ],
  },
  {
    heading: "Related Services",
    links: [
      { href: "/debt-settlement", label: "Debt Settlement" },
      { href: "/tax-relief", label: "Tax Relief" },
      { href: "/irs-debt-relief", label: "IRS Debt Relief" },
    ],
  },
  {
    heading: "Learn More",
    links: [
      { href: "/debt-settlement-vs-bankruptcy", label: "Settlement vs. Bankruptcy" },
      { href: "/editorial-policy", label: "Our Editorial Standards" },
    ],
  },
];

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "https://www.wehelpfinance.com/" },
              { name: "Financial Tools", path: "https://www.wehelpfinance.com/financial-tools" },
              { name: "Insolvency Calculator", path: CANONICAL },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            howToJsonLd({
              name: "How to check if canceled debt is excluded by insolvency",
              description:
                "Use the free WeHelpFinance Insolvency Calculator to run the IRS Publication 4681 insolvency test and estimate how much canceled debt may be excluded from income.",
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
            name: "Canceled Debt Insolvency Calculator",
            url: CANONICAL,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            provider: {
              "@type": "Organization",
              name: "WeHelpFinance",
              url: "https://www.wehelpfinance.com",
            },
          }),
        }}
      />

      {/* ── Hero ── */}
      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-4xl py-12 lg:py-16">
          <nav className="mb-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools" className="hover:text-primary">Financial Tools</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Insolvency Calculator</span>
          </nav>

          <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Free Tool · No Sign-Up
          </span>
          <h1 className="mt-4">1099-C Insolvency Calculator</h1>
          <p className="mt-3 max-w-2xl text-base text-muted-foreground sm:mt-4 sm:text-lg">
            Settled a debt or got a Form 1099-C? Run the IRS insolvency test to see how much of the
            canceled debt may be excluded from your income — and how much may still be taxable.
          </p>

          <ul className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 sm:mt-6 sm:grid sm:grid-cols-3 sm:gap-2.5">
            {[
              "Follows the IRS Pub 4681 worksheet",
              "Form 982 amounts shown",
              "Nothing saved or submitted",
            ].map((b) => (
              <li key={b} className="flex items-center gap-2 text-sm text-foreground/90">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-success" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Quick answer (answer-engine friendly) ── */}
      <section className="container-page max-w-4xl pt-8">
        <div className="rounded-2xl border border-border bg-card p-5 text-sm leading-relaxed text-foreground/90 sm:text-base">
          <p className="!m-0">
            <strong>Short answer:</strong> canceled or settled debt is generally taxable income.
            If your total debts were more than the fair market value of everything you owned
            immediately before the cancellation, you were <strong>insolvent</strong>, and you can
            exclude canceled debt up to the amount you were insolvent by. You claim it on IRS
            Form 982. Example: $6,000 canceled, insolvent by $4,000 — $4,000 may be excluded and
            $2,000 stays taxable.
          </p>
        </div>
      </section>

      {/* ── Calculator ── */}
      <section className="container-page py-10" aria-label="Canceled debt insolvency calculator">
        <InsolvencyCalculator />
      </section>

      <section className="container-page max-w-5xl pb-4">
        <TrustSignals variant="compact" />
      </section>

      {/* ── Educational content ── */}
      <section className="container-page max-w-4xl py-10">
        <div className="prose prose-slate max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-p:text-foreground/90 prose-p:leading-relaxed">
          <h2>Why settled debt can show up on your tax return</h2>
          <p>
            When a creditor accepts less than the full balance, the part it forgives is called
            canceled debt (or cancellation of debt income). The IRS generally counts it as
            ordinary income in the year it was canceled. If $600 or more is canceled, the creditor
            files <strong>Form 1099-C</strong> and sends you a copy, with the canceled amount in
            box 2. That's why people who finish a{" "}
            <Link href="/debt-settlement">debt settlement</Link> program are often surprised by a
            tax form the following January.
          </p>

          <h2>How the insolvency exclusion works</h2>
          <p>
            The IRS lets you leave canceled debt out of income to the extent you were{" "}
            <strong>insolvent immediately before the cancellation</strong> — meaning your total
            liabilities were more than the fair market value of your total assets. The exclusion
            is limited to the smaller of two numbers: the debt canceled, or the amount you were
            insolvent by. This calculator follows the Insolvency Worksheet in IRS Publication 4681:
            debts go on lines 1–14, assets on lines 16–36, and the difference on line 38.
          </p>

          <h2>A worked example</h2>
          <p>
            Say you owed $10,000 on a credit card and settled it for $4,000, so $6,000 was
            canceled. Right before the settlement you owed $52,000 in total (including that
            $10,000 card), and everything you owned — car, bank balance, a small 401(k), household
            goods — was worth $49,000. You were insolvent by <strong>$3,000</strong>. You may
            exclude $3,000 on Form 982, and the other <strong>$3,000</strong> is generally
            taxable. At a 22% federal rate, that's roughly $660 of federal tax instead of $1,320.
          </p>

          <h2>What counts — and what people forget</h2>
          <p>
            <strong>Debts</strong> include the full balance of the debt being canceled (not just
            the forgiven part), plus mortgages, car loans, medical bills, student loans, past-due
            bills, taxes still owed, judgments, and business debts you're personally liable for.{" "}
            <strong>Assets</strong> are counted at what they would sell for on that date, and they
            include retirement accounts and pension interests even though creditors usually can't
            touch them. Use values from the date of the cancellation, not today.
          </p>

          <h2>When this calculator doesn't apply</h2>
          <p>
            Debt canceled in a bankruptcy case uses the bankruptcy exclusion instead. Canceled
            mortgage debt on your main home, and qualified farm or business real property debt,
            have their own rules. If more than one debt was canceled on different dates, each one
            is tested on its own date. If you're weighing settlement against bankruptcy in the
            first place, see{" "}
            <Link href="/debt-settlement-vs-bankruptcy">debt settlement vs. bankruptcy</Link>.
          </p>
        </div>

        <KeyTakeaway>
          <strong>The exclusion can only be as big as the gap between what you owed and what you
          owned.</strong> Count everything — retirement accounts included — at its value on the
          cancellation date, include the full balance of the settled debt, and claim the result
          on Form 982. This tool gives you an estimate to take to your tax preparer, not a filing.
        </KeyTakeaway>

        <CommonMistakes
          items={[
            {
              mistake: "Leaving out retirement accounts",
              reality: "Publication 4681 counts 401(k), IRA, and pension interests as assets. Leaving them out can overstate your insolvency.",
            },
            {
              mistake: "Listing only the forgiven part of the settled debt",
              reality: "Your liabilities include the full balance owed right before the cancellation. If you owed $10,000 and $6,000 was forgiven, list $10,000.",
            },
            {
              mistake: "Using today's values instead of the cancellation date",
              reality: "Insolvency is measured immediately before the debt was canceled. A raise, a new car, or a paid-off loan afterward doesn't change the test.",
            },
            {
              mistake: "Assuming no 1099-C means nothing to report",
              reality: "The $600 rule is about when the creditor must file the form. Canceled debt is still income unless an exclusion applies.",
            },
          ]}
        />

        <div className="prose prose-slate max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-p:text-foreground/90 prose-p:leading-relaxed">
          <h2>Authoritative references</h2>
          <p>
            The rules and the worksheet this tool follows are in IRS{" "}
            <a href="https://www.irs.gov/publications/p4681" target="_blank" rel="noopener noreferrer">
              Publication 4681, Canceled Debts, Foreclosures, Repossessions, and Abandonments
            </a>
            . How to claim the exclusion is in the{" "}
            <a href="https://www.irs.gov/instructions/i982" target="_blank" rel="noopener noreferrer">
              Instructions for Form 982
            </a>
            . When creditors must file a 1099-C is on the IRS page{" "}
            <a href="https://www.irs.gov/forms-pubs/about-form-1099-c" target="_blank" rel="noopener noreferrer">
              About Form 1099-C
            </a>
            , and the Taxpayer Advocate Service has a plain-English overview of{" "}
            <a
              href="https://www.taxpayeradvocate.irs.gov/get-help/general/cancellation-of-debt/"
              target="_blank"
              rel="noopener noreferrer"
            >
              cancellation of debt
            </a>
            .
          </p>
          <p className="text-sm text-muted-foreground">
            Educational estimate only — not tax or legal advice. WeHelpFinance is not a tax
            preparer. Confirm your numbers and filing with a qualified tax professional.
          </p>
        </div>

        <NextSteps
          steps={[
            { label: "Estimate what a settlement could save first", href: "/debt-settlement-calculator" },
            { label: "Owe the IRS? See tax relief options", href: "/tax-relief" },
            { label: "Talk it through with a free specialist", href: "/get-help" },
          ]}
        />
      </section>

      {/* ── FAQ (visible + in schema) ── */}
      <FAQ items={FAQS} title="Canceled debt and insolvency, answered" />

      <RelatedResources groups={RELATED} />
      <TrustBox />
    </>
  );
}
