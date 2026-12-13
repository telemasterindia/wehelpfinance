import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ResearchReport } from "@/components/ResearchReport";
import { ResearchBarChart } from "@/components/research/ResearchChart";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";
import { RESEARCH_REPORTS } from "@/lib/researchData";

const META = RESEARCH_REPORTS.find(
  (r) => r.slug === "consumer-debt-trends-2026",
)!;
const CANONICAL = `https://www.wehelpfinance.com/research/${META.slug}`;

export const metadata: Metadata = {
  title: `${META.title} | WeHelpFinance Research`,
  description: META.metaDescription ?? META.excerpt,
  alternates: { canonical: CANONICAL },
  openGraph: {
    title: META.title,
    description: META.metaDescription ?? META.excerpt,
    url: CANONICAL,
    type: "article",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: META.title,
    description: META.metaDescription ?? META.excerpt,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const FAQS = [
  {
    q: "What is the total US household debt in 2026?",
    a: "Total US household debt reached approximately $19.1 trillion in the third quarter of 2026, according to the Federal Reserve Bank of New York's Household Debt and Credit Report — up $334 billion (1.8%) from Q2 2026 and $520 billion from a year earlier. This includes mortgage debt (the largest component), auto loans, student loans, credit card debt, and other consumer loans. Non-housing debt — everything except mortgages and home equity lines of credit, the category most relevant to debt relief — accounts for approximately $5.25 trillion of the total, based on the New York Fed's Q3 2026 category figures (student, auto, credit card, and other balances).",
  },
  {
    q: "Which types of consumer debt are growing in 2026?",
    a: "Unsecured personal loans are one of the faster-growing categories. TransUnion's Q3 2026 Credit Industry Insights Report put unsecured personal loan balances at $293.4 billion, up 9% from a year earlier. Credit card balances also kept rising, reaching $1.285 trillion in Q3 2026 according to the New York Fed. Growth in personal loans reflects demand for debt consolidation and wider access through online lenders.",
  },
  {
    q: "Is demand for debt settlement increasing?",
    a: "No public dataset tracks debt settlement inquiries nationally, so we don't state a growth figure. What public data does show is the pressure behind demand: the New York Fed reports that credit card balances were flowing into serious delinquency (90+ days) at an annualized 6.87% in Q3 2026, well above pre-2022 levels, and card balances reached a record $1.285 trillion. Settlement is generally considered by people who are already behind or close to it.",
  },
  {
    q: "What is causing household debt to rise in 2026?",
    a: "Multiple factors are driving household debt growth: persistent inflation from 2021–2025 eroded real purchasing power; interest rate increases made existing variable-rate debt more expensive; reduced pandemic-era savings buffers eliminated the financial cushion that had allowed some households to avoid debt; and stagnant wage growth in key sectors failed to keep pace with essential cost increases.",
  },
  {
    q: "How does US consumer debt compare historically?",
    a: "Total household debt at $19.1 trillion is significantly higher in nominal terms than any prior period. However, as a percentage of GDP, the picture is more nuanced — debt service ratios (the share of income required to service debt) are elevated but not at 2008-level crisis territory. The key concern is the composition: rising share in high-interest consumer debt (credit cards, personal loans) relative to lower-cost mortgage debt.",
  },
  {
    q: "What options are available for consumers struggling with household debt?",
    a: "For unsecured debt (credit cards, personal loans, medical bills), options include debt consolidation at a lower interest rate, nonprofit debt management plans, and debt settlement for genuine hardship cases. For mortgage-related stress, forbearance, modification, and refinancing options depend on loan type and servicer. A free consultation can help identify which options are appropriate for a specific debt composition and financial situation.",
  },
];

const SOURCES = [
  {
    name: "Federal Reserve Bank of New York Household Debt and Credit Report Q3 2026",
    url: "https://www.newyorkfed.org/microeconomics/hhdc",
  },
  {
    name: "Federal Reserve G.19 Consumer Credit Statistical Release",
    url: "https://www.federalreserve.gov/releases/g19/",
  },
  {
    name: "CFPB Consumer Reporting Complaint Database 2025",
    url: "https://www.consumerfinance.gov/data-research/consumer-complaints/",
  },
  { name: "TransUnion Credit Industry Insights Report Q3 2026" },
  { name: "Bureau of Economic Analysis, Personal Income and Outlays, October 2026" },
  {
    name: "Federal Reserve Survey of Consumer Finances 2025 Preliminary Data",
    url: "https://www.federalreserve.gov/econres/scfindex.htm",
  },
];

const RELATED_POSTS = [
  {
    href: "/blog/inflation-debt-crisis-middle-america",
    title: "How Inflation Created a Debt Crisis for Middle America",
  },
  {
    href: "/blog/minimum-payment-trap",
    title: "The Minimum Payment Trap: Why Your Balance Never Goes Down",
  },
  {
    href: "/blog/government-credit-card-forgiveness-real-or-myth",
    title: "Government Credit Card Forgiveness: Real or Myth?",
  },
];

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({
              title: META.title,
              excerpt: META.excerpt,
              published: META.publishedDate,
              updated: META.updatedDate,
              slug: META.slug,
              path: `/research/${META.slug}`,
              author: "WeHelpFinance Research Team",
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
              {
                name: "Research Center",
                path: "https://www.wehelpfinance.com/research",
              },
              { name: META.title, path: CANONICAL },
            ]),
          ),
        }}
      />
      <ResearchReport
        meta={META}
        keyFindings={META.keyFindings}
        faqs={FAQS}
        sources={SOURCES}
        relatedBlogPosts={RELATED_POSTS}
        executiveSummary={
          <p>
            Total US household debt reached $19.1 trillion in the third quarter
            of 2026 — up $334 billion (1.8%) from the prior quarter, per the New
            York Fed's most recent report — with the composition of that debt shifting in ways
            that carry significant implications for consumer financial health.
            This report examines the trajectory of household debt across all
            major categories, with
            particular focus on the fastest-growing and highest-stress segments:
            credit card debt, personal loans, and the rising demand for
            structured debt relief. The analysis draws on Federal Reserve Bank
            of New York microeconomic data, industry reporting, and consumer
            finance survey research to identify the trends most likely to shape
            consumer financial behavior through the remainder of 2026 and into
            2027.
          </p>
        }
        content={
          <>
            <p className="not-prose mb-6 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
              <strong className="text-foreground">Updated December 12, 2026.</strong>{" "}
              Latest data referenced: Federal Reserve Bank of New York Household Debt and
              Credit Report, Q3 2026 (released November 10, 2026).
            </p>

            <h2 id="total-household-debt">
              Total Household Debt: $19.1 Trillion, a Record High in Nominal Terms
            </h2>
            <p>
              The Federal Reserve Bank of New York's Center for Microeconomic
              Data tracks total US household debt across all major categories on
              a quarterly basis. Their Q3 2026 report places total outstanding
              household debt at approximately $19.1 trillion — up $334 billion
              (1.8%) from Q2 2026 and $520 billion from a year earlier, the
              highest level recorded in nominal terms. Over the same quarter,
              the share of debt in some stage of delinquency rose to 5.0%, up
              0.3 percentage points.
            </p>
            <p>
              The composition of this debt matters as much as the total.
              Mortgage debt remains the largest component at approximately $13.4
              trillion, and its servicing burden has been mitigated for existing
              homeowners who locked in low rates before 2022. The more
              financially stressful categories are consumer debts that carry
              variable or market-rate interest: credit cards (approximately
              $1.29 trillion as of Q3 2026, per the same New York Fed report),
              auto loans ($1.73 trillion), and student loans ($1.66 trillion).
              The New York Fed also tracks a broader "other balances" category —
              which combines personal loans, retail credit cards, and other
              consumer finance loans rather than reporting personal loans as
              their own line item — separately from the categories above.
            </p>
            <ResearchBarChart
              title="US Household Debt by Category, Q3 2026"
              data={[
                { label: "Mortgage", value: 13.37 },
                { label: "Student", value: 1.66 },
                { label: "Auto", value: 1.73 },
                { label: "Credit Card", value: 1.29 },
              ]}
              valueLabel="Trillion $"
              unit="trillion-usd"
              source="Federal Reserve Bank of New York, Household Debt and Credit Report"
              sourceUrl="https://www.newyorkfed.org/microeconomics/hhdc"
              period="Q3 2026 (released November 10, 2026)"
              note="Direct source figures. Categories shown do not sum to the full $19.1 trillion total — home equity revolving credit (HELOC) and the New York Fed's blended 'other balances' category (personal loans, retail cards, and other consumer finance loans combined) are omitted from this comparison rather than presented as a single estimated bar."
            />
            <p>
              It is the consumer debt segment — particularly credit cards and
              personal loans — that has seen the sharpest increase in
              delinquency and the most acute financial stress for households.
              While mortgage delinquency remains low by historical standards,
              credit card delinquency remains well above pre-2022 levels.
            </p>

            <h2 id="personal-loan-growth">
              Personal Loan Growth
            </h2>
            <p>
              Unsecured personal loan balances reached $293.4 billion in Q3
              2026, up 9% from a year earlier, according to TransUnion&apos;s
              Q3 2026 Credit Industry Insights Report. This growth reflects two
              distinct forces operating simultaneously.
            </p>
            <p>
              The first is consolidation demand. As credit card rates reached
              22%+ and households accumulated high-rate revolving balances, the
              personal loan became the primary vehicle for consumers seeking to
              convert variable-rate, high-APR credit card debt into fixed-rate,
              potentially lower-rate installment debt. The spread between
              average personal loan rates (approximately 12–14% for good-credit
              borrowers) and credit card rates (22%+) has been wide enough to
              drive significant refinancing activity.
            </p>
            <p>
              The second is the expansion of fintech lending. Online personal
              loan originators — which use alternative underwriting data and
              automated decisioning — have materially broadened access to
              personal loans for borrowers with fair and even poor credit
              profiles. This expansion has democratized access but has also
              extended credit to borrowers whose credit risk may be underpriced
              by alternative underwriting models, introducing potential systemic
              risk as economic conditions stress.
            </p>

            <h2 id="debt-settlement-trends">
              Debt Settlement Trends: Rising Demand as Delinquency Increases
            </h2>
            <p>
              No public dataset measures debt settlement inquiries nationally,
              so this report does not state a growth figure for them. The
              public data that does exist points to the pressure behind
              settlement demand: card balances flowing into serious
              delinquency ran at an annualized 6.87% in Q3 2026 (New York
              Fed), well above pre-2022 levels.
            </p>
            <p>
              Unlike the 2009–2010 period, today&apos;s pressure is not
              primarily driven by mass unemployment. Unemployment in 2025–2026 remained in the 4–4.5%
              range — elevated from the post-pandemic lows but not crisis-level.
              Instead, the driver of settlement demand is the combination of
              very high carrying costs (22%+ APR on accumulated balances) and
              reduced income buffers that have made minimum payments genuinely
              unsustainable for a growing portion of credit card holders.
            </p>
            <p>
              Settlement enrollment typically requires accounts to be delinquent
              or approaching delinquency — which is consistent with the
              elevated rate at which card balances are moving into serious
              delinquency. As accounts charge off and move to
              collections, the population eligible and motivated to pursue
              settlement grows proportionally.
            </p>

            <h2 id="economic-pressures">
              The Economic Pressures Shaping Borrowing Behavior
            </h2>
            <p>
              Understanding the debt trend data requires understanding the
              economic pressures that have shaped consumer borrowing behavior
              since 2021. Three factors stand out as particularly significant.
            </p>
            <p>
              <strong>Sustained inflation:</strong> Cumulative price increases
              from 2021 through 2025 in essential categories — food, housing,
              energy, healthcare, insurance — ranged from 18–30% depending on
              category and region. For middle-income households spending the
              majority of their income on these categories, the purchasing power
              erosion was substantial and persistent.
            </p>
            <p>
              <strong>Interest rate normalization:</strong> The Federal
              Reserve's rapid rate increases from 2022 through 2024 dramatically
              increased the cost of carrying variable-rate debt. Credit card
              APRs tracked the federal funds rate closely and quickly, while
              wage growth responded more slowly. The result was a growing
              interest burden on existing balances concurrent with the income
              squeeze from inflation.
            </p>
            <p>
              <strong>Savings buffer depletion:</strong> The personal saving
              rate was 4.1% in October 2026 and 3.6% in September 2026,
              according to the Bureau of Economic Analysis, below its
              pre-pandemic level. The savings accumulated
              during 2020–2021 — when reduced consumption and stimulus payments
              allowed many households to build financial buffers — were drawn
              down over 2022–2024 to cover the gap between income and inflated
              essential costs. With savings buffers depleted, the next income
              shock hits households with no cushion.
            </p>

            <h2 id="consumer-borrowing-behavior">
              Consumer Borrowing Behavior: What Survey Data Shows
            </h2>
            <p>
              Federal Reserve Survey of Consumer Finances data and supplementary
              survey research provide insight into the behavioral dimension of
              debt accumulation — why people are borrowing and how they perceive
              their situation.
            </p>
            <p>
              Among households that increased credit card balances in recent
              years, consumer surveys commonly point to three reasons: paying
              for essential expenses such as food, utilities, and housing;
              unexpected medical expenses or car repairs; and replacing income
              lost during a job transition. We have not found a single
              national survey that measures the share for each reason
              reliably, so we don&apos;t state percentages here.
            </p>
            <p>
              This behavioral data has implications for debt relief suitability.
              Households that accumulated debt primarily covering essential
              costs during a period of elevated prices or income disruption have
              debt that is, in a meaningful sense, structural — it represents a
              past gap between income and necessary expenses that will not close
              on its own without either income growth, cost reduction, or debt
              relief. Minimum payment strategies that address only the interest
              component of the balance do nothing to close this gap.
            </p>

            <h2 id="middle-income-squeeze">
              The Middle-Income Household: Squeezed From Several Sides
            </h2>
            <p>
              Middle-income households — roughly $50,000–$100,000 a year — sit
              at the intersection of several unfavorable dynamics. We have not
              found a public dataset that ranks income groups by change in
              debt-to-income ratio, so we describe the pressures rather than
              claim this group fared worst.
            </p>
            <p>
              These households earn too much to qualify for most public
              assistance programs, so the safety net provides limited relief
              during income disruptions. They have established credit histories
              and credit limits sufficient to accumulate meaningful debt
              balances. Their wages have grown in nominal terms but lagged
              inflation in real terms. And their essential expense share of
              income — already high before 2021 — became even higher as costs
              rose faster than pay.
            </p>
            <p>
              The result is a population of millions of households that appear
              financially stable by conventional metrics (employed, with credit,
              making minimum payments) but are in fact in a slow deterioration —
              balances growing, savings absent, and debt servicing consuming an
              increasing share of take-home pay. This is the population most
              likely to seek structured{" "}
              <Link href="/debt-relief">debt relief</Link> as the arithmetic
              becomes unmistakable — whether through{" "}
              <Link href="/debt-consolidation">consolidation</Link>, a{" "}
              <Link href="/personal-loans">personal loan</Link> for
              qualifying borrowers, or settlement for genuine hardship cases.
            </p>
          </>
        }
      />
    </>
  );
}
