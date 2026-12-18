import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { MultiLetterBuilder } from "@/components/tools/MultiLetterBuilder";
import { FAQ } from "@/components/FAQ";
import { InlineCTA } from "@/components/BlogPost";
import { buildHelpHref } from "@/lib/leads/sourceContext";
import { RelatedResources, type ResourceGroup } from "@/components/RelatedResources";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/multi-letter-builder";
const TITLE = "Multi-Creditor Letter Builder: Send Letters to Every Collector at Once | WeHelpFinance";
const DESCRIPTION = "Write debt validation, stop-contact, judgment-proof, dispute, stop-robocalls or hardship letters to several collectors at once. Enter your details once and print a separate letter for each. Free.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  {
    q: "Why send a separate letter to each collector?",
    a: "Each company needs a letter with its own name, address, and account number so it can match your letter to the right debt. A single shared letter is easy to ignore or lose.",
  },
  {
    q: "Which letters can I send in a batch?",
    a: "Debt validation, stop-contact, judgment-proof, collection dispute, stop-robocalls, and hardship letters. Settlement letters are personal to each deal, so make those one at a time in the Debt Letter Generator.",
  },
  {
    q: "Can I use the collectors I already saved?",
    a: "Yes. If you use the Collector Tracker on this device, click \"Add from my Collector Tracker\" to fill in names, addresses, and account numbers. After printing, you can log the batch as mailed in the tracker.",
  },
  {
    q: "How should I mail them?",
    a: "Sign each letter and keep a copy. Certified mail with return receipt is not required by law, but it gives you proof of the date each company received your letter.",
  },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "Related tools",
    links: [
      { href: "/financial-tools/collector-tracker", label: "Collector Tracker" },
      { href: "/financial-tools/letter-generator", label: "Debt Letter Generator" },
      { href: "/financial-tools/senior-debt-help", label: "Debt Help Finder for seniors" },
      { href: "/debt-validation", label: "Debt validation guide" },
    ],
  },
];

export default function Page() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "https://www.wehelpfinance.com/" },
              { name: "Financial Tools", path: "https://www.wehelpfinance.com/financial-tools" },
              { name: "Multi-Creditor Letter Builder", path: CANONICAL },
            ]),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: "Multi-Creditor Letter Builder",
            url: CANONICAL,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Web",
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
            provider: { "@type": "Organization", name: "WeHelpFinance", url: "https://www.wehelpfinance.com" },
          }),
        }}
      />

      <section className="bg-gradient-to-b from-primary-soft/40 to-background print:hidden">
        <div className="container-page max-w-5xl py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 text-base text-muted-foreground">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools" className="hover:text-primary">Financial Tools</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Multi-Creditor Letter Builder</span>
          </nav>
          <h1>Write to every collector at once</h1>
          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-muted-foreground">
            Dealing with several collectors? Enter your details once, add each company, and get a separate, personalized letter for every one of them, ready to print and mail.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {["Free, no sign-up", "One letter per company", "Nothing leaves your device"].map((b) => (
              <li key={b} className="flex items-center gap-2 text-lg text-foreground/90">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-10" aria-label="Multi-Creditor Letter Builder">
        <MultiLetterBuilder />
      </section>

      <div className="print:hidden">
        <section className="container-page max-w-5xl pb-4">
          <div className="flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-4 text-base text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              <strong>Educational tool, not legal advice.</strong> WeHelpFinance is not a law firm. If you have
              been sued or a collector may have broken the law, talk to our team.
            </p>
          </div>
          <InlineCTA
            heading="Been sued, or think a collector broke the rules?"
            subtext="Free, no-obligation consultation with a specialist about your options."
            ctaLabel="Get Free Help"
            ctaHref={buildHelpHref("multi_letter_builder", "debt-relief")}
          />
        </section>
        <FAQ items={FAQS} />
        <RelatedResources groups={RELATED} />
      </div>
    </>
  );
}
