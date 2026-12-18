import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ShieldAlert } from "lucide-react";
import { CollectorTracker } from "@/components/tools/CollectorTracker";
import { FAQ } from "@/components/FAQ";
import { InlineCTA } from "@/components/BlogPost";
import { buildHelpHref } from "@/lib/leads/sourceContext";
import { RelatedResources, type ResourceGroup } from "@/components/RelatedResources";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/collector-tracker";
const TITLE = "Debt Collector Call Log & Tracker (Free) | WeHelpFinance";
const DESCRIPTION = "Free debt collector call log: track every collection agency, log calls, spot possible FDCPA violations like 7 calls in 7 days, and record certified mail tracking and delivery. Saved only on your device.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  {
    q: "Why should I keep a log of debt collector calls?",
    a: "A written record of dates, times, and what was said is the best evidence if a collector breaks the rules. Attorneys, regulators and our own debt specialists all ask for it. Without a log, it is your word against theirs.",
  },
  {
    q: "What does the tracker flag?",
    a: "For collection agencies, debt buyers, and collection law firms, it flags calls before 8 a.m. or after 9 p.m., more than 7 calls in 7 days about a debt, and calls after your stop-contact letter was delivered. It also lists any problems you mark, like threats or talking to your family. A flag is a prompt to get advice, not a legal finding.",
  },
  {
    q: "Where is my information saved?",
    a: "Only in this browser on this device. Nothing is sent to WeHelpFinance. If you clear your browser data or switch devices, the records won't follow you, so download a CSV copy from time to time.",
  },
  {
    q: "Why record certified mail tracking numbers?",
    a: "Certified mail with a return receipt shows when a collector received your letter. That date matters: for example, a collector that keeps calling after receiving your stop-contact letter may be breaking the law, and a validation request sent within 30 days of the first notice pauses collection.",
  },
  {
    q: "Does the 7-calls-in-7-days rule apply to my bank?",
    a: "The federal call-frequency rule applies to third-party debt collectors. Original creditors such as your bank or card company follow different rules. For automated calls from a creditor, use the Stop-Robocalls letter.",
  },
];

const RELATED: ResourceGroup[] = [
  {
    heading: "Related tools",
    links: [
      { href: "/financial-tools/multi-letter-builder", label: "Multi-Creditor Letter Builder" },
      { href: "/financial-tools/letter-generator/stop-contact", label: "Stop-contact letter" },
      { href: "/financial-tools/letter-generator/debt-validation", label: "Debt validation letter" },
      { href: "/financial-tools/senior-debt-help", label: "Debt Help Finder for seniors" },
      { href: "/fdcpa-rights", label: "FDCPA rights" },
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
              { name: "Collector Tracker", path: CANONICAL },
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
            name: "Collector Tracker: Call Log, Contacts and Certified Mail",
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
            <span className="text-foreground">Collector Tracker</span>
          </nav>
          <h1>Keep every debt collector, call and letter in one place</h1>
          <p className="mt-4 max-w-3xl text-xl leading-relaxed text-muted-foreground">
            Log each call as it happens, keep each collector's details, and record the letters you mail with tracking and delivery dates. The tracker flags calls that may break federal collection rules, so you have a clear record to share with our debt specialists or include in a complaint.
          </p>
          <ul className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
            {["Free, no sign-up", "Saved only on this device", "Download or print your record"].map((b) => (
              <li key={b} className="flex items-center gap-2 text-lg text-foreground/90">
                <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-hidden="true" />
                {b}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="container-page py-10" aria-label="Collector Tracker">
        <CollectorTracker />
      </section>

      <div className="print:hidden">
        <section className="container-page max-w-5xl pb-4">
          <div className="flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-4 text-base text-amber-950">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
            <p>
              <strong>Educational tool, not legal advice.</strong> WeHelpFinance is not a law firm. Automatic flags follow federal rules; state laws may add more. If you have
              been sued or a collector may have broken the law, talk to our team.
            </p>
          </div>
          <InlineCTA
            heading="Been sued, or think a collector broke the rules?"
            subtext="Free, no-obligation consultation with a specialist about your options."
            ctaLabel="Get Free Help"
            ctaHref={buildHelpHref("collector_tracker", "debt-relief")}
          />
        </section>
        <FAQ items={FAQS} />
        <RelatedResources groups={RELATED} />
      </div>
    </>
  );
}
