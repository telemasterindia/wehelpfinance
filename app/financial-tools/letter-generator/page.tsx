import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, FileText, ShieldAlert } from "lucide-react";
import { FAQ } from "@/components/FAQ";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import { LETTERS } from "@/lib/letters/letters";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";

const CANONICAL = "https://www.wehelpfinance.com/financial-tools/letter-generator";
const TITLE = "Free Debt Letter Generator | WeHelpFinance";
const DESCRIPTION =
  "Create free debt letters in minutes: debt validation, collection dispute, stop-contact, judgment-proof, stop-robocalls, hardship, settlement offer, settlement confirmation, and paid-in-full.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: CANONICAL },
  openGraph: { title: TITLE, description: DESCRIPTION, url: CANONICAL, type: "website", images: [DEFAULT_OG_IMAGE] },
  twitter: { card: "summary_large_image", title: TITLE, description: DESCRIPTION, images: [DEFAULT_TWITTER_IMAGE] },
};

const FAQS = [
  {
    q: "Are these letters free?",
    a: "Yes. There is no sign-up and no cost. The letters are built in your browser, and nothing you type is saved or sent to WeHelpFinance.",
  },
  {
    q: "Which letter should I use?",
    a: "Use the debt validation letter when a collector contacts you and you want the debt verified. Use the dispute letter when you believe the debt is wrong. Use the stop-contact letter to make a collector stop calling, the judgment-proof letter if your only income is protected (like Social Security), and the stop-robocalls letter for automated calls from your bank or card company. Use the hardship letter to ask your original creditor for help, and the settlement letters to offer, confirm, and close out a settlement.",
  },
  {
    q: "Are these legal documents?",
    a: "They are educational templates written in plain English, not legal advice. WeHelpFinance is not a law firm. Review every statement before you send a letter. For a lawsuit, wage garnishment, or a debt that may be past the statute of limitations, consider a licensed attorney, or get a free debt review from our team.",
  },
  {
    q: "How should I send the letter?",
    a: "Print it, sign it, and keep a copy. Certified mail with return receipt is not required by law, but it gives you proof of when the letter arrived.",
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
              { name: "Letter Generator", path: CANONICAL },
            ]),
          ),
        }}
      />

      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-5xl py-10 lg:py-14">
          <nav aria-label="Breadcrumb" className="mb-5 text-sm text-muted-foreground">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/financial-tools" className="hover:text-primary">Financial Tools</Link>
            <span className="mx-2">/</span>
            <span className="text-foreground">Letter Generator</span>
          </nav>
          <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
            Free · No Sign-Up · Nothing Stored
          </span>
          <h1 className="mt-4">Debt Letter Generator</h1>
          <p className="mt-3 max-w-3xl text-base text-muted-foreground sm:mt-4 sm:text-lg">
            Pick a letter, answer a few questions, and get a clear, ready-to-sign letter you can
            print or save as a PDF. Each letter is written in plain English and built in your
            browser — nothing you type leaves your device.
          </p>
        </div>
      </section>

      <section className="container-page max-w-5xl pb-10">
        <div className="grid gap-5 md:grid-cols-2">
          {LETTERS.map((l) => (
            <Link
              key={l.slug}
              href={`/financial-tools/letter-generator/${l.slug}`}
              className="group flex flex-col rounded-3xl border border-border bg-card p-6 transition hover:border-primary hover:shadow-md"
            >
              <span className="grid h-11 w-11 place-items-center rounded-2xl bg-primary-soft">
                <FileText className="h-5 w-5 text-primary" aria-hidden="true" />
              </span>
              <h2 className="mt-4 font-display text-xl text-foreground group-hover:text-primary">{l.name}</h2>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-muted-foreground">{l.summary}</p>
              <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                Create {l.name.replace(/ Letter$/, " letter")}
                <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-3 text-sm text-amber-950">
          <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
          <p>
            <strong>Educational templates, not legal advice.</strong> WeHelpFinance is not a law firm.
            Laws vary by state. If you have been sued, face wage garnishment, or a debt may be past
            the statute of limitations, consider a licensed attorney, or get a free debt review from our team. Writing to
            several collectors? Use the{" "}
            <Link href="/financial-tools/multi-letter-builder" className="font-semibold underline">
              Multi-Creditor Letter Builder
            </Link>
            . Want to understand your rights first? Try the{" "}
            <Link href="/financial-tools/consumer-rights-wizard" className="font-semibold underline">
              Consumer Rights Wizard
            </Link>{" "}
            or read the{" "}
            <Link href="/debt-validation" className="font-semibold underline">
              debt validation guide
            </Link>
            .
          </p>
        </div>
      </section>

      <FAQ items={FAQS} />
    </>
  );
}
