// src/lib/blogData.ts
//
// Sprint C: extracted from app/blog/page.tsx so app/sitemap.ts can build
// blog sitemap entries from the same single source of truth the blog
// index page renders from, instead of maintaining a second, driftable
// slug/date list. Mirrors the existing src/lib/researchData.ts pattern.
// No content changed — this is the exact array that previously lived
// inline in app/blog/page.tsx.

export type BlogArticle = {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readingTime: number;
  featured: boolean;
  /** Last substantive content update (YYYY-MM-DD); used for sitemap lastmod. */
  updated?: string;
};

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "how-does-debt-settlement-work",
    title: "How Does Debt Settlement Work? The Process, Step by Step",
    excerpt:
      "Debt settlement means a creditor agrees to take less than the full balance. Here's how the process works, step by step, how long it takes and what to expect.",
    category: "Debt Relief",
    date: "2026-12-16",
    readingTime: 9,
    featured: true,
  },
  {
    slug: "how-much-does-debt-settlement-cost",
    title: "How Much Does Debt Settlement Cost? Fees, Savings and a Worked Example",
    excerpt:
      "Debt settlement fees usually run 15% to 25% of the debt you enroll, paid only after a debt is settled. A worked example of what you pay, save and may owe.",
    category: "Debt Relief",
    date: "2026-12-16",
    readingTime: 8,
    featured: true,
  },
  {
    slug: "can-you-settle-a-personal-loan",
    title: "Can You Settle a Personal Loan? What to Know Before You Try",
    excerpt:
      "Yes, most unsecured personal loans can be settled for less than the balance. How it works, what changes with collateral or a co-signer, and the trade-offs.",
    category: "Debt Relief",
    date: "2026-12-16",
    readingTime: 7,
    featured: true,
  },
  {
    slug: "medical-debt-relief",
    title: "Medical Debt Relief: Can You Settle Medical Bills for Less?",
    excerpt:
      "Medical bills can often be reduced or settled for less. How medical debt affects your credit in 2026, what to check first and when settlement makes sense.",
    category: "Debt Relief",
    date: "2026-12-16",
    readingTime: 8,
    featured: true,
  },
  {
    slug: "debt-help-for-seniors",
    title: "Debt Help for Seniors: Protect Your Social Security and Get Out of Debt",
    excerpt:
      "A plain-language guide for seniors with debt: what collectors can and can't take, how to stop the calls, and safer ways to get out of debt in retirement.",
    category: "Debt Relief",
    date: "2026-12-13",
    readingTime: 16,
    featured: true,
  },
  {
    slug: "taxes-on-settled-debt-1099-c",
    title: "Do You Pay Taxes on Settled Debt? Form 1099-C and the Insolvency Exclusion",
    excerpt:
      "Settled a debt for less than you owed? The IRS usually counts the forgiven part as income. Here's how Form 1099-C and the insolvency exclusion work.",
    category: "Debt Relief",
    date: "2026-12-12",
    readingTime: 9,
    featured: true,
  },
  {
    slug: "debt-settlement-credit-score",
    title: "How Debt Settlement Affects Your Credit Score (and for How Long)",
    excerpt:
      "Debt settlement lowers your credit score, mostly through the missed payments before it. Here's how settled accounts are reported and how long they stay.",
    category: "Debt Relief",
    date: "2026-12-12",
    readingTime: 8,
    featured: true,
  },
  {
    slug: "debt-management-plan-vs-debt-settlement",
    title: "Debt Management Plan vs. Debt Settlement: Which One Fits Your Situation?",
    excerpt:
      "A debt management plan repays everything you owe at better terms; debt settlement tries to pay less. How they compare on cost, credit, taxes and time.",
    category: "Debt Relief",
    date: "2026-12-12",
    readingTime: 9,
    featured: true,
  },
  {
    slug: "credit-card-hardship-program",
    title: "Credit Card Hardship Programs: What They Are and How to Ask for One",
    excerpt:
      "Many card issuers can lower your rate, payment or fees during a hardship, but few advertise it. What these plans include and what to say when you call.",
    category: "Debt Relief",
    date: "2026-12-12",
    readingTime: 8,
    featured: true,
  },
  {
    slug: "minimum-credit-card-payment-debt",
    title: "Why Making the Minimum Credit-Card Payment Can Keep You in Debt for Years",
    excerpt:
      "You can pay on time, every month, for years — and still owe almost as much as when you started. Here's what a minimum payment is actually built to do, and what to look at on your own statement.",
    category: "Debt Relief",
    date: "2026-09-28",
    readingTime: 10,
    featured: true,
  },
  {
    slug: "the-debt-trap-nobody-talks-about",
    title: "The Debt Trap Nobody Talks About",
    excerpt:
      "It rarely starts with one bad decision. It starts with a shrinking gap between income and required expenses — and credit quietly filling that gap until the gap is the debt itself.",
    category: "Debt Relief",
    date: "2026-09-28",
    readingTime: 11,
    featured: true,
  },
  {
    slug: "are-credit-cards-destroying-household-finances",
    title: "Are Credit Cards Destroying Household Finances?",
    excerpt:
      "It's a provocative question, and the honest answer is more specific than yes or no. Here's what Federal Reserve and New York Fed data actually shows — and who is genuinely most exposed.",
    category: "Research",
    date: "2026-09-28",
    readingTime: 11,
    featured: true,
  },
  {
    slug: "is-the-american-middle-class-getting-crushed-by-debt",
    title: "Is the American Middle Class Getting Crushed by Debt?",
    excerpt:
      "Total household debt is near record levels, and so is income. Which one matters more depends on a distinction most headlines skip: the difference between how much is owed and how hard it is to pay.",
    category: "Research",
    date: "2026-09-28",
    readingTime: 12,
    featured: true,
  },
  {
    slug: "what-happens-if-i-stop-paying-my-credit-cards",
    title: "What Happens If You Stop Paying (or Can't Pay) Your Credit Cards?",
    excerpt:
      "What happens if you don't pay your credit card, stage by stage: late fees, credit damage, a higher rate, charge-off, collections and possible lawsuits, plus your options at each step.",
    category: "Debt Relief",
    date: "2026-05-08",
    updated: "2026-12-18",
    readingTime: 12,
    featured: true,
  },
  {
    slug: "minimum-payment-trap",
    title: "The Minimum Payment Trap: Why Your Balance Never Goes Down",
    excerpt:
      "If you've been making minimum payments for years and your balance barely moves, you're not doing it wrong — the math is just designed to keep you paying interest indefinitely.",
    category: "Debt Relief",
    date: "2026-05-04",
    readingTime: 8,
    featured: true,
  },
  {
    slug: "credit-card-apr-all-time-high",
    title: "Credit Card APR Is at an All-Time High — Here's What To Do",
    excerpt:
      "Average credit card interest rates hit record highs in 2025–2026. Here's what that means for your balance and what practical steps you can take right now.",
    category: "Research",
    date: "2026-05-13",
    readingTime: 7,
    featured: false,
  },
  {
    slug: "laid-off-drowning-in-debt",
    title: "Laid Off and Drowning in Debt: Your Options in 2026",
    excerpt:
      "Losing your income while carrying credit card debt is one of the most stressful financial situations Americans face right now. Here's a clear-headed guide to your options.",
    category: "Research",
    date: "2026-06-18",
    readingTime: 9,
    featured: false,
  },
  {
    slug: "inflation-debt-crisis-middle-america",
    title: "How Inflation Created a Debt Crisis for Middle America",
    excerpt:
      "Groceries, rent, insurance, and utilities have all risen faster than wages. For millions of middle-income Americans, credit cards became the gap-filler — and the debt accumulated fast.",
    category: "Research",
    date: "2026-06-10",
    readingTime: 8,
    featured: false,
  },
  {
    slug: "government-credit-card-forgiveness-real-or-myth",
    title: "Government Credit Card Forgiveness: Real or Myth?",
    excerpt:
      "Millions of Americans search for government credit card forgiveness programs every month. Here's the truth about what exists, what doesn't, and what legitimate options are actually available.",
    category: "Debt Relief",
    date: "2026-05-26",
    readingTime: 7,
    featured: false,
  },
  {
    slug: "subscription-debt-trap",
    title:
      "The Subscription Debt Trap: How Digital Expenses Are Maxing Out America",
    excerpt:
      "The average American pays for over a dozen subscription services. Combined with rising costs elsewhere, this hidden drain on income is pushing more households into credit card debt.",
    category: "Research",
    date: "2026-05-19",
    readingTime: 7,
    featured: false,
  },
  {
    slug: "is-debt-settlement-a-sin",
    title: "Is Debt Settlement a Sin? What No One Tells You",
    excerpt:
      "For many Americans — particularly those with religious values — the idea of paying less than what you owe feels morally wrong. This article addresses that concern honestly.",
    category: "Debt Relief",
    date: "2026-06-02",
    readingTime: 8,
    featured: false,
  },
];
