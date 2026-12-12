import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogPost, AUTHORS, InlineCTA } from "@/components/BlogPost";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";
import { ComparisonTable, KeyTakeaway } from "@/components/ContentAuthorityBlocks";

const SLUG = "taxes-on-settled-debt-1099-c";
const TITLE = "Do You Pay Taxes on Settled Debt? Form 1099-C and the Insolvency Exclusion";
const EXCERPT =
  "Settled a debt for less than you owed? The IRS usually counts the forgiven part as income. Here's how Form 1099-C and the insolvency exclusion work.";
const PUBLISHED = "2026-12-12";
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
    q: "Is settled credit card debt taxable?",
    a: "Generally, yes. Under IRS rules, the part of a debt that a creditor forgives is usually treated as income in the year it is canceled. If you owed $8,000 and the creditor accepted $5,000, the $3,000 difference is canceled debt. Whether you actually owe tax on it depends on exceptions and exclusions, the most common being the insolvency exclusion.",
  },
  {
    q: "When does a creditor send Form 1099-C?",
    a: "Banks, credit unions and other lenders generally must file Form 1099-C when they cancel $600 or more of a debt, and they must give you a copy. For a settlement, the trigger is usually an agreement to accept less than full payment. Box 2 shows the amount canceled, and box 3 shows any interest included in that amount.",
  },
  {
    q: "Do I have to report canceled debt if I never got a 1099-C?",
    a: "Yes. IRS Publication 4681 says canceled debt is reported as income unless an exception or exclusion applies, whether or not you receive a Form 1099-C. A missing form does not change what you owe; it only means you need your own records of the settlement.",
  },
  {
    q: "What is the insolvency exclusion?",
    a: "You are insolvent to the extent your total liabilities were more than the fair market value of all your assets immediately before the debt was canceled. You can exclude canceled debt from income up to the amount by which you were insolvent. You claim it by attaching Form 982 to your federal return.",
  },
  {
    q: "Do retirement accounts count as assets for insolvency?",
    a: "Yes. For the insolvency calculation, IRS Publication 4681 counts the value of everything you own, including the value of a pension plan and retirement accounts. That surprises many people, and it is one reason to work through the IRS insolvency worksheet carefully rather than estimate.",
  },
  {
    q: "Is debt discharged in bankruptcy taxable?",
    a: "No. Debt canceled in a Title 11 bankruptcy case is not included in income. It is still reported on Form 982, and you may have to reduce certain tax attributes such as credits, losses and the basis of assets.",
  },
];

const TOC = [
  { id: "short-answer", label: "The short answer" },
  { id: "why-it-counts-as-income", label: "Why forgiven debt counts as income" },
  { id: "form-1099-c", label: "How Form 1099-C works" },
  { id: "insolvency-exclusion", label: "The insolvency exclusion, step by step" },
  { id: "example", label: "An illustrative example" },
  { id: "other-exclusions", label: "Bankruptcy and other exceptions" },
  { id: "before-you-settle", label: "What to do before and after you settle" },
  { id: "sources", label: "Sources" },
];

const RELATED_ARTICLES = [
  {
    href: "/blog/debt-settlement-credit-score",
    title: "How Debt Settlement Affects Your Credit Score (and for How Long)",
    excerpt: "Taxes are one cost of settlement. Here's the other one most people ask about.",
  },
  {
    href: "/blog/debt-management-plan-vs-debt-settlement",
    title: "Debt Management Plan vs. Debt Settlement",
    excerpt: "A plan that repays the full balance usually doesn't create canceled-debt income. Here's how the two compare.",
  },
  {
    href: "/blog/is-debt-settlement-a-sin",
    title: "Is Debt Settlement a Sin? What No One Tells You",
    excerpt: "An honest look at the moral questions many people weigh before settling.",
  },
];

const RELATED_SERVICES = [
  { href: "/debt-settlement", label: "Debt Settlement" },
  { href: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
  { href: "/debt-settlement-vs-bankruptcy", label: "Debt Settlement vs. Bankruptcy" },
  { href: "/tax-relief", label: "Tax Relief" },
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
        readingTime={9}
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
        Settling a credit card for less than the full balance can feel like
        the end of the story. Then, early the next year, a tax form arrives in
        the mail. For many people that form, Form 1099-C, is the first time
        they hear that forgiven debt can count as income.
      </p>
      <p>
        This guide explains how the IRS treats settled debt, what the 1099-C
        actually tells you, and how the insolvency exclusion works, so you can
        plan for the tax side before you agree to a settlement rather than
        after.
      </p>

      <h2 id="short-answer">The Short Answer</h2>
      <KeyTakeaway>
        When a creditor accepts less than you owe, the IRS generally treats
        the forgiven amount as income for the year the debt was canceled. You
        report it even if no Form 1099-C arrives. You may be able to exclude
        some or all of it if you were insolvent, meaning your total debts were
        more than the value of everything you owned, immediately before the
        cancellation.
      </KeyTakeaway>

      <h2 id="why-it-counts-as-income">Why Forgiven Debt Counts as Income</h2>
      <p>
        When you borrowed the money, it was not income, because you were
        expected to pay it back. When a creditor later agrees that you never
        have to repay part of it, you have kept money you were not taxed on.
        The IRS treats that forgiven part as income. IRS Publication 4681, the
        agency&apos;s guide to canceled debts, states the rule plainly:
        generally, you must include canceled debt in your income.
      </p>
      <p>
        The amount that matters is the difference between what you owed and
        what the creditor accepted. If you owed $8,000 and settled for $5,000,
        $3,000 of debt was canceled. That $3,000, not the $8,000, is the
        figure the tax rules look at.
      </p>
      <p>
        Many states follow the federal treatment for their own income tax,
        but not all in the same way, so check your state&apos;s rules or ask a
        tax professional about the state side.
      </p>

      <h2 id="form-1099-c">How Form 1099-C Works</h2>
      <p>
        Form 1099-C, Cancellation of Debt, is the information return a lender
        files with the IRS and sends to you. Under the IRS instructions for
        the form, banks, credit unions and other organizations whose business
        is lending money generally must file it for each person whose canceled
        debt is $600 or more. The IRS gets a copy, so the amount on the form
        should match what you report.
      </p>
      <p>The boxes most people need to understand:</p>
      <ul>
        <li>
          <strong>Box 1, date of identifiable event:</strong> the date the
          cancellation is treated as happening. This usually sets which tax
          year the income belongs to.
        </li>
        <li>
          <strong>Box 2, amount of debt discharged:</strong> the canceled
          amount.
        </li>
        <li>
          <strong>Box 3, interest:</strong> any interest included in the box 2
          amount.
        </li>
        <li>
          <strong>Box 6, identifiable event code:</strong> why the form was
          filed. A settlement for less than full payment is generally code F,
          a discharge by agreement. Code G means the creditor decided to stop
          collecting and cancel the debt.
        </li>
      </ul>
      <p>
        Two points trip people up. First, the $600 threshold is a filing rule
        for the lender, not a tax-free allowance for you. Canceled debt below
        $600 is still reportable. Second, Publication 4681 says you report
        canceled debt whether or not you receive a 1099-C, so keep your own
        copy of every settlement letter showing the original balance and the
        amount accepted.
      </p>
      <p>
        If a 1099-C shows the wrong amount, contact the lender and ask for a
        corrected form. Your settlement paperwork is your evidence.
      </p>

      <h2 id="insolvency-exclusion">The Insolvency Exclusion, Step by Step</h2>
      <p>
        The insolvency exclusion is the provision most people with settled
        credit card debt rely on. IRS Publication 4681 specifically says that
        if nonbusiness credit card debt was canceled, you may be able to
        exclude it from income if you were insolvent immediately before the
        cancellation, or if it happened in a bankruptcy case.
      </p>
      <p>Here is how the calculation works:</p>
      <ol>
        <li>
          <strong>Add up your liabilities</strong> immediately before the
          cancellation: credit cards, car loans, mortgage, student loans,
          medical bills, and every other debt, including the debt being
          canceled.
        </li>
        <li>
          <strong>Add up the fair market value of everything you own</strong>{" "}
          at that moment. Publication 4681 is clear that this includes
          everything: bank accounts, vehicles, home equity, and the value of
          pension plans and retirement accounts.
        </li>
        <li>
          <strong>Subtract assets from liabilities.</strong> If the result is
          zero or less, you were not insolvent. If it is positive, that number
          is the amount by which you were insolvent.
        </li>
        <li>
          <strong>Exclude the smaller of two numbers:</strong> the canceled
          debt, or the amount by which you were insolvent. Anything above that
          is still taxable.
        </li>
        <li>
          <strong>Claim it on Form 982</strong> by attaching the form to your
          federal return and checking the insolvency box on line 1b.
        </li>
      </ol>
      <p>
        The IRS publishes an insolvency worksheet inside Publication 4681 that
        walks through each category of asset and liability. Keep the completed
        worksheet and the statements behind it with your tax records.
      </p>
      <p>
        Excluding canceled debt is not entirely free. When you use the
        insolvency or bankruptcy exclusion, you may have to reduce certain
        &ldquo;tax attributes&rdquo; such as credits, losses carried forward,
        and the basis of assets. For most households with no business losses
        this has little practical effect, but it is part of Form 982.
      </p>

      <InlineCTA
        variant="soft"
        heading="Weighing settlement against the tax cost?"
        subtext="Our free calculator estimates what a settlement could look like before fees and taxes, so you can see the whole picture first."
        ctaLabel="Try the settlement calculator"
        ctaHref="/debt-settlement-calculator"
      />

      <h2 id="example">An Illustrative Example</h2>
      <p>
        The figures below are an illustration of the arithmetic, not a typical
        or expected settlement outcome.
      </p>
      <ComparisonTable
        title="Same settlement, two different households"
        columns={["Household A", "Household B"]}
        rows={[
          { label: "Debt canceled in the settlement", values: ["$3,000", "$3,000"] },
          { label: "Total liabilities just before", values: ["$46,000", "$46,000"] },
          { label: "Total assets just before (incl. retirement)", values: ["$41,000", "$44,500"] },
          { label: "Amount insolvent", values: ["$5,000", "$1,500"] },
          { label: "Excludable (smaller of the two)", values: ["$3,000", "$1,500"] },
          { label: "Still counted as income", values: ["$0", "$1,500"] },
        ]}
      />
      <p>
        Household A was insolvent by more than the canceled amount, so the
        whole $3,000 can be excluded. Household B was insolvent by only
        $1,500, so half of the canceled debt is excludable and the other half
        is income. The only difference between them is $3,500 of assets,
        which is often the size of a retirement account balance people forget
        to count.
      </p>

      <h2 id="other-exclusions">Bankruptcy and Other Exceptions</h2>
      <p>
        Publication 4681 lists several other ways canceled debt can stay out of
        income. The ones most relevant to consumers:
      </p>
      <ul>
        <li>
          <strong>Bankruptcy:</strong> debt canceled in a Title 11 bankruptcy
          case is not included in income. You still file Form 982, checking
          line 1a.
        </li>
        <li>
          <strong>Gifts:</strong> a debt canceled as a gift, for example by a
          relative, is generally not income.
        </li>
        <li>
          <strong>Deductible debt:</strong> if paying the debt would have been
          deductible, canceling it generally is not income for cash-method
          taxpayers.
        </li>
      </ul>
      <p>
        Mortgage debt on a main home, farm debt and business real property
        debt have their own separate rules. If any of those apply to you, read
        the relevant section of Publication 4681 or speak with a tax
        professional. For a side-by-side look at how settlement and bankruptcy
        compare beyond taxes, see{" "}
        <Link href="/debt-settlement-vs-bankruptcy">
          debt settlement vs. bankruptcy
        </Link>
        .
      </p>

      <h2 id="before-you-settle">What to Do Before and After You Settle</h2>
      <p>
        <strong>Before you agree to a settlement:</strong> make a rough
        insolvency estimate using the IRS worksheet. If you are clearly
        insolvent by more than the amount you expect to have forgiven, the tax
        cost may be small. If you are close to the line, set aside money for a
        possible tax bill when you plan your budget.
      </p>
      <p>
        <strong>When you settle:</strong> get the agreement in writing before
        you pay. It should name the account, the original balance, the amount
        accepted and the payment date.
      </p>
      <p>
        <strong>At tax time:</strong> compare any 1099-C you receive against
        your settlement letter, complete the insolvency worksheet as of the
        day before the cancellation, and attach Form 982 if you are claiming
        an exclusion. If you settled several accounts in one year, each
        cancellation is evaluated at its own date.
      </p>
      <p>
        This article is general education, not tax advice. A tax professional
        or a free IRS-sponsored tax clinic can review your specific numbers.
        If you are still deciding whether settlement is the right path at all,
        our{" "}
        <Link href="/debt-relief-guide">complete debt relief guide</Link>{" "}
        compares every major option, including ones that do not create
        canceled-debt income.
      </p>

      <h2 id="sources">Sources</h2>
      <ul>
        <li>
          <a
            href="https://www.irs.gov/publications/p4681"
            target="_blank"
            rel="noopener noreferrer"
          >
            IRS Publication 4681, Canceled Debts, Foreclosures, Repossessions,
            and Abandonments
          </a>
        </li>
        <li>
          <a
            href="https://www.irs.gov/instructions/i1099ac"
            target="_blank"
            rel="noopener noreferrer"
          >
            IRS Instructions for Forms 1099-A and 1099-C
          </a>
        </li>
        <li>
          <a
            href="https://www.irs.gov/instructions/i982"
            target="_blank"
            rel="noopener noreferrer"
          >
            IRS Instructions for Form 982
          </a>
        </li>
      </ul>
    </>
  );
}
