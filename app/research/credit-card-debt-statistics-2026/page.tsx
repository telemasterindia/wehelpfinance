import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ResearchReport } from "@/components/ResearchReport";
import { ResearchBarChart } from "@/components/research/ResearchChart";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";
import { RESEARCH_REPORTS } from "@/lib/researchData";

const META = RESEARCH_REPORTS.find(
  (r) => r.slug === "credit-card-debt-statistics-2026",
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
    q: "How much credit card debt do Americans have in 2026?",
    a: "Federal Reserve G.19 consumer credit data through October 2026 (published December 7, 2026) shows total revolving credit — primarily credit card balances — at approximately $1.36 trillion, up from roughly $1.1 trillion at the end of 2019. Using a different methodology (a sample of individual consumer credit files rather than lender balance-sheet aggregates), the Federal Reserve Bank of New York's Household Debt and Credit Report put credit card balances at $1.285 trillion in Q3 2026. Both measures point to the same conclusion: credit card debt remains at or near its highest level ever recorded, reflecting persistent borrowing driven by high costs of living, elevated interest rates, and reduced household savings buffers.",
  },
  {
    q: "What is the average credit card balance per household?",
    a: "Among households that carry a credit card balance (roughly 46% of all US households with credit cards), the average balance is approximately $9,900. When calculated across all households with at least one credit card, the average is approximately $6,500. These figures vary significantly by age, income, and geographic region.",
  },
  {
    q: "What percentage of Americans are delinquent on credit card payments?",
    a: "The 90-day-plus serious delinquency rate for credit cards reached approximately 3.2% during 2025 and into early 2026, the highest level since 2012, according to Federal Reserve Bank of New York Household Debt and Credit Report data. The New York Fed's Q3 2026 report shows credit card balances flowing into serious delinquency at an annualized 6.87%, well above pre-2022 levels, though the exact updated percentage for the most recent quarter was not independently re-verified for this update — treat the 3.2% figure as reflecting the 2025–early 2026 period specifically, not necessarily the latest available quarter.",
  },
  {
    q: "Which age group has the most credit card debt?",
    a: "Americans aged 35–54 carry the highest average credit card balances, reflecting peak earning years coinciding with peak household expenses (mortgages, children, education costs). However, the fastest-growing delinquency rate is among borrowers under 35, who entered adulthood during a high-inflation, high-interest-rate environment with fewer savings buffers.",
  },
  {
    q: "Has credit card debt been rising or falling?",
    a: "Credit card debt has risen sharply since 2021. After a temporary decline during 2020–2021 when pandemic stimulus and reduced consumer spending allowed many households to pay down balances, debt resumed growing in 2022 and accelerated through 2025–2026 as inflation outpaced income growth and interest rates on existing balances increased.",
  },
  {
    q: "What can I do if my credit card debt is unmanageable?",
    a: "If your credit card debt has become genuinely unmanageable — meaning minimum payments are consuming an unsustainable share of your income or you cannot make progress on the principal — several options are available. These include debt consolidation at a lower interest rate, a nonprofit debt management plan, or debt settlement for cases of genuine financial hardship. A free consultation with an independent specialist can help you assess which option fits your situation.",
  },
];

const SOURCES = [
  {
    name: "Federal Reserve G.19 Consumer Credit Report, December 7, 2026 release (data through October 2026)",
    url: "https://www.federalreserve.gov/releases/g19/",
  },
  {
    name: "Federal Reserve Bank of New York Center for Microeconomic Data, Household Debt and Credit Report Q3 2026",
    url: "https://www.newyorkfed.org/microeconomics/hhdc",
  },
  {
    name: "Consumer Financial Protection Bureau Consumer Credit Trends",
    url: "https://www.consumerfinance.gov/data-research/consumer-credit-trends/",
  },
  {
    name: "Experian 2025 Consumer Credit Review",
    url: "https://www.experian.com/blogs/ask-experian/research/consumer-credit-review/",
  },
  {
    name: "Federal Reserve Board Survey of Consumer Finances",
    url: "https://www.federalreserve.gov/econres/scfindex.htm",
  },
  {
    name: "Bureau of Labor Statistics Consumer Expenditure Survey",
    url: "https://www.bls.gov/cex/",
  },
];

const RELATED_POSTS = [
  {
    href: "/blog/minimum-payment-trap",
    title: "The Minimum Payment Trap: Why Your Balance Never Goes Down",
  },
  {
    href: "/blog/credit-card-apr-all-time-high",
    title: "Credit Card APR Is Near Historic Highs — Here's What To Do",
  },
  {
    href: "/blog/what-happens-if-i-stop-paying-my-credit-cards",
    title: "What Happens If I Stop Paying My Credit Cards?",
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
            American credit card debt reached record levels in 2025–2026, with
            total revolving credit outstanding at approximately $1.36 trillion as
            of October 2026 — a figure that would have seemed extraordinary just
            five years ago. This report synthesizes available Federal Reserve
            data, credit bureau research, and consumer finance surveys to
            provide a comprehensive picture of who is carrying credit card debt
            in America, how much they owe, how delinquency rates are trending,
            and what the data suggests about the financial resilience of US
            households entering the second half of the 2020s.
          </p>
        }
        content={
          <>
            <p className="not-prose mb-6 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
              <strong className="text-foreground">Updated December 12, 2026.</strong>{" "}
              Latest Federal Reserve data referenced: G.19 Consumer Credit release through
              October 2026 (published December 7, 2026); Federal Reserve Bank of New York
              Household Debt and Credit Report, Q3 2026 (released November 10, 2026). Figures below are dated inline — a
              reporting period that hasn't changed since original publication is left as
              originally stated rather than re-labeled with a newer date.
            </p>

            <h2 id="national-overview">
              National Credit Card Debt: Approximately $1.36 Trillion
            </h2>
            <p>
              Federal Reserve G.19 consumer credit data through October 2026 — the
              most recent release available, published December 7, 2026 — shows
              revolving credit, primarily credit card balances, at approximately
              $1.36 trillion outstanding. This
              figure represents a dramatic acceleration from pre-pandemic levels:
              in Q4 2019, total revolving credit was approximately $1.1 trillion.
              A temporary paydown occurred during 2020–2021 as pandemic stimulus
              and reduced consumer spending allowed millions of households to
              reduce balances. That paydown reversed sharply in 2022. Revolving
              credit has fluctuated within a narrow band through 2026 — this
              report does not assert an uninterrupted month-over-month increase,
              only that the level remains dramatically elevated versus
              pre-pandemic and near its highest recorded range.
            </p>
            <p className="text-sm text-muted-foreground">
              A separate, sample-based measure — the Federal Reserve Bank of New
              York's Household Debt and Credit Report, built from a panel of
              individual Equifax credit files rather than lender balance-sheet
              totals — put credit card balances at $1.285 trillion for Q3 2026.
              The two figures differ because they measure the same underlying
              trend with different methodologies; both are official Federal
              Reserve sources and both show credit card debt at or near its
              highest recorded level. This report cites each figure paired with
              its own source rather than treating them as interchangeable.
            </p>
            <ResearchBarChart
              title="Revolving Credit Outstanding: Q4 2019 vs. October 2026"
              data={[
                { label: "Q4 2019", value: 1.1 },
                { label: "Oct 2026", value: 1.36 },
              ]}
              valueLabel="Trillion $"
              unit="trillion-usd"
              source="Federal Reserve G.19 Consumer Credit"
              sourceUrl="https://www.federalreserve.gov/releases/g19/"
              period="Q4 2019 and October 2026 (released December 7, 2026)"
              note="Direct source figures, not a WeHelpFinance calculation. Intermediate years are not shown because a smooth trend line between these two points would imply a steadiness the underlying data does not establish — the intervening period included a 2020–2021 paydown followed by renewed growth from 2022 onward, described in the text above."
            />
            <p>
              The Federal Reserve Bank of New York's Center for Microeconomic
              Data tracks credit card balances alongside other household debt
              and provides regional and demographic granularity not available in
              the aggregate G.19 data. Their Q3 2026 report shows credit card
              balances rising $22 billion in the quarter, among the faster-growing components of non-mortgage
              household debt, with originations remaining elevated despite
              higher interest rates — indicating that consumer demand for credit
              access has not been materially dampened by the cost of borrowing.
            </p>

            <h2 id="average-balances">
              Average Balances: What the Numbers Actually Mean
            </h2>
            <p>
              Averages in consumer debt data require careful interpretation. The
              commonly cited "average American credit card debt" figure
              conflates two very different populations: households that pay
              their balance in full each month (roughly 54% of credit card
              users, who carry zero interest-bearing debt) and households that
              carry a revolving balance (approximately 46%). These populations
              have very different financial profiles and should not be analyzed
              together.
            </p>
            <p>
              Among balance-carrying households, the average balance is
              approximately $9,900 — meaningfully above the $6,500 figure that
              includes those with zero balances. This distinction matters
              because the $9,900 average reflects the population that is
              actually experiencing the financial burden of credit card debt,
              while the $6,500 figure understates the situation for those
              households.
            </p>
            <p>
              Geographic variation is significant. Federal Reserve Bank of New
              York data shows that New York City residents and San Francisco Bay
              Area residents carry substantially higher average balances than
              the national figures suggest. Conversely, rural Midwestern
              households tend to carry lower balances but face proportionally
              greater financial stress given lower average incomes.
            </p>

            <h2 id="delinquency-trends">
              Delinquency Trends: A Rising Tide of Missed Payments
            </h2>
            <p>
              The 90-day-plus serious delinquency rate — the metric most closely
              watched as a leading indicator of financial distress — reached
              approximately 3.2% during 2025 and into early 2026, per Federal
              Reserve Bank of New York Household Debt and Credit Report data.
              This is the highest reading since 2012, when the post-financial-
              crisis recovery was still working through the debt overhang of the
              2008–2009 recession. The New York Fed's Q3 2026 release shows
              an annualized 6.87% of credit card balances transitioning into
              serious delinquency, still elevated relative to pre-2022 levels; this report has not independently re-verified
              a precise updated percentage for the latest quarter, so the 3.2%
              figure should be read as describing the 2025–early 2026 period.
            </p>
            <p>
              What makes the current delinquency increase notable is its
              context: it is occurring against a background of still-low
              official unemployment (4.1% as of August 2026, per Bureau of Labor
              Statistics data), not the severe labor market disruption of
              2008–2009. This suggests that
              the primary driver of current delinquency is not job loss but
              rather the combination of high carrying costs (22%+ APRs), reduced
              savings buffers, and the persistent gap between income growth and
              essential cost increases from 2021 through 2025.
            </p>
            <p>
              Transition rates — the percentage of accounts moving from current
              status to delinquency — provide an earlier signal than delinquency
              stock. These rates began rising in 2023 and have remained
              elevated, suggesting that new delinquencies are being added faster
              than older ones are being resolved through payment, settlement, or
              charge-off.
            </p>

            <h2 id="age-group-analysis">
              Age Group Analysis: Who Carries the Most Debt
            </h2>
            <p>
              Federal Reserve Survey of Consumer Finances data and credit bureau
              research consistently show that Americans aged 35–54 carry the
              highest average credit card balances. This reflects the
              convergence of peak earning years with peak household expenses:
              mortgage payments, children's expenses, education costs, and the
              accumulated debt of establishing and maintaining a household over
              multiple decades.
            </p>
            <p>
              However, the most concerning delinquency trends are concentrated
              in younger borrowers. Americans under 35 — who entered their peak
              borrowing years during the high-inflation, high-interest-rate
              environment of 2022–2025 — show faster-rising delinquency rates
              than any other age cohort. This generation has fewer savings
              buffers than prior generations at the same life stage, having had
              less time to accumulate assets before cost-of-living pressures
              accelerated.
            </p>
            <p>
              Older Americans (55+) show lower average balances but carry a
              different risk profile: retirement timing constraints, fixed
              income considerations, and higher healthcare costs create debt
              vulnerability that is less visible in balance statistics than in
              delinquency and charge-off data for this cohort.
            </p>

            <h2 id="income-analysis">
              Income Group Analysis: The Middle Gets Squeezed
            </h2>
            <p>
              The sharpest increase in credit card balances and delinquency
              rates from 2021 through 2026 has been concentrated in
              middle-income households — those earning roughly $40,000–$75,000
              annually. This group is above the threshold for most public
              assistance programs but below the income levels that provide
              meaningful savings buffers against sustained cost-of-living
              pressure.
            </p>
            <p>
              High-income households (above $100,000) have seen balance
              increases but from a position of greater financial resilience.
              Low-income households (below $40,000) have high delinquency rates
              but often lack access to sufficient credit limits to accumulate
              large absolute balance amounts.
            </p>
            <p>
              The middle-income group has the financial profile most likely to
              use credit cards as a genuine gap-filling mechanism — enough
              creditworthiness to accumulate meaningful balances, not enough
              income cushion to absorb sustained cost increases without
              borrowing. Bureau of Labor Statistics Consumer Expenditure Survey
              data shows this income bracket spending an increasing share of
              income on housing, food, and transportation — the three categories
              that experienced the sharpest sustained price increases from 2021
              forward.
            </p>

            <h2 id="impact-and-outlook">
              Impact and What It Means for Consumers
            </h2>
            <p>
              The approximately $1.36 trillion in outstanding revolving credit
              (Fed G.19, October 2026) is not merely a macroeconomic statistic. At
              the average APR on accounts assessed interest of approximately
              22.36% in Q3 2026 (see our{" "}
              <Link href="/research/credit-card-interest-rate-report">
                Credit Card Interest Rate Report
              </Link>{" "}
              for the full analysis), applying that rate to the outstanding
              balance implies an illustrative $1.36T × 22.36% ≈ $304 billion in
              annualized interest — a simple WeHelpFinance calculation, not a
              figure the Federal Reserve publishes directly and not a measure of
              interest actually collected. Real-world interest collected would
              differ based on grace periods, the share of balances held by
              accounts that pay in full each month, and repayment behavior over
              the year. The estimate is meant to illustrate the scale of the
              carrying cost at current rates, not to state actual industry
              revenue.
            </p>
            <p>
              For individual households, the arithmetic of high-APR revolving
              debt is particularly damaging. A household carrying $15,000 at 22%
              APR is paying approximately $275 per month in interest alone. If
              their minimum payment is $300, only $25 per month goes toward the
              principal balance. At that rate, full repayment would take
              decades.
            </p>
            <p>
              The policy and consumer implications are significant. Rising
              delinquency rates signal that an increasing portion of the US
              population has reached the limit of their debt-servicing capacity.
              This argues for — and creates demand for — debt relief mechanisms:{" "}
              <Link href="/debt-consolidation">consolidation at lower rates</Link>,
              structured repayment through debt management plans, and{" "}
              <Link href="/debt-settlement">settlement</Link> for the portion of
              households in genuine hardship. Consumers carrying a revolving
              balance can use the{" "}
              <Link href="/financial-tools/debt-payoff-calculator">
                debt payoff calculator
              </Link>{" "}
              to see how long a given balance takes to clear at their own APR, or
              read the full{" "}
              <Link href="/debt-relief-guide">Debt Relief Guide</Link> for a
              complete comparison of options.
            </p>
          </>
        }
      />
    </>
  );
}
