import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { BlogPost, AUTHORS, InlineCTA } from "@/components/BlogPost";
import { faqJsonLd, breadcrumbJsonLd, articleJsonLd } from "@/lib/schema";
import {
  CommonMistakes,
  ComparisonTable,
  KeyTakeaway,
  NextSteps,
  ProcessTimeline,
} from "@/components/ContentAuthorityBlocks";

const SLUG = "debt-help-for-seniors";
const TITLE = "Debt Help for Seniors: Protect Your Social Security and Get Out of Debt";
const EXCERPT =
  "A plain-language guide for seniors with debt: what collectors can and can't take, how to stop the calls, and safer ways to get out of debt in retirement.";
const PUBLISHED = "2026-12-13";
const AUTHOR = AUTHORS.financial_education;

export const metadata: Metadata = {
  title: `${TITLE} | WeHelpFinance`,
  description: EXCERPT,
  alternates: { canonical: `https://www.wehelpfinance.com/blog/${SLUG}` },
  openGraph: {
    title: TITLE,
    description: EXCERPT,
    url: `https://www.wehelpfinance.com/blog/${SLUG}`,
    type: "article",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: EXCERPT,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

const FAQS = [
  {
    q: "Can debt collectors take my Social Security?",
    a: "Ordinary creditors, such as credit card companies, medical billers and debt buyers, generally cannot take Social Security, SSI or VA benefits, because federal law protects them from garnishment and levy. If one of these creditors gets a court order against your bank account, your bank must leave you access to up to two months of federal benefits that were directly deposited. Different rules apply to money owed to the federal government, such as back taxes and defaulted federal student loans, and to child support.",
  },
  {
    q: "How much of my Social Security can the IRS or the Department of Education take?",
    a: "The IRS can levy up to 15% of Social Security benefits for unpaid federal taxes. For defaulted federal student loans, the Treasury can offset up to 15% of benefits above $750 a month, so the first $750 is not touched. Both have payment plans or other options worth asking about before money is taken.",
  },
  {
    q: "How do I stop debt collectors from calling me?",
    a: "Send the collection agency a letter telling it to stop contacting you. Under the Fair Debt Collection Practices Act, once a collector receives that letter, it can only contact you to confirm it is stopping or to tell you about a specific action it plans to take, such as filing a lawsuit. The letter stops the calls, but it does not erase the debt.",
  },
  {
    q: "Should I cash out my 401(k) or IRA to pay off credit cards?",
    a: "Think carefully first. Money inside employer retirement plans is generally protected from creditors, and IRAs are protected in bankruptcy up to $1,711,975. Once you withdraw it, that protection is gone, the withdrawal is usually taxed as income, and the extra income can make more of your Social Security taxable and raise Medicare drug plan premiums two years later.",
  },
  {
    q: "Can a collector sue me over a very old debt?",
    a: "Each state limits how long a creditor has to sue over a debt. Federal debt collection rules prohibit a debt collector from suing, or threatening to sue, on a debt that is past that limit. In some states, making a payment or acknowledging the debt in writing can restart the clock, so check before you pay anything on an old debt.",
  },
  {
    q: "Am I responsible for my spouse's or parent's debts after they die?",
    a: "Generally no. According to the CFPB, debts are normally paid from the person's estate, and family members are not personally responsible unless they shared the debt, for example as a co-signer or joint account holder, or state law makes them responsible, such as in some community property states. Collectors may not say or suggest that you must pay with your own money if you are not responsible.",
  },
  {
    q: "Will medical debt hurt my credit?",
    a: "Less than it used to. The three nationwide credit bureaus stopped reporting paid medical collection debt in July 2022 and removed medical collections with an initial balance under $500 in April 2023. Unpaid medical collections now generally wait a year before they can appear on a credit report.",
  },
  {
    q: "What should I do if I am sued over a debt?",
    a: "Do not ignore the court papers. If you do not respond by the deadline, the creditor can usually win automatically. Respond on time, tell the court about any income that is protected, such as Social Security, and consider speaking with a licensed attorney about your case.",
  },
];

const TOC = [
  { id: "short-answer", label: "The short answer" },
  { id: "why-retirement-is-different", label: "Why debt in retirement is different" },
  { id: "what-collectors-cannot-take", label: "What collectors usually can't take" },
  { id: "federal-debts", label: "The exceptions: taxes, student loans and child support" },
  { id: "bank-account-rule", label: "How the two-month bank account rule works" },
  { id: "stop-the-calls", label: "How to stop collector calls" },
  { id: "old-debts", label: "Old debts and the time limit to sue" },
  { id: "retirement-savings", label: "Should you use retirement savings?" },
  { id: "options", label: "Your main options compared" },
  { id: "medical-debt", label: "Medical bills" },
  { id: "family", label: "Debts after a spouse or parent dies" },
  { id: "scams", label: "Scams that target older adults" },
  { id: "if-sued", label: "If you are sued" },
  { id: "action-plan", label: "A simple action plan" },
  { id: "sources", label: "Sources" },
];

const RELATED_ARTICLES = [
  {
    href: "/blog/credit-card-hardship-program",
    title: "Credit Card Hardship Programs: What They Are and How to Ask",
    excerpt: "Lower payments or interest straight from your card issuer.",
  },
  {
    href: "/blog/debt-management-plan-vs-debt-settlement",
    title: "Debt Management Plan vs. Debt Settlement",
    excerpt: "Two very different ways out of credit card debt, compared.",
  },
  {
    href: "/blog/taxes-on-settled-debt-1099-c",
    title: "Do You Pay Taxes on Settled Debt? Form 1099-C Explained",
    excerpt: "Why forgiven debt can count as income, and when it doesn't.",
  },
];

const RELATED_SERVICES = [
  { href: "/financial-tools/senior-debt-help", label: "Debt Help Finder for Seniors" },
  { href: "/financial-tools/am-i-protected", label: "Am I Protected? Checker" },
  { href: "/financial-tools/social-security-garnishment-calculator", label: "Social Security Garnishment Calculator" },
  { href: "/financial-tools/retirement-income-debt-calculator", label: "Fixed Income Debt Calculator" },
  { href: "/financial-tools/401k-withdrawal-to-pay-debt-calculator", label: "401(k) and IRA Withdrawal Cost Calculator" },
  { href: "/financial-tools/collector-tracker", label: "Collector Tracker" },
  { href: "/get-help", label: "Get a Free Debt Review" },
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
              excerpt: EXCERPT,
              published: PUBLISHED,
              updated: PUBLISHED,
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
              { name: TITLE, path: `https://www.wehelpfinance.com/blog/${SLUG}` },
            ]),
          ),
        }}
      />
      <BlogPost
        title={TITLE}
        excerpt={EXCERPT}
        publishedDate={PUBLISHED}
        readingTime={16}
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
        Debt feels different after you stop working. A paycheck can grow or
        change, but a Social Security check or pension usually can&apos;t.
        When credit card balances, medical bills or a loan start to take
        more than your monthly income allows, the phone calls and letters
        can be frightening, especially when a collector suggests that your
        savings or benefits are at risk.
      </p>
      <p>
        The good news is that federal law gives older Americans more
        protection than many people realize. This guide explains, in plain
        language, what collectors can and can&apos;t take, how to stop the
        calls, which mistakes cost retirees the most, and how to choose a
        way out of debt that fits a fixed income.
      </p>

      <h2 id="short-answer">The Short Answer</h2>
      <KeyTakeaway>
        Social Security, SSI and VA benefits are protected by federal law
        from ordinary creditors such as credit card companies, medical
        billers and debt buyers. If one of them gets a court order against
        your bank account, your bank must leave you access to up to two
        months of directly deposited benefits. The main exceptions are
        federal taxes, defaulted federal student loans and child support.
        You can stop collection agency calls with a written letter, and
        retirement accounts are generally protected while the money stays
        inside them. Before you drain savings or sign up with anyone,
        compare your options.
      </KeyTakeaway>

      <h2 id="why-retirement-is-different">Why Debt in Retirement Is Different</h2>
      <p>
        Three things change once you retire, and each one shapes the right
        plan for your debt:
      </p>
      <ul>
        <li>
          <strong>Your income is mostly fixed.</strong> Extra hours or a
          raise usually aren&apos;t an option, so any plan has to work with
          the income you already have.
        </li>
        <li>
          <strong>Much of your income may be protected.</strong> Social
          Security, SSI and VA benefits have strong federal protection from
          ordinary creditors. That changes how much risk a collector can
          actually put on you.
        </li>
        <li>
          <strong>Decisions ripple into taxes and Medicare.</strong> Pulling
          money out of a 401(k) or IRA to pay a debt can raise your income
          tax, make more of your Social Security taxable and, at higher
          incomes, raise Medicare premiums later.
        </li>
      </ul>
      <p>
        Before choosing any option, it helps to see your numbers on one
        page. Our free{" "}
        <Link href="/financial-tools/budget-planner">budget planner</Link>{" "}
        and the{" "}
        <Link href="/financial-tools/senior-debt-help">
          Debt Help Finder for Seniors
        </Link>{" "}
        walk you through it in a few minutes, and the{" "}
        <Link href="/financial-tools/retirement-income-debt-calculator">
          fixed income debt calculator
        </Link>{" "}
        shows what is left each month after bills and how long your debts
        would take to pay off.
      </p>

      <h2 id="what-collectors-cannot-take">What Collectors Usually Can&apos;t Take</h2>
      <p>
        Federal law says Social Security benefits are not subject to
        &ldquo;execution, levy, attachment, garnishment, or other legal
        process.&rdquo; VA benefits have a similar protection: they are
        exempt from the claims of creditors and can&apos;t be attached,
        levied or seized. These protections cover debts owed to private
        creditors, which is most consumer debt.
      </p>
      <ComparisonTable
        title="How common types of income and savings are treated (ordinary consumer debts)"
        columns={["Usual protection", "What to watch"]}
        rows={[
          {
            label: "Social Security and SSI",
            values: [
              "Protected from ordinary creditors under federal law",
              "Keep it directly deposited and in its own account",
            ],
          },
          {
            label: "VA benefits",
            values: [
              "Protected from ordinary creditors under federal law",
              "Not protected from an IRS levy",
            ],
          },
          {
            label: "Federal and railroad retirement",
            values: [
              "Covered by the two-month bank account rule",
              "Federal debts follow different rules",
            ],
          },
          {
            label: "401(k), 403(b) and other employer plans",
            values: [
              "Generally protected while the money stays in the plan",
              "Protection is lost once you withdraw it",
            ],
          },
          {
            label: "IRAs",
            values: [
              "Protected in bankruptcy up to $1,711,975; state rules apply outside bankruptcy",
              "Withdrawals are usually taxable income",
            ],
          },
          {
            label: "Wages from a job",
            values: [
              "Federal law caps ordinary garnishment at 25% of disposable pay or less",
              "Some states protect more",
            ],
          },
          {
            label: "Other savings, rental income, extra property",
            values: [
              "Usually reachable after a court judgment",
              "State exemptions differ a lot",
            ],
          },
        ]}
      />
      <p>
        Your home and car are also partly protected in every state, but the
        amounts vary widely. Our{" "}
        <Link href="/financial-tools/am-i-protected">Am I Protected? checker</Link>{" "}
        shows which of your income and assets are usually protected,
        state by state, without asking for your name or phone number.
      </p>
      <p>
        Some people whose income is all protected and who own little beyond
        the basics are described as &ldquo;judgment proof.&rdquo; That
        doesn&apos;t mean a collector can never sue or that the debt goes
        away. It means a court judgment may be hard to collect from
        protected income. You still need to respond to any lawsuit, and the
        situation can change if your income or savings change.
      </p>

      <InlineCTA
        variant="primary"
        heading="Not sure what's protected in your situation?"
        subtext="Talk to our debt specialists for free. We'll review your debts and income and explain the options that fit a fixed income, with no obligation."
        ctaLabel="Get My Free Debt Review"
      />

      <h2 id="federal-debts">The Exceptions: Taxes, Student Loans and Child Support</h2>
      <p>
        The protection above is against private creditors. Money owed to the
        federal government, and support obligations, follow different
        rules:
      </p>
      <ul>
        <li>
          <strong>Unpaid federal taxes:</strong> the IRS can levy up to 15%
          of your Social Security benefits. It sends a notice of its intent
          first, and it can set up a payment plan. The Social Security
          Administration can&apos;t stop an IRS levy, so contact the IRS
          using the number on the notice. Our{" "}
          <Link href="/irs-debt-relief">IRS debt relief guide</Link> covers
          the options.
        </li>
        <li>
          <strong>Defaulted federal student loans:</strong> the Treasury can
          offset up to 15% of Social Security benefits above $750 a month
          for a defaulted federal student loan. The first $750 a month is
          not touched. Contact your loan servicer about repayment options
          before an offset starts.
        </li>
        <li>
          <strong>Child support and alimony:</strong> these can be collected
          from benefits through separate legal procedures.
        </li>
      </ul>

      <h2 id="bank-account-rule">How the Two-Month Bank Account Rule Works</h2>
      <p>
        A federal rule protects benefits once they land in your bank
        account. When a bank receives a garnishment order from a private
        creditor, it must review the account within two business days. If
        federal benefits were directly deposited in the two months before
        that review, the bank must protect the smaller of:
      </p>
      <ul>
        <li>the total of those benefit deposits over the two months, or</li>
        <li>the account balance on the day of the review.</li>
      </ul>
      <p>
        You get full access to that protected amount, and you don&apos;t
        have to go to court to claim it first. The rule covers Social
        Security, SSI, VA benefits, federal railroad benefits and federal
        civil service retirement (CSRS and FERS). It does not apply to
        orders from the United States or a state child support agency.
      </p>
      <p>
        Our{" "}
        <Link href="/financial-tools/social-security-garnishment-calculator">
          Social Security garnishment calculator
        </Link>{" "}
        estimates how much of your bank balance this rule protects.
      </p>
      <p>
        Two habits make this protection work best:
      </p>
      <ol>
        <li>
          <strong>Use direct deposit.</strong> The automatic protection only
          applies to benefits that were directly deposited. Benefits received
          by paper check don&apos;t get it.
        </li>
        <li>
          <strong>Keep benefits separate.</strong> If you have other money,
          such as part-time wages or rental income, keep it in a different
          account so your benefits are easy to identify. Money above the
          protected amount isn&apos;t automatically shielded, and you may
          need to act quickly to claim any exemption your state allows.
        </li>
      </ol>

      <h2 id="stop-the-calls">How to Stop Collector Calls</h2>
      <p>
        Collection agencies and debt buyers must follow the Fair Debt
        Collection Practices Act (FDCPA) and the CFPB&apos;s Regulation F.
        These give you real tools:
      </p>
      <ul>
        <li>
          <strong>Ask them to prove the debt.</strong> A debt validation
          letter asks the collector to show who owns the debt and how much is
          owed. Use our{" "}
          <Link href="/financial-tools/letter-generator/debt-validation">
            debt validation letter
          </Link>{" "}
          tool, and read more in our{" "}
          <Link href="/debt-validation">debt validation guide</Link>.
        </li>
        <li>
          <strong>Tell them to stop.</strong> Once a collector receives your
          written request to stop contacting you, it can only contact you to
          say it is stopping or to tell you about a specific step it plans to
          take, such as a lawsuit. Our{" "}
          <Link href="/financial-tools/letter-generator/stop-contact">
            stop-contact letter
          </Link>{" "}
          is ready to fill in. If your income is protected, the{" "}
          <Link href="/financial-tools/letter-generator/judgment-proof">
            judgment-proof letter
          </Link>{" "}
          explains that to the collector.
        </li>
        <li>
          <strong>Know the call limits.</strong> Collectors are presumed to
          follow the rules if they call about a particular debt no more than
          seven times in seven days, and not within seven days after
          speaking with you about it. Calls before 8 a.m. or after 9 p.m.
          your local time are generally considered inconvenient.
        </li>
        <li>
          <strong>Keep a record.</strong> Write down every call, the date,
          the company and what was said. Our free{" "}
          <Link href="/financial-tools/collector-tracker">Collector Tracker</Link>{" "}
          does this for you, and the{" "}
          <Link href="/financial-tools/multi-letter-builder">
            Multi-Creditor Letter Builder
          </Link>{" "}
          writes to several collectors at once.
        </li>
      </ul>
      <p>
        A stop-contact letter ends the calls, but it does not cancel the
        debt. Our{" "}
        <Link href="/fdcpa-rights">guide to your FDCPA rights</Link> covers
        the full list of what collectors may and may not do.
      </p>

      <h2 id="old-debts">Old Debts and the Time Limit to Sue</h2>
      <p>
        Every state sets a time limit, called a statute of limitations, for
        suing over a debt. Under federal rules, a debt collector may not sue
        or threaten to sue to collect a debt that is past that limit.
      </p>
      <p>
        Be careful with old debts. In some states, a small payment or a
        written promise to pay can restart the time limit. Before you pay
        anything on a debt that is several years old, find out when you last
        paid and what your state&apos;s limit is.
      </p>

      <h2 id="retirement-savings">Should You Use Retirement Savings to Pay Debt?</h2>
      <p>
        This is one of the most expensive mistakes retirees make. Money in a
        401(k), 403(b) or similar employer plan is generally protected from
        creditors while it stays in the plan, and IRAs are protected in
        bankruptcy up to $1,711,975. The moment you withdraw it to pay a
        credit card, that protection is gone. The withdrawal can also cost
        you in three other ways:
      </p>
      <ol>
        <li>
          <strong>Income tax.</strong> Most retirement plan distributions are
          taxed as income. If you are under 59&frac12;, an extra 10% tax
          usually applies unless an exception fits.
        </li>
        <li>
          <strong>More of your Social Security can become taxable.</strong>{" "}
          The IRS adds half of your benefits to your other income. Above
          $25,000 for single filers or $32,000 for married couples filing
          jointly, part of your benefits becomes taxable, and up to 85% can
          be taxed above $34,000 or $44,000.
        </li>
        <li>
          <strong>Higher Medicare premiums later.</strong> Medicare sets
          drug plan premiums using your income from your tax return two
          years earlier. A large withdrawal can push income above the limit
          for an extra charge, currently above $109,000 for an individual or
          $218,000 for a married couple filing jointly.
        </li>
      </ol>
      <p>
        If your income is already protected, using protected savings to pay
        unsecured debt can leave you worse off than doing nothing. Our{" "}
        <Link href="/financial-tools/401k-withdrawal-to-pay-debt-calculator">
          401(k) and IRA withdrawal cost calculator
        </Link>{" "}
        estimates what a withdrawal would really cost you, and our team can
        talk the numbers through with you before you withdraw anything.
      </p>

      <h2 id="options">Your Main Options Compared</h2>
      <p>
        There is no single right answer. The best fit depends on how much is
        left each month after essentials, whether you have savings you are
        comfortable using, and what kind of debt you have.
      </p>
      <ComparisonTable
        title="Common ways out of debt on a fixed income"
        columns={["How it works", "Often fits when", "Trade-offs"]}
        rows={[
          {
            label: "Hardship program",
            values: [
              "Your card issuer lowers interest, fees or payments for a time",
              "You can still pay something and the account isn't far behind",
              "Card may be frozen or limit lowered; ask how long terms last",
            ],
          },
          {
            label: "Debt management plan",
            values: [
              "One monthly payment through a credit counseling agency, often at lower interest",
              "You can repay the full balance at better terms",
              "Often 48 months or more; you may have to stop using credit",
            ],
          },
          {
            label: "Debt settlement",
            values: [
              "Creditors accept less than the full balance",
              "You can save or borrow a lump sum and the balance can't be repaid",
              "Credit damage, possible taxes on forgiven debt",
            ],
          },
          {
            label: "Using protected income only",
            values: [
              "Pay essentials first and stop paying unsecured debts",
              "Income is all protected and you own little else",
              "Calls and lawsuits can still happen; credit is affected",
            ],
          },
          {
            label: "Bankruptcy",
            values: [
              "A court process that can discharge many debts",
              "Debts are large and nothing else works",
              "Long-term credit impact; legal process",
            ],
          },
        ]}
      />
      <p>
        Each of these has its own guide:{" "}
        <Link href="/blog/credit-card-hardship-program">hardship programs</Link>,{" "}
        <Link href="/blog/debt-management-plan-vs-debt-settlement">
          debt management plans versus settlement
        </Link>
        , <Link href="/debt-settlement">debt settlement</Link> and{" "}
        <Link href="/debt-settlement-vs-bankruptcy">
          settlement versus bankruptcy
        </Link>
        . If you are considering settlement, our{" "}
        <Link href="/debt-settlement-calculator">debt settlement calculator</Link>{" "}
        gives a rough idea of costs, and{" "}
        <Link href="/blog/taxes-on-settled-debt-1099-c">
          this guide to Form 1099-C
        </Link>{" "}
        explains the tax side.
      </p>

      <InlineCTA
        variant="phone"
        heading="Want someone to walk through these options with you?"
        subtext="Call our team for a free debt review. We'll go at your pace, explain each option in plain language, and there's no obligation to sign up for anything."
      />

      <h2 id="medical-debt">Medical Bills</h2>
      <p>
        Medical bills are a common reason older adults fall behind. Two
        things work in your favor:
      </p>
      <ul>
        <li>
          <strong>Credit reporting has changed.</strong> Equifax, Experian
          and TransUnion stopped reporting paid medical collection debt in
          July 2022 and removed medical collections with an initial balance
          under $500 in April 2023. Unpaid medical collections now generally
          wait a year before they can appear on a credit report.
        </li>
        <li>
          <strong>Nonprofit hospitals must offer financial assistance.</strong>{" "}
          Tax-exempt hospitals are required to have a written financial
          assistance policy that explains who qualifies for free or
          discounted care and how to apply, and they must publicize it. Ask
          the billing office for the application, and ask for an itemized
          bill so you can check each charge.
        </li>
      </ul>

      <h2 id="family">Debts After a Spouse or Parent Dies</h2>
      <p>
        Collectors sometimes contact a surviving spouse or adult children
        after a death. According to the CFPB, debts are generally paid from
        the person&apos;s estate, and family members are generally not
        responsible for paying them with their own money. The main
        exceptions are:
      </p>
      <ul>
        <li>you co-signed the loan or were a joint account holder (an authorized user is not responsible);</li>
        <li>you live in a community property state, where spouses may share some debts from the marriage;</li>
        <li>your state makes a spouse responsible for certain necessary costs, such as health care.</li>
      </ul>
      <p>
        Collectors may talk with the executor or personal representative
        about the estate&apos;s debts, but they may not say or suggest that
        you must pay a debt you aren&apos;t responsible for.
      </p>

      <h2 id="scams">Scams That Target Older Adults</h2>
      <p>
        People who are behind on debt are frequent targets of scams. Watch
        for these warning signs:
      </p>
      <CommonMistakes
        title="Red flags to watch for"
        items={[
          {
            mistake: "Paying a large fee before any debt is settled",
            reality:
              "Under the FTC's Telemarketing Sales Rule, a debt relief company that sells by phone can't collect a fee until it has settled or changed at least one of your debts and you have made a payment under that agreement.",
          },
          {
            mistake: "Believing a promise of government debt forgiveness",
            reality:
              "There is no government program that wipes out credit card debt. Read our guide to the government credit card forgiveness myth before you respond to an offer like this.",
          },
          {
            mistake: "Giving a caller ongoing access to your bank account",
            reality:
              "Never give bank login details or ongoing debit authority to someone who called you. Make one-time payments only after you have the agreement in writing.",
          },
          {
            mistake: "Paying an old debt to make a threatening caller go away",
            reality:
              "A collector may not threaten to sue on a debt that is past the time limit, and in some states a payment can restart the clock. Ask for validation first.",
          },
        ]}
      />
      <p>
        More on the forgiveness myth:{" "}
        <Link href="/blog/government-credit-card-forgiveness-real-or-myth">
          Government credit card forgiveness: real or myth?
        </Link>
      </p>

      <h2 id="if-sued">If You Are Sued</h2>
      <p>
        A lawsuit is serious, but it is also when your protections matter
        most. If you receive court papers, often called a summons and
        complaint:
      </p>
      <ul>
        <li>
          <strong>Respond by the deadline.</strong> If you don&apos;t, the
          creditor can usually win automatically with a default judgment.
        </li>
        <li>
          <strong>Ask for proof.</strong> You can ask the creditor to show
          that it owns the debt and how much is owed.
        </li>
        <li>
          <strong>Tell the court about protected income.</strong> If your
          income is Social Security or other protected benefits, say so.
        </li>
        <li>
          <strong>Get advice on your case.</strong> WeHelpFinance is not a
          law firm. For a lawsuit, consider speaking with a licensed
          attorney in your state.
        </li>
      </ul>

      <h2 id="action-plan">A Simple Action Plan</h2>
      <ProcessTimeline
        steps={[
          {
            label: "List every debt and every source of income",
            timeframe: "Day 1",
            description:
              "Write down who you owe, how much, the last payment date, and where each dollar of income comes from. Note which income is Social Security, SSI, VA or a pension.",
          },
          {
            label: "Check what is protected",
            timeframe: "Day 1",
            description:
              "Use the Am I Protected? checker, confirm your benefits are directly deposited, and keep them in their own account.",
          },
          {
            label: "Answer anything urgent",
            timeframe: "Right away",
            description:
              "Court papers, an IRS levy notice or a student loan offset notice come first, because each has a deadline.",
          },
          {
            label: "Take control of the calls",
            timeframe: "Week 1",
            description:
              "Send validation or stop-contact letters to collection agencies and log every call in the Collector Tracker.",
          },
          {
            label: "Compare your options",
            timeframe: "Weeks 1 to 2",
            description:
              "Look at hardship programs, a debt management plan, settlement or relying on protected income, before touching retirement savings.",
          },
          {
            label: "Get a second opinion",
            timeframe: "Anytime",
            description:
              "Talk to our debt specialists for a free debt review before you sign up with any company or make a large payment.",
          },
        ]}
      />
      <NextSteps
        steps={[
          { label: "Answer 8 questions in the Debt Help Finder for Seniors", href: "/financial-tools/senior-debt-help" },
          { label: "Check what is protected in your state", href: "/financial-tools/am-i-protected" },
          { label: "Write a stop-contact letter", href: "/financial-tools/letter-generator/stop-contact" },
          { label: "Get a free debt review from our team", href: "/get-help" },
        ]}
      />

      <h2 id="sources">Sources</h2>
      <p>
        This guide is general information, not legal or tax advice, and is
        based on these primary sources:
      </p>
      <ul>
        <li>Social Security Act, Section 207 (42 U.S.C. 407), protection of benefits</li>
        <li>38 U.S.C. 5301, nonassignability and exempt status of VA benefits</li>
        <li>31 CFR Part 212, garnishment of accounts containing federal benefit payments, as summarized in the FDIC Consumer Compliance Examination Manual</li>
        <li>IRS, Understanding your CP298 notice (levy of Social Security benefits)</li>
        <li>CFPB, Issue Spotlight: Social Security Offsets and Defaulted Student Loans (January 2025)</li>
        <li>Fair Debt Collection Practices Act, 15 U.S.C. 1692c</li>
        <li>CFPB Regulation F, 12 CFR 1006.14, and the CFPB&apos;s rule on time-barred debt</li>
        <li>U.S. Department of Labor, Fact Sheet #30: Wage Garnishment Protections of the Consumer Credit Protection Act</li>
        <li>Federal Register, Adjustment of Certain Dollar Amounts Applicable to Bankruptcy Cases (February 4, 2025)</li>
        <li>IRS, Retirement Topics: Exceptions to Tax on Early Distributions</li>
        <li>IRS Publication 915, Social Security and Equivalent Railroad Retirement Benefits (2026)</li>
        <li>Medicare, Income and Your Medicare Drug Coverage Premiums (August 2026)</li>
        <li>Equifax, Experian and TransUnion joint announcement on medical collection debt (April 11, 2023)</li>
        <li>IRS, Financial Assistance Policy and Emergency Medical Care Policy, Section 501(r)(4)</li>
        <li>CFPB, Am I responsible for the debts of a deceased relative?</li>
        <li>FTC, Telemarketing Sales Rule guidance on debt relief services</li>
      </ul>
    </>
  );
}
