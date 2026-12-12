// src/lib/seniors/seniorDebtHelp.ts
//
// Senior Debt Help — pure logic for two tools (Dec 2026):
//   1. Debt Help Finder: an 8-question triage that picks the best-fit
//      approach for an older adult who can't afford their debts and
//      lists the letters and free help that fit.
//   2. Am I Protected? checker: shows which income and assets are usually
//      protected from ordinary (non-government) creditors.
//
// Content rules: educational, no promised outcomes, never suggests moving
// assets, always points to free legal aid for case-specific questions.
// No lead capture: these tools never send answers anywhere.
// Federal figures current as of Dec 2026 (bankruptcy dollar amounts
// adjusted April 1, 2025, valid to March 31, 2028). State lists are a
// best-effort summary and have NOT been reviewed by licensed U.S. counsel.

export const LETTER_BASE = "/financial-tools/letter-generator";

export type LetterKey =
  | "debt-validation"
  | "stop-contact"
  | "judgment-proof"
  | "stop-robocalls"
  | "hardship"
  | "settlement-offer";

export const LETTER_LABELS: Record<LetterKey, string> = {
  "debt-validation": "Debt validation letter",
  "stop-contact": "Stop-contact letter",
  "judgment-proof": "Judgment-proof letter",
  "stop-robocalls": "Stop-robocalls letter",
  hardship: "Hardship letter",
  "settlement-offer": "Settlement offer letter",
};

// ─── Tool 1: Debt Help Finder ───────────────────────────────────────────────

export interface FinderQuestion {
  id: keyof FinderAnswers;
  title: string;
  help?: string;
  multi?: boolean;
  options: { value: string; label: string }[];
}

export interface FinderAnswers {
  papers?: string;
  who?: string;
  income?: string;
  assets?: string;
  surplus?: string;
  lump?: string;
  types?: string[];
  last?: string;
}

export const FINDER_QUESTIONS: FinderQuestion[] = [
  {
    id: "papers",
    title: "Have you received court papers?",
    help: "These are called a \"summons\" or \"complaint.\" They come from a court and are sometimes delivered by hand.",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
      { value: "unsure", label: "I'm not sure" },
    ],
  },
  {
    id: "who",
    title: "Who is contacting you about the debt?",
    help: "The \"original creditor\" is the bank or company you borrowed from. A \"collector\" is a different company collecting for them.",
    options: [
      { value: "orig", label: "The bank or company I borrowed from" },
      { value: "coll", label: "A collection agency or debt buyer" },
      { value: "both", label: "Both" },
      { value: "none", label: "Nobody right now" },
    ],
  },
  {
    id: "income",
    title: "Where does your income come from?",
    help: "Pick the closest answer.",
    options: [
      { value: "prot", label: "Only Social Security, SSI, VA benefits or a pension" },
      { value: "mixed", label: "Also a job, rental income or other money" },
    ],
  },
  {
    id: "assets",
    title: "Do you have money or property beyond the basics?",
    help: "Basics means your home, one car, retirement accounts, and about two months of benefits in the bank.",
    options: [
      { value: "no", label: "No, just the basics" },
      { value: "yes", label: "Yes, I have more savings or property" },
    ],
  },
  {
    id: "surplus",
    title: "After rent, food, medicine and bills, how much is left each month?",
    options: [
      { value: "none", label: "Nothing, or I'm already short" },
      { value: "small", label: "A little (under $200)" },
      { value: "more", label: "$200 or more" },
    ],
  },
  {
    id: "lump",
    title: "Could you get a lump sum to settle a debt?",
    help: "For example, savings you choose to use, or help from family.",
    options: [
      { value: "yes", label: "Yes" },
      { value: "no", label: "No" },
    ],
  },
  {
    id: "types",
    title: "What kinds of debt do you have?",
    help: "Pick all that apply.",
    multi: true,
    options: [
      { value: "cards", label: "Credit cards" },
      { value: "medical", label: "Medical bills" },
      { value: "loans", label: "Personal or payday loans" },
      { value: "student", label: "Federal student loans" },
      { value: "tax", label: "Taxes owed to the IRS" },
    ],
  },
  {
    id: "last",
    title: "When did you last make a payment on most of these debts?",
    options: [
      { value: "recent", label: "Within the last year" },
      { value: "mid", label: "1 to 3 years ago" },
      { value: "old", label: "More than 3 years ago" },
      { value: "unsure", label: "I'm not sure" },
    ],
  },
];

export interface PlanCard {
  key: string;
  tag?: string;
  title: string;
  body: string;
  bullets: string[];
  letters: LetterKey[];
  links?: { href: string; label: string }[];
}

export interface FinderPlan {
  urgent: "sued" | "check" | null;
  judgmentProof: boolean;
  primary: "judgment-proof" | "dmp" | "settle" | "legal-aid";
  cards: PlanCard[];
}

export function isFinderComplete(a: FinderAnswers): boolean {
  return FINDER_QUESTIONS.every((q) =>
    q.multi ? true : typeof a[q.id] === "string" && a[q.id] !== "",
  );
}

export function buildFinderPlan(a: FinderAnswers): FinderPlan {
  const types = a.types ?? [];
  const judgmentProof = a.income === "prot" && a.assets === "no";
  const collector = a.who === "coll" || a.who === "both";
  const creditor = a.who === "orig" || a.who === "both";
  const cards: PlanCard[] = [];
  let primary: FinderPlan["primary"];

  if (judgmentProof) {
    primary = "judgment-proof";
    cards.push({
      key: "jp",
      tag: "Best fit for you",
      title: "Use the protection the law already gives you",
      body: "Your income is the kind ordinary collectors usually cannot take, and you have no extra property they could reach. Many people in this situation choose to pay rent, food and medicine first and stop paying credit cards and other unsecured debts.",
      bullets: [
        "Send a judgment-proof letter explaining that your income is protected.",
        "Ask debt collectors in writing to stop contacting you.",
        "Keep your benefits in a bank account by direct deposit, with no other money mixed in.",
        "If you are ever sued, still answer the court papers on time.",
      ],
      letters: ["judgment-proof", "stop-contact"],
      links: [{ href: "/financial-tools/am-i-protected", label: "Check what is protected" }],
    });
  } else if (a.surplus !== "none" && a.lump !== "yes") {
    primary = "dmp";
    cards.push({
      key: "dmp",
      tag: "Best fit for you",
      title: "A nonprofit debt management plan",
      body: "You have some money left each month. A nonprofit credit counseling agency can often get your interest rates lowered and combine your payments into one monthly payment, usually paid off in three to five years.",
      bullets: [
        "Choose an agency that is a member of the National Foundation for Credit Counseling (NFCC).",
        "Ask about every fee before you sign. Fees should be small.",
        "Never pay a large upfront fee to anyone who promises to settle your debt.",
      ],
      letters: [],
      links: [{ href: "https://www.nfcc.org", label: "Find an NFCC agency" }],
    });
  } else if (a.lump === "yes") {
    primary = "settle";
    cards.push({
      key: "settle",
      tag: "Best fit for you",
      title: "Settle debts for less, carefully",
      body: "Collectors and debt buyers often accept less than the full balance for a one-time payment, especially on older debts.",
      bullets: [
        "First send a validation letter and wait for proof that you owe the debt.",
        "Make your offer in writing, and get the agreement in writing before you pay.",
        "Never give a collector ongoing access to your bank account.",
        "Forgiven debt can count as income for taxes, but usually not if you owe more than you own (IRS Form 982). Ask a free tax helper.",
      ],
      letters: ["debt-validation", "settlement-offer"],
    });
  } else {
    primary = "legal-aid";
    cards.push({
      key: "legal",
      tag: "Best fit for you",
      title: "Talk to free legal aid before you decide",
      body: "You have savings or property beyond the basics but little money left each month. A lawyer can tell you which of your things are protected in your state and which options make sense. Many legal aid offices help older adults for free.",
      bullets: [
        "Find free legal aid near you at LawHelp.org.",
        "Do not move money or property to family, a trust or a company. Courts can undo this, and it can hurt Medicaid eligibility later.",
      ],
      letters: ["debt-validation"],
      links: [
        { href: "https://www.lawhelp.org", label: "Find legal aid" },
        { href: "/financial-tools/am-i-protected", label: "Check what is protected" },
      ],
    });
  }

  if (a.lump === "yes" && judgmentProof) {
    cards.push({
      key: "jp-settle",
      title: "You may not need to pay at all",
      body: "Because your income is protected, settling is a choice, not a must. Only use savings you are comfortable spending.",
      bullets: [],
      letters: [],
    });
  }

  if (collector) {
    cards.push({
      key: "collector",
      title: "Make the collector prove it, then stop the calls",
      body: "Collection agencies and debt buyers must follow the federal Fair Debt Collection Practices Act.",
      bullets: [
        "Send a validation letter within 30 days of their first letter. They must pause collecting until they answer.",
        "You can tell them in writing to stop all contact, or to contact you only by mail.",
        "Collectors generally cannot call you more than 7 times in 7 days about one debt. Write down every call.",
      ],
      letters: ["debt-validation", "stop-contact"],
      links: [
        { href: "/financial-tools/collector-tracker", label: "Log calls in the Collector Tracker" },
        { href: "/financial-tools/multi-letter-builder", label: "Write to several collectors at once" },
      ],
    });
  }

  if (creditor) {
    cards.push({
      key: "creditor",
      title: "Ask your bank or card company for a hardship plan",
      body: "Before a debt goes to collections, many lenders offer lower interest or smaller payments if you explain your situation.",
      bullets: [
        "Call and ask for the hardship or financial assistance department.",
        "To stop automated calls and texts, reply STOP to texts or use the opt-out the caller gives you, and also send a letter.",
      ],
      letters: ["hardship", "stop-robocalls"],
    });
  }

  if (a.last === "old" || a.last === "unsure") {
    cards.push({
      key: "sol",
      title: "Check whether your debt is too old to sue on",
      body: "Every state limits how long a creditor can sue over a debt, often three to six years. Collectors are not allowed to sue, or threaten to sue, on debts past that limit.",
      bullets: [
        "Do not pay even a small amount, or agree in writing that you owe it, until you check. In some states this can restart the clock.",
        "Ask free legal aid for your state's time limit.",
      ],
      letters: [],
    });
  }

  if (types.includes("medical")) {
    cards.push({
      key: "medical",
      title: "Ask the hospital for financial assistance",
      body: "Nonprofit hospitals must have a financial assistance (charity care) policy. Bills for people with low income are often lowered or forgiven, sometimes even after the bill went to collections.",
      bullets: [
        "Ask the hospital billing office for a financial assistance application.",
        "Ask for an itemized bill and check it for errors, including Medicare billing mistakes.",
      ],
      letters: [],
    });
  }

  if (types.includes("student")) {
    cards.push({
      key: "student",
      title: "Federal student loans work differently",
      body: "The government can take part of your Social Security for defaulted federal student loans without going to court.",
      bullets: [
        "Call your loan servicer and ask about income-driven repayment.",
        "If you have a disability, ask about Total and Permanent Disability discharge.",
      ],
      letters: [],
    });
  }

  if (types.includes("tax")) {
    cards.push({
      key: "tax",
      title: "IRS debt has its own options",
      body: "The IRS can collect in ways other creditors cannot, but it also has relief programs.",
      bullets: [
        "Ask the IRS about a payment plan, or \"currently not collectible\" status if you cannot cover basic living costs.",
        "Free help: the Taxpayer Advocate Service or a Low Income Taxpayer Clinic.",
      ],
      letters: [],
      links: [{ href: "/irs-debt-relief", label: "IRS debt relief guide" }],
    });
  }

  cards.push({
    key: "benefits",
    title: "Bring in more money each month",
    body: "Many older adults qualify for help they never claimed, such as food benefits (SNAP), help with Medicare premiums and prescription costs, and help with heating bills.",
    bullets: ["Do a free benefits screening from the National Council on Aging."],
    letters: [],
    links: [{ href: "https://www.benefitscheckup.org", label: "BenefitsCheckUp.org" }],
  });

  const urgent: FinderPlan["urgent"] = a.papers === "yes" ? "sued" : a.papers === "unsure" ? "check" : null;
  return { urgent, judgmentProof, primary, cards };
}

// ─── Tool 2: Am I Protected? ────────────────────────────────────────────────

/** Federal bankruptcy dollar amounts, April 1, 2025 – March 31, 2028. */
export const FED = {
  iraCap: 1_711_975,
  homestead: 31_575,
  vehicle: 5_025,
};

/** States with very strong homestead protection (unlimited value, acreage limits). */
export const STRONG_HOMESTEAD = ["FL", "TX", "IA", "KS", "OK", "SD"];
/** States that generally bar wage garnishment for ordinary consumer debt. */
export const NO_WAGE_GARNISHMENT = ["TX", "PA", "NC", "SC"];

export type IncomeKey = "ss" | "va" | "fed" | "pension" | "wages" | "other";

export const INCOME_OPTIONS: { value: IncomeKey; label: string }[] = [
  { value: "ss", label: "Social Security or SSI" },
  { value: "va", label: "VA benefits" },
  { value: "fed", label: "Federal or railroad retirement" },
  { value: "pension", label: "Private employer pension" },
  { value: "wages", label: "Wages from a job" },
  { value: "other", label: "Rental or other income" },
];

export interface ProtectionInputs {
  state: string;
  stateName: string;
  income: IncomeKey[];
  directDeposit: boolean;
  mixed: boolean;
  ownsHome: boolean;
  homeEquity: number;
  tenancyByEntirety: boolean;
  plan401k: number;
  ira: number;
  car: number;
  cash: number;
  otherProperty: boolean;
}

export type Status = "protected" | "check" | "risk";

export interface ProtectionItem {
  status: Status;
  title: string;
  detail: string;
}

export interface ProtectionResult {
  items: ProtectionItem[];
  counts: Record<Status, number>;
  maybeJudgmentProof: boolean;
}

const usd = (n: number) => "$" + Math.round(n).toLocaleString("en-US");

export function checkProtection(i: ProtectionInputs): ProtectionResult {
  const items: ProtectionItem[] = [];
  const add = (status: Status, title: string, detail: string) => items.push({ status, title, detail });
  const where = i.stateName || "your state";
  const fedBenefits = i.income.some((x) => x === "ss" || x === "va" || x === "fed");

  if (fedBenefits) {
    if (i.directDeposit && !i.mixed) {
      add("protected", "Social Security, VA and federal benefits", "Protected from ordinary debt collectors. If a collector gets a court order against your bank account, the bank must automatically leave you up to two months of direct-deposited benefits.");
    } else {
      add(
        "check",
        "Social Security, VA and federal benefits",
        [
          "Still protected by law, but harder to prove.",
          !i.directDeposit && "Switch to direct deposit so your bank protects two months of benefits automatically.",
          i.mixed && "Keep benefits in a separate account with no other money mixed in.",
        ].filter(Boolean).join(" "),
      );
    }
  }

  if (i.income.includes("pension")) {
    add("check", "Private pension payments", `Protected while the money is in the plan. Once it is paid into your bank account, protection depends on ${where} law. Keep it separate from other money.`);
  }

  if (i.income.includes("wages")) {
    const safe = NO_WAGE_GARNISHMENT.includes(i.state);
    add(
      safe ? "protected" : "risk",
      "Wages from a job",
      safe
        ? `${where} generally does not allow wage garnishment for ordinary consumer debts like credit cards.`
        : "After a court judgment, most states let a creditor take part of your paycheck: up to 25% of take-home pay under federal law, and less in some states.",
    );
  }

  if (i.income.includes("other")) {
    add("risk", "Rental or other income", "Usually not protected once a creditor has a court judgment.");
  }

  if (i.plan401k > 0) {
    add("protected", `401(k), 403(b) or pension plan (${usd(i.plan401k)})`, "Employer retirement plans are protected from creditors, with no dollar limit. Don't cash them out to pay credit cards: once withdrawn, the money loses that protection and may be taxed.");
  }

  if (i.ira > 0) {
    const under = i.ira <= FED.iraCap;
    add(
      under ? "protected" : "check",
      `IRA or Roth IRA (${usd(i.ira)})`,
      under
        ? `Protected in bankruptcy up to ${usd(FED.iraCap)}, and most states also protect IRAs from collectors. Don't cash it out to pay debts.`
        : `Protected up to ${usd(FED.iraCap)} in bankruptcy. Amounts above that may be at risk. Ask an attorney.`,
    );
  }

  if (i.ownsHome) {
    if (STRONG_HOMESTEAD.includes(i.state)) {
      add("protected", `Your home (${usd(i.homeEquity)} equity)`, `${where} has one of the strongest home protections in the country. Your main home is generally safe from credit card and medical creditors, within acreage limits.`);
    } else {
      const small = i.homeEquity <= FED.homestead;
      add(
        small ? "protected" : "check",
        `Your home (${usd(i.homeEquity)} equity)`,
        (small
          ? "With this little equity, your home is likely protected in most states. "
          : "Partly protected. Every state protects some home equity, but the amount differs a lot. ") +
          `Check the exact amount for ${where} with free legal aid. Putting your home in an LLC or trust can lose this protection.`,
      );
    }
    if (i.tenancyByEntirety) {
      add("check", "Home owned with your spouse", `In some states, a home owned by a married couple together cannot be taken for a debt that only one spouse owes. Ask legal aid whether ${where} allows this.`);
    }
  }

  if (i.car > 0) {
    const small = i.car <= FED.vehicle;
    add(
      small ? "protected" : "check",
      `Your car (${usd(i.car)} after any loan)`,
      small
        ? "Likely protected. Most states protect one car up to a set value."
        : "Partly protected. States protect a car up to a set value, often a few thousand dollars. If you have a car loan, keep paying it or the lender can take the car.",
    );
  }

  if (i.cash > 0) {
    add("risk", `Other savings or cash (${usd(i.cash)})`, "Money beyond your protected benefits can usually be taken after a court judgment. Some states protect a small amount. Don't move it to family to hide it.");
  }

  if (i.otherProperty) {
    add("risk", "Other property or investments", "Usually not protected after a judgment. Talk to free legal aid before deciding anything.");
  }

  const counts: Record<Status, number> = { protected: 0, check: 0, risk: 0 };
  for (const it of items) counts[it.status]++;
  const onlyProtectedIncome = i.income.length > 0 && i.income.every((x) => x === "ss" || x === "va" || x === "fed");
  return { items, counts, maybeJudgmentProof: counts.risk === 0 && onlyProtectedIncome };
}
