import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { FixedIncomeDebtCalculator } from "@/components/tools/FixedIncomeDebtCalculator";
import { TrustSignals } from "@/components/TrustSignals";
import { TrustBox } from "@/components/TrustBox";
import { FAQ } from "@/components/FAQ";
import { RelatedResources } from "@/components/RelatedResources";
import type { ResourceGroup } from "@/components/RelatedResources";
import { KeyTakeaway, CommonMistakes, NextSteps } from "@/components/ContentAuthorityBlocks";
import { faqJsonLd, breadcrumbJsonLd, howToJsonLd } from "@/lib/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/retirement-income-debt-calculator";
const TITLE = "Fixed Income Debt Calculator for Retirees & Seniors | WeHelpFinance";
const DESCRIPTION =
  "Living on Social Security or a pension? See what's left after bills and minimum payments, how long your debt will take to pay off, and whether your budget is in trouble. Free, private.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  { q: "How much debt is too much on a fixed income?", a: "There's no single number, but if minimum debt payments take more than about 20% of your monthly income, or you can't cover essentials and minimums together, your budget has very little room for a surprise bill." },
  { q: "Can a credit card company take my Social Security if I stop paying?", a: "Private creditors generally can't take Social Security, SSI or VA benefits. If they get a court order against your bank account, the bank must protect up to two months of direct-deposited benefits." },
  { q: "Should I use my 401(k) or IRA to pay off credit cards?", a: "Withdrawals are taxed as income and may raise the tax on your Social Security. See the real cost with our retirement withdrawal calculator before deciding." },
  { q: "What if I can't afford my minimum payments?", a: "Talk to someone before you fall far behind. Our debt specialists can review your debts and your options for free." },
  { q: "Is my information saved?", a: "No. Everything you type stays in your browser." },
];

const HOWTO_STEPS = [
  { name: "Enter your monthly income", text: "Social Security, SSI, pension and anything else that arrives each month." },
  { name: "Enter your essentials", text: "Housing, utilities, food, health costs, transportation and other bills." },
  { name: "Enter your debts", text: "Total owed, minimum payments and the average interest rate." },
  { name: "Read your result", text: "See what's left each month and how long the debt takes to pay off." },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "More tools for seniors",
    links: [
      { href: "/financial-tools/senior-debt-help", label: "Debt Help Finder for seniors" },
      { href: "/financial-tools/social-security-garnishment-calculator", label: "Social Security garnishment calculator" },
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
              { name: "Retirement Income Debt Calculator", path: CANONICAL },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            howToJsonLd({
              name: "How to use the Retirement Income Debt Calculator",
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
            name: "Retirement Income Debt Calculator",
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
            <span className="text-foreground">Retirement Income Debt Calculator</span>
          </nav>
          <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Free Tool for Seniors · No Sign-Up
          </span>
          <h1 className="mt-4">Can I afford my debt on a fixed income?</h1>
          <p className="mt-4 max-w-2xl text-xl leading-relaxed text-muted-foreground">
            Enter your Social Security, pension and monthly bills. See what&rsquo;s left after your minimum payments and how long your credit cards and medical bills will take to pay off.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {["Made for Social Security and pension income", "Payoff time at minimums and at your best pace", "Nothing saved or submitted"].map((b) => (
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
            <strong>Short answer:</strong> Add up your monthly income, subtract essentials like housing, food, utilities and health costs, then subtract your minimum debt payments. If what&rsquo;s left is below zero, or minimum payments take more than about a fifth of your income, your budget is under strain. Example: $1,900 of Social Security, $1,850 of essentials and $400 of minimums leaves you $350 short every month.
          </p>
        </div>
      </section>

      <section className="container-page py-10" aria-label="Retirement Income Debt Calculator">
        <FixedIncomeDebtCalculator />
      </section>

      <section className="container-page max-w-5xl pb-4">
        <TrustSignals variant="compact" />
      </section>

      <section className="container-page max-w-4xl py-10">
        <div className="prose prose-slate max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-p:text-foreground/90 prose-p:text-lg prose-p:leading-relaxed">
          <h2>Why debt feels heavier in retirement</h2>
          <p>
            Income in retirement rarely goes up much, but costs like rent, insurance and medicine do. A credit card balance that was easy to carry while working can take a growing share of a fixed check. Minimum payments are also designed to stretch a balance out for years, so paying only the minimum can mean decades of interest.
          </p>

          <h2>What the result means</h2>
          <p>
            If you have money left after minimums, putting all of it toward your highest-interest debt shortens the payoff a lot, and the calculator shows how much. If you&rsquo;re short each month, the problem won&rsquo;t fix itself. That&rsquo;s the point to talk to someone about a lower payment, before late fees and collection calls start.
          </p>

          <h2>Your benefits stay protected</h2>
          <p>
            Social Security and most federal benefits are generally protected from private debt collectors. Falling behind on a credit card can hurt your credit and bring calls, but a card company can&rsquo;t take your Social Security check. That means you have time to make a calm decision.
          </p>
        </div>

        <KeyTakeaway>
          If essentials plus minimum payments are more than your monthly income, the gap usually grows over time. Knowing the number lets you act early instead of borrowing more to keep up.
        </KeyTakeaway>

        <CommonMistakes
          items={[
            { mistake: "Paying only the minimum for years", reality: "Minimums shrink as the balance falls, so the debt can last a decade or more. Even a little extra each month saves real money." },
            { mistake: "Using new cards to pay old ones", reality: "Moving debt around on a fixed income usually adds fees and interest without lowering what you owe." },
            { mistake: "Cashing out retirement savings to pay cards", reality: "Withdrawals are taxed and the money loses the protection it had in the account." },
          ]}
        />

        <p className="mt-6 text-sm text-muted-foreground">
          Payoff times use standard monthly amortization math. Results are estimates; your creditors&rsquo; terms decide the real numbers. Educational estimate only, not legal or tax advice. WeHelpFinance is not a law firm.
        </p>

        <NextSteps
          steps={[
            { label: "See how much of your bank balance is protected", href: "/financial-tools/social-security-garnishment-calculator" },
            { label: "Build a full budget", href: "/financial-tools/budget-planner" },
            { label: "Get a free debt review", href: "/get-help" },
          ]}
        />
      </section>

      <FAQ items={FAQS} />

      <RelatedResources groups={RELATED} />
      <TrustBox />
    </>
  );
}
