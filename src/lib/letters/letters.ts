// src/lib/letters/letters.ts
//
// Letter Generator — templates and builders (Dec 2026).
//
// Six consumer letters, written in plain English and modeled on the
// structure of the CFPB's public sample letters for debt collection. Each
// definition is pure data plus a `build()` function that turns the
// visitor's answers into letter text. Nothing here stores or transmits
// anything: the generator runs entirely in the visitor's browser.
//
// Legal-content rules (see project principles): educational framing, no
// promised outcomes, no "must remove" / "cannot sue" style absolutes, and
// a visible prompt to seek a licensed attorney or legal aid for lawsuits,
// garnishment, or debts that may be past the statute of limitations.
// Wording is a structural best effort and has NOT been reviewed by
// licensed U.S. counsel.

export type FieldType = "text" | "textarea" | "money" | "date" | "select" | "checks";

export interface LetterField {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: { value: string; label: string }[];
  /** Only show this field when another field has a given value. */
  showIf?: { key: string; value: string };
  /** Default for checkbox groups / selects. */
  defaultValue?: string | string[];
}

export type LetterValues = Record<string, string | string[] | undefined>;

export interface LetterDef {
  slug: string;
  name: string;
  /** Who the letter goes to, for the recipient field labels. */
  recipientLabel: string;
  metaTitle: string;
  metaDescription: string;
  summary: string;
  intro: string;
  whenToUse: string[];
  beforeYouSend: string[];
  fields: LetterField[];
  faqs: { q: string; a: string }[];
  build: (v: LetterValues) => string;
}

// ─── Shared fields ──────────────────────────────────────────────────────────

export const SENDER_FIELDS: LetterField[] = [
  { key: "fullName", label: "Your full name", type: "text", required: true, placeholder: "e.g. Jordan Smith" },
  { key: "street", label: "Your street address", type: "text", required: true, placeholder: "e.g. 123 Main St, Apt 4" },
  { key: "cityStateZip", label: "City, state, ZIP", type: "text", required: true, placeholder: "e.g. Dallas, TX 75201" },
  { key: "email", label: "Email (optional)", type: "text", placeholder: "Leave blank to keep it off the letter" },
];

export function recipientFields(label: string): LetterField[] {
  return [
    { key: "recipientName", label: `${label} name`, type: "text", required: true, placeholder: "As shown on their letter or statement" },
    { key: "recipientAddress", label: `${label} mailing address`, type: "textarea", required: true, placeholder: "Street\nCity, State ZIP" },
    { key: "accountRef", label: "Account or reference number", type: "text", required: true, placeholder: "From their letter or your statement", help: "Use the number they use, so they can match your letter to the account." },
  ];
}

// ─── Formatting helpers ─────────────────────────────────────────────────────

const str = (v: LetterValues, k: string) => {
  const x = v[k];
  return typeof x === "string" ? x.trim() : "";
};
const list = (v: LetterValues, k: string): string[] => {
  const x = v[k];
  return Array.isArray(x) ? x : [];
};

export function formatMoney(raw: string): string {
  const n = Number(String(raw).replace(/[^0-9.]/g, ""));
  if (!Number.isFinite(n) || n <= 0) return "";
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: n % 1 ? 2 : 0 });
}

export function formatDate(iso: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return "";
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Placeholder shown in the preview for a required field still blank. */
export const blank = (label: string) => `[${label}]`;

function header(v: LetterValues, letterDate: string): string {
  const lines = [
    str(v, "fullName") || blank("Your full name"),
    str(v, "street") || blank("Your street address"),
    str(v, "cityStateZip") || blank("City, state, ZIP"),
  ];
  if (str(v, "email")) lines.push(str(v, "email"));
  lines.push("", letterDate || blank("Date"), "");
  lines.push(str(v, "recipientName") || blank("Recipient name"));
  lines.push(str(v, "recipientAddress") || blank("Recipient mailing address"));
  lines.push("", `Re: Account/reference number ${str(v, "accountRef") || blank("Account number")}`, "");
  return lines.join("\n");
}

function signOff(v: LetterValues): string {
  return ["", "Sincerely,", "", "", str(v, "fullName") || blank("Your full name")].join("\n");
}

function paragraphs(...p: (string | false | null | undefined)[]): string {
  return p.filter(Boolean).join("\n\n");
}

const today = () => {
  const d = new Date();
  return formatDate(d.toISOString().slice(0, 10));
};

// ─── Letter 1: Debt validation ──────────────────────────────────────────────

const debtValidation: LetterDef = {
  slug: "debt-validation",
  name: "Debt Validation Letter",
  recipientLabel: "Debt collector",
  metaTitle: "Free Debt Validation Letter Generator | WeHelpFinance",
  metaDescription:
    "Create a free debt validation letter in minutes. Ask a debt collector to verify a debt in writing. Edit, print, or save as PDF — nothing is stored.",
  summary: "Ask a debt collector to verify a debt in writing before you decide how to respond.",
  intro:
    "If a debt collector contacts you about a debt you don't recognize, or the amount looks wrong, you can ask them to verify it in writing. Under the federal Fair Debt Collection Practices Act, if you dispute the debt in writing within the validation period — generally 30 days after you receive the collector's validation notice — the collector must pause collection of the disputed debt until it sends you verification.",
  whenToUse: [
    "A collector contacted you about a debt you don't recognize.",
    "The amount, creditor, or dates look wrong to you.",
    "You want the details in writing before deciding what to do.",
  ],
  beforeYouSend: [
    "Send it within 30 days of receiving the collector's validation notice if you can. A later request can still be useful, but the automatic pause on collection applies to disputes made within that window.",
    "Keep a copy. Certified mail with return receipt is not required by law, but it gives you proof of when they received it.",
    "Don't include your Social Security number, bank details, or a payment.",
    "If you have been sued, respond to the court papers by the deadline — a letter does not replace a court response.",
  ],
  fields: [
    { key: "noticeDate", label: "Date of the collector's notice (optional)", type: "date", help: "The date on their first letter, if you have one." },
    { key: "amountClaimed", label: "Amount they say you owe (optional)", type: "money", placeholder: "e.g. 2,450" },
    { key: "originalCreditor", label: "Original creditor, if they named one (optional)", type: "text", placeholder: "e.g. the store or card issuer" },
    {
      key: "options",
      label: "Also include",
      type: "checks",
      defaultValue: ["disputed", "writing"],
      options: [
        { value: "disputed", label: "Ask them to report the debt as disputed if they report it to credit bureaus" },
        { value: "writing", label: "Ask them to contact me only in writing" },
      ],
    },
  ],
  faqs: [
    {
      q: "What does a debt validation letter do?",
      a: "It disputes the debt and asks the collector to verify it in writing. If you send it within the validation period (generally 30 days after you receive their validation notice), the collector must pause collection of the disputed debt until it mails you verification. It does not erase the debt.",
    },
    {
      q: "What if I miss the 30-day window?",
      a: "You can still ask for information. The collector is not required to pause collection for a late request, but many respond, and a written record of your dispute can still help. If you are sued, respond to the court papers by the deadline.",
    },
    {
      q: "Does sending this letter admit that I owe the debt?",
      a: "The letter is written as a request for information and a dispute, and says it is not an acknowledgment of the debt. In some states, a written acknowledgment or a payment on an old debt can affect the statute of limitations, so avoid promising payment in this letter.",
    },
    {
      q: "Is this legal advice?",
      a: "No. This is an educational template based on the structure of CFPB sample letters. WeHelpFinance is not a law firm. For a lawsuit, wage garnishment, or a debt that may be past the statute of limitations, consider a licensed attorney in your state or a legal aid office.",
    },
  ],
  build: (v) => {
    const notice = formatDate(str(v, "noticeDate"));
    const amount = formatMoney(str(v, "amountClaimed"));
    const orig = str(v, "originalCreditor");
    const opts = list(v, "options");
    return paragraphs(
      header(v, today()),
      "To whom it may concern:",
      `I am writing in response to your ${notice ? `notice dated ${notice}` : "recent contact"} about a debt you say I owe${amount ? ` in the amount of ${amount}` : ""}${orig ? `, which you say originated with ${orig}` : ""}. I dispute this debt and request that you verify it.`,
      [
        "Please send me the following information in writing:",
        "1. The name of the creditor to whom the debt is currently owed, and the name of the original creditor if different.",
        "2. The amount of the debt, with an itemization of the interest, fees, payments, and credits since the itemization date.",
        "3. The account number used by the original creditor.",
        "4. A copy of any document showing that I agreed to pay this debt, if you have one.",
        "5. Your license to collect debts in my state, if my state requires one.",
      ].join("\n"),
      "Until you provide this verification, please stop collection of this debt.",
      opts.includes("disputed") &&
        "If you report this debt to any credit reporting agency, please report it as disputed by me.",
      opts.includes("writing") &&
        "Please contact me only in writing, at the address above, about this debt.",
      "This letter is a dispute and a request for information under the Fair Debt Collection Practices Act (15 U.S.C. § 1692g). It is not an acknowledgment that I owe this debt.",
    ) + "\n" + signOff(v);
  },
};

// ─── Letter 2: Collection dispute ───────────────────────────────────────────

const DISPUTE_REASONS = [
  { value: "not-mine", label: "This debt is not mine" },
  { value: "wrong-amount", label: "The amount is wrong" },
  { value: "paid", label: "I already paid or settled it" },
  { value: "identity-theft", label: "It may be the result of identity theft" },
];

const collectionDispute: LetterDef = {
  slug: "collection-dispute",
  name: "Collection Dispute Letter",
  recipientLabel: "Debt collector",
  metaTitle: "Free Collection Dispute Letter Generator | WeHelpFinance",
  metaDescription:
    "Dispute a collection you don't recognize, a wrong amount, or a debt you already paid. Build a free letter, edit it, and print or save it as a PDF.",
  summary: "Dispute a debt you don't recognize, a wrong amount, or a debt you already paid.",
  intro:
    "When you believe a collection is wrong — it isn't yours, the amount is off, or you already paid it — putting your dispute in writing creates a record and asks the collector to back up its claim. If you dispute within the validation period, the collector must pause collection of the disputed debt until it sends you verification.",
  whenToUse: [
    "The collector has the wrong person or the wrong account.",
    "The balance includes amounts you don't think you owe.",
    "You already paid or settled the debt and have proof.",
    "You think the account was opened through identity theft.",
  ],
  beforeYouSend: [
    "Attach copies — never originals — of anything that supports your dispute, like payment receipts or a settlement letter.",
    "For identity theft, you can create an identity theft report at IdentityTheft.gov (run by the FTC) and include a copy.",
    "To dispute what appears on your credit report, you can also dispute directly with the credit bureaus.",
    "Keep a copy and proof of mailing.",
  ],
  fields: [
    { key: "reasons", label: "Why are you disputing?", type: "checks", required: true, options: DISPUTE_REASONS },
    { key: "amountClaimed", label: "Amount they say you owe (optional)", type: "money", placeholder: "e.g. 1,280" },
    { key: "paidDetails", label: "Payment details", type: "textarea", placeholder: "e.g. Paid $900 on March 3, 2026 by check #1042 under a settlement dated Feb 20, 2026", showIf: { key: "reasons", value: "paid" } },
    { key: "details", label: "Anything else to explain (optional)", type: "textarea", placeholder: "Short and factual. Leave blank if not needed." },
    {
      key: "options",
      label: "Also include",
      type: "checks",
      defaultValue: ["disputed"],
      options: [
        { value: "disputed", label: "Ask them to report the debt as disputed if they report it to credit bureaus" },
        { value: "enclosed", label: "Say that I have enclosed supporting documents" },
      ],
    },
  ],
  faqs: [
    {
      q: "How is a dispute letter different from a validation letter?",
      a: "A validation letter mainly asks for information. A dispute letter says why you believe the debt is wrong — not yours, the wrong amount, already paid, or identity theft. Both dispute the debt, and both trigger a pause in collection if sent within the validation period.",
    },
    {
      q: "Will the collection be removed from my credit report?",
      a: "Not automatically. A collector that reports to the credit bureaus has to report the debt as disputed once it knows you dispute it. Accurate information can stay on your report. You can dispute inaccurate items directly with Equifax, Experian, and TransUnion.",
    },
    {
      q: "Should I send proof?",
      a: "Yes, if you have it — copies of receipts, bank statements, settlement letters, or an identity theft report. Keep the originals.",
    },
  ],
  build: (v) => {
    const reasons = list(v, "reasons");
    const amount = formatMoney(str(v, "amountClaimed"));
    const lines: string[] = [];
    if (reasons.includes("not-mine")) lines.push("I do not believe this debt is mine.");
    if (reasons.includes("wrong-amount")) lines.push(`I do not believe the amount you are claiming${amount ? ` (${amount})` : ""} is correct.`);
    if (reasons.includes("paid")) {
      const pd = str(v, "paidDetails");
      lines.push(`I believe this debt has already been paid or settled.${pd ? ` ${pd.replace(/\s+$/, "")}${/[.!?]$/.test(pd) ? "" : "."}` : ""}`);
    }
    if (reasons.includes("identity-theft")) lines.push("I believe this account may be the result of identity theft.");
    const opts = list(v, "options");
    const details = str(v, "details");
    return paragraphs(
      header(v, today()),
      "To whom it may concern:",
      `I am writing to dispute the debt you are attempting to collect on the account referenced above${amount && !reasons.includes("wrong-amount") ? `, in the amount of ${amount}` : ""}.`,
      lines.length ? lines.join(" ") : blank("Reason for your dispute"),
      details,
      "Please stop collection of this debt until you provide me with written verification, including the name of the original creditor, an itemization of the amount you say I owe, and any documents showing that I am responsible for this debt.",
      opts.includes("disputed") &&
        "If you report this debt to any credit reporting agency, please report it as disputed by me.",
      opts.includes("enclosed") && "I have enclosed copies of documents that support my dispute.",
      "This letter is not an acknowledgment that I owe this debt.",
    ) + "\n" + signOff(v);
  },
};

// ─── Letter 3: Creditor hardship ────────────────────────────────────────────

const HARDSHIP_REASONS = [
  { value: "job", label: "Job loss or reduced income" },
  { value: "medical", label: "Medical bills or illness" },
  { value: "family", label: "Divorce, separation, or a death in the family" },
  { value: "other", label: "Another unexpected expense" },
];
const HARDSHIP_REQUESTS = [
  { value: "lower-payment", label: "A lower monthly payment" },
  { value: "lower-rate", label: "A lower interest rate" },
  { value: "waive-fees", label: "Waived late fees" },
  { value: "pause", label: "A temporary pause or reduced payments" },
  { value: "program", label: "Enrollment in a hardship program" },
];

const hardship: LetterDef = {
  slug: "hardship",
  name: "Creditor Hardship Letter",
  recipientLabel: "Creditor",
  metaTitle: "Free Hardship Letter Generator for Creditors | WeHelpFinance",
  metaDescription:
    "Explain a temporary hardship and ask your credit card company or lender for lower payments, a lower rate, or a hardship program. Free and private.",
  summary: "Explain a temporary hardship and ask your creditor for modified terms.",
  intro:
    "Many credit card companies and lenders have hardship options — lower payments, reduced interest, waived fees, or a short pause — but they usually won't offer them unless you ask. A short, factual hardship letter explains what happened and what you can afford, and asks what options are available.",
  whenToUse: [
    "You are still current or only recently behind, and want to stay on track.",
    "A job loss, medical bills, or a family change has cut your budget.",
    "You know roughly what monthly payment you can afford.",
  ],
  beforeYouSend: [
    "Call the creditor too — many hardship programs are set up by phone. Use the letter to put your request in writing.",
    "Only propose a payment you can keep making.",
    "Ask for any new terms in writing before you change what you pay.",
    "Hardship programs can close the card or be noted on your account. Ask how the program affects your credit report.",
  ],
  fields: [
    { key: "reason", label: "What caused the hardship?", type: "select", required: true, options: HARDSHIP_REASONS },
    { key: "explanation", label: "Briefly explain what happened", type: "textarea", required: true, placeholder: "e.g. I was laid off on October 15 and am receiving unemployment benefits while I look for work." },
    { key: "requests", label: "What are you asking for?", type: "checks", required: true, options: HARDSHIP_REQUESTS },
    { key: "affordable", label: "Monthly payment you can afford (optional)", type: "money", placeholder: "e.g. 150" },
    { key: "startDate", label: "Starting from (optional)", type: "date" },
  ],
  faqs: [
    {
      q: "Who should I send a hardship letter to?",
      a: "Your original creditor — the bank, card issuer, or lender you owe — usually its customer service or hardship department. If your account has already been sold or placed with a collector, a settlement offer letter may fit better.",
    },
    {
      q: "Will a hardship program hurt my credit?",
      a: "It depends on the creditor and the program. Some report the account as current under a modified plan; some close the card. Ask the creditor how the program will be reported before you agree.",
    },
    {
      q: "What if they say no?",
      a: "Ask whether another option is available, or call back and ask for the hardship department. A nonprofit credit counseling agency can also tell you whether a debt management plan could help.",
    },
  ],
  build: (v) => {
    const reasonLabel = HARDSHIP_REASONS.find((r) => r.value === str(v, "reason"))?.label;
    const reqs = list(v, "requests")
      .map((r) => HARDSHIP_REQUESTS.find((x) => x.value === r)?.label.toLowerCase())
      .filter(Boolean) as string[];
    const affordable = formatMoney(str(v, "affordable"));
    const start = formatDate(str(v, "startDate"));
    const reqText =
      reqs.length === 0
        ? blank("What you are asking for")
        : reqs.length === 1
          ? reqs[0]
          : `${reqs.slice(0, -1).join(", ")}, or ${reqs[reqs.length - 1]}`;
    return paragraphs(
      header(v, today()),
      "Dear Customer Service / Hardship Department:",
      `I am writing to ask for help with the account referenced above. I am experiencing a financial hardship${reasonLabel ? ` due to ${reasonLabel.toLowerCase()}` : ""}. ${str(v, "explanation") || blank("Brief explanation of what happened")}`,
      "Because of this, I am finding it difficult to keep up with my current payments, and I would like to work with you before my account falls further behind.",
      `I would like to ask whether you can offer ${reqText}.`,
      affordable &&
        `Based on my current budget, I can afford to pay ${affordable} per month${start ? ` starting ${start}` : ""}.`,
      "Please let me know what hardship options are available for my account and how each would be reported to the credit reporting agencies. I would appreciate receiving any new terms in writing before I change my payments.",
      "Thank you for considering my request.",
    ) + "\n" + signOff(v);
  },
};

// ─── Letter 4: Settlement offer ─────────────────────────────────────────────

const settlementOffer: LetterDef = {
  slug: "settlement-offer",
  name: "Debt Settlement Offer Letter",
  recipientLabel: "Creditor or collector",
  metaTitle: "Free Debt Settlement Offer Letter Generator | WeHelpFinance",
  metaDescription:
    "Make a written offer to settle a debt for less than the full balance. Ask for the agreement in writing before you pay. Free, private, editable.",
  summary: "Put a lump-sum or payment-plan settlement offer in writing.",
  intro:
    "A settlement offer proposes paying less than the full balance to resolve a debt. Creditors and collectors are not required to accept, but a clear written offer — with a request for a written agreement before you pay — protects you if they do.",
  whenToUse: [
    "The account is behind, charged off, or with a collector.",
    "You can pay a lump sum or a short series of payments.",
    "You want the terms on paper before any money changes hands.",
  ],
  beforeYouSend: [
    "If the debt may be past your state's statute of limitations, talk to a legal aid office or attorney first. In some states, a payment or a written acknowledgment can restart the clock.",
    "Never pay until you have a signed, written agreement that states the amount and that it resolves the account.",
    "Forgiven debt of $600 or more may be reported to the IRS on Form 1099-C and may be taxable, depending on your situation.",
    "Pay in a traceable way, like a cashier's check or a one-time payment you control — avoid giving ongoing access to your bank account.",
  ],
  fields: [
    { key: "balance", label: "Balance they say you owe", type: "money", required: true, placeholder: "e.g. 6,200" },
    { key: "offer", label: "Amount you are offering", type: "money", required: true, placeholder: "e.g. 2,500" },
    {
      key: "payType",
      label: "How you'd pay",
      type: "select",
      required: true,
      defaultValue: "lump",
      options: [
        { value: "lump", label: "One lump-sum payment" },
        { value: "plan", label: "A series of monthly payments" },
      ],
    },
    { key: "payBy", label: "Pay by (lump sum)", type: "date", showIf: { key: "payType", value: "lump" } },
    { key: "months", label: "Number of monthly payments", type: "text", placeholder: "e.g. 6", showIf: { key: "payType", value: "plan" } },
    { key: "deadline", label: "Ask for a reply by (optional)", type: "date" },
  ],
  faqs: [
    {
      q: "How much should I offer?",
      a: "There is no standard amount. Results vary widely by creditor, the age of the debt, and whether it has been sold. Offer what you can actually pay, and expect a counteroffer.",
    },
    {
      q: "Does this letter admit that I owe the debt?",
      a: "The letter says the offer is not an admission that you owe the amount claimed. Still, in some states a payment or written acknowledgment on an old debt can restart the statute of limitations — check before you send it if the debt is old.",
    },
    {
      q: "How will a settled debt show on my credit report?",
      a: "Usually as \"settled\" or \"paid for less than the full balance.\" That is still a negative mark, though many lenders and newer credit scoring models view a resolved account more favorably than an unpaid one. The letter asks them to state in writing how they will report it.",
    },
  ],
  build: (v) => {
    const bal = formatMoney(str(v, "balance"));
    const offer = formatMoney(str(v, "offer"));
    const plan = str(v, "payType") === "plan";
    const months = Number(str(v, "months").replace(/[^0-9]/g, "")) || 0;
    const per = plan && months > 0 ? formatMoney(String(Math.ceil((Number(str(v, "offer").replace(/[^0-9.]/g, "")) / months) * 100) / 100)) : "";
    const payBy = formatDate(str(v, "payBy"));
    const deadline = formatDate(str(v, "deadline"));
    const terms = plan
      ? months > 0
        ? `${months} monthly payments of about ${per}`
        : blank("Number of monthly payments")
      : `a single payment${payBy ? ` made by ${payBy}` : ""}`;
    return paragraphs(
      header(v, today()),
      "To whom it may concern:",
      `I am writing about the account referenced above, which your records show has a balance of ${bal || blank("Balance")}. Because of my financial situation, I am not able to pay the full balance.`,
      `I am offering to pay ${offer || blank("Offer amount")}, as ${terms}, to resolve this account in full.`,
      "This offer is not an admission that I owe the amount you claim, and it is not a promise to pay unless you accept it in writing.",
      [
        "If you accept, please send me a written agreement on your letterhead that confirms:",
        "1. The settlement amount and the payment terms above.",
        "2. That once these payments are made, the account will be considered resolved in full and no remaining balance will be collected, sold, or transferred.",
        "3. How the account will be reported to the credit reporting agencies.",
      ].join("\n"),
      "I will make payment only after I receive the signed written agreement.",
      deadline && `Please respond by ${deadline}.`,
    ) + "\n" + signOff(v);
  },
};

// ─── Letter 5: Settlement confirmation ──────────────────────────────────────

const settlementConfirmation: LetterDef = {
  slug: "settlement-confirmation",
  name: "Settlement Confirmation Letter",
  recipientLabel: "Creditor or collector",
  metaTitle: "Free Settlement Confirmation Letter Generator | WeHelpFinance",
  metaDescription:
    "Agreed to a settlement by phone? Confirm the amount, payment dates, and credit reporting in writing before you pay. Free letter generator.",
  summary: "Confirm agreed settlement terms in writing before you pay.",
  intro:
    "Settlements are often agreed by phone, but a phone call leaves no record. This letter restates exactly what you agreed — amount, dates, and that the account will be resolved — and asks the company to confirm it in writing before your first payment.",
  whenToUse: [
    "You agreed to a settlement over the phone.",
    "You haven't received a written agreement yet.",
    "Your first payment is coming up soon.",
  ],
  beforeYouSend: [
    "Write down who you spoke with, the date, and any reference number they gave you.",
    "Don't send payment until you have their written confirmation.",
    "Keep copies of the agreement and every payment receipt until the account shows a $0 balance.",
  ],
  fields: [
    { key: "agreedOn", label: "Date you reached the agreement", type: "date", required: true },
    { key: "repName", label: "Representative's name (optional)", type: "text", placeholder: "e.g. Ms. Lopez" },
    { key: "confirmationNo", label: "Confirmation or reference number (optional)", type: "text" },
    { key: "amount", label: "Total settlement amount", type: "money", required: true, placeholder: "e.g. 2,500" },
    { key: "schedule", label: "Payment schedule", type: "textarea", required: true, placeholder: "e.g. $1,250 on January 5, 2027 and $1,250 on February 5, 2027" },
    { key: "reporting", label: "How they said they'd report it (optional)", type: "text", placeholder: "e.g. \"settled in full\" with a $0 balance" },
  ],
  faqs: [
    {
      q: "Why confirm a settlement in writing?",
      a: "Without a written agreement, it can be hard to prove what was agreed if the account is later sold or the company's records differ. A written confirmation protects you before money changes hands.",
    },
    {
      q: "What if they won't put it in writing?",
      a: "Be cautious about paying. Ask again for written terms on company letterhead. Some states require it — for example, New York requires debt collectors to send written confirmation of a settlement or payment agreement within five business days (23 NYCRR 1.5). If you are working with a debt settlement company or attorney, ask them to get the agreement in writing.",
    },
  ],
  build: (v) => {
    const agreed = formatDate(str(v, "agreedOn"));
    const rep = str(v, "repName");
    const conf = str(v, "confirmationNo");
    const reporting = str(v, "reporting");
    return paragraphs(
      header(v, today()),
      "To whom it may concern:",
      `This letter confirms the settlement agreement we reached on ${agreed || blank("Date of agreement")}${rep ? ` in my conversation with ${rep}` : ""}${conf ? ` (reference number ${conf})` : ""} for the account referenced above.`,
      [
        "My understanding of our agreement is:",
        `1. I will pay a total of ${formatMoney(str(v, "amount")) || blank("Settlement amount")}.`,
        `2. Payment schedule: ${str(v, "schedule") || blank("Payment schedule")}`,
        "3. Once these payments are made, the account will be resolved in full, and no remaining balance will be collected, sold, or transferred.",
        `4. The account will be reported to the credit reporting agencies ${reporting ? `as ${reporting}` : "with a $0 balance"}.`,
      ].join("\n"),
      "Please confirm these terms in writing, on your company letterhead, before my first payment is due. I will send payment after I receive your written confirmation.",
      "If any of these terms do not match your records, please let me know in writing right away.",
    ) + "\n" + signOff(v);
  },
};

// ─── Letter 6: Paid-in-full confirmation ────────────────────────────────────

const paidInFull: LetterDef = {
  slug: "paid-in-full",
  name: "Paid-in-Full Confirmation Letter",
  recipientLabel: "Creditor or collector",
  metaTitle: "Free Paid-in-Full Letter Generator | WeHelpFinance",
  metaDescription:
    "Paid off or settled a debt? Ask for written confirmation of a $0 balance and an updated credit report. Free letter generator — nothing is stored.",
  summary: "Ask for written confirmation that a balance is fully resolved.",
  intro:
    "After you pay off or finish settling a debt, get it confirmed in writing. A paid-in-full letter asks the company to confirm the $0 balance, that nothing more will be collected, and that the credit reporting will be updated — useful if the debt ever resurfaces with another collector.",
  whenToUse: [
    "You made the final payment on a debt or a settlement.",
    "You want proof the account is closed with nothing owed.",
    "Your credit report still shows a balance after you paid.",
  ],
  beforeYouSend: [
    "Send copies of your payment receipts or bank records, not originals.",
    "Keep the company's confirmation permanently — it is your proof if the debt is ever collected again.",
    "If your credit report doesn't update within a couple of months, you can dispute it directly with the credit bureaus.",
  ],
  fields: [
    {
      key: "resolution",
      label: "How the account was resolved",
      type: "select",
      required: true,
      defaultValue: "full",
      options: [
        { value: "full", label: "I paid the full balance" },
        { value: "settled", label: "I completed a settlement" },
      ],
    },
    { key: "settlementDate", label: "Date of the settlement agreement", type: "date", showIf: { key: "resolution", value: "settled" } },
    { key: "finalDate", label: "Date of final payment", type: "date", required: true },
    { key: "amountPaid", label: "Amount of final payment", type: "money", required: true, placeholder: "e.g. 450" },
    { key: "method", label: "How you paid (optional)", type: "text", placeholder: "e.g. cashier's check #2231, online payment confirmation #A7781" },
  ],
  faqs: [
    {
      q: "Do creditors have to send a paid-in-full letter?",
      a: "No federal law requires it, but many will on request, and some states require it — for example, New York requires debt collectors to send written confirmation within 20 business days of receiving a payment that satisfies the debt (23 NYCRR 1.5). Your own payment records are also proof, so keep them.",
    },
    {
      q: "Will this remove the account from my credit report?",
      a: "No. Accurate history, including past late payments, can stay on your report. The letter asks that the account be updated to show the $0 balance and its paid or settled status.",
    },
  ],
  build: (v) => {
    const settled = str(v, "resolution") === "settled";
    const sDate = formatDate(str(v, "settlementDate"));
    const method = str(v, "method");
    return paragraphs(
      header(v, today()),
      "To whom it may concern:",
      `On ${formatDate(str(v, "finalDate")) || blank("Date of final payment")}, I made a final payment of ${formatMoney(str(v, "amountPaid")) || blank("Amount")}${method ? ` (${method})` : ""} on the account referenced above. ${settled ? `This payment completed the settlement we agreed to${sDate ? ` on ${sDate}` : ""}.` : "This payment paid the account in full."}`,
      [
        "Please send me written confirmation that:",
        "1. The account has a $0 balance and nothing further is owed.",
        "2. The account will not be sold, transferred, or placed for further collection.",
        `3. The account information you report to the credit reporting agencies has been updated to show a $0 balance and that it was ${settled ? "settled" : "paid in full"}.`,
      ].join("\n"),
      "I have kept copies of my payment records. Thank you for your prompt confirmation.",
    ) + "\n" + signOff(v);
  },
};

export const LETTERS: LetterDef[] = [
  debtValidation,
  collectionDispute,
  hardship,
  settlementOffer,
  settlementConfirmation,
  paidInFull,
];

export const LETTER_SLUGS = LETTERS.map((l) => l.slug);

export function getLetter(slug: string): LetterDef | undefined {
  return LETTERS.find((l) => l.slug === slug);
}

/** All fields for a letter, in display order. */
export function allFields(def: LetterDef): LetterField[] {
  return [...SENDER_FIELDS, ...recipientFields(def.recipientLabel), ...def.fields];
}

/** Required fields that are visible and still empty. */
export function missingRequired(def: LetterDef, v: LetterValues): LetterField[] {
  return allFields(def).filter((f) => {
    if (!f.required) return false;
    if (f.showIf && !isShown(f, v)) return false;
    const x = v[f.key];
    if (Array.isArray(x)) return x.length === 0;
    if (f.type === "money") return !formatMoney(x ?? "");
    return !(x ?? "").toString().trim();
  });
}

export function isShown(f: LetterField, v: LetterValues): boolean {
  if (!f.showIf) return true;
  const x = v[f.showIf.key];
  return Array.isArray(x) ? x.includes(f.showIf.value) : x === f.showIf.value;
}

export function initialValues(def: LetterDef): LetterValues {
  const out: LetterValues = {};
  for (const f of allFields(def)) if (f.defaultValue !== undefined) out[f.key] = f.defaultValue;
  return out;
}
