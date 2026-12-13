# WeHelpFinance SEO / GEO audit — 13 December 2026

Scope: the brief "senior SEO/GEO/technical/content quality engineer" audit.
Branch `claude/seo-geo-audit-dec-2026`, based on `main` at `2524d3e`.
Nothing here is merged or deployed.

## Phase 1 — what was verified, and what is UNKNOWN

| Item | Result | How |
|---|---|---|
| GitHub `main` HEAD | `2524d3e` (PR #28, 13 Dec 2026), **31 commits after `964d37e`** named in the brief | `git log` |
| Production = `2524d3e`? | Very likely. Live `/sitemap.xml` has the same 120 URLs as a local build of `2524d3e`; the insolvency calculator merged today is live | fetch of live sitemap + page |
| Exact deployed SHA | **UNKNOWN** — the Vercel API refused this session (team access not authorized) | Vercel API |
| www / non-www | `wehelpfinance.com/*` → `www.wehelpfinance.com/*` | live fetch |
| Trailing slash | `/debt-relief/` resolves to `/debt-relief`, canonical without slash | live fetch |
| robots.txt (live) | Allow all; Disallow `/thank-you`, `/credit-repair`; sitemap line | live fetch |
| `/search?q=` | 4xx in production (route does not exist) | live fetch |
| Full crawl (local prod build, 120 sitemap URLs) | 120/120 return 200, 0 canonical mismatches, 0 noindex in sitemap, 0 broken internal links, 0 duplicate titles, 0 duplicate descriptions, 0 invalid JSON-LD, 1 H1 per page | `scripts/seo-crawl.mjs` + an extra crawler |
| GSC performance data | **Not available** in the repo or project — no rankings, clicks or CTR are stated anywhere in this report | — |
| HTTP→HTTPS, 404 body, CWV field data | Not independently measured (proxy blocks raw HTTP from this environment; no CrUX/GSC access) | UNKNOWN |

The technical base is clean. The earlier sprints did their job. The biggest
remaining risks are **factual accuracy on the research pages** and a few
**trust/structured-data claims that nothing on the site supports**.

## Scores (judgement, not measured)

| Area | Score /100 | Why |
|---|---|---|
| Overall SEO | 62 | Clean tech + strong tools, held back by thin authority and a new domain |
| GEO / AI search readiness | 55 → ~62 after this PR | Tools and direct answers are good; wrong headline stats made the research pages poor citation sources |
| YMYL trust | 55 → ~63 after this PR | Clear "what we are / are not" disclosures; unsupported schema claims and wrong stats hurt |
| Technical SEO | 88 | See Phase 1 table |
| Content quality | 66 | Tools and legal explainers are above average; research pages mixed verified and invented figures |
| Authority | 15 | Almost no external mentions found (a Trustpilot listing and a YouTube channel); no measurable backlinks |

## Factual correction table (Phase 5)

Highest-risk statements first. "Fixed" = changed in this PR.

| # | Where | Claim | Verdict | Verified source | Action |
|---|---|---|---|---|---|
| 1 | `/research/credit-card-debt-statistics-2026` (FAQ + body), `/blog/are-credit-cards-destroying-household-finances`, `/research/consumer-debt-trends-2026`, research hub key finding | "90-day-plus serious delinquency rate reached ~3.2% in 2025–early 2026, highest since 2012, per New York Fed" | **INCORRECT** — 3.2% is the Federal Reserve Board's 30+ day bank delinquency rate (2024-era level), not the NY Fed 90+ measure; it was 2.98% in Q3 2025 and 2.83% in Q3 2026 and falling | Fed Board, Charge-Off and Delinquency Rates (definition: "past due thirty days or more"); FRED DRCCLACBS; NY Fed HHDC Q3 2026 (flow into serious delinquency 6.87%, 7.05% a year earlier) | Fixed |
| 2 | Consumer debt trends report (key finding, FAQ, H2 section) | "Personal loan balances grew 18% YoY — fastest of any debt category" | **INCORRECT** | TransUnion Q3 2026 Credit Industry Insights: unsecured personal loans $293.4B, +9% YoY | Fixed (9%, "fastest" removed) |
| 3 | Consumer debt trends report | "Debt settlement inquiries +31% 2024→2025 (AFCC member data); largest since 2009–2010" | **UNSUPPORTED** — no public dataset found | — | Fixed (removed; replaced with NY Fed delinquency-flow data) |
| 4 | Research hub key finding | "Medical debt remains the leading cause of personal bankruptcy filings" | **UNSUPPORTED / contested** (Dobkin et al., NEJM 2018 vs. Himmelstein 2009) | — | Fixed (reworded as contested) |
| 5 | Consumer debt trends + inflation report | Survey shares 58% / 31% / 22% for why balances grew (attributed to "surveys" / NY Fed) | **UNSUPPORTED** — no named survey | — | Fixed (percentages removed) |
| 6 | Consumer debt trends, inflation report, middle-class blog, hub | Saving rate "3.6% by 2025", "pre-pandemic ~8%", "~7.5% in 2021" | **OUTDATED / INCORRECT** (2021 rate was far above 7.5%) | BEA via FRED PSAVERT: 4.1% Oct 2026, 3.6% Sep 2026 | Fixed |
| 7 | Consumer debt trends | "Fintech personal loan delinquency rising faster than bank-originated" | **UNSUPPORTED** | — | Fixed (removed) |
| 8 | Consumer debt trends + hub | "Middle-income ($50K–$100K) saw the sharpest debt-to-income deterioration" | **UNSUPPORTED** | — | Fixed (reworded) |
| 9 | Site-wide Organization JSON-LD | `foundingDate: "2005"` | **UNSUPPORTED** — the About text it relied on no longer exists | — | Fixed (removed) |
| 10 | `/debt-consolidation-vs-personal-loan` | Loan "guarantees resolution within 4 years" | **PARTIALLY SUPPORTED** (only if every payment is made) | — | Fixed |
| 11 | Homepage badge | "Trusted financial recovery" | **UNSUPPORTED** trust claim (brief bans it) | — | Fixed |
| 12 | Research hub key findings | "AI-adjacent roles saw the sharpest salary compression"; "card vs personal-loan APR gap widest in 15 years"; "grocery prices +23%, highest since the 1970s"; "22–28% essential cost inflation" | **UNSUPPORTED / UNKNOWN** | — | Not fixed — see "Not implemented" |
| 13 | Several pages | "Average balance among households carrying debt ≈ $9,900" | **UNKNOWN** (no named source) | — | Not fixed |
| 14 | Consumer debt trends sources | "Federal Reserve Survey of Consumer Finances 2025 Preliminary Data" | **UNKNOWN** | — | Not fixed |
| 15 | Research hub | APR 22.36% Q3 2026, NY Fed $19.105T / $1.285T, CA loan cap (36% + fed funds, $2,500–$9,999) | **SUPPORTED** | Fed G.19; NY Fed HHDC; CA Financing Law | No action |

## TOP 10 PROBLEMS (ranked by expected impact)

1. **Wrong headline statistics on the research pages** (rows 1–8). These pages are the site's best GEO citation candidates, and an AI or editor that checks one number against the Fed loses trust in the domain. — Fixed.
2. **Very low external authority.** No measurable backlinks or press mentions; for YMYL finance queries this is the main ceiling on rankings. — Needs outreach (plan below).
3. **Structured data claimed things the site doesn't support**: `foundingDate 2005`, and a `SearchAction` pointing at a 404 `/search` URL. — Fixed.
4. **No named, accountable people.** Authorship is "WeHelpFinance Editorial Team" only. The brief rightly bans fake experts; the honest fix is a real named reviewer (e.g. Amit as founder, with true background) — a business decision. — Not implemented.
5. **Entity signals are inconsistent**: Dallas virtual mailing address, New York phone number, `sameAs` profiles of which only YouTube could be confirmed. — Flagged; needs business input.
6. **New tools are weakly linked**: the insolvency calculator had 1 internal link, and the 1099-C tax article (its exact topic) did not link to it; the seniors guide had no contextual link. — Fixed.
7. **robots.txt blocked the two noindex pages**, so Google can't see their `noindex`, and a blog post linked users to the noindex "Credit Repair — Coming Soon" page. — Fixed.
8. **Research pages read like unedited drafts in places** (e.g. "not independently re-verified" notes in public copy). — Fixed where touched; the AI-layoffs report still has them.
9. **Sitemap lastmod**: research URLs reported the June publish date although the pages show a December "Updated" date. — Fixed (uses `updatedDate`). Other 98 URLs have no lastmod; left as is (no reliable date source).
10. **Long titles/descriptions** (research titles 109–123 chars; 9 tool descriptions >160). Low ranking impact; Google rewrites them. — Not implemented (P2).

## TOP 10 OPPORTUNITIES

1. Make the **1099-C insolvency calculator + taxes-on-settled-debt guide** a flagship pair: the SERP is thin (IRS PDF, Credit Karma, one nonprofit tool).
2. **Debt settlement calculator**: competes mainly with settlement-company calculators (GreenPath, Debt.com, Bills.com, Ascend, Alleviate); a transparent methodology note is a differentiator.
3. **Senior tools** (Social Security garnishment, retirement income, 401(k) withdrawal): specialized, low-competition, high-intent.
4. **Letter generator (9 letters)**: genuinely useful, non-commodity; candidate for links from consumer/elder-advocacy resources.
5. **Research hub as a dated, verified data page** (one "numbers we track" table with source + date per figure) — the best AI-citation asset once kept current.
6. **State law pages** (TX/FL/CA/NY/PA) with specific statute references — strengthen with "last reviewed" dates.
7. **Named reviewer / founder bio** with real background (no invented credentials).
8. **Methodology page** for all calculators (formulas, assumptions, limits).
9. **Brand entity cleanup**: one address/phone story, confirmed social profiles only.
10. **GSC query data** to find page-2 queries (positions 5–20) — needed before any further content work.

## CHANGES IMPLEMENTED (this PR)

| File | Change | SEO/GEO reason | Risk |
|---|---|---|---|
| `src/lib/organizationConfig.ts` | Removed `foundingDate: "2005"`; removed WebSite `SearchAction` (→ 404 `/search`) | Structured data must match visible content; no claims to a 404 URL | Low |
| `app/about/page.tsx` | Comment only, matches the above | — | None |
| `src/lib/researchData.ts` | Corrected/removed 6 key findings; consumer-debt title "…the Debt Settlement Surge" → "…and Delinquency"; `updatedDate` → 2026-12-13 on 3 edited reports | YMYL accuracy; title claimed a "surge" no data supports | Low (URL unchanged) |
| `app/research/consumer-debt-trends-2026/page.tsx` | Rows 2, 3, 5, 6, 7, 8 of the table; sources list updated | YMYL accuracy | Low |
| `app/research/credit-card-debt-statistics-2026/page.tsx` | Row 1 (FAQ + body) with both Fed measures; added Fed Board source | YMYL accuracy | Low |
| `app/research/inflation-and-household-debt/page.tsx` | Rows 5, 6 | YMYL accuracy | Low |
| `app/blog/are-credit-cards-destroying-household-finances/page.tsx` | Row 1 | YMYL accuracy | Low |
| `app/blog/is-the-american-middle-class-getting-crushed-by-debt/page.tsx` | Row 6 | YMYL accuracy | Low |
| `app/page.tsx` | "Trusted financial recovery, made human" → "Financial recovery, made human" | Unsupported trust claim | None |
| `app/debt-consolidation-vs-personal-loan/page.tsx` | "guarantees resolution within 4 years" → "pays the balance off in 4 years, as long as every payment is made on time" | Accuracy | None |
| `app/blog/debt-settlement-credit-score/page.tsx` | Related link "Credit Repair" (noindex coming-soon page) → "Debt Settlement Calculator" | Removes dead-end link to a noindex page | None |
| `public/robots.txt` | Removed `Disallow` for `/thank-you` and `/credit-repair` | Both pages carry `noindex`; Google must be allowed to crawl them to see it (Google robots docs) | Low |
| `app/blog/taxes-on-settled-debt-1099-c/page.tsx` | Contextual link to the insolvency calculator inside the insolvency section | Topical link to the matching tool | None |
| `app/financial-tools/senior-debt-help/page.tsx` | Related link to the seniors guide | Connects the seniors cluster | None |
| `app/sitemap.ts` | Research `lastmod` = `updatedDate ?? publishedDate` | lastmod matches the visible "Updated" date | Low; URL set unchanged |
| `scripts/seo-crawl.mjs` | Expands `[slug]` routes from the sitemap | Removes 10 false positives so the check can gate CI | None |

No URL added, removed or renamed. No outbound links added.

## CHANGES NOT IMPLEMENTED

- **The 39 "Crawled – currently not indexed" pages**: no new evidence found; left alone as the brief requires.
- **Row 12–14 claims**: removing or re-sourcing them needs a content decision on each report; recommended next (P1 content task).
- **Named author / reviewer**: needs real people and true credentials from the business. Not invented.
- **Address/phone/sameAs entity cleanup**: needs business confirmation of which profiles exist.
- **Title/description length trims (P2)**: low impact; Google rewrites long titles.
- **lastmod for the other 98 URLs**: no trustworthy per-page date source; adding build dates would make lastmod wrong.
- **External citations as links**: not added in this PR. The site's outbound-link policy is:

  No lead-diverting outbound links.

  Authoritative citations to government agencies, regulators, official public sources, and original research providers are permitted when they directly support a factual, legal, regulatory, statistical, or YMYL claim.

  Commercial providers, competing services, lead-generation sites, affiliate sites, free-assistance providers, and other destinations that may divert consumers away from WeHelpFinance must remain unlinked.
- **Core Web Vitals work**: no field data available; nothing measured that justifies a change.

## NEW CONTENT NEEDED (only these)

1. **Calculator methodology page** — one page explaining formulas and assumptions behind all tools (distinct intent; strengthens every tool page).
2. **Founder / editorial reviewer bio** — only with real, verifiable background.

No other new pages are recommended.

## AUTHORITY PLAN

| Target type | Why relevant | Asset | Angle |
|---|---|---|---|
| Elder-law and aging-services newsletters, Area Agencies on Aging blogs | Seniors with collector problems | Social Security garnishment calculator, seniors guide | Free tool showing what collectors can't touch |
| Tax-season personal finance writers (Jan–Apr) | 1099-C questions spike | Insolvency calculator + 1099-C guide | "Settled debt? Check if you owe tax" |
| Local news consumer reporters in the 5 state markets | State-specific law pages | TX/FL/CA/NY/PA pages | State rules on garnishment and collector conduct |
| Reddit / forum answers (r/personalfinance, r/Debt) — only genuine, disclosed answers | Where people ask these exact questions | Letter generator, calculators | Helpful answer with disclosure, not link drops |
| Data journalists | Quarterly Fed releases | A kept-current "numbers we track" table | Fast, sourced summary each NY Fed release |

No paid links, PBNs, exchanges or mass guest posts.

## GSC PLAN (next 30 days)

- Indexing report: the 39 NI URLs and the 15 new tool/letter URLs — status changes weekly.
- URL Inspection on the 3 edited research URLs after deploy (request indexing once).
- Performance: export queries for `/research/*`, `/financial-tools/*`, `/blog/taxes-on-settled-debt-1099-c`; look for positions 5–20 with impressions.
- Enhancements: confirm no new structured-data errors after the schema change.
- **Data request**: a 3-month GSC Performance export (queries × pages) — needed for Phase 12, which could not be done without it.

## GEO PLAN (citation targets)

1. `/financial-tools/insolvency-calculator` + `/blog/taxes-on-settled-debt-1099-c`
2. `/financial-tools/social-security-garnishment-calculator`
3. `/research/credit-card-debt-statistics-2026` (now with correct Fed figures)
4. `/research/credit-card-interest-rate-report`
5. `/financial-tools/letter-generator/*`
6. `/debt-validation-letter`, `/fdcpa-rights`

Keep each with a short direct answer near the top, a dated source line per figure, and an "Updated" date that changes only when content changes.

## EXPECTED IMPACT

| Change | Impact |
|---|---|
| Factual corrections on research pages | HIGH (trust / citation eligibility) |
| Authority outreach (not code) | HIGH, slow |
| Schema claim removals | MEDIUM |
| Insolvency calculator + seniors internal links | MEDIUM |
| robots.txt noindex fix, credit-repair link | LOW |
| Research lastmod | LOW |
| Homepage "Trusted" removal, "guarantees" wording | LOW (risk reduction) |
| Crawl script fix | LOW (tooling) |

No ranking outcome or timeline is promised.

## Validation run on this branch

- `npm run build` — pass (122 static routes)
- `npm run lint` — pass
- `npm run typecheck` — pass
- `node scripts/seo-crawl.mjs` against the production build — **RESULT: CLEAN** (122/122 routes 200, 0 broken links, 0 orphans, 0 invalid sitemap URLs, 0 canonical mismatches)
- Extra crawl: same 120 sitemap URLs as `main`; 0 noindex, 0 canonical regressions, 0 invalid JSON-LD; homepage JSON-LD no longer contains `foundingDate` or `potentialAction`.
