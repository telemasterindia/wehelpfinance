import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogPost, AUTHORS, InlineCTA } from "@/components/BlogPost";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";
import { KeyTakeaway, NextSteps } from "@/components/ContentAuthorityBlocks";

const SLUG = "medical-debt-relief";
const TITLE = "Medical Debt Relief: Can You Settle Medical Bills for Less?";
const EXCERPT =
  "Medical bills can often be reduced or settled for less. How medical debt affects your credit in 2026, what to check first and when settlement makes sense.";
const PUBLISHED = "2026-12-16";
const AUTHOR = AUTHORS.financial_education;

export const metadata: Metadata = {
  title: `${TITLE} | WeHelpFinance`,
  description: EXCERPT,
  alternates: { canonical: `https://www.wehelpfinance.com/blog/${SLUG}` },
  openGraph: {
    title: TITLE,
    description: EXCERPT,
    url: `https://www.wehelpfinance.com/blog/${SLUG}`,
    type: "article",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: EXCERPT,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const FAQS = [
  {
    q: "Can you settle medical bills for less than you owe?",
    a: "Often, yes. Hospitals, doctors' offices and medical collection agencies regularly accept reduced amounts, especially for a lump sum or when the patient is in financial hardship. They aren't required to, so results vary.",
  },
  {
    q: "Does medical debt show up on credit reports in 2026?",
    a: "Less than it used to. In 2022 and 2023 the three nationwide credit bureaus said they would stop reporting paid medical collections, medical collections less than a year old and medical collections under $500. A 2025 federal rule that would have kept most medical bills out of credit reports used for lending was vacated by a federal court in July 2025, so larger unpaid medical collections can still appear in many states.",
  },
  {
    q: "Do some states ban medical debt on credit reports?",
    a: "Yes. More than a dozen states and Washington, D.C. now restrict or ban medical debt on credit reports, and the rules differ from state to state.",
  },
  {
    q: "Should I put medical bills on a credit card?",
    a: "Usually not without thinking it through. Moving a medical bill onto a credit card turns it into regular credit card debt, which can carry high interest and loses the special credit reporting treatment medical collections get.",
  },
  {
    q: "Do nonprofit hospitals have to offer financial help?",
    a: "Nonprofit hospitals that are tax-exempt under Section 501(c)(3) must have a written financial assistance policy, and the IRS requires them to make reasonable efforts to see whether a patient qualifies before taking extraordinary collection actions such as reporting to credit bureaus, selling the debt or suing.",
  },
  {
    q: "Can medical debt be included in a debt settlement program?",
    a: "Yes. Medical bills are unsecured debt, so they are commonly included in settlement programs alongside credit cards and personal loans.",
  },
];

const TOC = [
  { id: "short-answer", label: "The short answer" },
  { id: "credit", label: "How medical debt affects your credit now" },
  { id: "check-first", label: "What to check before you pay" },
  { id: "settling", label: "Settling medical bills" },
  { id: "credit-cards", label: "Medical bills on credit cards" },
  { id: "when-settlement", label: "When a settlement program makes sense" },
  { id: "sources", label: "Sources" },
];

const RELATED_ARTICLES = [
  {
    href: "/blog/how-does-debt-settlement-work",
    title: "How Does Debt Settlement Work? The Process, Step by Step",
    excerpt: "The full settlement process, from review to the last settled account.",
  },
  {
    href: "/blog/debt-help-for-seniors",
    title: "Debt Help for Seniors: Protect Your Social Security and Get Out of Debt",
    excerpt: "Medical bills are a common source of debt in retirement.",
  },
  {
    href: "/blog/how-much-does-debt-settlement-cost",
    title: "How Much Does Debt Settlement Cost? Fees, Savings and a Worked Example",
    excerpt: "What settlement costs, and when you pay.",
  },
];

const RELATED_SERVICES = [
  { href: "/collection-agency-rights", label: "Your Rights With Collection Agencies" },
  { href: "/debt-validation", label: "Debt Validation" },
  { href: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
  { href: "/get-help", label: "Get a Free Debt Review" },
];

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({
              title: TITLE,
              excerpt: EXCERPT,
              published: PUBLISHED,
              updated: PUBLISHED,
              slug: SLUG,
              author: AUTHOR.name,
            }),
          ),
        }}
      />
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
              { name: "Blog", path: "https://www.wehelpfinance.com/blog" },
              { name: TITLE, path: `https://www.wehelpfinance.com/blog/${SLUG}` },
            ]),
          ),
        }}
      />
      <BlogPost
        title={TITLE}
        excerpt={EXCERPT}
        publishedDate={PUBLISHED}
        readingTime={8}
        author={AUTHOR}
        category="Debt Relief"
        slug={SLUG}
        toc={TOC}
        faqs={FAQS}
        relatedArticles={RELATED_ARTICLES}
        relatedServices={RELATED_SERVICES}
        content={<Content />}
      />
    </>
  );
}

function Content() {
  return (
    <>
      <p>
        Medical debt is different from most debt. Nobody chooses to get sick
        or injured, the bills often arrive months later and the amounts can
        be confusing or simply wrong. The good news is that medical bills are
        among the most negotiable debts there are. This guide explains how
        medical debt affects your credit today, what to check before you pay
        and when settling makes sense.
      </p>

      <h2 id="short-answer">The Short Answer</h2>
      <KeyTakeaway>
        Yes, medical bills can often be reduced or settled for less than the
        full amount, either directly with the provider or with a collection
        agency. Many smaller and paid medical collections no longer appear on
        credit reports, but larger unpaid ones still can in many states. Check
        the bill for errors and ask about financial help first. If medical
        bills are part of a larger pile of debt you can&apos;t keep up with, a
        debt settlement program can include them alongside credit cards and
        personal loans.
      </KeyTakeaway>

      <h2 id="credit">How Medical Debt Affects Your Credit Now</h2>
      <p>The rules have changed several times in the last few years:</p>
      <ul>
        <li>
          <strong>2022 and 2023:</strong> the three nationwide credit bureaus,
          Equifax, Experian and TransUnion, said they would stop reporting
          paid medical collections, medical collections less than a year old
          and medical collections under $500.
        </li>
        <li>
          <strong>January 2025:</strong> the CFPB finalized a rule to keep
          medical bills out of most lending decisions.
        </li>
        <li>
          <strong>July 2025:</strong> a federal court vacated that rule, so it
          never took effect.
        </li>
        <li>
          <strong>State laws:</strong> separately, more than a dozen states and Washington,
          D.C. have their own laws restricting medical debt on credit reports.
        </li>
      </ul>
      <p>
        So depending on where you live and how large the bill is, an unpaid
        medical collection of $500 or more that is over a year old can still
        show up and lower your score. It&apos;s worth checking your credit
        reports to see what is actually being reported.
      </p>

      <h2 id="check-first">What to Check Before You Pay</h2>
      <p>
        Medical bills are often wrong or incomplete. Before you pay or
        negotiate, it&apos;s worth a few minutes to check:
      </p>
      <ul>
        <li>
          <strong>Ask for an itemized bill.</strong> Look for duplicate
          charges, services you didn&apos;t receive or charges that look out
          of place.
        </li>
        <li>
          <strong>Compare it with your insurance.</strong> Check the
          explanation of benefits from your insurer. Bills sometimes go out
          before insurance has paid, or after a claim was denied in error.
        </li>
        <li>
          <strong>Ask about financial assistance.</strong> Nonprofit hospitals
          must have a written financial assistance policy, and the IRS
          requires them to make reasonable efforts to see whether you qualify
          before they report you to a credit bureau, sell the debt or sue.
        </li>
        <li>
          <strong>Ask about a payment plan.</strong> Many providers offer
          interest-free monthly payments if you ask.
        </li>
        <li>
          <strong>If it&apos;s with a collector, know your rights.</strong>{" "}
          Medical collection agencies follow the same federal collection rules
          as other collectors. See{" "}
          <Link href="/collection-agency-rights">
            your rights with collection agencies
          </Link>{" "}
          and{" "}
          <Link href="/debt-validation">how debt validation works</Link>.
        </li>
      </ul>

      <InlineCTA
        heading="Medical bills on top of other debt?"
        subtext="Our team can look at your medical bills alongside your credit cards and loans in a free, no-obligation debt review and explain your options."
      />

      <h2 id="settling">Settling Medical Bills</h2>
      <p>
        Providers and collectors often accept less than the full bill,
        especially when they get a lump sum or when the account has been
        unpaid for a while. A collection agency that bought the debt may have
        paid far less than the face value, which can leave room to negotiate.
      </p>
      <p>A few things to keep in mind:</p>
      <ul>
        <li>
          <strong>Get it in writing.</strong> Before paying anything, get a
          written agreement that says the amount you pay resolves the debt in
          full.
        </li>
        <li>
          <strong>Watch the credit side.</strong> Because paid medical
          collections are no longer reported by the nationwide bureaus,
          resolving a medical collection can help clean up your report.
        </li>
        <li>
          <strong>Taxes may apply.</strong> As with other debts, a canceled
          amount of $600 or more may be reported on Form 1099-C. See{" "}
          <Link href="/blog/taxes-on-settled-debt-1099-c">
            taxes on settled debt
          </Link>
          .
        </li>
      </ul>

      <h2 id="credit-cards">Think Twice Before Putting Medical Bills on a Credit Card</h2>
      <p>
        It can feel responsible to pay a medical bill right away with a
        credit card, but it often makes things harder. Once the bill is on a
        card, it is ordinary credit card debt. It can carry a high interest
        rate, it no longer gets the special credit reporting treatment that
        medical collections get, and it&apos;s often harder to negotiate than
        the original bill. Ask the provider about a payment plan or a
        discount first.
      </p>
      <p>
        If you already moved medical bills onto credit cards and can&apos;t
        keep up, those card balances can be part of a settlement program.
        Our{" "}
        <Link href="/debt-settlement-calculator">debt settlement calculator</Link>{" "}
        gives a quick estimate.
      </p>

      <h2 id="when-settlement">When a Settlement Program Makes Sense</h2>
      <p>
        If you have one medical bill, working it out directly with the
        provider is often enough. A settlement program tends to make more
        sense when medical bills are one part of a larger problem: several
        accounts in collections, credit cards you&apos;ve fallen behind on, or
        a personal loan you can no longer pay. Medical bills are unsecured
        debt, so they can be enrolled together with your other unsecured
        debts and resolved under one plan. Read{" "}
        <Link href="/blog/how-does-debt-settlement-work">
          how debt settlement works
        </Link>{" "}
        and{" "}
        <Link href="/blog/how-much-does-debt-settlement-cost">
          what it costs
        </Link>{" "}
        to see whether it fits.
      </p>

      <NextSteps
        steps={[
          { label: "See how debt settlement works, step by step", href: "/blog/how-does-debt-settlement-work" },
          { label: "Estimate your numbers with the debt settlement calculator", href: "/debt-settlement-calculator" },
          { label: "Get a free debt review from our team", href: "/get-help" },
        ]}
      />

      <InlineCTA
        heading="Get a free debt review"
        subtext="Tell us about your medical bills and other debts. We'll explain your options in plain language, with no obligation to sign up for anything."
      />

      <h2 id="sources">Sources</h2>
      <ul>
        <li>
          <a href="https://www.congress.gov/crs_external_products/IF/PDF/IF12169/IF12169.7.pdf" target="_blank" rel="noopener noreferrer">
            Congressional Research Service, An Overview of Medical Debt: Collection, Credit Reporting, and Related Policy Issues
          </a>
        </li>
        <li>
          <a href="https://www.consumerfinance.gov/archive/newsroom/cfpb-finalizes-rule-to-remove-medical-bills-from-credit-reports/" target="_blank" rel="noopener noreferrer">
            CFPB, Rule to Remove Medical Bills from Credit Reports (January 2025, later vacated)
          </a>
        </li>
        <li>
          <a href="https://www.irs.gov/charities-non-profits/billing-and-collections-section-501r6" target="_blank" rel="noopener noreferrer">
            IRS, Billing and collections, Section 501(r)(6)
          </a>
        </li>
        <li>
          <a href="https://www.irs.gov/charities-non-profits/financial-assistance-policies-faps" target="_blank" rel="noopener noreferrer">
            IRS, Financial assistance policies, Section 501(r)(4)
          </a>
        </li>
        <li>
          <a href="https://www.irs.gov/instructions/i1099ac" target="_blank" rel="noopener noreferrer">
            IRS, Instructions for Forms 1099-A and 1099-C
          </a>
        </li>
      </ul>
    </>
  );
}
