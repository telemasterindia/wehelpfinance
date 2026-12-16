import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogPost, AUTHORS, InlineCTA } from "@/components/BlogPost";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";
import { ComparisonTable, KeyTakeaway, NextSteps } from "@/components/ContentAuthorityBlocks";

const SLUG = "how-much-does-debt-settlement-cost";
const TITLE = "How Much Does Debt Settlement Cost? Fees, Savings and a Worked Example";
const EXCERPT =
  "Debt settlement fees usually run 15% to 25% of the debt you enroll, paid only after a debt is settled. A worked example of what you pay, save and may owe.";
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
    q: "How much do debt settlement companies charge?",
    a: "Fees are commonly quoted at about 15% to 25% of the debt you enroll, though the exact figure varies by company and by state. Some companies charge a percentage of the amount they save you instead. Either way, the fee must be disclosed before you enroll.",
  },
  {
    q: "When do you pay debt settlement fees?",
    a: "Under the FTC's Telemarketing Sales Rule, a company that sells debt settlement by phone can't collect a fee until it has settled or changed at least one of your debts, you have agreed to that settlement, and you have made at least one payment to the creditor under it. Upfront fees are a red flag.",
  },
  {
    q: "How are fees calculated when I have several debts?",
    a: "The fee for each settled debt must either be a fixed share of the total fee that matches that debt's share of your enrolled balance, or a percentage of the amount saved that is the same for every debt. That stops a company from loading its whole fee onto the first settlement.",
  },
  {
    q: "Is debt settlement worth it after fees?",
    a: "It can be, if the settlements plus fees come to meaningfully less than you would pay by repaying the full balances with interest. It is less likely to be worth it for small balances, where fees take up most of the savings, or if you can afford the full balance at a lower interest rate.",
  },
  {
    q: "Are there costs besides the company's fee?",
    a: "Possibly. Late fees and interest can grow while accounts are unpaid, the dedicated savings account may carry its own monthly fee, and the IRS may treat the forgiven part of each debt as taxable income unless an exclusion such as insolvency applies.",
  },
  {
    q: "Can I get my money back if I quit?",
    a: "The money in your dedicated account belongs to you. Under the Telemarketing Sales Rule you can withdraw from a program at any time without penalty, and the funds must be returned to you within seven business days, minus any fees already earned on debts that were settled.",
  },
];

const TOC = [
  { id: "short-answer", label: "The short answer" },
  { id: "fee-types", label: "How settlement fees work" },
  { id: "when-you-pay", label: "When you pay" },
  { id: "worked-example", label: "A worked example" },
  { id: "other-costs", label: "Other costs to plan for" },
  { id: "worth-it", label: "Is it worth it?" },
  { id: "questions", label: "Questions to ask before you enroll" },
  { id: "sources", label: "Sources" },
];

const RELATED_ARTICLES = [
  {
    href: "/blog/how-does-debt-settlement-work",
    title: "How Does Debt Settlement Work? The Process, Step by Step",
    excerpt: "The full process, from the first call to the last settled account.",
  },
  {
    href: "/blog/taxes-on-settled-debt-1099-c",
    title: "Do You Pay Taxes on Settled Debt? Form 1099-C and the Insolvency Exclusion",
    excerpt: "The tax side of the cost, and when it may not apply.",
  },
  {
    href: "/blog/debt-management-plan-vs-debt-settlement",
    title: "Debt Management Plan vs. Debt Settlement: Which One Fits?",
    excerpt: "How the costs compare with repaying in full at lower interest.",
  },
];

const RELATED_SERVICES = [
  { href: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
  { href: "/financial-tools/insolvency-calculator", label: "Insolvency Calculator" },
  { href: "/debt-settlement", label: "Debt Settlement" },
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
        Cost is usually the last question people ask before they pick up the
        phone, and it deserves a straight answer. Debt settlement isn&apos;t
        free, but the way you pay for it is different from most services, and
        federal rules control when a company can charge you. Here&apos;s how
        the fees work, a worked example with round numbers and the other costs
        to plan for.
      </p>

      <h2 id="short-answer">The Short Answer</h2>
      <KeyTakeaway>
        Debt settlement fees are commonly about 15% to 25% of the debt you
        enroll, or a percentage of the amount saved. Under the FTC&apos;s
        Telemarketing Sales Rule, a company that sells by phone can&apos;t
        charge anything until a debt is actually settled and you&apos;ve made
        a payment under that settlement. Your total cost is the settlement
        payments plus the fees, plus any growth in balances while accounts are
        unpaid and any tax on the forgiven amount.
      </KeyTakeaway>

      <h2 id="fee-types">How Debt Settlement Fees Work</h2>
      <p>The FTC describes two ways a settlement company can set its fee:</p>
      <ul>
        <li>
          <strong>A share of the debt enrolled.</strong> This is the most
          common model. The fee is a percentage of the balances you enroll
          when you start, and it is collected in pieces as each debt settles.
        </li>
        <li>
          <strong>A percentage of the amount saved.</strong> The fee is a share
          of the difference between what you owed and what the creditor
          accepted. The same percentage has to apply to every debt.
        </li>
      </ul>
      <p>
        When you have several debts, the rule also stops a company from front
        loading its fee. If the fee is based on the enrolled balance, the
        part collected for each settled debt must match that debt&apos;s share
        of the total. A debt that made up a quarter of your enrolled balance
        carries a quarter of the total fee.
      </p>

      <h2 id="when-you-pay">When You Pay</h2>
      <p>
        This is the part that protects you most. A company covered by the
        Telemarketing Sales Rule, which includes calls you make in response
        to an ad, can collect its fee for a debt only after all three of
        these happen:
      </p>
      <ol>
        <li>The company settles or changes the terms of that debt.</li>
        <li>You agree to the settlement.</li>
        <li>You make at least one payment to the creditor under it.</li>
      </ol>
      <p>
        Until then, your monthly deposits sit in a dedicated account that you
        own, at an insured bank, and you can withdraw them at any time. If a
        company asks for money before settling anything, the CFPB says to be
        wary.
      </p>

      <InlineCTA
        heading="Want to see the numbers for your own debts?"
        subtext="Our team can walk you through what a program could cost you, including fees, in a free, no-obligation debt review."
      />

      <h2 id="worked-example">A Worked Example</h2>
      <p>
        Round numbers make this easier to follow. These are illustrations
        only. Real settlement amounts depend on each creditor, how far behind
        the accounts are and how long the program runs.
      </p>
      <ComparisonTable
        title="Example: $30,000 in credit card debt enrolled"
        columns={["Amount", "How it's figured"]}
        rows={[
          { label: "Debt enrolled", values: ["$30,000", "Four credit cards"] },
          {
            label: "Settlements reached",
            values: ["$15,000", "Illustration only; results vary by creditor"],
          },
          {
            label: "Program fee",
            values: ["$6,000", "20% of the $30,000 enrolled, paid as each debt settles"],
          },
          {
            label: "Total paid",
            values: ["$21,000", "$15,000 in settlements plus $6,000 in fees"],
          },
          {
            label: "Compared with the balances",
            values: ["$9,000 less", "$30,000 owed minus $21,000 paid, before interest"],
          },
          {
            label: "Debt forgiven",
            values: ["$15,000", "May be reported on Form 1099-C"],
          },
        ]}
      />
      <p>
        Two things can move these numbers. First, balances often grow with
        late fees and interest before a creditor settles, so the amount being
        negotiated can be higher than what you started with. Second, the
        forgiven $15,000 may count as taxable income. Whether you owe tax on
        it depends on your situation, including whether you were insolvent
        when the debt was canceled. Our{" "}
        <Link href="/financial-tools/insolvency-calculator">
          insolvency calculator
        </Link>{" "}
        gives a quick estimate, and{" "}
        <Link href="/blog/taxes-on-settled-debt-1099-c">
          our 1099-C guide
        </Link>{" "}
        explains how it works.
      </p>
      <p>
        To run your own balances, try the{" "}
        <Link href="/debt-settlement-calculator">debt settlement calculator</Link>
        . It lets you set the fee rate and shows the total cost next to what
        you owe today.
      </p>

      <h2 id="other-costs">Other Costs to Plan For</h2>
      <ul>
        <li>
          <strong>Late fees and interest.</strong> While accounts are unpaid,
          creditors can keep adding charges, and collection activity can
          continue.
        </li>
        <li>
          <strong>Account fees.</strong> The company that administers your
          dedicated savings account may charge its own setup or monthly fee.
          Ask for it in writing.
        </li>
        <li>
          <strong>Taxes on forgiven debt.</strong> A creditor that cancels $600
          or more usually sends Form 1099-C. Plan for that before tax season.
        </li>
        <li>
          <strong>Credit costs.</strong> A lower credit score can mean higher
          rates on future loans for a while. Read{" "}
          <Link href="/blog/debt-settlement-credit-score">
            how settlement affects your credit
          </Link>
          .
        </li>
      </ul>

      <h2 id="worth-it">Is Debt Settlement Worth It?</h2>
      <p>
        The honest answer is that it depends on the size of your debt and
        what else you could realistically do.
      </p>
      <ul>
        <li>
          <strong>It tends to pay off</strong> when your unsecured balances are
          large, you&apos;re already behind or about to fall behind, and
          paying the full balances would take many years even at a lower rate.
        </li>
        <li>
          <strong>It may not pay off</strong> when your balances are small,
          because fees take up most of the savings, or when you can afford the
          full balance with a lower interest rate through{" "}
          <Link href="/debt-consolidation">debt consolidation</Link> or a{" "}
          <Link href="/blog/debt-management-plan-vs-debt-settlement">
            debt management plan
          </Link>
          .
        </li>
      </ul>
      <p>
        Our{" "}
        <Link href="/financial-tools/debt-solutions-comparison">
          debt solutions comparison tool
        </Link>{" "}
        puts the total cost of each option side by side.
      </p>

      <h2 id="questions">Questions to Ask Before You Enroll</h2>
      <ul>
        <li>What is the total fee, and is it based on enrolled debt or savings?</li>
        <li>Does the savings account have its own fees?</li>
        <li>How much do I need to save before you make the first offer?</li>
        <li>How long do you expect it to take to settle each of my debts?</li>
        <li>What happens to my accounts while payments are stopped?</li>
        <li>Can I leave at any time, and how fast do I get my money back?</li>
      </ul>
      <p>
        A company that sells by phone must answer the first few of these in
        writing before you sign up. If the answers are vague, keep looking.
      </p>

      <NextSteps
        steps={[
          { label: "Run your numbers in the debt settlement calculator", href: "/debt-settlement-calculator" },
          { label: "Learn how the process works, step by step", href: "/blog/how-does-debt-settlement-work" },
          { label: "Get a free debt review from our team", href: "/get-help" },
        ]}
      />

      <InlineCTA
        heading="Get a clear cost estimate, free"
        subtext="Tell us what you owe and what you can afford each month. We'll explain what each option would really cost you, with no obligation."
      />

      <h2 id="sources">Sources</h2>
      <ul>
        <li>
          <a href="https://www.ftc.gov/business-guidance/resources/debt-relief-services-telemarketing-sales-rule-guide-business" target="_blank" rel="noopener noreferrer">
            FTC, Debt Relief Services &amp; the Telemarketing Sales Rule: A Guide for Business
          </a>
        </li>
        <li>
          <a href="https://consumer.ftc.gov/articles/how-get-out-debt" target="_blank" rel="noopener noreferrer">
            FTC, How To Get Out of Debt
          </a>
        </li>
        <li>
          <a href="https://www.consumerfinance.gov/ask-cfpb/what-is-debt-settlement-en-1449/" target="_blank" rel="noopener noreferrer">
            CFPB, What is the difference between credit counseling and debt settlement, debt consolidation, or credit repair?
          </a>
        </li>
        <li>
          <a href="https://www.irs.gov/instructions/i1099ac" target="_blank" rel="noopener noreferrer">
            IRS, Instructions for Forms 1099-A and 1099-C
          </a>
        </li>
        <li>
          <a href="https://www.irs.gov/publications/p4681" target="_blank" rel="noopener noreferrer">
            IRS, Publication 4681, Canceled Debts, Foreclosures, Repossessions, and Abandonments
          </a>
        </li>
      </ul>
    </>
  );
}
