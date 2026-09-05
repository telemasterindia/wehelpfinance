// lib/legal/stateDebtLaw.ts
//
// Sprint G.3 — shared, single-source-of-truth legal/regulatory reference
// data for the Florida and Tennessee city guide pages
// (/debt-settlement/miami, /nashville, /memphis, /tampa, /orlando).
//
// WHY THIS FILE EXISTS: state law governs debt settlement regulation, not
// city law. Miami, Tampa, and Orlando are all governed by the same Florida
// statutes; Nashville and Memphis are both governed by the same Tennessee
// statutes. Centralizing the legal facts here (a) avoids five slightly
// different, error-prone restatements of the same law, and (b) makes it
// possible to update one place if a statute changes. Per-city pages still
// present this material in independently-written prose — see
// src/lib/cityGuideData.ts for the city-specific narrative, FAQs, and local
// resources that make each page materially unique.
//
// NOT LEGAL ADVICE. This is compliance-oriented research prepared for
// review by licensed U.S. counsel before any claim here is treated as
// final. Every proposition below is sourced to a primary government source
// where one exists. Research date: September 2026. Currentness must be
// re-verified before reuse if this file is edited later.
//
// ============================================================================
// INTERNAL LEGAL-SOURCE LEDGER (Sprint G.3 requirement — kept as a code
// comment per the sprint brief: "Do not expose the internal ledger unless
// useful for final QA.")
// ============================================================================
//
// FEDERAL
// -------
// 1. Advance-fee restriction on telemarketed debt relief services.
//    Source: FTC, "Debt Relief Services & the Telemarketing Sales Rule: A
//    Guide for Business" — https://www.ftc.gov/business-guidance/resources/debt-relief-services-telemarketing-sales-rule-guide-business
//    Rule: 16 C.F.R. § 310.4(a)(5)(i). Risk level: HIGH if misstated —
//    scoped narrowly to "the exact rule" below; page copy is qualified,
//    not absolute. Checked current: Sept 2026.
// 2. CFPB guidance on debt settlement risks (balance growth while saving,
//    credit-score impact, recommendation to contact your own
//    creditor/bank first for hardship programs).
//    Source: consumerfinance.gov newsroom / consumer-education pages
//    (CFPB debt-settlement report and complaint-snapshot pages).
//    Risk level: MEDIUM. Checked current: Sept 2026.
// 3. Cancellation-of-debt income and the insolvency exclusion.
//    Source: IRS Publication 4681 (2025) — https://www.irs.gov/publications/p4681
//    and IRS Topic No. 431 — https://www.irs.gov/taxtopics/tc431
//    Risk level: HIGH if stated as absolute ("all forgiven debt is
//    taxable" / "never taxable") — page copy is qualified. Checked
//    current: Sept 2026.
//
// FLORIDA (Miami, Tampa, Orlando)
// --------------------------------
// 4. No dedicated Florida debt-settlement license; fee limits and
//    disclosure/reporting/insurance requirements for "debt management
//    services" (defined broadly enough to reach settlement-style
//    programs) under Part IV, Ch. 817, Fla. Stat. (§§ 817.801–817.806).
//    Source: Florida Legislature, official statutes —
//    https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0800-0899/0817/Sections/0817.801.html
//    Risk level: HIGH — do not state Florida "licenses" debt settlement
//    companies; it does not, in the way some other states do. Checked
//    current: Sept 2026.
// 5. Statute of limitations: 5 years for actions on a written contract,
//    4 years for an oral contract/open account. Credit card debt is
//    typically treated as a written contract. Fla. Stat. § 95.11(2)(b)
//    and § 95.11(3)(k).
//    Source: Florida Senate, official statutes — https://www.flsenate.gov/Laws/Statutes/2025/0095.11
//    Risk level: HIGH — page must not tell a reader "your specific debt
//    is time-barred"; only state the general periods and that payment/
//    written acknowledgment can restart the clock. Checked current:
//    Sept 2026.
// 6. Head-of-family wage garnishment exemption: earnings fully exempt if
//    disposable earnings are $750/week or less and the person is a "head
//    of family"; above that, garnishment still requires a written waiver
//    and is capped at the federal CCPA standard even then. Fla. Stat.
//    § 222.11.
//    Source: Florida Senate, official statutes — https://www.flsenate.gov/Laws/Statutes/2024/222.11
//    Risk level: MEDIUM. Checked current: Sept 2026.
// 7. Homestead exemption from forced sale has no dollar cap (subject to
//    acreage limits). Fla. Const. art. X, § 4; Fla. Stat. ch. 222
//    (exemptions generally).
//    Source: Florida Senate — https://www.flsenate.gov/Laws/Constitution#A10S04
//    Risk level: LOW. Checked current: Sept 2026.
// 8. Florida Attorney General, Consumer Protection Division (Florida
//    Deceptive and Unfair Trade Practices Act enforcement).
//    Source: https://www.myfloridalegal.com/consumer-protection
// 9. Florida Office of Financial Regulation, consumer resources.
//    Source: https://flofr.gov/education/consumer-resources/where-do-i-go-for-help
//
// TENNESSEE (Nashville, Memphis)
// -------------------------------
// 10. Uniform Debt-Management Services Act — historically covers
//     nonprofit-style "debt management services" (debt management plans/
//     credit counseling). Tenn. Code Ann. Title 47, Ch. 18, Part 55
//     (§§ 47-18-5501–5543).
//     Source: Tennessee Dept. of Commerce & Insurance, official program
//     page — https://www.tn.gov/commerce/regboards/debt.html
//     Risk level: MEDIUM — this Act is NOT the one that governs for-profit
//     debt SETTLEMENT specifically; see #11. Checked current: Sept 2026.
// 11. Debt Resolution Services Act (NEW) — creates a dedicated
//     registration/licensing requirement specifically for debt
//     RESOLUTION/SETTLEMENT service providers operating in Tennessee.
//     Tenn. Code Ann. Title 47, Ch. 18, Part 58. Effective January 1,
//     2026 — i.e., already in effect as of this research date (Sept
//     2026).
//     Source: Tennessee Dept. of Commerce & Insurance, official program
//     page — https://www.tn.gov/commerce/regboards/debt.html
//     Risk level: HIGH — this is a recent law; currentness must be
//     re-verified before this page is republished more than a few months
//     from the research date above. Checked current: Sept 2026.
// 12. Statute of limitations: 6 years on written contracts, including
//     credit card debt. Tenn. Code Ann. § 28-3-109. Payment or written
//     acknowledgment can restart the period.
//     Source: Tennessee Code Annotated (official state code; mirrored at
//     Justia Law) — https://law.justia.com/codes/tennessee/title-28/chapter-3/part-1/section-28-3-109/
//     Risk level: HIGH — same individualized-advice caution as Florida's
//     SOL. Checked current: Sept 2026.
// 13. Wage garnishment capped at the lesser of 25% of disposable weekly
//     earnings or the amount by which disposable earnings exceed 30
//     times the federal minimum wage. Tenn. Code Ann. § 26-2-106.
//     Source: Tennessee Code Annotated (official state code; mirrored at
//     Justia Law) — https://law.justia.com/codes/tennessee/title-26/chapter-2/part-1/section-26-2-106/
//     Risk level: MEDIUM. Checked current: Sept 2026.
// 14. Tennessee Attorney General, Division of Consumer Affairs /
//     Consumer Protection Division.
//     Source: https://www.tn.gov/attorneygeneral/working-for-tennessee/consumer-affairs.html
//
// LOCAL RESOURCES (verified current & real as of Sept 2026 — Section 24)
// -------------------------------------------------------------------------
// - Legal Services of Greater Miami — https://www.legalservicesmiami.org/ (Miami-Dade & Monroe Counties)
// - Bay Area Legal Services — https://bals.org/ (Hillsborough/Tampa Bay area)
// - Community Legal Services of Mid-Florida — https://www.legalaccessforall.org/ (serves Orange/Orlando area among 12 Central Florida counties; also linked from the City of Orlando's own resource directory)
// - Legal Aid Society of Middle Tennessee and the Cumberlands — https://las.org/ (Nashville/Davidson County + Middle TN)
// - Memphis Area Legal Services — https://malsi.org/ (Shelby County/Memphis)
//
// ============================================================================

export type StateDebtLawProfile = {
  state: "Florida" | "Tennessee";
  stateAbbr: "FL" | "TN";
  /** Years for a written-contract (credit card) claim; oral/open-account figure noted separately. */
  writtenContractSOLYears: number;
  oralContractSOLYears: number;
  solStatuteCite: string;
  solSourceUrl: string;
  /** Whether a state-specific debt-settlement (not just debt-management) registration/license regime currently exists. */
  hasDebtSettlementRegistration: boolean;
  registrationSummary: string;
  registrationStatuteCite: string;
  registrationSourceUrl: string;
  wageGarnishmentSummary: string;
  wageGarnishmentStatuteCite: string;
  wageGarnishmentSourceUrl: string;
  homesteadSummary: string;
  homesteadSourceUrl: string;
  attorneyGeneralName: string;
  attorneyGeneralUrl: string;
  regulatorName: string;
  regulatorUrl: string;
};

export const FLORIDA_DEBT_LAW: StateDebtLawProfile = {
  state: "Florida",
  stateAbbr: "FL",
  writtenContractSOLYears: 5,
  oralContractSOLYears: 4,
  solStatuteCite: "Fla. Stat. § 95.11(2)(b) (written contracts); § 95.11(3)(k) (oral contracts/open accounts)",
  solSourceUrl: "https://www.flsenate.gov/Laws/Statutes/2025/0095.11",
  hasDebtSettlementRegistration: false,
  registrationSummary:
    "Florida does not issue a dedicated license specifically for debt-settlement companies. Instead, Part IV of Chapter 817, Florida Statutes (§§ 817.801–817.806) regulates \"debt management services\" — a definition broad enough to reach settlement-style programs — by capping fees, and requiring disclosures, periodic financial reporting, and minimum insurance, rather than a license application.",
  registrationStatuteCite: "Fla. Stat. §§ 817.801–817.806 (Part IV, Ch. 817)",
  registrationSourceUrl:
    "https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=0800-0899/0817/Sections/0817.801.html",
  wageGarnishmentSummary:
    "Florida gives a strong protection unavailable in most states: a \"head of family\" whose disposable earnings are $750 per week or less has those earnings fully exempt from garnishment. Above that threshold, a head of family's wages generally cannot be garnished at all without a written waiver — and even with one, garnishment is still capped at the federal Consumer Credit Protection Act standard (25% of disposable earnings, or the amount above 30 times the federal minimum wage, whichever is less).",
  wageGarnishmentStatuteCite: "Fla. Stat. § 222.11",
  wageGarnishmentSourceUrl: "https://www.flsenate.gov/Laws/Statutes/2024/222.11",
  homesteadSummary:
    "Florida's homestead exemption protects a primary residence from forced sale by most creditors with no dollar cap, subject to acreage limits (roughly one-half acre within a municipality, up to 160 acres elsewhere).",
  homesteadSourceUrl: "https://www.flsenate.gov/Laws/Constitution",
  attorneyGeneralName: "Florida Attorney General — Consumer Protection Division",
  attorneyGeneralUrl: "https://www.myfloridalegal.com/consumer-protection",
  regulatorName: "Florida Office of Financial Regulation — Consumer Resources",
  regulatorUrl: "https://flofr.gov/education/consumer-resources/where-do-i-go-for-help",
};

export const TENNESSEE_DEBT_LAW: StateDebtLawProfile = {
  state: "Tennessee",
  stateAbbr: "TN",
  writtenContractSOLYears: 6,
  oralContractSOLYears: 6,
  solStatuteCite: "Tenn. Code Ann. § 28-3-109",
  solSourceUrl: "https://law.justia.com/codes/tennessee/title-28/chapter-3/part-1/section-28-3-109/",
  hasDebtSettlementRegistration: true,
  registrationSummary:
    "Tennessee's older Uniform Debt-Management Services Act (Tenn. Code Ann. Title 47, Ch. 18, Part 55) primarily addresses nonprofit-style debt management plans and credit counseling. A separate, newer law — the Debt Resolution Services Act (Tenn. Code Ann. Title 47, Ch. 18, Part 58), effective January 1, 2026 — created a dedicated registration requirement specifically for debt resolution/settlement service providers operating in Tennessee. Because this second law is recent, its details are worth re-confirming directly with the state regulator before relying on any specific provider's compliance claims.",
  registrationStatuteCite:
    "Tenn. Code Ann. Title 47, Ch. 18, Part 55 (debt management) and Part 58 (debt resolution/settlement, eff. Jan. 1, 2026)",
  registrationSourceUrl: "https://www.tn.gov/commerce/regboards/debt.html",
  wageGarnishmentSummary:
    "Tennessee caps wage garnishment for consumer debt at the lesser of 25% of disposable weekly earnings or the amount by which disposable earnings exceed 30 times the federal minimum wage. A creditor generally must first sue and obtain a court judgment before wages can be garnished.",
  wageGarnishmentStatuteCite: "Tenn. Code Ann. § 26-2-106",
  wageGarnishmentSourceUrl: "https://law.justia.com/codes/tennessee/title-26/chapter-2/part-1/section-26-2-106/",
  homesteadSummary:
    "Tennessee's homestead exemption is more modest than Florida's — it protects a set dollar amount of equity in a primary residence (the amount varies by filing status and age) rather than an unlimited amount, which is worth understanding before assuming a home is fully shielded from a creditor judgment.",
  homesteadSourceUrl: "https://www.tn.gov/attorneygeneral/working-for-tennessee/consumer-affairs.html",
  attorneyGeneralName: "Tennessee Attorney General — Division of Consumer Affairs",
  attorneyGeneralUrl: "https://www.tn.gov/attorneygeneral/working-for-tennessee/consumer-affairs.html",
  regulatorName: "Tennessee Department of Commerce & Insurance — Debt Management/Resolution Services",
  regulatorUrl: "https://www.tn.gov/commerce/regboards/debt.html",
};

export const FEDERAL_SOURCES = {
  ftcAdvanceFeeRule: {
    name: "FTC — Debt Relief Services & the Telemarketing Sales Rule",
    url: "https://www.ftc.gov/business-guidance/resources/debt-relief-services-telemarketing-sales-rule-guide-business",
  },
  cfpbDebtSettlement: {
    name: "Consumer Financial Protection Bureau — consumer information on debt settlement",
    url: "https://www.consumerfinance.gov/",
  },
  irsPub4681: {
    name: "IRS Publication 4681 — Canceled Debts, Foreclosures, Repossessions, and Abandonments",
    url: "https://www.irs.gov/publications/p4681",
  },
  irsTopic431: {
    name: "IRS Topic No. 431 — Canceled Debt: Is It Taxable or Not?",
    url: "https://www.irs.gov/taxtopics/tc431",
  },
};
