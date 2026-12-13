// lib/researchData.ts
// Scalable research center data architecture
// Add new reports here — the ResearchReport component handles all layout

export type ResearchCategory =
  | "credit-cards"
  | "consumer-debt"
  | "economic-trends"
  | "employment"
  | "interest-rates"
  | "inflation"
  | "state-data"
  | "industry";

export type ResearchReport = {
  slug: string;
  title: string;
  excerpt: string;
  /** Search-snippet description (≤160 chars). Falls back to excerpt. */
  metaDescription?: string;
  category: ResearchCategory;
  publishedDate: string;
  updatedDate?: string;
  wordCount: number;
  featured: boolean;
  keyFindings: string[];
  tags: string[];
};

// Report registry — add new reports here
export const RESEARCH_REPORTS: ResearchReport[] = [
  {
    slug: "credit-card-debt-statistics-2026",
    metaDescription: "U.S. credit card debt statistics for 2026: national balances, delinquency rates, and who carries the most debt, from New York Fed and Fed data.",
    title: "Credit Card Debt Statistics 2026: A Comprehensive Analysis of American Consumer Debt",
    excerpt: "American credit card debt hit record levels in 2025–2026. This report analyzes national balances, delinquency rates, age and income group disparities, and what the data means for the 130+ million Americans carrying a credit card balance.",
    category: "credit-cards",
    publishedDate: "2026-06-24",
    updatedDate: "2026-12-13",
    wordCount: 3200,
    featured: true,
    keyFindings: [
      "Revolving credit (Fed G.19) stood at approximately $1.36 trillion in October 2026; the New York Fed's separate panel-based measure put credit cards at $1.285 trillion in Q3 2026",
      "Average credit card balance per household with debt: approximately $9,900",
      "Credit card delinquency at commercial banks (30+ days past due) was 2.83% in Q3 2026, down from 2.98% a year earlier (Federal Reserve Board)",
      "Americans aged 35–54 carry the highest average credit card balances",
      "Households earning $40,000–$75,000 saw the sharpest balance increases",
    ],
    tags: ["credit cards", "debt statistics", "consumer finance", "delinquency"],
  },
  {
    slug: "consumer-debt-trends-2026",
    metaDescription: "U.S. household debt hit $19.1 trillion in Q3 2026. What's driving it: mortgages, credit cards, auto and student loans, and delinquency trends.",
    title: "Consumer Debt Trends 2026: Household Debt, Personal Loans, and Delinquency",
    excerpt: "Total household debt in the US reached $19.1 trillion in the third quarter of 2026. This report examines the composition of American household debt, the growth of personal lending, delinquency trends, and the economic pressures shaping consumer borrowing behavior.",
    category: "consumer-debt",
    publishedDate: "2026-06-24",
    updatedDate: "2026-12-13",
    wordCount: 3100,
    featured: true,
    keyFindings: [
      "Total US household debt: $19.1 trillion as of Q3 2026 — up $334 billion (1.8%) from Q2 2026",
      "Unsecured personal loan balances reached $293.4 billion in Q3 2026, up 9% year over year (TransUnion)",
      "Card balances flowing into serious delinquency (90+ days) ran at an annualized 6.87% in Q3 2026 (New York Fed)",
      "Medical bills are a frequently cited bankruptcy factor, though research disagrees on how often they are the main cause",
          ],
    tags: ["household debt", "personal loans", "debt settlement", "consumer trends"],
  },
  {
    slug: "ai-layoffs-and-household-debt",
    metaDescription: "How tech and AI-related layoffs affect household finances: housing costs, credit card debt, and savings for displaced workers, with public data.",
    title: "AI Layoffs and Household Debt: How Technology Sector Job Losses Are Driving a Consumer Debt Crisis",
    excerpt: "Tech companies cut more than 270,000 jobs in 2024–2025, according to Layoffs.fyi, with AI increasingly cited as a factor. This report examines the financial aftermath — how displaced tech workers are managing housing costs, credit card debt, and diminished savings in a changed labor market.",
    category: "employment",
    publishedDate: "2026-06-24",
    updatedDate: "2026-09-28",
    wordCount: 3300,
    featured: true,
    keyFindings: [
      "Tech companies cut more than 270,000 jobs in 2024–2025 (Layoffs.fyi: 152,922 in 2024; 120,000+ in 2025)",
      "Displaced tech workers commonly carry above-average consumer debt, but we could not verify a specific average dollar figure for this group and do not state one",
      "Job loss commonly increases reliance on credit cards and draws down savings, a general pattern — precise percentages specific to laid-off tech workers could not be verified and are not stated",
      "Job search duration for tech workers lengthened materially from 2022 to 2025, per recruiter and hiring-platform reporting; a precise median in months could not be verified and is not stated",
      "AI-adjacent roles saw the sharpest salary compression even for employed workers",
    ],
    tags: ["AI", "layoffs", "tech workers", "employment", "household debt"],
  },
  {
    slug: "inflation-and-household-debt",
    metaDescription: "How inflation since 2021 squeezed household budgets, drove credit card borrowing, and eroded savings for middle-income families, with public data.",
    title: "Inflation and Household Debt: How Rising Prices Created a Consumer Debt Crisis for Middle America",
    excerpt: "Cumulative inflation from 2021 through 2025 increased essential household costs by an estimated 22–28% for middle-income families. This report analyzes how sustained inflation drove credit card dependency, eroded savings, and created a structural debt burden for millions of American households.",
    category: "inflation",
    publishedDate: "2026-06-24",
    updatedDate: "2026-12-13",
    wordCount: 3000,
    featured: false,
    keyFindings: [
      "Cumulative essential cost inflation 2021–2025: approximately 22–28% for middle-income households",
      "Grocery prices rose an estimated 23% cumulatively — the highest since the 1970s",
      "The personal saving rate was 4.1% in October 2026 (3.6% in September), below its pre-pandemic level (BEA)",
      "Credit card balances grew approximately 27% from Q1 2021 to October 2026 (Fed G.19 revolving credit, nominal)",
      "Middle-income households ($50K–$100K) saw the sharpest decline in financial resilience",
    ],
    tags: ["inflation", "cost of living", "household debt", "middle income", "savings"],
  },
  {
    slug: "credit-card-interest-rate-report",
    metaDescription: "Credit card APRs hit a record 23.4% in Q3 2024 and were about 22.4% in Q3 2026. Trends, the real cost of a balance, and your options.",
    title: "Credit Card Interest Rate Report 2026: APR Trends, Real Costs, and What Consumers Can Do",
    excerpt: "Average credit card APRs on accounts assessed interest peaked at approximately 23.4% in Q3 2024 — the highest on record — and were still about 22.4% in Q3 2026. This report analyzes APR trends, the real dollar cost of carrying a balance at current rates, historical comparisons, and the options available to consumers trapped in high-interest credit card debt.",
    category: "interest-rates",
    publishedDate: "2026-06-24",
    updatedDate: "2026-12-12",
    wordCount: 3100,
    featured: false,
    keyFindings: [
      "Average APR on accounts assessed interest peaked at 23.37% in Q3 2024 — highest on record — then 21.52% in Q1 2026, 22.15% in Q2 2026, and 22.36% in Q3 2026 (Fed G.19)",
      "The Fed rate hike cycle helped push average card APRs up about 7 percentage points, from 16.17% (Q1 2022) to a 23.37% peak (Q3 2024)",
      "A $10,000 balance at 22.4% APR costs about $2,240 per year in interest alone",
      "Minimum payments on $10,000 at 22.8% would take 32+ years to pay off",
      "The gap between card APRs and personal loan APRs reached its widest level in 15 years",
    ],
    tags: ["APR", "interest rates", "credit cards", "Federal Reserve", "consumer costs"],
  },
];

export type ResearchCategory_Label = Record<ResearchCategory, string>;

export const CATEGORY_LABELS: ResearchCategory_Label = {
  "credit-cards": "Credit Card Research",
  "consumer-debt": "Consumer Debt",
  "economic-trends": "Economic Trends",
  "employment": "Employment & Income",
  "interest-rates": "Interest Rates",
  "inflation": "Inflation Impact",
  "state-data": "State Data",
  "industry": "Industry Research",
};

export function getReport(slug: string): ResearchReport | null {
  return RESEARCH_REPORTS.find((r) => r.slug === slug) ?? null;
}

export function getRelatedReports(slug: string, limit = 3): ResearchReport[] {
  const current = getReport(slug);
  if (!current) return [];
  return RESEARCH_REPORTS
    .filter((r) => r.slug !== slug)
    .sort((a, b) => {
      // Prioritize same category
      if (a.category === current.category && b.category !== current.category) return -1;
      if (b.category === current.category && a.category !== current.category) return 1;
      return 0;
    })
    .slice(0, limit);
}

// Internal links used on every research page
export const RESEARCH_INTERNAL_LINKS = {
  services: [
    { href: "/debt-relief", label: "Debt Relief" },
    { href: "/debt-settlement", label: "Debt Settlement" },
    { href: "/debt-consolidation", label: "Debt Consolidation" },
    { href: "/personal-loans", label: "Personal Loans" },
    { href: "/tax-relief", label: "Tax Relief" },
  ],
  consumerRights: [
    { href: "/debt-validation", label: "Debt Validation" },
    { href: "/fdcpa-rights", label: "FDCPA Rights" },
    { href: "/collection-agency-rights", label: "Collection Agency Rights" },
  ],
  comparisons: [
    { href: "/debt-settlement-vs-bankruptcy", label: "Settlement vs. Bankruptcy" },
    { href: "/debt-settlement-vs-debt-consolidation", label: "Settlement vs. Consolidation" },
    { href: "/debt-relief-vs-personal-loan", label: "Debt Relief vs. Personal Loan" },
  ],
};
