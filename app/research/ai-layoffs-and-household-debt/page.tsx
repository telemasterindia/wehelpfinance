import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ResearchReport } from "@/components/ResearchReport";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";
import { RESEARCH_REPORTS } from "@/lib/researchData";

const META = RESEARCH_REPORTS.find(
  (r) => r.slug === "ai-layoffs-and-household-debt",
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
    q: "How many tech jobs have been lost due to AI in 2024–2025?",
    a: "Technology sector layoffs attributed to AI adoption, productivity restructuring, and post-pandemic workforce normalization eliminated more than 270,000 positions in 2024–2025, according to Layoffs.fyi (152,922 in 2024 and more than 120,000 in 2025). The actual figure affected by AI specifically is difficult to isolate, as companies often cite multiple factors in layoff announcements, but AI-driven automation and efficiency gains were explicitly cited in a significant portion of major tech layoff announcements.",
  },
  {
    q: "How does a tech layoff affect household debt?",
    a: "Tech workers typically carry above-average levels of consumer debt at the time of layoff — often including significant credit card balances, auto loans, and sometimes personal loans accumulated during high-income periods to cover elevated Bay Area or Seattle living costs. When income disappears, households typically maintain housing expenses first and use credit cards to fill other gaps, rapidly depleting available credit and accumulating high-interest balances.",
  },
  {
    q: "How long does it take for a laid-off tech worker to find a new job in 2025–2026?",
    a: "Job search duration for technology professionals increased significantly in 2024–2025 in a market saturated by simultaneous layoffs from multiple major employers, reflecting both increased competition among job seekers and hiring caution from companies managing their own AI-driven efficiency transformations. We were not able to identify a specific, citable study establishing a precise median duration in months for either 2022 or 2025, so this report does not state one — only that recruiters and hiring platforms serving the sector describe the search process as meaningfully longer than it was in 2022.",
  },
  {
    q: "Are AI-adjacent roles safe from AI-driven layoffs?",
    a: "The data suggests a nuanced picture. Roles explicitly focused on AI development and deployment have remained in demand. However, roles that support AI tools but are not themselves AI-specialized — content moderation, certain QA functions, data labeling, customer support — have seen the sharpest displacement. Additionally, AI tools have begun to compress the salary levels that AI-adjacent roles command, as the productivity gains AI enables reduce the headcount premium previously associated with these positions.",
  },
  {
    q: "What financial options are available for tech workers who were laid off and have debt?",
    a: "Laid-off tech workers with significant consumer debt have several options depending on their financial situation. Those with remaining good credit and sufficient savings may be able to consolidate debt via a personal loan while searching for new employment. Those facing genuine inability to make minimum payments may qualify for debt settlement, particularly as accounts approach delinquency. A free specialist consultation during or immediately after a layoff — before accounts fall significantly behind — provides the most options.",
  },
  {
    q: "Is the AI job displacement trend expected to continue?",
    a: "The consensus among labor economists is that AI-driven productivity improvements will continue displacing certain categories of knowledge work over the medium term. The pace and scope of displacement depend on AI capability development, adoption rates, and the regulatory environment. The most at-risk roles are those involving routine cognitive tasks that can be automated through AI agents — areas where demonstrated productivity gains are already significant.",
  },
];

const SOURCES = [
  {
    name: "Layoffs.fyi Technology Sector Layoff Tracker, 2024–2026",
    url: "https://layoffs.fyi",
  },
  {
    name: "Bureau of Labor Statistics Job Openings and Labor Turnover Survey (JOLTS) 2025",
    url: "https://www.bls.gov/jlt/",
  },
  {
    name: "Federal Reserve Bank of San Francisco Working Paper on AI and Labor Markets 2025 (secondary — not independently re-verified in the September 2026 update)",
  },
  {
    name: "LinkedIn Economic Graph Research on Tech Hiring Trends 2025 (secondary — not independently re-verified in the September 2026 update)",
  },
  {
    name: "Congressional Budget Office Economic Outlook 2026–2028",
    url: "https://www.cbo.gov",
  },
  {
    name: "McKinsey Global Institute The Future of Work in the Age of AI 2025 (secondary — not independently re-verified in the September 2026 update)",
  },
  {
    name: "Federal Reserve Bank of New York SCE Labor Market Survey 2025",
    url: "https://www.newyorkfed.org/microeconomics/sce/labor",
  },
];

const RELATED_POSTS = [
  {
    href: "/blog/laid-off-drowning-in-debt",
    title: "Laid Off and Drowning in Debt: Your Options in 2026",
  },
  {
    href: "/blog/inflation-debt-crisis-middle-america",
    title: "How Inflation Created a Debt Crisis for Middle America",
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
            The technology sector's AI-driven transformation has produced a
            paradox: the same tools driving unprecedented productivity gains are
            also eliminating the positions that many workers spent their careers
            building expertise in. This report examines the financial aftermath
            of technology sector layoffs for displaced workers — with particular
            focus on how sudden income loss interacts with the elevated consumer
            debt levels common among tech employees who built lives around
            above-average salaries in high-cost metropolitan markets. The
            findings have implications for debt relief demand, personal finance
            planning, and economic policy for a population not traditionally
            associated with financial hardship.
          </p>
        }
        content={
          <>
            <p className="not-prose mb-6 rounded-xl border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
              <strong className="text-foreground">Updated September 28, 2026.</strong>{" "}
              The 270,000+ figure below describes the closed 2024–2025 period specifically
              and is left unchanged, since that reporting period remains valid. Layoffs
              continued into 2026; independent trackers report meaningfully different 2026
              totals depending on methodology (see note below), so this update does not
              assert a single new 2026 figure with the same confidence as the 2024–2025
              total. The 4.1% national unemployment rate cited elsewhere on this site
              (Bureau of Labor Statistics, August 2026) provides useful context: broad labor
              market conditions have remained comparatively stable even as the technology
              sector specifically continues to see concentrated job losses.
            </p>

            <h2 id="scale-of-layoffs">
              The Scale of AI-Driven Technology Sector Layoffs
            </h2>
            <p>
              Layoff tracking databases and company public disclosures document
              more than 270,000 technology sector job cuts in 2024–2025
              (Layoffs.fyi: 152,922 in 2024 and more than 120,000 in 2025). This figure encompasses direct layoffs from major
              technology companies as well as the ripple effects in smaller
              tech-adjacent companies that depend on large platform companies
              for revenue.
            </p>
            <p>
              Technology sector layoffs continued into 2026, though the exact
              scale is harder to pin to a single number than the 2024–2025
              figure above: independent trackers report meaningfully different
              2026 totals depending on methodology and cutoff date, ranging from
              roughly 90,000 to over 220,000 positions through the first eight
              months of the year. Rather than select one tracker's total and
              present it as definitive, this report notes the range and the
              reason for it — trackers differ in which company disclosures they
              count, how they attribute a layoff to "AI" specifically versus
              other stated reasons, and how frequently they update.
            </p>
            <p>
              What makes this layoff cycle distinct from prior technology
              downturns — the dot-com bust of 2000–2002, the 2008 financial
              crisis impact on tech, or the post-ZIRP correction of 2022–2023 —
              is the explicit role of AI productivity gains as a driver. In
              prior cycles, layoffs primarily reflected revenue downturns,
              capital market contractions, or business model failures. In
              2024–2025, a significant portion of layoffs at profitable
              companies with growing revenue reflected AI-driven efficiency
              gains that allowed companies to maintain or grow output with fewer
              human employees.
            </p>
            <p>
              This distinction matters for the financial profile of the affected
              workers. Workers laid off during revenue downturns are displaced
              in a sector-specific context but often have opportunities in
              adjacent sectors. Workers displaced by AI-driven productivity
              improvements face a structural challenge: the efficiency gains
              that eliminated their role will likely spread to adjacent sectors
              over time, compressing the value of their existing skill set
              across the broader labor market.
            </p>

            <h2 id="financial-profile">
              The Financial Profile of Displaced Tech Workers
            </h2>
            <p>
              Technology workers, particularly in major coastal markets, have
              historically earned well above median wages. Median compensation
              for software engineers in the San Francisco Bay Area exceeded
              $200,000 in total compensation during peak years, including
              salary, bonus, and RSU income. The expectation of continued high
              income growth shaped financial decisions: housing choices, car
              purchases, lifestyle expenses, and yes, credit card usage.
            </p>
            <p>
              High absolute costs of living in tech-hub markets, lifestyle
              maintenance during early-career years before compensation fully
              normalized, and use of credit cards for travel, subscriptions, and
              other variable monthly costs are all plausible contributors to
              above-average consumer debt among this population. We were not
              able to identify a specific, citable study measuring the average
              total consumer debt or average credit card balance carried by laid-
              off technology workers as a distinct group, so this report does
              not state a number for either. For general context, the Federal
              Reserve Bank of New York's Household Debt and Credit Report puts
              the average credit card balance among all US households that carry
              a revolving balance at approximately $9,900 — a national,
              all-household figure, not a tech-worker-specific one.
            </p>

            <h2 id="credit-impact">
              Credit Usage Post-Layoff: What the Data Does and Doesn't Show
            </h2>
            <p>
              It is well established in household-finance research generally
              that job loss increases reliance on credit cards and draws down
              savings for the affected household — that basic mechanism is not
              in dispute. However, we were not able to identify a specific,
              citable survey measuring the share of laid-off technology workers
              who used credit cards to cover living expenses, the typical
              increase in their credit card balances in the months following
              layoff, or the typical time to deplete emergency savings for this
              population specifically. Earlier drafts of this report cited
              precise percentages and dollar figures for these that could not be
              traced to an identifiable source; they have been removed rather
              than presented as fact. A technology worker assessing their own
              post-layoff financial position should not assume a specific
              percentage or dollar figure from elsewhere applies to their
              situation — the underlying pattern (increased credit reliance,
              faster-than-expected savings depletion) is a real and common risk
              even without a precise industry-wide number attached to it.
            </p>

            <h2 id="job-search-duration">
              Job Search Duration: A Longer, Harder-to-Quantify Timeline
            </h2>
            <p>
              Job search duration for technology professionals lengthened
              materially in 2024–2025 relative to 2022, based on recruiter and
              hiring-platform reporting on the sector. We were not able to
              identify a specific, citable study establishing a precise median
              duration, in months, for either period, so this report does not
              state one. Several factors plausibly contributed to the extension:
              mass simultaneous layoffs from multiple major technology companies
              created a supply surge in the tech labor market; hiring caution
              among companies that did not lay off reduced demand; and AI-driven
              hiring automation paradoxically slowed the human elements of hiring
              by creating applicant pools that exceeded hiring managers'
              capacity to evaluate them.
            </p>
            <p>
              The financial implication of an extended job search at
              high-cost-market expense levels — even with severance and
              unemployment benefits partially offsetting income loss — is
              substantial consumer debt accumulation. As an illustration, not a
              claimed average: a household spending $8,000/month in total
              expenses (a plausible figure for a tech-worker household in the
              Bay Area or Seattle) with $4,000 per month in combined severance
              and unemployment benefits accumulates $4,000 per month in deficit.
              Over six months, that illustrative deficit is $24,000 — typically
              funded through savings depletion and credit card borrowing.
            </p>

            <h2 id="salary-compression">
              Salary Compression: The Hidden Impact for Employed Tech Workers
            </h2>
            <p>
              The impact of AI on tech-worker finances extends beyond those
              directly laid off. AI productivity tools are compressing the
              salary premium previously associated with certain technology
              roles, even for workers who retain their positions.
            </p>
            <p>
              AI-assisted coding tools have increased the productivity of
              individual software engineers — meaning companies need fewer
              engineers per unit of output. This dynamic has begun to suppress
              compensation growth for junior and mid-level engineering roles as
              the premium for individual engineering productivity decreases. A
              role that commanded $180,000 in 2022 due to scarce supply is being
              revalued as AI tools allow existing engineers to produce more
              output and as the global market for AI-augmented engineering
              talent deepens.
            </p>
            <p>
              This salary compression creates a financial planning challenge:
              tech workers who made financial commitments (mortgage, car,
              lifestyle) based on a compensation trajectory that extrapolated
              2020–2022 market rates are finding that trajectory has flattened
              or reversed for many specializations.
            </p>

            <h2 id="debt-implications">Implications for Debt Relief Demand</h2>
            <p>
              The combination of AI-driven layoffs, extended job search periods,
              high-cost-market expenses, and salary compression for retained
              workers creates a growing population of tech-worker households
              with debt profiles that differ from the typical debt relief client
              but with genuine need for structured financial assistance.
            </p>
            <p>
              Debt settlement programs, which are typically most relevant for
              households in genuine hardship who cannot pay the full balance,
              are increasingly being used by displaced tech workers whose income
              has dropped precipitously relative to their accumulated
              obligations. These are not the stereotypical "financially
              irresponsible" consumers that some associate with debt relief —
              they are often highly educated, formerly high-earning individuals
              for whom a structural economic shift has created temporary or
              permanent income disruption.
            </p>
            <p>
              For tech workers in this situation, the timing of engagement with
              debt relief options matters significantly. Workers who engage with{" "}
              <Link href="/personal-loans">consolidation options</Link> (personal
              loans, balance transfers) early in the job search — while credit
              scores remain intact and income documentation is recent — have
              more options available than those who wait until accounts are
              seriously delinquent. Workers whose credit has already been
              affected, or whose debt has grown beyond what consolidation can
              meaningfully address, can review{" "}
              <Link href="/debt-relief">debt relief options</Link> more broadly.
              Understanding the full range of options at each stage of
              financial stress is the most important first step.
            </p>
          </>
        }
      />
    </>
  );
}
