import type { Metadata } from "next";
import Link from "next/link";
import { TrustBox } from "@/components/TrustBox";
import { InlineCTA } from "@/components/BlogPost";
import { FAQ } from "@/components/FAQ";
import { RelatedResources } from "@/components/RelatedResources";
import type { ResourceGroup } from "@/components/RelatedResources";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import {
  Calculator, PiggyBank, Scale, Wallet, ArrowRight, ShieldCheck,
  BookOpen, LockKeyhole, Home, Gauge, Map, FileText, HeartHandshake, Phone, Files,
} from "lucide-react";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools";

export const metadata: Metadata = {
  title: "Free Financial Tools & Calculators | WeHelpFinance",
  description:
    "Free financial calculators and tools with no sign-up: debt payoff, debt settlement, DTI, personal loans, budget planner, and a debt letter generator.",
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: "Free Financial Tools & Calculators | WeHelpFinance",
    description:
      "Plan your debt payoff, estimate settlement savings, and understand your options — free tools, no email required.",
    url: CANONICAL,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Financial Tools | WeHelpFinance",
    description: "Debt payoff planner, settlement estimator, and more — free, no sign-up.",
  },
};

const FAQS = [
  {
    q: "Are these calculators really free?",
    a: "Yes — every tool on this page is completely free, with no sign-up, no email capture, and no credit check. They run entirely in your browser; nothing you type is saved or submitted anywhere.",
  },
  {
    q: "How are the calculations verified?",
    a: "Each tool's methodology is documented on its page and built from standard financial math — monthly compounding at APR/12, industry-average settlement ranges from AFCC data, and the same payoff mechanics taught by nonprofit credit counselors. Content is reviewed under our editorial policy before publishing.",
  },
  {
    q: "Will these tools tell me which debt option is right for me?",
    a: "They'll show you the honest math — payoff timelines, interest costs, and realistic settlement ranges. What they can't see is your full situation: income stability, hardship, credit goals. That's why every tool pairs its results with a free, no-obligation specialist consultation for people who want a human read on their options.",
  },
  {
    q: "What tools are coming next?",
    a: "A loan comparison calculator (personal loan vs. current cards), a debt-to-income ratio checker for mortgage and refinance planning, and a simple budget planner. Each will follow the same standard: free, private, no sign-up.",
  },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "Related Services",
    links: [
      { href: "/debt-relief", label: "Debt Relief" },
      { href: "/debt-consolidation", label: "Debt Consolidation" },
      { href: "/personal-loans", label: "Personal Loans" },
    ],
  },
  {
    heading: "Learn More",
    links: [
      { href: "/blog", label: "Financial Education Blog" },
      { href: "/research", label: "Research Reports" },
      { href: "/editorial-policy", label: "Our Editorial Standards" },
    ],
  },
];

const LIVE_TOOLS = [
  {
    href: "/financial-tools/financial-health-score",
    name: "Financial Health Score",
    description:
      "Your whole financial picture in one 0–100 score — disclosed weights, a personalized action plan, and a what-if simulator that shows which lever moves your number most.",
    icon: Gauge,
    badge: "Flagship",
    featured: true,
  },
  {
    href: "/debt-settlement-calculator",
    name: "Debt Settlement Calculator",
    description:
      "Estimate what your debt could realistically settle for, program costs, and your savings versus minimum payments.",
    icon: Scale,
    badge: "Popular",
    featured: false,
  },
  {
    href: "/financial-tools/insolvency-calculator",
    name: "Canceled Debt Insolvency Calculator",
    description:
      "Got a 1099-C? Check whether you were insolvent, how much of the canceled debt may be excluded with Form 982, and how much may still be taxable.",
    icon: FileText,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/debt-payoff-calculator",
    name: "Debt Payoff Calculator",
    description:
      "Enter unlimited debts and compare the Snowball and Avalanche methods side by side — debt-free date, total interest, and live charts.",
    icon: Calculator,
    badge: "Free",
    featured: true,
  },
  {
    href: "/financial-tools/debt-solutions-comparison",
    name: "Debt Solutions Comparison",
    description:
      "Minimum payments vs. settlement vs. consolidation vs. DMP — every path's payment, timeline, cost, and credit impact in one honest table.",
    icon: Scale,
    badge: "Popular",
    featured: false,
  },
  {
    href: "/financial-tools/dti-calculator",
    name: "Debt-to-Income (DTI) Calculator",
    description:
      "Front-end and back-end DTI computed the way lenders do — with qualification bands and the exact dollars of debt to eliminate.",
    icon: Scale,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/debt-freedom-planner",
    name: "Debt Freedom Planner",
    description:
      "Six payoff strategies — minimums, snowball, avalanche, consolidation, settlement, hybrid — priced side by side with a goal-based recommendation and milestone timeline.",
    icon: Map,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/budget-planner",
    name: "Budget Planner",
    description:
      "Map every dollar, get a Budget Health Score with disclosed factors, compare against 50/30/20, and simulate improvements instantly.",
    icon: PiggyBank,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/consumer-rights-wizard",
    name: "Consumer Rights & Debt Options Wizard",
    description:
      "Know your rights with debt collectors, understand debt validation, and see every option worth exploring — a guided educational wizard with a printable summary.",
    icon: Scale,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/letter-generator",
    name: "Debt Letter Generator",
    description:
      "Build a debt validation, collection dispute, stop-contact, judgment-proof, stop-robocalls, hardship, settlement, or paid-in-full letter — edit it, then print or save as PDF. Nothing is stored.",
    icon: FileText,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/multi-letter-builder",
    name: "Multi-Creditor Letter Builder",
    description:
      "Enter your details once, add every collector, and print a separate validation, stop-contact, judgment-proof, dispute or hardship letter for each one.",
    icon: Files,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/collector-tracker",
    name: "Collector Tracker",
    description:
      "Call log, collector contacts and certified mail tracker in one place. Flags calls that may break federal rules, like 7 calls in 7 days, and counts down your 30-day validation window. Saved only on your device.",
    icon: Phone,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/personal-loan-calculator",
    name: "Personal Loan Calculator",
    description:
      "A realistic APR range for your credit profile, your payment, and your DTI before and after the loan — plus how it compares with settlement.",
    icon: Wallet,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/mortgage-refinance-calculator",
    name: "Mortgage Refinance Calculator",
    description:
      "New payment, break-even on closing costs, true lifetime cost, and your DTI before and after — including when staying put wins.",
    icon: Home,
    badge: "New",
    featured: false,
  },
  {
    href: "/financial-tools/am-i-protected",
    name: "Am I Protected? Checker",
    description:
      "See which of your income and assets are usually safe from debt collectors, like wages, retirement accounts, your home and car, with clear green, yellow and red results.",
    icon: ShieldCheck,
    badge: "New",
    featured: false,
  },
];

// Tools built for older adults and retirees — shown in their own
// "For seniors" section (anchor #seniors) below the general tools.
const SENIOR_TOOLS = [
 {
    href: "/financial-tools/senior-debt-help",
    name: "Debt Help Finder for Seniors",
    description:
      "Answer 8 simple questions and get a plain-language plan to stop collector calls, protect your income, and respond if you're sued.",
    icon: HeartHandshake,
    badge: "Seniors",
    featured: true,
  },
  {
    href: "/financial-tools/social-security-garnishment-calculator",
    name: "Social Security Garnishment Calculator",
    description:
      "See how much of your bank balance a debt collector can't touch when Social Security, SSI, VA or a federal pension is direct-deposited.",
    icon: ShieldCheck,
    badge: "Seniors",
    featured: false,
  },
  {
    href: "/financial-tools/retirement-income-debt-calculator",
    name: "Retirement Income Debt Calculator",
    description:
      "On Social Security or a pension? See what's left after bills and minimum payments, and how long your debt will take to pay off.",
    icon: PiggyBank,
    badge: "Seniors",
    featured: false,
  },
  {
    href: "/financial-tools/401k-withdrawal-to-pay-debt-calculator",
    name: "401(k) & IRA Withdrawal Cost Calculator",
    description:
      "Thinking of cashing out retirement savings to pay cards? See the taxes, the 10% early withdrawal tax and the growth you'd give up.",
    icon: Wallet,
    badge: "Seniors",
    featured: false,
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
              { name: "Financial Tools", path: CANONICAL },
            ])
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "CollectionPage",
            name: "Free Financial Tools & Calculators",
            url: CANONICAL,
            description:
              "Free financial calculators from WeHelpFinance: debt payoff planning, settlement savings estimation, and more.",
            mainEntity: {
              "@type": "ItemList",
              itemListElement: [...LIVE_TOOLS, ...SENIOR_TOOLS].map((t, i) => ({
                "@type": "ListItem",
                position: i + 1,
                name: t.name,
                url: `https://www.wehelpfinance.com${t.href}`,
              })),
            },
          }),
        }}
      />

      {/* ── Hero ── */}
      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-4xl py-14 lg:py-20">
          <nav className="mb-6 text-sm text-muted-foreground" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Financial Tools</span>
          </nav>

          <h1>Free Financial Tools &amp; Calculators</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Plan your payoff, estimate settlement savings, and see the honest math behind your
            options — free, private, and with no sign-up. Numbers first, decisions second.
          </p>

          <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-foreground/90">
            <span className="inline-flex items-center gap-1.5">
              <LockKeyhole className="h-4 w-4 text-primary" aria-hidden="true" /> Nothing saved or submitted
            </span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" /> No email required
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" /> Methodology on every tool
            </span>
          </div>

          <a
            href="#seniors"
            className="mt-6 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-card px-4 py-2 text-sm font-semibold text-primary transition hover:border-primary"
          >
            <HeartHandshake className="h-4 w-4" aria-hidden="true" /> Tools for seniors and retirees
          </a>
        </div>
      </section>

      {/* ── Live tools ── */}
      <section className="container-page py-12" aria-labelledby="live-tools-heading">
        <h2 id="live-tools-heading" className="mb-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          Available now
        </h2>
        <div className="grid gap-6 md:grid-cols-2">
          {LIVE_TOOLS.map((t) => {
            const Icon = t.icon;
            return (
              <Link
                key={t.href}
                href={t.href}
                className={`group flex flex-col rounded-3xl border bg-card p-6 transition hover:border-primary hover:shadow-md lg:p-8 ${
                  t.featured ? "border-primary/40 bg-primary-soft/20" : "border-border"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft">
                    <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                  </span>
                  <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                    {t.badge}
                  </span>
                </div>
                <h3 className="mt-4 font-display text-xl font-semibold text-foreground group-hover:text-primary">
                  {t.name}
                </h3>
                <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                  {t.description}
                </p>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                  Open {t.name}
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ── For seniors ── */}
      <section id="seniors" className="container-page scroll-mt-24 pb-12" aria-labelledby="senior-tools-heading">
        <div className="rounded-3xl border border-primary/30 bg-primary-soft/20 p-6 lg:p-8">
          <h2 id="senior-tools-heading" className="!mt-0 font-display text-2xl text-foreground">
            For seniors and retirees
          </h2>
          <p className="mt-2 max-w-2xl text-lg leading-relaxed text-muted-foreground">
            Living on Social Security, a pension or retirement savings? These free tools are built
            for your situation, in plain words, with no sign-up.
          </p>
          <div className="mt-6 grid gap-6 md:grid-cols-2">
            {SENIOR_TOOLS.map((t) => {
              const Icon = t.icon;
              return (
                <Link
                  key={t.href}
                  href={t.href}
                  className={`group flex flex-col rounded-3xl border bg-card p-6 transition hover:border-primary hover:shadow-md lg:p-8 ${
                    t.featured ? "border-primary/40 bg-primary-soft/20" : "border-border"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid h-12 w-12 place-items-center rounded-2xl bg-primary-soft">
                      <Icon className="h-6 w-6 text-primary" aria-hidden="true" />
                    </span>
                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                      {t.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-semibold text-foreground group-hover:text-primary">
                    {t.name}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">
                    {t.description}
                  </p>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                    Open {t.name}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Why these tools exist ── */}
      <section className="container-page max-w-4xl pb-12">
        <div className="rounded-3xl border border-border bg-card p-6 lg:p-8">
          <h2 className="!mt-0 font-display text-xl text-foreground">Why we build these tools</h2>
          <p className="mt-3 text-[15px] leading-relaxed text-muted-foreground">
            Most debt decisions get made under stress, without clear numbers. These calculators
            exist to fix that: see your real payoff timeline, your real interest cost, and the
            real difference between strategies — before you talk to anyone. Every tool documents
            its assumptions, uses standard financial math, and is reviewed under our{" "}
            <Link href="/editorial-policy" className="text-primary underline-offset-2 hover:underline">
              editorial standards
            </Link>
            . And when the numbers say your situation needs more than a strategy, a free
            specialist consultation is one click away — never a requirement.
          </p>
        </div>
      </section>

      <section className="container-page max-w-5xl">
        <InlineCTA
          heading="Rather talk it through with a specialist?"
          subtext="Free, no-obligation consultation about your debt, tax or loan options."
          ctaLabel="Get Free Help"
          ctaHref="/get-help?source=financial_tools_hub"
        />
      </section>

      <FAQ items={FAQS} title="About these tools" />

      <RelatedResources groups={RELATED} />
      <TrustBox />
    </>
  );
}

