import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Clock, Calendar } from "lucide-react";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { BLOG_ARTICLES as ARTICLES } from "@/lib/blogData";
import { InlineCTA } from "@/components/BlogPost";

export const metadata: Metadata = {
  title: "Financial Education Blog — Debt Relief, Tax & Loans | WeHelpFinance",
  description:
    "Research-backed articles on debt relief, credit card debt, inflation, layoffs, and tax problems. Written to help Americans understand their financial options.",
  alternates: { canonical: "https://www.wehelpfinance.com/blog" },
  openGraph: {
    title: "Financial Education Blog | WeHelpFinance",
    description:
      "Research-backed articles to help Americans understand debt relief, tax relief, and personal loan options.",
    url: "https://www.wehelpfinance.com/blog",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "Financial Education Blog | WeHelpFinance",
    description:
      "Research-backed articles on debt, tax relief, and personal finance.",
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const BREADCRUMBS = [
  { name: "Home", path: "https://www.wehelpfinance.com/" },
  { name: "Blog", path: "https://www.wehelpfinance.com/blog" },
];

export default function BlogIndex() {
 const sortedArticles = [...ARTICLES].sort(
  (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
);
const featured = sortedArticles.filter((a) => a.featured);
const rest = sortedArticles.filter((a) => !a.featured);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(BREADCRUMBS)),
        }}
      />

      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-4xl py-14 lg:py-20">
          <h1>Financial Education &amp; Research</h1>
          <p className="mt-4 max-w-2xl text-lg text-muted-foreground">
            Research-backed articles on debt relief, credit card debt,
            inflation, layoffs, and tax problems — written to help Americans
            understand their financial options without pressure or jargon.
          </p>
        </div>
      </section>

      <div className="container-page max-w-5xl py-12">
        {/* Featured */}
        {featured.length > 0 && (
          <section className="mb-14">
            <h2 className="mb-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
              Featured articles
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {featured.map((a) => (
                <ArticleCard key={a.slug} article={a} featured />
              ))}
            </div>
          </section>
        )}

        {/* All articles */}
        <section>
          <h2 className="mb-6 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
            All articles
          </h2>
          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
            {rest.map((a) => (
              <ArticleCard key={a.slug} article={a} />
            ))}
          </div>
        </section>

        {/* Categories nav */}
        <section className="mt-14 rounded-3xl border border-border bg-card p-8 text-center">
          <h2 className="text-xl">Looking for something specific?</h2>
          <p className="mt-2 text-muted-foreground text-sm">
            Explore by financial situation
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {[
              { href: "/debt-relief", label: "Debt Relief" },
              { href: "/debt-settlement", label: "Debt Settlement" },
              { href: "/debt-consolidation", label: "Debt Consolidation" },
              { href: "/personal-loans", label: "Personal Loans" },
              { href: "/tax-relief", label: "Tax Relief" },
              { href: "/irs-debt-relief", label: "IRS Debt Relief" },
            ].map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary hover:text-primary"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </section>

        <InlineCTA
          heading="Want help with your own situation?"
          subtext="Free, no-obligation consultation with a specialist who can review your debt, tax or loan options."
          ctaLabel="Get Free Help"
          ctaHref="/get-help?source=blog_index"
        />
      </div>
    </>
  );
}

function ArticleCard({
  article,
  featured = false,
}: {
  article: (typeof ARTICLES)[0];
  featured?: boolean;
}) {
  return (
    <Link
      href={`/blog/${article.slug}`}
      className={`group flex flex-col rounded-3xl border border-border bg-card p-6 transition hover:border-primary hover:shadow-md ${
        featured ? "lg:p-8" : ""
      }`}
    >
      <span className="inline-flex w-fit rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
        {article.category}
      </span>
      <h3
        className={`mt-3 font-display font-semibold text-foreground group-hover:text-primary leading-snug ${featured ? "text-xl" : "text-base"}`}
      >
        {article.title}
      </h3>
      <p className="mt-3 flex-1 text-sm text-muted-foreground leading-relaxed line-clamp-3">
        {article.excerpt}
      </p>
      <div className="mt-5 flex items-center justify-between text-xs text-muted-foreground">
        <span className="flex items-center gap-1">
          <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
          {new Date(article.date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
        <span className="flex items-center gap-1">
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          {article.readingTime} min
        </span>
      </div>
      <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary">
        Read article{" "}
        <ArrowRight
          className="h-3.5 w-3.5 transition group-hover:translate-x-1"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
