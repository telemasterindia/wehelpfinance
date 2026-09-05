import { DEFAULT_OG_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { breadcrumbJsonLd } from "@/lib/schema";
import { ShieldCheck, Users, BookOpen, Phone } from "lucide-react";

export const metadata: Metadata = {
  title: "About WeHelpFinance — Who We Are & How We Help | WeHelpFinance",
  description:
    "WeHelpFinance is a consumer financial education and connection platform for U.S. consumers. We help Americans understand their options and connect them with independent specialists for debt relief, tax relief, and personal loans.",
  alternates: { canonical: "https://www.wehelpfinance.com/about" },
  openGraph: {
    title: "About WeHelpFinance | WeHelpFinance",
    description:
      "Learn who we are, how we help Americans navigate financial hardship, and our commitment to consumer-first transparency.",
    url: "https://www.wehelpfinance.com/about",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function Page() {
  return (
    <>
      {/* Sprint E: this page previously carried its own second, duplicate
          Organization JSON-LD block — the canonical one (with the same
          address/contactPoint/logo, plus the foundingDate this page's own
          visible text supports) already renders site-wide from
          app/layout.tsx via organizationJsonLd(). It also included a
          `founder` name that appeared in no visible page content anywhere
          on the site; removed rather than carried forward — see Sprint E
          report for the business-decision item on crediting a named
          founder if the business confirms it and adds visible text to
          match. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "https://www.wehelpfinance.com/" },
              { name: "About", path: "https://www.wehelpfinance.com/about" },
            ]),
          ),
        }}
      />

      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-4xl py-14 lg:py-20">
          <h1>
            We exist because financial hardship deserves a human response.
          </h1>
          <p className="mt-5 max-w-2xl text-lg text-muted-foreground">
            WeHelpFinance is a consumer financial education and connection
            platform. We help Americans understand their options when dealing
            with credit card debt, tax problems, and loan needs — and we connect
            them with independent specialists who may be able to help.
          </p>
        </div>
      </section>

      <div className="container-page max-w-4xl py-12 pb-24 space-y-16">
        {/* Who We Are */}
        <section>
          <h2>Who We Are</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            WeHelpFinance is a consumer financial education and connection
            platform built for Americans navigating debt, tax, and credit
            challenges. We help people understand what is actually happening
            with their situation and what legitimate options exist — before
            connecting them with independent specialists who can help.
          </p>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            We are not a lender, a law firm, a debt settlement company, or a tax
            advisory firm. We are a connection platform — we introduce
            consumers to independent specialists who work in debt relief, tax
            relief, and personal lending. We do not provide those services
            directly, and we encourage every consumer to evaluate any
            specialist we introduce before deciding whether to move forward.
          </p>
        </section>

        {/* Why We Created WeHelpFinance */}
        <section>
          <h2>Why We Created WeHelpFinance</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The financial hardship industry has a trust problem. Americans in
            debt are often approached by predatory services, misleading
            advertising, and high-pressure sales tactics at the moment when they
            are most vulnerable.
          </p>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            We built WeHelpFinance to be a different kind of entry point into
            the financial recovery process. One that starts with education —
            helping people understand what is actually happening with their debt
            and what legitimate options exist — before making any commercial
            connection. One that is transparent about what we are, what we are
            not, and how the process works.
          </p>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The Americans who come to WeHelpFinance are dealing with real
            stress. Credit card debt from inflation and layoffs. IRS notices
            that arrive without warning. Loan rejections when an emergency hits.
            They deserve straightforward information and a connection to people
            who can genuinely help.
          </p>
        </section>

        {/* Our Mission */}
        <section>
          <h2>Our Mission</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Our mission is to help every American who comes to WeHelpFinance
            understand their financial situation more clearly and take an
            informed step toward improving it — whether that step is a free
            consultation with a debt specialist, a better understanding of their
            tax options, or simply the knowledge that qualified help is
            available.
          </p>
          <div className="mt-8 grid gap-5 sm:grid-cols-3">
            {[
              {
                icon: BookOpen,
                title: "Education first",
                desc: "We explain the options before making any connection. An informed consumer makes better decisions.",
              },
              {
                icon: ShieldCheck,
                title: "Independent specialists",
                desc: "We connect you with independent specialists in our network. You decide whether to move forward with any introduction we make.",
              },
              {
                icon: Users,
                title: "No pressure",
                desc: "There is no obligation to take any step after a consultation. We believe in letting people decide on their own timeline.",
              },
            ].map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-border bg-card p-5"
              >
                <item.icon
                  className="h-6 w-6 text-primary"
                  aria-hidden="true"
                />
                <h3 className="mt-3 text-base font-semibold">{item.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">
                  {item.desc}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* How We Help */}
        <section>
          <h2>How We Help Consumers</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            WeHelpFinance operates as a matching and referral platform across
            three primary areas:
          </p>
          <ul className="mt-4 space-y-3 text-muted-foreground">
            <li>
              <strong className="text-foreground">Debt Relief:</strong> We
              connect consumers with independent debt settlement specialists and
              credit counseling agencies for unsecured debt including credit
              cards, medical bills, and personal loans.
            </li>
            <li>
              <strong className="text-foreground">Tax Relief:</strong> We
              connect taxpayers with independent tax resolution specialists, enrolled
              agents, and tax firms for IRS debt, back taxes, wage garnishments,
              and payment plan arrangements.
            </li>
            <li>
              <strong className="text-foreground">Personal Loans:</strong> We
              connect consumers with lending partners for debt consolidation
              loans, emergency personal loans, and other personal lending needs
              across a range of credit profiles.
            </li>
          </ul>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            In all cases, the initial consultation is free. There is no
            obligation to work with any specialist we introduce. Our service
            costs nothing to the consumer.
          </p>
        </section>

        {/* Editorial Standards */}
        <section>
          <h2>Our Editorial Standards</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            The educational content on WeHelpFinance is created and reviewed to
            be accurate, consumer-appropriate, and free of misleading language.
            We do not describe private commercial services as "government
            programs." We do not guarantee outcomes. We present trade-offs
            honestly, including the credit implications of debt relief programs.
          </p>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            Our content is for educational purposes and does not constitute
            financial, legal, or tax advice. We encourage consumers to consult
            qualified professionals for advice specific to their situation.
          </p>
          <Link
            href="/editorial-policy"
            className="mt-3 inline-flex text-sm font-medium text-primary hover:underline"
          >
            Read our full editorial policy →
          </Link>
        </section>

        {/* Commitment to Transparency */}
        <section>
          <h2>Our Commitment to Transparency</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            We will always be clear about what WeHelpFinance is and is not. We
            are not a nonprofit. We are a for-profit platform that earns revenue
            when consumers connect with and enroll in services through our
            network. This business model is disclosed clearly on our website and
            in our terms of service.
          </p>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            This commercial model does not change our commitment to
            consumer-first education. We believe that an informed consumer who
            understands their options is more likely to make a decision that
            genuinely serves them — and that this is better for everyone,
            including the specialists in our network.
          </p>
        </section>

        {/* Business Information — factual operator disclosure, kept separate
            from the consumer-facing brand narrative above. See Sprint F
            closure patch report for the rationale. */}
        <section>
          <h2>Business Information</h2>
          <p className="mt-4 text-muted-foreground leading-relaxed">
            WeHelpFinance is operated by Telemaster India (TMI).
          </p>
        </section>

        {/* Contact */}
        <section
          className="rounded-3xl border border-border bg-card p-8"
          itemScope
          itemType="https://schema.org/Organization"
        >
          <h2 className="mt-0">Contact &amp; Mailing Address</h2>
          <meta itemProp="name" content="WeHelpFinance" />
          <div className="mt-4 grid gap-4 sm:grid-cols-2 text-sm text-muted-foreground">
            <div>
              <p className="font-semibold text-foreground mb-1">
                Mailing Address
              </p>
              <address
                className="not-italic"
                itemProp="address"
                itemScope
                itemType="https://schema.org/PostalAddress"
              >
                <span itemProp="streetAddress">539 W. Commerce St #4251</span>
                <br />
                <span itemProp="addressLocality">Dallas</span>,{" "}
                <span itemProp="addressRegion">TX</span>{" "}
                <span itemProp="postalCode">75208</span>
              </address>
            </div>
            <div>
              <p className="font-semibold text-foreground mb-1">Contact</p>
              <p>
                <a
                  href="tel:+17183604806"
                  className="hover:text-primary"
                  itemProp="telephone"
                >
                  (718) 360-4806
                </a>
              </p>
              <p>
                <a
                  href="mailto:help@wehelpfinance.com"
                  className="hover:text-primary"
                  itemProp="email"
                >
                  help@wehelpfinance.com
                </a>
              </p>
            </div>
          </div>
          <div className="mt-6 flex gap-3">
            <Link href="/contact" className="btn-cta">
              Get in touch
            </Link>
            <Link href="/get-help" className="btn-ghost-pill">
              Get free help
            </Link>
          </div>
        </section>
      </div>
    </>
  );
}
