// components/CityGuidePage.tsx
//
// Sprint G.3 — shared rendering component for the five new city guide
// pages (Miami, Tampa, Orlando, Nashville, Memphis). Deliberately NOT the
// same component as CityServicePage.tsx (the 21 existing /debt-settlement
// pages) — see src/lib/cityGuideData.ts for why, and the Sprint G.3
// report for the fuller rationale.
//
// Language rules enforced throughout this component (Sprint G.3 Sections
// 4, 9, 16, 20): no claim that WeHelpFinance itself settles debts,
// negotiates with creditors, represents consumers, guarantees any
// outcome, or has a local office; no "vetted"/"verified"/"licensed"
// claim about providers; the CTA never promises savings, approval, or a
// guaranteed callback. No LocalBusiness/Organization-as-office schema,
// no fake reviews/ratings/address/phone.
//
// FORM UX CORRECTION (post-G.3 fix, same sprint family): two changes
// from the original G.3 layout —
//   1. The consultation form is now CityConsultationForm (a compact,
//      single-step form with the Business Owner's exact required field
//      set), not the shared 3-step LeadForm wizard. See
//      CityConsultationForm.tsx's header comment for the full rationale
//      and backend-field mapping.
//   2. The ENTIRE article body (hero copy through the Sources section)
//      now sits inside one two-column grid with the form, reusing the
//      same sticky-sidebar pattern as ResultsWithConsultation.tsx
//      (Sprint D). The original layout only put the hero's intro
//      paragraph beside the form, in a grid confined to the hero
//      section — everything below that (the actual article content) was
//      a separate full-width section, so the form had already scrolled
//      out of view by the time a reader reached it. FAQs, Sources'
//      surrounding chrome... no — FAQ/Sources are now INSIDE the grid;
//      only the internal-links grid and bottom CTA stay outside it,
//      which is where the sticky form naturally releases.

import Link from "next/link";
import { CityConsultationForm } from "@/components/CityConsultationForm";
import { ResultsWithConsultation } from "@/components/tools/ResultsWithConsultation";
import { FAQ, type FAQItem } from "@/components/FAQ";
import { CheckCircle2, ArrowRight, MapPin, ShieldAlert, Scale, BookOpen } from "lucide-react";
import type { CityGuideData } from "@/lib/cityGuideData";
import { FEDERAL_SOURCES } from "@/lib/legal/stateDebtLaw";
import { getSameStateCities } from "@/lib/cityDirectory";
import { getStateData } from "@/lib/stateData";

const RESEARCH_DATE = "September 2026";

const INTERNAL_LINKS = {
  services: [
    { href: "/debt-relief", label: "Debt Relief Overview" },
    { href: "/debt-settlement", label: "Debt Settlement" },
    { href: "/debt-consolidation", label: "Debt Consolidation" },
    { href: "/credit-card-debt-relief", label: "Credit Card Debt Relief" },
  ],
  rights: [
    { href: "/fdcpa-rights", label: "FDCPA Rights" },
    { href: "/debt-validation", label: "Debt Validation" },
    { href: "/collection-agency-rights", label: "Collection Agency Rights" },
  ],
  compare: [
    { href: "/debt-settlement-vs-bankruptcy", label: "Settlement vs. Bankruptcy" },
    { href: "/debt-settlement-vs-debt-consolidation", label: "Settlement vs. Consolidation" },
  ],
  research: [
    { href: "/research/credit-card-debt-statistics-2026", label: "Credit Card Debt Statistics" },
  ],
};

export function CityGuidePage({ city, faqs }: { city: CityGuideData; faqs: FAQItem[] }) {
  const { law } = city;

  // Sprint H.1 — this component previously had no path back up to the
  // city's state page, the wider city directory, or any other city, so
  // these 5 pages (Miami, Tampa, Orlando, Nashville, Memphis) were only
  // reachable via /debt-settlement's flat city list. See
  // src/lib/cityDirectory.ts.
  const statePageSlug = city.state.toLowerCase().replace(/\s+/g, "-");
  const hasStatePage = getStateData(statePageSlug) !== null;
  const sameStateCities = getSameStateCities(city.slug);

  const article = (
    <div>
      <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
        Debt Relief Education — {city.city}, {city.stateAbbr}
      </span>

      <h1 className="mt-4">
        Understanding Debt Settlement in{" "}
        <span className="italic text-primary">{city.city}</span>
      </h1>

      <p className="mt-5 max-w-xl text-lg text-muted-foreground">{city.intro}</p>

      <ul className="mt-7 space-y-3">
        {[
          "Educational information about debt settlement, written for " + city.city + " and " + city.county + " residents",
          `${city.stateAbbr} consumer-protection and legal context, explained in plain language`,
          "Independent service providers may be able to help — availability and eligibility vary",
          "Free, confidential consultation — no obligation, and no fee to use this page",
        ].map((b) => (
          <li key={b} className="flex items-start gap-3 text-[15px]">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" aria-hidden="true" />
            <span>{b}</span>
          </li>
        ))}
      </ul>

      <div className="prose prose-slate mt-10 max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-p:text-foreground/90 prose-p:leading-relaxed">

        {/* 2. What this page covers */}
        <h2>What This Page Covers</h2>
        <p>
          This page explains, in general terms, how debt settlement works, what {law.state} and federal law say
          about it, what the real risks and trade-offs are, what alternatives exist, and how a {city.city}-area
          resident can evaluate a provider carefully. It is educational information, not individualized
          financial, legal, or tax advice — the right choice for any one household depends on facts this page
          cannot know.
        </p>
        <p>
          WeHelpFinance is a consumer financial education and connection platform built for Americans. It is not
          a debt settlement company, a debt management company, a law firm, a lender, or a bank, and it does not
          settle debts, negotiate with creditors, or represent consumers itself. Consumers who want to discuss
          their situation may choose to connect, at no cost, with an independent service provider through the
          form beside this page.
        </p>

        {/* 3. Local consumer/debt context */}
        <h2>{city.city}'s Local Financial Context</h2>
        <p>{city.localContext}</p>
        <p>{city.economicNote}</p>

        {/* 4. Understanding options */}
        <h2>Debt Relief Options {city.city} Residents Typically Consider</h2>
        <p>
          "Debt relief" covers several distinct approaches, and they are not interchangeable. The main options
          people in {city.city} typically look into are:
        </p>
        <ul>
          <li><strong>Debt settlement:</strong> negotiating with creditors, usually through a third-party provider, to resolve an unsecured debt for less than the full balance — generally after a period of missed payments and while funds accumulate toward a settlement.</li>
          <li><strong>Debt management plans (nonprofit credit counseling):</strong> a structured repayment plan, often at a reduced interest rate, that still pays the full balance over time.</li>
          <li><strong>Debt consolidation:</strong> combining multiple debts into a single loan or payment, which can simplify payments and sometimes lower the interest rate, but does not reduce the amount owed.</li>
          <li><strong>Bankruptcy:</strong> a formal legal process, available under federal law, that can discharge or restructure debt but has significant, lasting consequences and requires advice from a qualified bankruptcy attorney.</li>
        </ul>
        <p>
          See our comparisons of <Link href="/debt-settlement-vs-debt-consolidation">settlement vs. consolidation</Link> and{" "}
          <Link href="/debt-settlement-vs-bankruptcy">settlement vs. bankruptcy</Link> for more detail on how these differ.
        </p>

        {/* 5. How debt settlement works */}
        <h2>How Debt Settlement Generally Works</h2>
        <p>Debt settlement programs vary by provider, but the general process typically looks like this:</p>
        <ol>
          <li><strong>Free consultation:</strong> a specialist reviews the debts, income, and hardship involved to help determine whether settlement is a reasonable option compared to the alternatives above.</li>
          <li><strong>Enrollment:</strong> qualifying unsecured debts — typically credit cards, medical bills, and some personal loans — are enrolled. Secured debts like mortgages and auto loans are not part of this process.</li>
          <li><strong>Building a settlement fund:</strong> instead of paying creditors directly, the consumer deposits money into a dedicated account they generally control, building funds toward a future settlement.</li>
          <li><strong>Negotiation:</strong> as funds accumulate, the provider negotiates with each creditor. Outcomes vary by creditor, account, and circumstances — there is no guaranteed settlement amount or guaranteed acceptance.</li>
          <li><strong>Resolution:</strong> if a creditor agrees, the account is resolved using the accumulated funds, and any remaining balance may be forgiven — though forgiven debt can have tax consequences (see below).</li>
        </ol>
        <p>
          Programs commonly run over a period of roughly two to four years depending on the amount enrolled and how
          quickly funds accumulate, though the exact timeline depends on individual circumstances.
        </p>
        <p>
          Under the FTC's Telemarketing Sales Rule, a covered debt-relief provider generally cannot collect fees for
          a telemarketed program until it has settled or changed the terms of at least one enrolled debt, there is
          an agreement the consumer has accepted, and the consumer has made at least one payment under that
          agreement. ({" "}
          <a href={FEDERAL_SOURCES.ftcAdvanceFeeRule.url} target="_blank" rel="noopener noreferrer">
            {FEDERAL_SOURCES.ftcAdvanceFeeRule.name}
          </a>
          )
        </p>

        {/* 6. Risks and trade-offs */}
        <h2 className="flex items-center gap-2">
          <ShieldAlert className="h-6 w-6 text-primary" aria-hidden="true" />
          Risks and Trade-Offs to Understand Before Enrolling
        </h2>
        <p>Debt settlement is not risk-free, and it is not the right fit for everyone. Before enrolling, it is worth understanding:</p>
        <ul>
          <li><strong>No guarantee of settlement.</strong> Creditors are not required to accept a settlement offer, and some may decline to negotiate at all.</li>
          <li><strong>Continued interest, fees, and collection activity.</strong> While funds accumulate, most creditors continue charging interest and late fees, and may pursue collection activity, including potential lawsuits, during that time.</li>
          <li><strong>Credit-report impact.</strong> Missing payments (often a precondition for settlement) and settling for less than the full balance both typically affect credit reports and scores, generally for a period of years.</li>
          <li><strong>Possible lawsuits.</strong> A creditor can choose to sue over an unpaid balance rather than negotiate, which carries its own legal process and consequences.</li>
          <li><strong>Tax consequences of forgiven debt.</strong> Canceled debt of $600 or more is often reported to the IRS on Form 1099-C and is generally treated as taxable income unless an exception applies, such as insolvency. ({" "}
            <a href={FEDERAL_SOURCES.irsPub4681.url} target="_blank" rel="noopener noreferrer">{FEDERAL_SOURCES.irsPub4681.name}</a>
            {" "}/{" "}
            <a href={FEDERAL_SOURCES.irsTopic431.url} target="_blank" rel="noopener noreferrer">{FEDERAL_SOURCES.irsTopic431.name}</a>
            )</li>
        </ul>
        <p>
          The {" "}
          <a href={FEDERAL_SOURCES.cfpbDebtSettlement.url} target="_blank" rel="noopener noreferrer">
            Consumer Financial Protection Bureau
          </a>{" "}
          has noted that working with a debt settlement company can, in some cases, result in higher balances before
          resolution and can affect a consumer's ability to get credit afterward — and generally recommends
          contacting your own bank or creditor first to ask about hardship programs, since some lenders offer
          reduced payments or fees directly.
        </p>

        {/* 7. State legal/regulatory context */}
        <h2 className="flex items-center gap-2">
          <Scale className="h-6 w-6 text-primary" aria-hidden="true" />
          {law.state} Legal and Regulatory Context
        </h2>
        <p>{city.legalFramingIntro}</p>

        <h3>Is Debt Settlement Regulated in {law.state}?</h3>
        <p>{law.registrationSummary} (<em>{law.registrationStatuteCite}</em>)</p>

        <h3>Statute of Limitations</h3>
        <p>
          {law.state} generally applies a {law.writtenContractSOLYears}-year statute of limitations to actions on a
          written contract{law.state === "Florida" ? `, and a separate ${law.oralContractSOLYears}-year period for oral contracts or open accounts` : ""}
          . Credit card agreements are typically treated as written contracts. The period generally runs from the
          date of default, and — importantly — a payment or written acknowledgment of the debt can restart the
          clock. Expiration of the statute of limitations does not erase a debt or necessarily stop it from
          appearing on a credit report; it generally means a creditor can no longer win a lawsuit to collect it.
          Whether any specific old debt is actually time-barred depends on facts (origination date, last payment,
          any transfers between collectors) that this page cannot evaluate — a consumer with an old debt should get
          state-specific legal advice rather than assume it can't be collected. (<em>{law.solStatuteCite}</em>,{" "}
          <a href={law.solSourceUrl} target="_blank" rel="noopener noreferrer">official statute text</a>)
        </p>

        <h3>Wage Garnishment</h3>
        <p>{law.wageGarnishmentSummary} (<em>{law.wageGarnishmentStatuteCite}</em>)</p>

        <h3>Homestead / Home Equity Protection</h3>
        <p>{law.homesteadSummary}</p>

        {/* 8. Alternatives */}
        <h2>Alternatives to Debt Settlement</h2>
        <p>
          Debt settlement is only one option, and it is not universally the best one. Depending on the situation,
          it may be worth exploring before or instead of settlement:
        </p>
        <ul>
          <li><strong>Budgeting and direct creditor contact:</strong> some creditors offer temporary hardship programs — reduced payments, paused interest, or waived fees — if contacted directly and before an account becomes seriously delinquent.</li>
          <li><strong>Nonprofit credit counseling and debt management plans:</strong> a nonprofit counselor can review a full financial picture at no or low cost and may recommend a structured repayment plan instead of settlement.</li>
          <li><strong>Debt consolidation:</strong> a personal loan or balance-transfer option, for those who still qualify for credit, that combines balances and can lower the interest rate without reducing the amount owed.</li>
          <li><strong>Bankruptcy:</strong> a legal process that can discharge or restructure debt under federal law, with significant and lasting consequences that require advice from a qualified, licensed bankruptcy attorney — this page does not, and cannot, tell any individual whether bankruptcy is appropriate for them.</li>
          <li><strong>Maintaining current payments:</strong> for some households, continuing minimum payments or a modest budget adjustment is more appropriate than any formal debt-relief program — settlement is not automatically the right answer simply because debt feels overwhelming.</li>
        </ul>

        {/* 9. Evaluating a provider */}
        <h2>What to Look for When Evaluating a Provider</h2>
        <p>Whether in {city.city} or anywhere else, it's worth checking, before signing anything:</p>
        <ul>
          <li>Whether the company can explain its current registration or regulatory status in {law.state} in specific, verifiable terms — not just a general claim of being "licensed" or "certified."</li>
          <li>Whether fees are collected only after a debt is actually settled or its terms changed, consistent with the FTC's advance-fee rule described above.</li>
          <li>Whether you receive a clear written agreement, including fees, before any money changes hands.</li>
          <li>Whether the company makes specific promises about savings, timelines, or credit-score outcomes — a provider guaranteeing a specific result for every consumer is a warning sign, since outcomes depend on individual creditors and circumstances.</li>
          <li>Whether you can find independent information about the company through your state regulator or Attorney General's office before enrolling.</li>
        </ul>

        {/* 10. Local resources */}
        <h2>{city.city}-Area Resources</h2>
        <p>
          The organizations below are independent government agencies and nonprofit organizations, not affiliated
          with or endorsed by WeHelpFinance. They're listed because they're real, verified, and relevant to{" "}
          {city.city}-area consumers — not as a referral or partnership.
        </p>
        <ul>
          {city.localResources.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer"><strong>{r.name}</strong></a> — {r.note}
            </li>
          ))}
        </ul>
      </div>

      {/* 11. Local FAQs */}
      <div className="mt-2 -mx-4 sm:mx-0">
        <h2 className="mb-6">Frequently Asked Questions — {city.city}</h2>
        <FAQ items={faqs} />
      </div>

      {/* 12. Sources */}
      <div className="mt-2 rounded-2xl border border-border bg-card p-6">
        <h3 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
          <BookOpen className="h-4 w-4 text-primary" aria-hidden="true" />
          Sources &amp; Further Reading
        </h3>
        <ul className="mt-4 space-y-2 text-sm text-muted-foreground">
          <li><a href={FEDERAL_SOURCES.ftcAdvanceFeeRule.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{FEDERAL_SOURCES.ftcAdvanceFeeRule.name}</a></li>
          <li><a href={FEDERAL_SOURCES.cfpbDebtSettlement.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{FEDERAL_SOURCES.cfpbDebtSettlement.name}</a></li>
          <li><a href={FEDERAL_SOURCES.irsPub4681.url} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{FEDERAL_SOURCES.irsPub4681.name}</a></li>
          <li><a href={law.solSourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{law.state} official statute — statute of limitations ({law.solStatuteCite})</a></li>
          <li><a href={law.registrationSourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{law.state} official source — debt settlement/management regulation ({law.registrationStatuteCite})</a></li>
          <li><a href={law.wageGarnishmentSourceUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{law.state} official statute — wage garnishment ({law.wageGarnishmentStatuteCite})</a></li>
          <li><a href={law.attorneyGeneralUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{law.attorneyGeneralName}</a></li>
          <li><a href={law.regulatorUrl} target="_blank" rel="noopener noreferrer" className="hover:text-primary">{law.regulatorName}</a></li>
        </ul>
        <p className="mt-4 text-xs text-muted-foreground">
          Last reviewed: {RESEARCH_DATE}. This page is educational information prepared with reference to the
          primary sources above; it is not legal, financial, or tax advice, and it has not been reviewed by a
          licensed attorney. Laws and regulatory requirements can change — verify current requirements with the
          official sources linked above before relying on this page for a specific decision.
        </p>
      </div>
    </div>
  );

  const form = (
    <CityConsultationForm citySlug={city.slug} cityLabel={city.city} stateAbbr={city.stateAbbr} category="debt-relief" />
  );

  return (
    <article className="pb-24">
      <section className="bg-gradient-to-b from-primary-soft/40 to-background pb-8">
        <div className="container-page max-w-6xl pt-10 lg:pt-16">
          <nav className="breadcrumb-nav" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-primary">Home</Link>
            <span className="mx-2">/</span>
            <Link href="/debt-settlement" className="hover:text-primary">Debt Settlement</Link>
            <span className="mx-2">/</span>
            <span data-current="true">{city.city}</span>
          </nav>
        </div>
      </section>

      <div className="container-page max-w-6xl py-8">
        <ResultsWithConsultation report={article} form={form} />
      </div>

      {/* Internal links — outside the sticky grid; this is where the
          form naturally releases at the end of the main article. */}
      <section className="container-page max-w-4xl pb-10">
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Services</h3>
            <ul className="space-y-2">
              {INTERNAL_LINKS.services.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <ArrowRight className="h-3 w-3 text-primary shrink-0" />{l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your Rights</h3>
            <ul className="space-y-2">
              {INTERNAL_LINKS.rights.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <ArrowRight className="h-3 w-3 text-primary shrink-0" />{l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Compare Options</h3>
            <ul className="space-y-2">
              {INTERNAL_LINKS.compare.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <ArrowRight className="h-3 w-3 text-primary shrink-0" />{l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">Research</h3>
            <ul className="space-y-2">
              {INTERNAL_LINKS.research.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                    <ArrowRight className="h-3 w-3 text-primary shrink-0" />{l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 12.5. State & city discoverability — added Sprint H.1 */}
      <section className="container-page max-w-4xl pb-10">
        {hasStatePage && (
          <div className="mb-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {city.state} Resources
            </h3>
            <Link
              href={`/debt-relief/${statePageSlug}`}
              className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
            >
              <ArrowRight className="h-3 w-3 text-primary shrink-0" />
              Debt Relief in {city.state}
            </Link>
          </div>
        )}
        {sameStateCities.length > 0 && (
          <div className="mb-5">
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Debt settlement in other {city.state} cities
            </h3>
            <div className="flex flex-wrap gap-2">
              {sameStateCities.map((c) => (
                <Link
                  key={c.slug}
                  href={`/debt-settlement/${c.slug}`}
                  className="rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition hover:border-primary hover:text-primary"
                >
                  {c.city}, {c.stateAbbr}
                </Link>
              ))}
            </div>
          </div>
        )}
        <Link
          href="/debt-settlement/cities"
          className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
        >
          Browse debt relief by city <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </section>

      {/* 13. Bottom CTA — contextual, no promises */}
      <section className="container-page max-w-4xl pb-8">
        <div className="rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12">
          <h2 className="text-primary-foreground">Want to talk through your options?</h2>
          <p className="mx-auto mt-3 max-w-xl text-primary-foreground/85">
            If you&apos;d like to discuss your situation, you can submit your information above and an independent
            service provider may contact you to talk through the options available. There&apos;s no cost to submit,
            no obligation to enroll with anyone, and submitting your information is entirely optional.
          </p>
        </div>
      </section>
    </article>
  );
}
