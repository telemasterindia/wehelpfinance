import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogPost, AUTHORS, InlineCTA } from "@/components/BlogPost";
import { KeyTakeaway } from "@/components/ContentAuthorityBlocks";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";

const SLUG = "what-happens-if-i-stop-paying-my-credit-cards";
// Visible H1, breadcrumb and Article headline
const TITLE = "What Happens If You Stop Paying (or Can't Pay) Your Credit Cards?";
// <title> tag and social titles
const SEO_TITLE = "What Happens If You Stop Paying Your Credit Card? (Timeline)";
const META_DESCRIPTION =
  "If you don't pay your credit card, here's what happens at 30, 60, 90 and 180 days, from late fees to charge-off and lawsuits, and your options at each step.";
const EXCERPT =
  "What happens if you don't pay your credit card, stage by stage: late fees, credit damage, a higher rate, charge-off, collections and possible lawsuits, plus your options at each step.";
const PUBLISHED = "2026-05-08";
const UPDATED = "2026-12-18";
const AUTHOR = AUTHORS.financial_education;
const PAGE_URL = `https://www.wehelpfinance.com/blog/${SLUG}`;

export const metadata: Metadata = {
  title: `${SEO_TITLE} | WeHelpFinance`,
  description: META_DESCRIPTION,
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: SEO_TITLE,
    description: META_DESCRIPTION,
    url: PAGE_URL,
    type: "article",
    publishedTime: PUBLISHED,
    modifiedTime: UPDATED,
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: SEO_TITLE,
    description: META_DESCRIPTION,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const FAQS = [
  {
    q: "How long can you go without paying a credit card before it's charged off?",
    a: "Usually about 180 days. Federal banking regulators' policy is for banks to charge off credit card accounts once they are 180 days past due. A charge-off is an accounting step for the bank; you still owe the balance, and it can still be collected.",
  },
  {
    q: "How much will my credit score drop after a missed payment?",
    a: "There is no fixed number. Once a payment is 30 days late and reported, scores can fall sharply, and people who start with higher scores usually see the biggest drops. Each further 30 days of delinquency adds more damage.",
  },
  {
    q: "How long does a late payment or charge-off stay on my credit report?",
    a: "Generally up to seven years. According to the CFPB, credit reporting companies can report most negative information, including late payments, for seven years. Paying a charged-off account later doesn't erase the history, but the account will show as paid or settled.",
  },
  {
    q: "Can a credit card company sue me, and when?",
    a: "Yes. A card issuer or a debt buyer can file a lawsuit for an unpaid balance. There is no single timeline; it depends on the creditor, the amount and your state. A lawsuit has to be filed within your state's statute of limitations.",
  },
  {
    q: "Can my wages be garnished for credit card debt?",
    a: "Only after a creditor sues you and wins a court judgment. Federal law limits garnishment for ordinary debts to the lesser of 25% of disposable earnings or the amount above 30 times the federal minimum wage per week, and some states protect more.",
  },
  {
    q: "Can I go to jail for not paying credit card debt?",
    a: "No, not for the debt itself. The CFPB says a debt collector can't have you arrested over an unpaid debt. But if you're sued, a judge can issue a warrant if you ignore a court order, such as an order to appear. Never ignore court papers.",
  },
  {
    q: "Does unpaid credit card debt ever go away?",
    a: "Not on its own. The negative marks generally age off your credit report after about seven years, and the time to sue is limited by state law, but the debt itself can remain. Collectors may still contact you about old debts within the rules.",
  },
  {
    q: "What happens if I pay less than the minimum?",
    a: "A partial payment lowers your balance, but if it's below the minimum due, the issuer can still treat the account as past due, charge a late fee and report it as late once it reaches 30 days.",
  },
  {
    q: "Can I negotiate with my credit card company after missing payments?",
    a: "Often, yes. Many issuers offer hardship arrangements or payment plans, and settlement may be possible later on. Terms vary by issuer and situation, and no outcome is guaranteed, so get any agreement in writing before you pay.",
  },
  {
    q: "Is forgiven credit card debt taxable?",
    a: "It can be. The IRS says canceled debt may have to be counted as income, and lenders usually report it on Form 1099-C. There are exceptions, such as insolvency or bankruptcy, so check how they apply to you before you settle.",
  },
];

const TOC = [
  { id: "quick-answer", label: "The quick answer" },
  { id: "timeline", label: "Non-payment timeline at a glance" },
  { id: "days-1-29", label: "Days 1–29: the first missed payment" },
  { id: "days-30-59", label: "30–59 days late: credit damage begins" },
  { id: "days-60-89", label: "60–89 days late: penalty APR" },
  { id: "days-90-179", label: "90–179 days late: serious delinquency" },
  { id: "charge-off", label: "Around 180 days: charge-off" },
  { id: "after-charge-off", label: "After charge-off: collections and lawsuits" },
  { id: "years-later", label: "What if you never pay?" },
  { id: "is-it-illegal", label: "Is it illegal to stop paying?" },
  { id: "your-options", label: "Your options at each stage" },
  { id: "what-to-do-now", label: "What to do right now" },
  { id: "sources", label: "Sources" },
];

const RELATED_ARTICLES = [
  {
    href: "/blog/minimum-payment-trap",
    title: "The Minimum Payment Trap: Why Your Balance Never Goes Down",
    excerpt:
      "If minimum payments aren't reducing your balance, the math is working against you — here's why.",
  },
  {
    href: "/blog/government-credit-card-forgiveness-real-or-myth",
    title: "Government Credit Card Forgiveness: Real or Myth?",
    excerpt:
      "Millions search for this every month. Here's what actually exists.",
  },
];

const RELATED_SERVICES = [
  { href: "/debt-relief", label: "Debt Relief Overview" },
  { href: "/credit-card-debt-relief", label: "Credit Card Debt Relief" },
  { href: "/debt-settlement", label: "Debt Settlement" },
  { href: "/debt-consolidation", label: "Debt Consolidation" },
  { href: "/personal-loans", label: "Personal Loans" },
  { href: "/tax-relief", label: "Tax Relief" },
];

const TIMELINE = [
  {
    stage: "Day 1 after the due date",
    happens: "A late fee may apply; the issuer contacts you",
    credit: "Not reported yet",
  },
  {
    stage: "30 days late",
    happens: "Reported to the credit bureaus; more calls and letters",
    credit: "Late payment on your report; scores can drop sharply",
  },
  {
    stage: "60 days late",
    happens: "Penalty APR can apply to your existing balance; card may be frozen",
    credit: "A second late mark, more damage",
  },
  {
    stage: "90–179 days late",
    happens: "Account may be closed; collection efforts step up",
    credit: "Serious delinquency",
  },
  {
    stage: "Around 180 days",
    happens: "Account charged off; the debt may be sold to a debt buyer",
    credit: "Charge-off on your report, generally for up to 7 years",
  },
  {
    stage: "After charge-off",
    happens: "Collection calls and letters; a lawsuit is possible",
    credit: "Collection account may also appear",
  },
  {
    stage: "Years later",
    happens: "Time to sue is limited by state law; the debt can remain",
    credit: "Most negative items age off after about 7 years",
  },
];

const SOURCES = [
  {
    label:
      "Consumer Financial Protection Bureau, When is my credit card payment considered to be late?",
    href: "https://www.consumerfinance.gov/ask-cfpb/when-is-my-credit-card-payment-considered-to-be-late-en-79/",
  },
  {
    label:
      "Consumer Financial Protection Bureau, When can my credit card company increase my interest rate?",
    href: "https://www.consumerfinance.gov/ask-cfpb/when-can-my-credit-card-company-increase-my-interest-rate-what-can-i-do-to-get-the-rate-back-down-en-69/",
  },
  {
    label:
      "Consumer Financial Protection Bureau, How long does information stay on my credit report?",
    href: "https://www.consumerfinance.gov/ask-cfpb/how-long-does-information-stay-on-my-credit-report-en-323/",
  },
  {
    label:
      "Consumer Financial Protection Bureau, Can I be arrested for an unpaid debt?",
    href: "https://www.consumerfinance.gov/ask-cfpb/can-i-be-arrested-for-an-unpaid-debt-en-1537/",
  },
  {
    label: "Federal Trade Commission, What To Do if a Debt Collector Sues You",
    href: "https://consumer.ftc.gov/articles/what-do-if-debt-collector-sues-you",
  },
  {
    label:
      "U.S. Department of Labor, Fact Sheet #30: Wage Garnishment Protections of the Consumer Credit Protection Act",
    href: "https://www.dol.gov/agencies/whd/fact-sheets/30-cppa",
  },
  {
    label:
      "Federal Reserve, Uniform Retail Credit Classification and Account Management Policy",
    href: "https://www.federalreserve.gov/frrs/guidance/uniform-retail-credit-classification-and-account-management-policy.htm",
  },
  {
    label: "Internal Revenue Service, What if my debt is forgiven?",
    href: "https://www.irs.gov/newsroom/what-if-my-debt-is-forgiven",
  },
];

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            articleJsonLd({
              title: TITLE,
              excerpt: META_DESCRIPTION,
              published: PUBLISHED,
              updated: UPDATED,
              slug: SLUG,
              author: AUTHOR.name,
            }),
          ),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(FAQS)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(
            breadcrumbJsonLd([
              { name: "Home", path: "https://www.wehelpfinance.com/" },
              { name: "Blog", path: "https://www.wehelpfinance.com/blog" },
              { name: TITLE, path: PAGE_URL },
            ]),
          ),
        }}
      />
      <BlogPost
        title={TITLE}
        excerpt={EXCERPT}
        publishedDate={PUBLISHED}
        updatedDate={UPDATED}
        readingTime={12}
        author={AUTHOR}
        category="Debt Relief"
        slug={SLUG}
        toc={TOC}
        faqs={FAQS}
        relatedArticles={RELATED_ARTICLES}
        relatedServices={RELATED_SERVICES}
        content={<Content />}
      />
    </>
  );
}

function Content() {
  return (
    <>
      <p>
        If you don't pay your credit card, the consequences arrive in stages:
        a late fee first, then damage to your credit report after 30 days, a
        possible penalty interest rate after 60 days, a charge-off around 180
        days, and then collections and possibly a lawsuit. If you're already
        behind, or worried you soon will be, you have more options early on
        than later.
      </p>
      <p>
        This guide walks through what typically happens at each stage, what is
        set by federal rules and what depends on your card issuer or your
        state, and what you can do at every point.
      </p>

      <h2 id="quick-answer">The quick answer</h2>
      <KeyTakeaway>
        Not paying a credit card isn't a crime, but it gets expensive. Expect a
        late fee right away, a late payment on your credit report once you're
        30 days behind, a possible penalty rate after 60 days, and a charge-off
        around 180 days. You still owe the balance after a charge-off: it can
        go to collections, and the creditor can sue. The earlier you act, the
        more options you have.
      </KeyTakeaway>

      <h2 id="timeline">Credit card non-payment timeline at a glance</h2>
      <p>
        Exact timing varies by issuer, but this is the typical path when no
        payments are made:
      </p>
      <div className="not-prose my-8 overflow-hidden rounded-2xl border border-border">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <caption className="sr-only">
              What happens when you stop paying a credit card, by stage
            </caption>
            <thead>
              <tr className="border-b border-border bg-primary/5">
                <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">
                  Stage
                </th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">
                  What usually happens
                </th>
                <th scope="col" className="px-4 py-3 text-left font-semibold text-foreground">
                  Credit report impact
                </th>
              </tr>
            </thead>
            <tbody>
              {TIMELINE.map((row, i) => (
                <tr
                  key={row.stage}
                  className={`border-b border-border last:border-0 ${i % 2 === 0 ? "bg-background" : "bg-muted/10"}`}
                >
                  <th scope="row" className="px-4 py-3 text-left font-medium text-foreground">
                    {row.stage}
                  </th>
                  <td className="px-4 py-3 text-muted-foreground">{row.happens}</td>
                  <td className="px-4 py-3 text-muted-foreground">{row.credit}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <InlineCTA
        variant="soft"
        heading="Already behind on payments?"
        subtext="A free, no-obligation call can show which options still fit the stage you're at."
      />

      <h2 id="days-1-29">Days 1–29: the first missed payment</h2>
      <h3>Late fees and when they start</h3>
      <p>
        According to the CFPB, a card issuer generally can't treat a payment
        as late if it arrives by 5 p.m. on the due date. After that, a late fee
        can be added to your next statement. Federal rules cap late fees, and a
        fee can't be more than the minimum payment that was due. Many issuers
        charge around $30 for a first late payment and more for a repeat; your
        card agreement lists the exact amount. If it's a one-time slip, it's
        worth calling to ask whether the fee can be waived.
      </p>
      <h3>Is a missed payment reported right away?</h3>
      <p>
        No. Card issuers generally report a payment as late to the credit
        bureaus only once it is 30 days past due. If you catch up before then,
        you'll usually pay the fee and any interest, but your credit report
        won't show a late payment.
      </p>
      <h3>What if you pay less than the minimum?</h3>
      <p>
        A partial payment lowers what you owe, but if it's less than the
        minimum due, the account can still be treated as past due, charged a
        late fee and reported as late at 30 days. If you can only pay part,
        call your issuer first and ask what arrangement is available. Our guide
        to the{" "}
        <Link href="/blog/minimum-payment-trap">minimum payment trap</Link>{" "}
        explains why minimum payments alone often don't move the balance.
      </p>

      <h2 id="days-30-59">30–59 days late: your credit report takes the hit</h2>
      <p>
        Once a payment is 30 days late, the issuer typically reports it to the
        three credit bureaus (Experian, Equifax and TransUnion). Payment
        history is one of the biggest parts of your credit scores, so a single
        30-day late payment can drop a score sharply, and people who start with
        high scores usually see the biggest drops. The CFPB notes that negative
        payment information can generally be reported for up to seven years.
      </p>
      <p>During this stage you can usually expect:</p>
      <ul>
        <li>Calls, emails and letters from the issuer's collections team</li>
        <li>Another late fee if the next payment is missed too</li>
        <li>Interest continuing to build on the full balance</li>
        <li>A lower credit limit or a pause on new purchases</li>
      </ul>
      <p>
        This is also when a hardship program helps most. Many issuers can
        temporarily lower your rate, payment or fees, though they don't
        advertise these programs. Our guide on{" "}
        <Link href="/blog/credit-card-hardship-program">
          how to ask for a credit card hardship program
        </Link>{" "}
        covers what to prepare before you call.
      </p>

      <h2 id="days-60-89">60–89 days late: penalty APR and a frozen card</h2>
      <p>
        At 60 days late, the stakes go up. The CFPB explains that a card issuer
        can raise the interest rate on your existing balance if it hasn't
        received your minimum payment within 60 days after the due date. For
        new purchases, issuers generally must give you 45 days' notice before
        raising your rate. Penalty rates are often far higher than your
        original APR.
      </p>
      <p>
        There is a way back: if the increase was triggered by a payment more
        than 60 days late, the issuer must restore your old rate on that
        balance after six consecutive on-time minimum payments. Your card may
        also be frozen for new purchases at this point.
      </p>

      <h2 id="days-90-179">90–179 days late: serious delinquency and account closure</h2>
      <p>
        By 90 days, the account is seriously delinquent. Each missed month adds
        another late mark to your credit report, fees and interest keep
        growing the balance, and the issuer may close the account. A closed
        card can also hurt your scores by raising the share of your available
        credit that you're using.
      </p>
      <p>
        Collection efforts usually step up. It's still not too late to talk to
        the issuer about a payment plan.
      </p>

      <h2 id="charge-off">Around 180 days: charge-off, and why you still owe the money</h2>
      <p>
        Under federal banking regulators' policy, banks generally charge off
        credit card accounts once they are 180 days past due. A charge-off
        means the bank writes the balance off as a loss on its books.
      </p>
      <p>
        It does not mean the debt is forgiven. You still owe the balance, the
        bank can keep trying to collect it or sell it to a debt buyer, and the
        charge-off generally stays on your credit report for up to seven years.
      </p>
      <p>
        Accounts at this stage are sometimes resolved through{" "}
        <Link href="/credit-card-debt-relief">credit card debt relief</Link>{" "}
        such as a settlement, but that comes with real costs: your credit has
        already taken the damage, the balance kept growing while it went
        unpaid, a lawsuit is still possible, and forgiven debt may be taxable.
        Results vary and are never guaranteed.
      </p>
      <InlineCTA
        variant="soft"
        heading="Want a rough idea of your numbers?"
        subtext="Our debt settlement calculator gives an estimate only, not an offer. A specialist can walk you through what fits your situation."
        ctaLabel="Try the Settlement Calculator"
        ctaHref="/debt-settlement-calculator"
      />

      <h2 id="after-charge-off">After charge-off: collections, debt buyers and possible lawsuits</h2>
      <p>
        After a charge-off, the original creditor may collect the debt itself,
        hire a collection agency or sell the account to a debt buyer. If the
        debt is sold, a new company may contact you to collect the balance.
      </p>
      <h3>Your rights when a debt collector contacts you</h3>
      <p>
        Third-party debt collectors must follow federal rules on how and when
        they contact you, and they must give you information about the debt.
        Our guides to your{" "}
        <Link href="/fdcpa-rights">rights with debt collectors</Link> and{" "}
        <Link href="/collection-agency-rights">collection agency rights</Link>{" "}
        explain the basics. You can{" "}
        <Link href="/debt-validation-letter">request debt validation</Link>{" "}
        with our free{" "}
        <Link href="/financial-tools/letter-generator">letter generator</Link>,
        and keep a record of every call with the{" "}
        <Link href="/financial-tools/collector-tracker">collector tracker</Link>.
      </p>
      <h3>Can a credit card company sue you?</h3>
      <p>
        Yes. A card issuer or a debt buyer can sue for an unpaid balance.
        Whether it happens depends on the creditor, the amount owed and your
        state. There is no fixed timeline, but a lawsuit has to be filed within
        your state's statute of limitations.
      </p>
      <p>
        If you're sued, don't ignore it. The FTC warns that if you don't
        respond, the court can rule against you by default, without hearing
        your side.
      </p>
      <h3>What a court judgment can mean</h3>
      <p>
        If a creditor wins a judgment, it may be able to garnish wages, levy a
        bank account or place a lien on property, depending on state law. The
        U.S. Department of Labor explains that federal law limits wage
        garnishment for ordinary debts to the lesser of 25% of your disposable
        earnings or the amount by which your weekly disposable earnings exceed
        30 times the federal minimum wage. Where a state gives more
        protection, the stricter limit applies.
      </p>
      <h3>Can you go to jail for credit card debt?</h3>
      <p>
        Not for the debt itself. The CFPB says a debt collector can't have you
        arrested or threaten arrest over an unpaid debt. However, if you are
        sued, a judge can issue a warrant if you don't follow a court order,
        such as an order to appear at a hearing.
      </p>
      <InlineCTA
        variant="phone"
        heading="Received court papers about a credit card debt?"
        subtext="Don't ignore them. Call us to talk through your options."
      />

      <h2 id="years-later">What if you never pay? 3, 5 and 7 years later</h2>
      <p>
        Unpaid credit card debt doesn't simply disappear, but two clocks run:
      </p>
      <ul>
        <li>
          <strong>Credit reporting:</strong> most negative information,
          including late payments and charge-offs, can generally be reported
          for up to seven years. A court judgment can be reported for seven
          years or until the statute of limitations runs out, whichever is
          longer.
        </li>
        <li>
          <strong>Statute of limitations:</strong> each state sets how long a
          creditor has to sue, and the period varies by state. After it passes,
          the debt is called time-barred: you may still owe it and be
          contacted about it, but a debt collector can't sue or threaten to sue
          over it.
        </li>
      </ul>
      <p>
        Because these rules depend on your state and the details of your
        account, talk to a specialist before acting on an old debt.
      </p>

      <h2 id="is-it-illegal">Is it illegal to stop paying your credit cards?</h2>
      <p>
        No. Missing credit card payments is not a crime. It is a breach of your
        card agreement, which is why the consequences are fees, credit damage,
        collections and possible civil lawsuits rather than criminal charges.
        That doesn't make stopping payments a good plan: it usually costs more
        and narrows your options. If you're struggling, the steps below
        usually work better than going silent.
      </p>

      <h2 id="your-options">Your options at each stage</h2>
      <h3>Before you miss a payment</h3>
      <p>
        Call your card issuer and ask about a hardship program. A debt
        management plan is another route; it typically lowers interest and
        combines your cards into one monthly payment without requiring you to
        miss payments. See{" "}
        <Link href="/blog/debt-management-plan-vs-debt-settlement">
          debt management plan vs. debt settlement
        </Link>{" "}
        for how the two compare. If your credit is still in good shape,{" "}
        <Link href="/debt-consolidation">debt consolidation</Link> or a{" "}
        <Link href="/personal-loans">personal loan</Link> may lower your rate,
        and the{" "}
        <Link href="/financial-tools/debt-payoff-calculator">
          debt payoff calculator
        </Link>{" "}
        can help you compare.
      </p>
      <h3>30–90 days late</h3>
      <p>
        If the hardship is temporary, ask the issuer how to bring the account
        current and whether fees can be waived. Consolidation may still be
        possible, though late payments can make a loan harder to get or more
        expensive. If a job loss is behind it, our guide for{" "}
        <Link href="/blog/laid-off-drowning-in-debt">
          when you're laid off and behind on bills
        </Link>{" "}
        may help.
      </p>
      <h3>Near or after charge-off</h3>
      <p>
        <Link href="/debt-settlement">Debt settlement</Link> may be possible,
        where a creditor agrees to accept less than the full balance. Weigh the
        trade-offs first: it{" "}
        <Link href="/blog/debt-settlement-credit-score">
          affects your credit
        </Link>
        , fees and interest can keep growing until accounts are resolved, a
        lawsuit is still possible, and forgiven amounts may be taxable (see{" "}
        <Link href="/blog/taxes-on-settled-debt-1099-c">
          taxes on settled debt
        </Link>{" "}
        and our{" "}
        <Link href="/financial-tools/insolvency-calculator">
          insolvency calculator
        </Link>
        ). Settlement amounts vary by creditor and aren't guaranteed. For some
        people, it's worth comparing{" "}
        <Link href="/debt-settlement-vs-bankruptcy">
          debt settlement and bankruptcy
        </Link>
        .
      </p>
      <h3>If you've been sued</h3>
      <p>
        Respond by the deadline on the court papers and get help right away.
        Our team can talk through your situation when you call.
      </p>

      <h2 id="what-to-do-now">What to do right now if you can't pay</h2>
      <ol>
        <li>
          <strong>Call your card issuer</strong> before or as soon as you miss
          a payment, and ask what hardship options exist.
        </li>
        <li>
          <strong>Pay at least the minimum if you can</strong>, even if it
          means cutting non-essential spending for a while.
        </li>
        <li>
          <strong>Protect essentials first:</strong> housing, utilities, food
          and getting to work.
        </li>
        <li>
          <strong>Open every letter</strong>, and never ignore court papers.
        </li>
        <li>
          <strong>Get a free consultation</strong> to compare options for your
          balance, income and state before you decide anything.
        </li>
      </ol>
      <p>
        Debt doesn't have to define your financial future. Understanding the
        timeline, and acting with information rather than avoidance, keeps
        more options open.
      </p>

      <h2 id="sources">Sources</h2>
      <ul>
        {SOURCES.map((source) => (
          <li key={source.href}>
            <a href={source.href} target="_blank" rel="noopener noreferrer">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </>
  );
}
