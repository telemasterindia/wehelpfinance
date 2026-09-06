import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { ServicePage } from "@/components/ServicePage";
import type { FAQItem } from "@/components/FAQ";
import { faqJsonLd, breadcrumbJsonLd } from "@/lib/schema";
import {
  ComparisonTable,
  CommonMistakes,
  KeyTakeaway,
  ProcessTimeline,
} from "@/components/ContentAuthorityBlocks";

// Sprint G.4A — GSC striking-distance opportunity: this page had ~1,322
// impressions at an average position of ~40.83, the single largest
// impressions/position gap on the site, and this was the page this
// sprint's brief named as the priority target for the "back taxes"
// query cluster. Previously the page was hero + 6 bullets + FAQ with no
// body content at all, no source citations, and no real differentiation
// from the very similar /irs-debt-relief page (both covered Offer in
// Compromise / Installment Agreements / penalty abatement in nearly
// identical FAQ language). This is now the canonical page for the
// ORIGIN side of the query cluster (unfiled returns, back taxes that
// built up over time, IRS Substitute for Return); /irs-debt-relief
// stays the canonical page for ACTIVE IRS COLLECTIONS (a notice, a
// wage levy, a bank levy) — genuinely different reader situations, not
// a keyword-stuffed duplicate. The two remain cross-linked, not merged,
// per this sprint's explicit "do not merge pages merely because
// keywords overlap" instruction.
const IRS_SOURCES = {
  offerInCompromise: {
    name: "IRS — Offer in Compromise",
    url: "https://www.irs.gov/payments/offer-in-compromise",
  },
  installmentAgreements: {
    name: "IRS — Payment Plans / Installment Agreements",
    url: "https://www.irs.gov/payments/payment-plans-installment-agreements",
  },
  failureToFile: {
    name: "IRS — Failure to File Penalty",
    url: "https://www.irs.gov/payments/failure-to-file-penalty",
  },
  failureToPay: {
    name: "IRS — Failure to Pay Penalty",
    url: "https://www.irs.gov/payments/failure-to-pay-penalty",
  },
  penaltyRelief: {
    name: "IRS — Penalty Relief",
    url: "https://www.irs.gov/payments/penalty-relief",
  },
  taxpayerAdvocate: {
    name: "Taxpayer Advocate Service",
    url: "https://www.irs.gov/taxpayer-advocate",
  },
};

const RESEARCH_DATE = "September 2026";

export const metadata: Metadata = {
  title: "Back Taxes Help — Resolve Unfiled & Unpaid Tax Debt | WeHelpFinance",
  description:
    "Owe back taxes to the IRS? Whether you have unfiled returns or unpaid balances, an independent tax specialist can help you resolve your situation. Free consultation.",
  alternates: { canonical: "https://www.wehelpfinance.com/back-taxes-help" },
  openGraph: {
    title:
      "Back Taxes Help — Resolve Unfiled & Unpaid Tax Debt | WeHelpFinance",
    description:
      "Get help resolving back taxes, unfiled returns, and IRS debt. Free consultation with independent tax relief specialists.",
    url: "https://www.wehelpfinance.com/back-taxes-help",
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title:
      "Back Taxes Help — Resolve Unfiled & Unpaid Tax Debt | WeHelpFinance",
    description:
      "Owe back taxes? Get expert help resolving IRS debt. Free, confidential consultation.",
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const FAQS: FAQItem[] = [
  {
    q: "What are back taxes?",
    a: "Back taxes are taxes owed to the IRS from prior years that were not fully paid when due. This can result from unfiled tax returns, underpayment of estimated taxes, errors on filed returns, or an IRS audit that determined additional tax was owed.",
  },
  {
    q: "What happens if I have unfiled tax returns?",
    a: "The IRS can file a Substitute for Return (SFR) on your behalf using income information it receives from employers and financial institutions. An IRS-filed return typically results in a higher tax bill since deductions and credits are not applied. Filing your own return — even late — is almost always better.",
  },
  {
    q: "How far back can the IRS collect back taxes?",
    a: "The IRS generally has 10 years from the date of assessment to collect tax debt. However, the clock can be paused under certain circumstances, such as bankruptcy, pending Offer in Compromise, or living outside the US. Unfiled returns have no statute of limitations.",
  },
  {
    q: "What penalties does the IRS charge on back taxes?",
    a: "The IRS charges two main penalties: the Failure to File penalty (5% per month, up to 25%) and the Failure to Pay penalty (0.5% per month, up to 25%). Interest also accrues on unpaid balances. Penalties can be removed or reduced through abatement if you have reasonable cause or qualify for first-time abatement.",
  },
  {
    q: "Can I negotiate my back tax debt with the IRS?",
    a: "Yes. The IRS offers several resolution options including Offer in Compromise (settle for less), Installment Agreements (monthly payment plans), Currently Not Collectible status (temporary halt of collections), and penalty abatement. A tax specialist can determine which option fits your situation.",
  },
  {
    q: "I am self-employed and owe back taxes — what are my options?",
    a: "Self-employed taxpayers and 1099 contractors frequently face back tax issues from underpaid estimated taxes. Your options are the same as other taxpayers — payment plans, Offer in Compromise, and penalty abatement — but a specialist familiar with self-employment tax situations can help navigate the process more effectively.",
  },
  {
    q: "What if I owe back taxes and cannot afford to pay?",
    a: "The IRS has programs specifically for taxpayers who cannot pay their full balance. Currently Not Collectible (CNC) status temporarily halts collection activity for those with genuine financial hardship. An Offer in Compromise may allow you to settle for an amount based on what you can realistically afford.",
  },
  {
    q: "What's the difference between back taxes and an active IRS collection case?",
    a: "\"Back taxes\" describes the debt itself — money owed from a prior year, whether or not the IRS has taken any action yet. An active collection case means the IRS has already started enforcement: a notice, a Notice of Federal Tax Lien, or a levy on wages or a bank account. Many people have back taxes for months or years before the IRS escalates to active collection. If the IRS is already garnishing your wages or has levied an account, see our IRS Debt Relief page, which focuses specifically on stopping active enforcement.",
  },
  {
    q: "Is WeHelpFinance a tax agency?",
    a: "No. WeHelpFinance is a free matching service. We connect you with independent tax relief specialists — including enrolled agents and tax resolution firms — who can represent you before the IRS. We do not provide tax advice or representation directly.",
  },
];

const BREADCRUMBS = [
  { name: "Home", path: "https://www.wehelpfinance.com/" },
  { name: "Tax Relief", path: "https://www.wehelpfinance.com/tax-relief" },
  {
    name: "Back Taxes Help",
    path: "https://www.wehelpfinance.com/back-taxes-help",
  },
];

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd(BREADCRUMBS)),
        }}
      />
      <ServicePage
        eyebrow="Back Taxes Help"
        title={
          <>
            Back taxes don't disappear —{" "}
            <span className="italic text-primary">
              but they can be resolved.
            </span>
          </>
        }
        lede="Whether you have one year of unfiled returns or several years of mounting IRS debt, waiting makes the situation worse. Penalties and interest compound daily, and the IRS has significant collection power. The good news: the IRS also has more resolution programs than most people know about — and an independent specialist can help you access them."
        bullets={[
          "Help with unfiled returns from prior years",
          "IRS payment plans structured around what you can afford",
          "Penalty and interest reduction through abatement",
          "Offer in Compromise for qualifying taxpayers",
          "Self-employed and 1099 contractor specialists available",
          "Free, confidential consultation — no obligation",
        ]}
        faqs={FAQS}
        category="tax-relief"
        path="/back-taxes-help"
        relatedLinks={[
          { href: "/irs-debt-relief", label: "IRS Debt Relief Options" },
          { href: "/tax-relief", label: "Tax Relief Overview" },
        ]}
      >
        <div className="prose prose-slate mt-10 max-w-none prose-headings:font-display prose-headings:text-foreground prose-a:text-primary prose-strong:text-foreground prose-p:text-foreground/90 prose-p:leading-relaxed">
          <h2>What Counts as "Back Taxes"?</h2>
          <p>
            Back taxes are simply taxes from a prior year that weren't paid in full when they were due — whether
            that's because a return was never filed, a filed return wasn't fully paid, estimated payments fell
            short (common for the self-employed and 1099 contractors), or an audit found additional tax owed. It
            doesn't matter whether the IRS has already contacted you about it: the debt exists as soon as the tax
            year closes with an unpaid balance.
          </p>

          <KeyTakeaway>
            <strong>Back taxes vs. active IRS collections:</strong> "Back taxes" is the debt itself. If the IRS
            has already sent a lien notice or started garnishing wages or levying a bank account, that's active
            enforcement — see{" "}
            <Link href="/irs-debt-relief">IRS Debt Relief</Link> for options focused specifically on stopping
            that. This page focuses on resolving the underlying debt before — or regardless of whether —
            enforcement has started.
          </KeyTakeaway>

          <h2>If You Never Filed: What the IRS Does Next</h2>
          <p>
            Unfiled returns are the most common way people end up with years of back taxes. If a return isn't
            filed, the IRS can eventually file a <strong>Substitute for Return (SFR)</strong> using income
            information it already has from employers, banks, and other payers. An SFR almost always produces a
            higher tax bill than a self-filed return would, because it can't apply deductions, credits, or
            filing status adjustments you'd be entitled to — it only counts income. Filing your own return, even
            years late, is almost always better than leaving an IRS-prepared SFR in place, and it's usually the
            necessary first step before any resolution program (like an Offer in Compromise) can move forward,
            since the IRS generally requires all required returns to be filed before it will negotiate.
          </p>

          <h2>How Back Tax Resolution Typically Works</h2>
          <ProcessTimeline
            steps={[
              {
                label: "File any missing returns",
                timeframe: "First step",
                description:
                  "Most resolution programs require all legally required returns to be filed before the IRS will consider a settlement, payment plan, or hardship status.",
              },
              {
                label: "Determine the actual balance owed",
                timeframe: "Ongoing",
                description:
                  "Filing replaces any IRS-prepared Substitute for Return with an accurate one, which can meaningfully change the total balance — often lower than an SFR-based estimate.",
              },
              {
                label: "Evaluate resolution options",
                timeframe: "Case-by-case",
                description:
                  "Whether an Offer in Compromise, an installment agreement, or Currently Not Collectible status fits best depends on income, expenses, assets, and the total amount owed — not a one-size-fits-all answer.",
              },
              {
                label: "Set up the agreed resolution",
                timeframe: "Varies by program",
                description:
                  "An accepted Offer in Compromise, a payment plan, or a CNC designation is formalized with the IRS, and — where applicable — a request for penalty abatement can be filed alongside it.",
              },
              {
                label: "Stay current going forward",
                timeframe: "Ongoing",
                description:
                  "Most resolution agreements require staying current on all future filing and payment obligations; falling behind again can default an agreement.",
              },
            ]}
          />

          <h2>Comparing the Main IRS Resolution Options</h2>
          <p>
            None of these is automatically "the best" option — each fits a different financial situation, and a
            specialist reviewing actual numbers is the only reliable way to know which applies.
          </p>
          <ComparisonTable
            title="Offer in Compromise vs. Installment Agreement vs. Currently Not Collectible"
            columns={["Offer in Compromise", "Installment Agreement", "Currently Not Collectible"]}
            rows={[
              {
                label: "What it does",
                values: [
                  "Settles the debt for less than the full amount owed",
                  "Pays the full balance over time in monthly payments",
                  "Temporarily pauses active collection activity",
                ],
              },
              {
                label: "Best fit for",
                values: [
                  "Taxpayers who genuinely cannot pay the full balance, ever, based on income/asset review",
                  "Taxpayers who can pay over time but not all at once",
                  "Taxpayers in real financial hardship right now",
                ],
              },
              {
                label: "Debt outcome",
                values: [
                  "Remaining balance forgiven once the offer amount is paid",
                  "Full balance eventually paid, plus applicable interest",
                  "Debt is not forgiven — it's paused, and interest keeps accruing",
                ],
              },
              {
                label: "Approval",
                values: [
                  "Not guaranteed — the IRS evaluates ability to pay closely",
                  "Widely available for qualifying balances and compliance history",
                  "Requires demonstrating genuine financial hardship",
                ],
              },
            ]}
          />

          <h2>Common Mistakes That Make Back Taxes Worse</h2>
          <CommonMistakes
            items={[
              {
                mistake: "Not filing because you can't pay in full.",
                reality:
                  "The Failure to File penalty is generally far steeper than the Failure to Pay penalty. Filing on time (or as soon as possible) and arranging payment separately almost always costs less than not filing at all.",
              },
              {
                mistake: "Assuming an old tax debt is uncollectible the way an old credit card debt might be.",
                reality:
                  "The IRS's 10-year collection window runs differently than a state credit-card statute of limitations, and it can be paused (tolled) by events like bankruptcy or a pending Offer in Compromise — it isn't a simple countdown.",
              },
              {
                mistake: "Ignoring an IRS notice and hoping it goes away.",
                reality:
                  "IRS notices carry firm response deadlines. Missing them can escalate a case toward liens or levies faster than engaging with it would have.",
              },
              {
                mistake: "Paying a company upfront for a guaranteed \"pennies on the dollar\" settlement.",
                reality:
                  "No legitimate specialist can guarantee an Offer in Compromise will be accepted before reviewing your actual financial details — the IRS decides based on documented ability to pay, not a sales pitch.",
              },
            ]}
          />

          <h2>Sources &amp; Further Reading</h2>
          <ul>
            <li>
              <a href={IRS_SOURCES.offerInCompromise.url} target="_blank" rel="noopener noreferrer">
                {IRS_SOURCES.offerInCompromise.name}
              </a>
            </li>
            <li>
              <a href={IRS_SOURCES.installmentAgreements.url} target="_blank" rel="noopener noreferrer">
                {IRS_SOURCES.installmentAgreements.name}
              </a>
            </li>
            <li>
              <a href={IRS_SOURCES.failureToFile.url} target="_blank" rel="noopener noreferrer">
                {IRS_SOURCES.failureToFile.name}
              </a>
            </li>
            <li>
              <a href={IRS_SOURCES.failureToPay.url} target="_blank" rel="noopener noreferrer">
                {IRS_SOURCES.failureToPay.name}
              </a>
            </li>
            <li>
              <a href={IRS_SOURCES.penaltyRelief.url} target="_blank" rel="noopener noreferrer">
                {IRS_SOURCES.penaltyRelief.name}
              </a>
            </li>
            <li>
              <a href={IRS_SOURCES.taxpayerAdvocate.url} target="_blank" rel="noopener noreferrer">
                {IRS_SOURCES.taxpayerAdvocate.name}
              </a>{" "}
              — an independent organization within the IRS that helps taxpayers resolve problems, free of charge.
            </li>
          </ul>
          <p className="text-xs text-muted-foreground">
            Last reviewed: {RESEARCH_DATE}. This page is educational information, not individualized tax or legal
            advice. IRS programs, thresholds, and penalty rates can change — verify current requirements at the
            official IRS.gov sources linked above, or with a licensed tax professional, before relying on this
            page for a specific decision.
          </p>
        </div>
      </ServicePage>
    </>
  );
}
