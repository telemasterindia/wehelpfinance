import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { LetterGenerator } from "@/components/tools/LetterGenerator";
import { FAQ } from "@/components/FAQ";
import { RelatedResources, type ResourceGroup } from "@/components/RelatedResources";
import { InlineConsultationCard } from "@/components/shared/InlineConsultationCard";
import { faqJsonLd, breadcrumbJsonLd, howToJsonLd } from "@/lib/schema";
import { LETTERS, getLetter } from "@/lib/letters/letters";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const BASE = "https://www.wehelpfinance.com/financial-tools/letter-generator";

export const dynamicParams = false;

export function generateStaticParams() {
  return LETTERS.map((l) => ({ slug: l.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const def = getLetter(slug);
  if (!def) return {};
  const url = `${BASE}/${def.slug}`;
  return {
    title: def.metaTitle,
    description: def.metaDescription,
    alternates: { canonical: url },
    openGraph: { title: def.metaTitle, description: def.metaDescription, url, type: "website", images: [DEFAULT_OG_IMAGE] },
    twitter: { card: "summary_large_image", title: def.metaTitle, description: def.metaDescription, images: [DEFAULT_TWITTER_IMAGE] },
  };
}

const RELATED: ResourceGroup[] = [
  {
    heading: "More Letters",
    links: LETTERS.map((l) => ({ href: `/financial-tools/letter-generator/${l.slug}`, label: l.name })),
  },
  {
    heading: "Know Your Rights",
    links: [
      { href: "/debt-validation", label: "Debt Validation Guide" },
      { href: "/fdcpa-rights", label: "FDCPA Rights" },
      { href: "/collection-agency-rights", label: "Collection Agency Rights" },
      { href: "/financial-tools/consumer-rights-wizard", label: "Consumer Rights Wizard" },
    ],
  },
  {
    heading: "Explore Options",
    links: [
      { href: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
      { href: "/financial-tools/debt-solutions-comparison", label: "Debt Solutions Comparison" },
      { href: "/debt-relief", label: "Debt Relief" },
    ],
  },
];

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const def = getLetter(slug);
  if (!def) notFound();
  const url = `${BASE}/${def.slug}`;

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(def.faqs)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "https://www.wehelpfinance.com/" },
              { name: "Financial Tools", path: "https://www.wehelpfinance.com/financial-tools" },
              { name: "Letter Generator", path: BASE },
              { name: def.name, path: url },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            howToJsonLd({
              name: `How to write a ${def.name.toLowerCase()}`,
              description: def.summary,
              steps: [
                { name: "Enter your details", text: "Add your name and address and the company's name, address, and account number." },
                { name: "Answer the letter questions", text: "Fill in the details specific to this letter. Required fields are marked with an asterisk." },
                { name: "Review and edit", text: "Read the live preview. Use 'Edit the letter text' for any final wording changes." },
                { name: "Print, sign, and send", text: "Print or save as PDF, sign it, keep a copy, and mail it in a way that gives you proof of delivery." },
              ],
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: `${def.name} Generator`,
            url,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            provider: { "@type": "Organization", name: "WeHelpFinance", url: "https://www.wehelpfinance.com" },
          }),
        }}
      />

      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-5xl py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools" className="hover:text-primary">Financial Tools</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools/letter-generator" className="hover:text-primary">Letter Generator</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">{def.name}</span>
          </nav>
          <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Free Letter Generator · No Sign-Up
          </span>
          <h1 className="mt-4">{def.name} Generator</h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground sm:mt-4 sm:text-lg">{def.intro}</p>
          <a
            href="#letter-form"
            className="mt-5 inline-flex min-h-12 items-center rounded-full bg-primary px-6 text-sm font-semibold text-primary-foreground shadow-sm transition-colors hover:bg-primary/90"
          >
            Start your letter — free, nothing saved
          </a>
        </div>
      </section>

      <section className="container-page max-w-6xl pb-6" aria-label={`${def.name} generator`}>
        <div className="mb-6 flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <strong>Educational template, not legal advice.</strong> WeHelpFinance is not a law firm.
            Check that every statement in the letter is true for your situation before you send it.
            If you have been sued, face wage garnishment, or the debt may be past your state&apos;s
            statute of limitations, consider talking to a licensed attorney or a legal aid office.
          </p>
        </div>
        <LetterGenerator slug={def.slug} />
      </section>

      <section className="container-page max-w-5xl py-10">
        <div className="grid gap-8 md:grid-cols-2">
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-xl">When to use this letter</h2>
            <ul className="mt-4 space-y-2.5">
              {def.whenToUse.map((w) => (
                <li key={w} className="flex gap-2.5 text-[15px] text-foreground/90">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                  {w}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-border bg-card p-6">
            <h2 className="text-xl">Before you send it</h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-5 text-[15px] text-foreground/90">
              {def.beforeYouSend.map((b) => (
                <li key={b}>{b}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-6 max-w-3xl text-sm text-muted-foreground">
          The debt collection letters here follow the structure of the Consumer Financial Protection
          Bureau&apos;s{" "}
          <a
            href="https://www.consumerfinance.gov/about-us/blog/debtcollection/"
            className="text-primary underline"
            rel="noopener"
          >
            sample letters for responding to debt collectors
          </a>
          , written in our own words. Last reviewed December 12, 2026.
        </p>
      </section>

      <section className="container-page max-w-3xl pb-4">
        <InlineConsultationCard toolName="letter_generator" source="letter_generator" />
      </section>

      <FAQ items={def.faqs} />
      <RelatedResources groups={RELATED} />
    </>
  );
}
