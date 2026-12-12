import Link from "next/link";
import { LeadForm, type Category } from "@/components/LeadForm";
import { FAQ, type FAQItem } from "@/components/FAQ";
import { ArrowRight, CheckCircle2, User } from "lucide-react";
import type { ReactNode } from "react";
import { getAuthorForPath } from "@/lib/authorConfig";

export type { Category };

type RelatedLink = {
  href: string;
  label: string;
};

export function ServicePage({
  eyebrow,
  title,
  lede,
  bullets,
  faqs,
  category,
  children,
  path,
  relatedLinks,
}: {
  eyebrow: string;
  title: ReactNode;
  lede: string;
  bullets: string[];
  faqs: FAQItem[];
  category: Category;
  children?: ReactNode;
  /** This page's own path, e.g. "/debt-consolidation" — when provided,
   *  resolves and renders the site's shared author identity
   *  (src/lib/authorConfig.ts). Sprint E: previously each page hardcoded
   *  its own {name, org, years} object naming a specific individual,
   *  bypassing the AUTHOR_MODE toggle every other author box on the site
   *  already respects (and currently defaults to a team identity,
   *  since that named individual's credentials aren't established
   *  anywhere else in the site's visible content). */
  path?: string;
  relatedLinks?: RelatedLink[];
}) {
  const author = path ? getAuthorForPath(path) : null;
  return (
    <>
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-gradient-to-b from-primary-soft/40 to-background" />
        <div className="container-page grid gap-10 py-16 lg:grid-cols-[1.1fr_1fr] lg:items-start lg:gap-12">
          {/* Sprint G.4A: min-w-0 fixes a latent CSS Grid bug — a grid
              item's default min-width is `auto`, so wide non-wrapping
              content (a ComparisonTable) in `children` could force this
              column, and the whole page, wider than the viewport on
              mobile. This never surfaced before because no ServicePage
              caller had passed wide content via `children`; it's a pure
              overflow guard and changes nothing for existing shorter
              content. */}
          <div className="min-w-0">
            <span className="inline-flex rounded-full bg-primary-soft px-3 py-1 text-xs font-semibold uppercase tracking-wider text-primary">
              {eyebrow}
            </span>
            <h1 className="mt-4">{title}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted-foreground">{lede}</p>

            <ul className="mt-7 space-y-3">
              {bullets.map((b) => (
                <li key={b} className="flex items-start gap-3 text-[15px]">
                  <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            {children}

            <a href="#get-help" className="btn-cta mt-8 inline-flex">
              See if I qualify <ArrowRight className="h-4 w-4" />
            </a>

            {author && (
              <div
                className="mt-10 flex items-start gap-4 rounded-2xl border border-border bg-card p-5"
                itemScope
                itemType={author.mode === "expert" ? "https://schema.org/Person" : "https://schema.org/Organization"}
              >
                <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                  <User className="h-6 w-6" aria-hidden="true" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-foreground" itemProp="name">
                    {author.name}
                  </p>
                  <p
                    className="text-xs text-muted-foreground"
                    itemProp={author.mode === "expert" ? "jobTitle" : "description"}
                  >
                    {author.role}
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{author.description}</p>
                </div>
              </div>
            )}
          </div>

          <div id="get-help" className="lg:sticky lg:top-24">
            <LeadForm defaultCategory={category} />
          </div>
        </div>
      </section>

      <FAQ items={faqs} />

      {relatedLinks && relatedLinks.length > 0 && (
        <section className="container-page pb-20">
          <div className="mx-auto max-w-3xl">
            <h2 className="text-center text-2xl">Related resources</h2>
            <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {relatedLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="group flex items-center justify-between rounded-2xl border border-border bg-card px-5 py-4 text-sm font-medium text-foreground transition hover:border-primary hover:bg-primary-soft/30"
                >
                  {link.label}
                  <ArrowRight className="h-4 w-4 text-primary transition group-hover:translate-x-1" aria-hidden="true" />
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="container-page pb-24">
        <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <h2 className="text-primary-foreground">Ready to explore your options?</h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/85">
            A free, no-obligation conversation with a specialist can show you exactly what's possible
            for your situation — no obligation, no pressure.
          </p>
          <a href="#get-help" className="btn-gold mt-7 inline-flex">
            Get Free Help Now <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </a>
        </div>
      </section>
    </>
  );
}
