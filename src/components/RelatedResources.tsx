import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { STATES } from "@/lib/stateData";

export type ResourceLink = { href: string; label: string };
export type ResourceGroup = { heading: string; links: ResourceLink[] };

// Sprint G.4A — none of the three vertical hub pages (/debt-relief,
// /personal-loans, /tax-relief) linked to their own 5 state sub-pages
// anywhere in their body content; GSC shows /personal-loans/florida
// getting real impressions (427) at a very weak average position
// (~86.6), and a hub page with zero internal links pointing at its own
// state pages is a plausible contributor. Generated from the same
// `STATES` data source sitemap.ts already uses, so a state added later
// doesn't require a second hand-edit here.
function stateLinks(vertical: "debt-relief" | "personal-loans" | "tax-relief"): ResourceLink[] {
  return Object.values(STATES)
    .map((s) => ({ href: `/${vertical}/${s.slug}`, label: s.name }))
    .sort((a, b) => a.label.localeCompare(b.label));
}

export function RelatedResources({
  groups,
  title = "Explore Related Resources",
}: {
  groups: ResourceGroup[];
  title?: string;
}) {
  if (!groups.length) return null;

  return (
    <section className="container-page max-w-4xl border-t border-border py-10">
      <h2 className="mb-6 font-display text-xl font-semibold">{title}</h2>
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {groups.map((group) => (
          <div key={group.heading}>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {group.heading}
            </h3>
            <ul className="space-y-2">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="flex items-start gap-2 text-sm text-muted-foreground transition-colors hover:text-primary"
                  >
                    <ArrowRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

export const DEBT_RELIEF_RELATED: ResourceGroup[] = [
  {
    heading: "Related Services",
    links: [
      { href: "/personal-loans", label: "Personal Loans" },
      { href: "/tax-relief", label: "Tax Relief" },
    ],
  },
  {
    heading: "Tools",
    links: [{ href: "/debt-settlement-calculator", label: "Debt Settlement Calculator" }],
  },
  {
    heading: "Browse by State & City",
    links: [
      { href: "/debt-settlement/cities", label: "Debt Relief by City" },
      ...stateLinks("debt-relief"),
    ],
  },
  {
    heading: "Learn More",
    links: [
      { href: "/debt-relief-guide", label: "Complete Debt Relief Guide" },
      { href: "/editorial-policy", label: "Our Editorial Standards" },
      { href: "/about", label: "About WeHelpFinance" },
    ],
  },
];

export const PERSONAL_LOANS_RELATED: ResourceGroup[] = [
  {
    heading: "Related Services",
    links: [
      { href: "/debt-relief", label: "Debt Relief" },
      { href: "/tax-relief", label: "Tax Relief" },
    ],
  },
  {
    heading: "Tools",
    links: [{ href: "/debt-settlement-calculator", label: "Debt Settlement Calculator" }],
  },
  {
    heading: "Browse by State",
    links: stateLinks("personal-loans"),
  },
  {
    heading: "Learn More",
    links: [
      { href: "/editorial-policy", label: "Our Editorial Standards" },
      { href: "/about", label: "About WeHelpFinance" },
    ],
  },
];

export const TAX_RELIEF_RELATED: ResourceGroup[] = [
  {
    heading: "Related Services",
    links: [
      { href: "/debt-relief", label: "Debt Relief" },
      { href: "/personal-loans", label: "Personal Loans" },
    ],
  },
  {
    // Sprint G.4A: /tax-relief previously linked to neither of its own
    // two most important sub-pages anywhere on the page. This is the
    // page GSC-prioritized query cluster ("back taxes help", "IRS back
    // taxes help") is supposed to funnel toward.
    heading: "Tax Topics",
    links: [
      { href: "/back-taxes-help", label: "Back Taxes Help" },
      { href: "/irs-debt-relief", label: "IRS Debt Relief Options" },
    ],
  },
  {
    heading: "Browse by State",
    links: stateLinks("tax-relief"),
  },
  {
    heading: "Learn More",
    links: [
      { href: "/editorial-policy", label: "Our Editorial Standards" },
      { href: "/about", label: "About WeHelpFinance" },
    ],
  },
];
