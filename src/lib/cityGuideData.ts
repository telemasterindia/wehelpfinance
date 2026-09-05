// lib/cityGuideData.ts
//
// Sprint G.3 — independently-written local content for the five new city
// guide pages (Miami, Tampa, Orlando, Nashville, Memphis). Rendered by
// src/components/CityGuidePage.tsx.
//
// This is a deliberately separate data source from src/lib/cityData.ts
// (the 21 existing /debt-settlement/{city} pages). Those pages use a
// template built around city-specific average-debt dollar figures from a
// prior data license; no equivalent city-level figure exists for these
// five cities, so this file does not invent one — see each city's
// `localContext` below, which relies on well-established metro-level
// facts (Census-based population, known regional industries, publicly
// reported cost pressures) rather than any city-specific debt statistic.
//
// STATISTICS SOURCING NOTE: metro population figures are standard,
// widely-published U.S. Census Bureau metropolitan statistical area (MSA)
// estimates, presented as approximate ("roughly") rather than to the
// exact person, consistent with how population is normally reported.
// Industry/employer facts (e.g., "FedEx's global hub is in Memphis") are
// well-established public facts, not statistical claims, and are not
// separately footnoted for the same reason the rest of the site does not
// footnote "Los Angeles is a major entertainment industry city."

import type { FAQItem } from "@/components/FAQ";
import type { StateDebtLawProfile } from "@/lib/legal/stateDebtLaw";
import { FLORIDA_DEBT_LAW, TENNESSEE_DEBT_LAW } from "@/lib/legal/stateDebtLaw";

export type LocalResource = {
  name: string;
  url: string;
  note: string;
};

export type CityGuideData = {
  slug: string;
  city: string;
  county: string;
  state: "Florida" | "Tennessee";
  stateAbbr: "FL" | "TN";
  metroName: string;
  metroPopApprox: string;
  law: StateDebtLawProfile;
  intro: string;
  localContext: string;
  economicNote: string;
  legalFramingIntro: string;
  localResources: LocalResource[];
  faqs: FAQItem[];
};

export const CITY_GUIDES: Record<string, CityGuideData> = {
  miami: {
    slug: "miami",
    city: "Miami",
    county: "Miami-Dade County",
    state: "Florida",
    stateAbbr: "FL",
    metroName: "Miami-Fort Lauderdale-Pompano Beach metropolitan area",
    metroPopApprox: "roughly 6.1 million",
    law: FLORIDA_DEBT_LAW,
    intro:
      "Miami-Dade County residents search for debt relief information for reasons that are fairly specific to South Florida: a housing market where rent and homeowners' insurance have both risen sharply in recent years, a large share of households working in tourism, hospitality, and international trade where income can be seasonal or commission-based, and a sizable population of multigenerational and immigrant households managing shared financial obligations across a single credit profile. None of that means everyone in Miami is in the same situation — it means the reasons people end up carrying more credit card or medical debt than they'd like tend to cluster around a few recognizable local pressures.",
    localContext:
      "Miami-Dade's cost of living is consistently ranked among the highest in Florida, driven in large part by housing costs and by homeowners' and flood insurance premiums that have increased significantly across South Florida due to hurricane and flood risk — an expense that shows up in local news coverage and state regulatory filings, not just anecdotally. We don't have a reliable Miami-specific figure for average household credit card debt, so rather than guess, this page relies on the same national data used elsewhere on this site: as of the most recent Federal Reserve Bank of New York Household Debt and Credit Report, total U.S. credit card debt stood at roughly $1.25 trillion (see our credit card debt statistics research). Miami households are part of that national picture, shaped locally by the cost pressures above.",
    economicNote:
      "Miami's economy runs on tourism and hospitality (cruise operations through PortMiami are a major regional employer), international trade and logistics tied to Latin America and the Caribbean, and a growing finance and banking sector sometimes described as the \"Wall Street of the South.\" That combination means Miami has both a large hourly, tip- and season-dependent workforce and a smaller but growing population of finance-sector professionals — two very different income profiles that can each, for different reasons, end up carrying meaningful unsecured debt.",
    legalFramingIntro:
      "It's the State of Florida, not any local Miami-Dade County ordinance, that sets the rules below — county and city government don't have their own separate debt-settlement regulations layered on top of state law.",
    localResources: [
      {
        name: "Legal Services of Greater Miami",
        url: "https://www.legalservicesmiami.org/",
        note: "Nonprofit provider of free civil legal services for income-eligible residents of Miami-Dade and Monroe Counties.",
      },
      {
        name: FLORIDA_DEBT_LAW.attorneyGeneralName,
        url: FLORIDA_DEBT_LAW.attorneyGeneralUrl,
        note: "State authority for filing a complaint about a deceptive or unfair business practice, including by a debt-related company.",
      },
      {
        name: FLORIDA_DEBT_LAW.regulatorName,
        url: FLORIDA_DEBT_LAW.regulatorUrl,
        note: "Florida's financial regulator; a starting point for verifying a company's standing before you sign anything.",
      },
    ],
    faqs: [
      {
        q: "Does Florida issue a special license for debt settlement companies operating in Miami?",
        a: "No. Florida does not have a dedicated debt-settlement license the way some states do. Instead, Part IV of Chapter 817, Florida Statutes, regulates \"debt management services\" broadly enough to reach settlement-style programs, mainly through fee caps, disclosure requirements, and financial-reporting and insurance obligations rather than a license application. Miami-Dade County does not add a separate local licensing layer on top of this — state law controls.",
      },
      {
        q: "I work in hospitality or tourism in Miami and my income varies a lot by season — does that affect my debt options?",
        a: "It can affect which option fits best. Programs that require a fixed monthly payment (like many debt management plans) can be harder to sustain with seasonal income, while options built around variable deposits may fit better — but this is exactly the kind of personal-finance question that depends on your specific numbers, not something a general page can answer for you. A free consultation with an independent specialist, or a nonprofit credit counselor, can walk through your actual income pattern.",
      },
      {
        q: "How long can a creditor in Miami wait before suing me over unpaid credit card debt?",
        a: "Florida's statute of limitations for a written contract, which typically includes credit card agreements, is 5 years (Fla. Stat. § 95.11(2)(b)). That period generally runs from the date of default, and importantly, making a payment or acknowledging the debt in writing can restart the clock. This is general information, not a determination about any specific account — the exact facts of an individual debt (when it was opened, when it was last paid, whether it changed hands between collectors) matter, and a consumer with a specific old debt should get state-specific legal advice rather than assume it's \"too old to collect.\"",
      },
      {
        q: "Rising homeowners' insurance costs are a big part of my budget problem in Miami-Dade — does that change anything about debt settlement?",
        a: "Insurance cost increases don't change the legal rules around debt settlement, but they're worth mentioning to whoever you talk to about your options, because a housing-cost-driven budget squeeze is a different underlying problem than, say, overspending, and the right next step (renegotiating insurance, looking at assistance programs, or addressing unsecured debt through settlement or consolidation) can differ accordingly.",
      },
      {
        q: "Where can I get free legal help in Miami-Dade County if I'm dealing with a debt lawsuit?",
        a: "Legal Services of Greater Miami provides free civil legal assistance to income-eligible residents of Miami-Dade and Monroe Counties, including in some debt-related matters. WeHelpFinance does not provide legal representation and is not affiliated with Legal Services of Greater Miami; we're listing it because it's a real, verified local resource, not because we endorse or control it.",
      },
      {
        q: "Is debt settlement a good fit for a multigenerational Miami household managing debt across more than one person's credit?",
        a: "It can be, but it depends on whose name is actually on each account — debt settlement negotiates account-by-account with the person legally obligated on that account, not household income as a whole. If several family members share financial responsibility informally but the debt is legally in one person's name, that's worth clarifying up front with whichever provider or counselor you speak with, since it affects both what can be settled and who is protected from collection activity.",
      },
    ],
  },

  tampa: {
    slug: "tampa",
    city: "Tampa",
    county: "Hillsborough County",
    state: "Florida",
    stateAbbr: "FL",
    metroName: "Tampa-St. Petersburg-Clearwater metropolitan area",
    metroPopApprox: "roughly 3.3 million",
    law: FLORIDA_DEBT_LAW,
    intro:
      "Tampa Bay has grown quickly over the past decade, drawing new residents from higher-cost states along with a wave of relocating employers — and that growth has come with housing costs and property-insurance premiums that have climbed faster than many long-time residents' incomes. Alongside that, the region has a substantial retiree population living on fixed incomes, which creates a debt-stress pattern that looks different from Tampa's growing base of younger professionals. Both groups show up in searches for debt relief information, for different reasons.",
    localContext:
      "Florida's property and flood insurance market has been under significant, well-reported strain in recent years, and the Tampa Bay area — exposed to hurricane risk from the Gulf — has felt that acutely in the form of rising premiums for both homeowners and, in flood zones, separate flood coverage. We don't have a Tampa-specific average household debt figure to cite, so this page relies on the same national context used sitewide: U.S. credit card debt totaled roughly $1.25 trillion as of the most recent Federal Reserve Bank of New York data (see our credit card debt statistics research), with the national credit-card APR environment in the low-to-mid 20% range contributing to how quickly balances can grow once someone falls behind.",
    economicNote:
      "Tampa's economy has diversified well beyond its historical base in shipping and cigar manufacturing — it's now anchored by healthcare systems, a growing financial-services and insurance-industry presence (several large insurers and financial firms have regional or national operations centers in the area), and continued strength in the Port of Tampa Bay's logistics activity. That diversification has brought higher-wage jobs, but the region's hospitality, retail, and healthcare-support workforce — a large share of total employment — has not necessarily seen wages keep pace with the area's rising housing and insurance costs.",
    legalFramingIntro:
      "A common misconception is that a large city like Tampa might have its own consumer-protection rules for debt settlement — it doesn't. Hillsborough County and the City of Tampa both fall under the same statewide Florida framework described below.",
    localResources: [
      {
        name: "Bay Area Legal Services",
        url: "https://bals.org/",
        note: "Nonprofit legal aid organization serving low-income residents across Hillsborough, Pinellas, Pasco, Manatee, and Sarasota Counties.",
      },
      {
        name: FLORIDA_DEBT_LAW.attorneyGeneralName,
        url: FLORIDA_DEBT_LAW.attorneyGeneralUrl,
        note: "State authority for filing a complaint about a deceptive or unfair business practice.",
      },
      {
        name: FLORIDA_DEBT_LAW.regulatorName,
        url: FLORIDA_DEBT_LAW.regulatorUrl,
        note: "Florida's financial regulator; useful for checking a company's standing before signing an agreement.",
      },
    ],
    faqs: [
      {
        q: "Does Hillsborough County or the City of Tampa require debt settlement companies to be locally licensed?",
        a: "No — debt settlement and debt management activity is regulated at the state level in Florida under Part IV of Chapter 817, Florida Statutes, not by county or city government. Tampa and Hillsborough County do not add a separate local licensing requirement.",
      },
      {
        q: "I'm retired and on a fixed income in the Tampa area — is debt settlement different for retirees?",
        a: "The legal mechanics of debt settlement are the same regardless of income source, but a fixed-income household generally has less flexibility to absorb a temporary dip in cash flow while a settlement fund builds, and Social Security income has its own federal protections from most creditor garnishment that are worth understanding separately. This is a good example of a situation where a free consultation focused on your specific income sources is more useful than a general answer.",
      },
      {
        q: "How is rising homeowners' insurance in the Tampa Bay area connected to credit card debt?",
        a: "They're not legally connected, but practically, a household absorbing a large annual insurance premium increase sometimes turns to credit cards to cover the gap in a given month, which is one of several ways unsecured debt accumulates that has nothing to do with overspending. If insurance costs are the core driver of your budget problem, it's worth discussing both the insurance side (shopping coverage, checking for assistance programs) and the debt side together.",
      },
      {
        q: "What is Florida's statute of limitations on credit card debt for a Tampa resident?",
        a: "Florida applies a 5-year statute of limitations to actions on a written contract (Fla. Stat. § 95.11(2)(b)), which typically covers credit card agreements, running generally from the date of default. This is general information — the exact status of a specific account depends on facts like the last payment date and any acknowledgment of the debt, so a consumer facing an old debt in Tampa should get state-specific advice rather than assume the debt is uncollectible.",
      },
      {
        q: "Where can I find free legal help in Hillsborough County for a debt-related lawsuit?",
        a: "Bay Area Legal Services provides free civil legal aid to income-eligible residents across the Tampa Bay area, including Hillsborough County. WeHelpFinance is not affiliated with Bay Area Legal Services; it's listed here as a verified, real local resource, not an endorsement or referral relationship.",
      },
      {
        q: "Does Florida's head-of-household wage garnishment protection apply to Tampa residents the same as anywhere else in the state?",
        a: "Yes — Fla. Stat. § 222.11's head-of-family exemption is a statewide protection, not a county-by-county one. A qualifying head of family with disposable earnings of $750 per week or less has those earnings fully exempt from garnishment for consumer debt, and even above that threshold, garnishment generally requires a written waiver and is still capped at the federal standard.",
      },
    ],
  },

  orlando: {
    slug: "orlando",
    city: "Orlando",
    county: "Orange County",
    state: "Florida",
    stateAbbr: "FL",
    metroName: "Orlando-Kissimmee-Sanford metropolitan area",
    metroPopApprox: "roughly 2.7 million",
    law: FLORIDA_DEBT_LAW,
    intro:
      "Orlando's economy is unusually concentrated in tourism and hospitality — theme parks, resorts, conventions, and the enormous supporting workforce that keeps them running — which means a large share of area households work hourly, seasonal, or commission-influenced jobs. Combined with population growth that has pushed rents and home prices up faster than wages in many of those same jobs, Orlando has a distinct debt-stress profile built less around any single dramatic event and more around a persistent gap between hourly wages and cost of living.",
    localContext:
      "Central Florida's tourism industry is sensitive to travel demand cycles, and a slow season, a corporate layoff round at a major park or resort operator, or a broader travel slowdown can reduce hours and tips for a large number of Orlando-area workers at once — a structural feature of the local economy rather than an individual failure. We don't have an Orlando-specific figure for average household debt, so this page relies on the same national data referenced sitewide: total U.S. credit card debt was roughly $1.25 trillion as of the most recent Federal Reserve Bank of New York report (see our credit card debt statistics research), a national backdrop that a lower-wage, hours-variable local workforce experiences differently than a salaried one.",
    economicNote:
      "Orlando's economy centers on tourism and hospitality (Walt Disney World, Universal Orlando, and the broader convention and resort industry are the region's largest employers), with a growing secondary presence in healthcare, simulation and training technology (tied to the area's defense-simulation industry cluster), and higher education anchored by the University of Central Florida. The wage gap between corporate/technical roles in these industries and the much larger hourly hospitality workforce is significant and shows up directly in local cost-of-living pressure.",
    legalFramingIntro:
      "Orange County government sets plenty of local rules, but debt settlement regulation isn't one of them — that authority sits entirely with the State of Florida, covered below.",
    localResources: [
      {
        name: "Community Legal Services of Mid-Florida",
        url: "https://www.legalaccessforall.org/",
        note: "Nonprofit civil legal aid organization serving Orange County and eleven other Central Florida counties; also listed as a resource by the City of Orlando.",
      },
      {
        name: FLORIDA_DEBT_LAW.attorneyGeneralName,
        url: FLORIDA_DEBT_LAW.attorneyGeneralUrl,
        note: "State authority for filing a complaint about a deceptive or unfair business practice.",
      },
      {
        name: FLORIDA_DEBT_LAW.regulatorName,
        url: FLORIDA_DEBT_LAW.regulatorUrl,
        note: "Florida's financial regulator; a useful check before signing with any debt-related company.",
      },
    ],
    faqs: [
      {
        q: "I work in hospitality/tourism in Orlando and my hours got cut in the off-season — does that qualify me for debt settlement?",
        a: "Debt settlement doesn't have a formal eligibility test tied to occupation, but it's generally considered when someone has $10,000 or more in unsecured debt and a genuine, ongoing hardship affecting their ability to keep up with payments — a seasonal or hours-based income drop can be part of that picture. Whether it's the right fit compared to a debt management plan or consolidation depends on your specific numbers, which is a conversation for a free consultation rather than something a general page can determine.",
      },
      {
        q: "Does Orange County or the City of Orlando have its own debt settlement regulations?",
        a: "No. Debt settlement and debt management services are regulated under Florida state law (Part IV, Chapter 817, Florida Statutes), and Orange County and the City of Orlando do not layer additional local licensing requirements on top of that.",
      },
      {
        q: "I have timeshare-related debt from a Central Florida resort — is that the same as credit card debt settlement?",
        a: "No — timeshare obligations are typically governed by a separate contract with its own terms, and disputes or exit strategies for timeshare debt generally involve different legal considerations than unsecured credit card debt. This page focuses on credit card, medical, and personal-loan-type unsecured debt; a timeshare-specific question is better directed to a specialist or attorney familiar with Florida timeshare law specifically.",
      },
      {
        q: "How long does a creditor have to sue over unpaid credit card debt in Orlando?",
        a: "Florida's statute of limitations for a written contract is 5 years (Fla. Stat. § 95.11(2)(b)), and credit card agreements are typically treated as written contracts. The clock generally runs from the date of default and can be restarted by a payment or written acknowledgment of the debt. This is general information, not a determination about any specific account, and someone with an old debt should get state-specific legal advice before assuming it can't be collected.",
      },
      {
        q: "Where can I find free legal help in Orange County for a debt collection lawsuit?",
        a: "Community Legal Services of Mid-Florida provides free civil legal aid across a 12-county Central Florida service area that includes Orange County. WeHelpFinance is not affiliated with this organization; it is listed as a verified, real local resource, not an endorsement.",
      },
      {
        q: "Is bankruptcy more common than debt settlement for Orlando's hospitality workforce?",
        a: "We're not aware of reliable, Orlando-specific data comparing the two, so we won't guess at a percentage. What's true generally is that bankruptcy is a legal process with its own eligibility rules and consequences that requires advice from a qualified bankruptcy attorney, while debt settlement is a negotiated, non-court process — which one fits better depends on the size of the debt, other assets, and the person's broader financial picture, not their industry alone.",
      },
    ],
  },

  nashville: {
    slug: "nashville",
    city: "Nashville",
    county: "Davidson County",
    state: "Tennessee",
    stateAbbr: "TN",
    metroName: "Nashville-Davidson--Murfreesboro--Franklin metropolitan area",
    metroPopApprox: "roughly 2.1 million",
    law: TENNESSEE_DEBT_LAW,
    intro:
      "Nashville has been one of the fastest-growing metro areas in the country for over a decade, and that growth has brought a wave of corporate relocations and a construction and housing boom that has pushed rents and home prices up sharply — often faster than wages for the service, hospitality, and music-industry workers who make up a large part of the local workforce. At the same time, Nashville's enormous healthcare-industry presence supports a wide range of income levels, from corporate healthcare-administration salaries to lower-paid clinical-support and service roles. Both dynamics contribute to why Nashville-area residents look for debt relief information.",
    localContext:
      "Middle Tennessee's rapid population growth over the past decade, and the housing-cost pressure that has come with it, is a widely reported regional story in Nashville-area news coverage and state economic data, though we don't have a verified, precise rent-growth figure to cite here. We also don't have a Nashville-specific figure for average household credit card debt, so this page relies on the same national context used elsewhere on this site: total U.S. credit card debt was roughly $1.25 trillion as of the most recent Federal Reserve Bank of New York report (see our credit card debt statistics research).",
    economicNote:
      "Nashville's economy is anchored by healthcare — HCA Healthcare, one of the largest hospital operators in the country, is headquartered in Nashville, alongside a dense cluster of healthcare-management and health-tech companies — plus the city's globally known music and entertainment industry, higher education, and a growing corporate-relocation base (several large companies have moved regional or national headquarters to the Nashville area in recent years). The music and entertainment sector in particular includes a substantial population of self-employed and gig-basis workers whose income can vary significantly month to month.",
    legalFramingIntro:
      "The Metro Nashville government runs plenty locally, but debt settlement isn't among it — including the new registration law described below, which comes entirely from the State of Tennessee.",
    localResources: [
      {
        name: "Legal Aid Society of Middle Tennessee and the Cumberlands",
        url: "https://las.org/",
        note: "Nonprofit legal aid organization with a Nashville office, serving Davidson County and 47 other counties across Middle Tennessee and the Cumberland Plateau.",
      },
      {
        name: TENNESSEE_DEBT_LAW.attorneyGeneralName,
        url: TENNESSEE_DEBT_LAW.attorneyGeneralUrl,
        note: "State authority for filing a complaint about a deceptive or unfair business practice, including by a debt-related company.",
      },
      {
        name: TENNESSEE_DEBT_LAW.regulatorName,
        url: TENNESSEE_DEBT_LAW.regulatorUrl,
        note: "Tennessee's regulator for debt management and debt resolution service providers; a starting point for verifying a company's registration status.",
      },
    ],
    faqs: [
      {
        q: "Does Tennessee now require debt settlement companies to be licensed?",
        a: "As of a law effective January 1, 2026 — the Debt Resolution Services Act (Tenn. Code Ann. Title 47, Ch. 18, Part 58) — Tennessee created a dedicated registration requirement specifically for debt resolution/settlement service providers, separate from the older Uniform Debt-Management Services Act that mainly covers nonprofit-style debt management plans. Because this is a recent law, a Nashville consumer evaluating a specific company should confirm its current registration status directly with the Tennessee Department of Commerce & Insurance rather than relying solely on a company's own marketing claims.",
      },
      {
        q: "I work in Nashville's music or entertainment industry with irregular income — how does that affect debt relief options?",
        a: "Variable, gig-based income can make a fixed monthly payment plan harder to sustain, while other structures may fit better depending on the specific pattern of your income. This is genuinely dependent on your numbers rather than something a general page can resolve — a free consultation that actually looks at your income timing is the right next step.",
      },
      {
        q: "How long can a creditor wait before suing over unpaid credit card debt in Nashville?",
        a: "Tennessee applies a 6-year statute of limitations to actions on a written contract (Tenn. Code Ann. § 28-3-109), which generally includes credit card agreements, running from the date of default. A payment or written acknowledgment of the debt can restart that period. This is general information, not a determination about any specific account — the facts of an individual debt matter, so a Nashville resident with an old debt should get Tennessee-specific legal advice rather than assume it's uncollectible.",
      },
      {
        q: "Nashville rent has gone up a lot — is that a common reason people end up in credit card debt here?",
        a: "We can't quantify how common any single cause is without reliable local data, but rising housing costs outpacing wage growth is a well-documented regional trend, and using credit cards to bridge a monthly shortfall between income and rent is a widely recognized pattern in fast-growing metro areas generally, not specific to any one person's situation.",
      },
      {
        q: "Where can I get free legal help in Davidson County for a debt lawsuit?",
        a: "The Legal Aid Society of Middle Tennessee and the Cumberlands operates a Nashville office and serves Davidson County among many others in the region. WeHelpFinance is not affiliated with this organization; it is listed as a verified, real local resource, not a referral relationship.",
      },
      {
        q: "Does Tennessee's wage garnishment law protect Nashville workers the same as the rest of the state?",
        a: "Yes — Tenn. Code Ann. § 26-2-106's garnishment cap (the lesser of 25% of disposable weekly earnings or the amount above 30 times the federal minimum wage) is a statewide rule, not specific to Nashville or Davidson County. A creditor generally must first sue and win a judgment before wages can be garnished at all.",
      },
    ],
  },

  memphis: {
    slug: "memphis",
    city: "Memphis",
    county: "Shelby County",
    state: "Tennessee",
    stateAbbr: "TN",
    metroName: "Memphis metropolitan area",
    metroPopApprox: "roughly 1.35 million",
    law: TENNESSEE_DEBT_LAW,
    intro:
      "Memphis's economy runs on logistics — the city is home to one of the largest cargo airports and distribution networks in the world — which supports steady blue-collar and warehouse employment but at wage levels that, combined with a cost of living below the national average, still leave many households with limited financial cushion. Memphis also has a well-documented history of higher poverty rates and medical-debt burden than many peer metro areas, which shapes why residents search for debt relief information in ways that differ from a higher-income, higher-cost city.",
    localContext:
      "Shelby County's median household income runs below the national average, a well-documented Census Bureau figure, and medical debt is a frequently cited financial-hardship driver in Memphis-area local reporting and nonprofit needs assessments. We don't have a verified Memphis-specific figure for average credit card debt or a reliable city-to-city medical-debt comparison to cite here, so rather than guess, this page relies on the same national data used sitewide: total U.S. credit card debt reached roughly $1.25 trillion as of the most recent Federal Reserve Bank of New York report (see our credit card debt statistics research) — a national number that a lower-median-income metro like Memphis experiences as a larger share of household budgets than a higher-income one would.",
    economicNote:
      "Memphis's economy is defined by logistics and distribution — FedEx's global air-cargo hub is headquartered at Memphis International Airport, supported by a dense network of warehousing and trucking employers — along with a significant healthcare and biosciences sector (St. Jude Children's Research Hospital and several major health systems are based in Memphis) and a smaller but historically important music and tourism industry tied to the city's cultural history.",
    legalFramingIntro:
      "Shelby County and the City of Memphis don't have their own debt-settlement rules — the entire legal and regulatory framework below, including the state's new registration law, is set at the state level in Tennessee, not by local ordinance.",
    localResources: [
      {
        name: "Memphis Area Legal Services",
        url: "https://malsi.org/",
        note: "Nonprofit provider of free civil legal representation for income-eligible residents of Shelby, Fayette, Tipton, and Lauderdale Counties.",
      },
      {
        name: TENNESSEE_DEBT_LAW.attorneyGeneralName,
        url: TENNESSEE_DEBT_LAW.attorneyGeneralUrl,
        note: "State authority for filing a complaint about a deceptive or unfair business practice.",
      },
      {
        name: TENNESSEE_DEBT_LAW.regulatorName,
        url: TENNESSEE_DEBT_LAW.regulatorUrl,
        note: "Tennessee's regulator for debt management and debt resolution service providers; useful for verifying a company's registration before signing anything.",
      },
    ],
    faqs: [
      {
        q: "Does Tennessee's new debt settlement registration law apply to companies serving Memphis?",
        a: "Yes — the Debt Resolution Services Act (Tenn. Code Ann. Title 47, Ch. 18, Part 58), effective January 1, 2026, applies statewide, including to any provider serving Memphis and Shelby County residents. Because it's a recent law, a Memphis consumer should confirm a specific company's current registration status with the Tennessee Department of Commerce & Insurance rather than relying only on the company's own claims.",
      },
      {
        q: "I have significant medical debt in Memphis — is that handled the same way as credit card debt?",
        a: "Medical debt and credit card debt are both typically unsecured, so the general mechanics of settlement or a debt management plan can apply to both, but medical debt has some distinct features — it's often not reported to credit bureaus in the same way once paid, and hospitals and providers sometimes have their own hardship or charity-care programs worth checking before assuming settlement is the only option. It's worth mentioning your medical debt specifically to whoever you talk to about your options.",
      },
      {
        q: "How long can a creditor in Memphis wait before suing over unpaid credit card debt?",
        a: "Tennessee's statute of limitations for a written contract is 6 years (Tenn. Code Ann. § 28-3-109), generally running from the date of default, and a payment or written acknowledgment can restart that period. This is general information, not a determination about any specific account, and someone with an old debt in Memphis should get Tennessee-specific legal advice before assuming a debt can no longer be collected.",
      },
      {
        q: "I work in warehousing or logistics in Memphis with variable shift hours — does that affect debt relief eligibility?",
        a: "There's no formal eligibility rule tied to occupation or shift structure. What matters more is the total unsecured debt amount and whether income, however it's structured, can support a program's payment schedule — which is a numbers conversation best had directly with a specialist or nonprofit credit counselor rather than answered generally here.",
      },
      {
        q: "Where can I get free legal help in Shelby County for a debt collection lawsuit?",
        a: "Memphis Area Legal Services provides free civil legal representation to income-eligible residents of Shelby County and several surrounding counties. WeHelpFinance is not affiliated with Memphis Area Legal Services; it's listed as a verified, real local resource, not a referral relationship.",
      },
      {
        q: "Does Memphis have higher debt-collection activity than other Tennessee cities?",
        a: "We don't have reliable, verified city-by-city collections data to make that comparison responsibly, so we won't state one. What is well documented is that Shelby County's median household income runs below the national average, which independently affects how much financial cushion a household has when unexpected medical or other unsecured debt arises — that's a more useful thing to understand than an unverified city ranking.",
      },
    ],
  },
};

export function getCityGuide(slug: string): CityGuideData | null {
  return CITY_GUIDES[slug] ?? null;
}

export const CITY_GUIDE_SLUGS = Object.keys(CITY_GUIDES);
