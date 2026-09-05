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
};

export const BLOG_ARTICLES: BlogArticle[] = [
  {
    slug: "what-happens-if-i-stop-paying-my-credit-cards",
    title: "What Happens If I Stop Paying My Credit Cards?",
    excerpt:
      "Before you make the decision to stop paying, understand exactly what the timeline looks like — from the first missed payment to a potential lawsuit — and what your options are at every stage.",
    category: "Debt Relief",
    date: "2026-05-08",
    readingTime: 9,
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
