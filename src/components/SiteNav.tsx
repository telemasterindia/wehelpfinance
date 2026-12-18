"use client";

// Header navigation (desktop dropdowns + mobile accordion menu).
//
// Every link here is an existing route. Desktop panels are always rendered
// in the server HTML (hidden with CSS until opened), so crawlers see every
// navigation link as a plain <a href>. Menus open on click, Enter or Space,
// and also on hover for mouse users. Escape closes and returns focus to the
// trigger. This follows the W3C "disclosure navigation" pattern, so there
// are no role="menu" semantics.

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowRight, ChevronDown } from "lucide-react";

export type NavLink = { to: string; label: string; note?: string };
export type NavGroup = { heading: string; links: NavLink[]; chips?: NavLink[] };
export type NavPromo = { title: string; text: string; link?: NavLink; cta: NavLink };
export type NavSection = {
  id: string;
  label: string;
  groups: NavGroup[];
  promo?: NavPromo;
  footerLink?: NavLink;
  /** Narrow panels sit under their own button; wide ones are centred under the header. */
  narrow?: boolean;
};

const states = (base: string): NavLink[] => [
  { to: `${base}/california`, label: "California" },
  { to: `${base}/florida`, label: "Florida" },
  { to: `${base}/new-york`, label: "New York" },
  { to: `${base}/pennsylvania`, label: "Pennsylvania" },
  { to: `${base}/texas`, label: "Texas" },
];

export const NAV_SECTIONS: NavSection[] = [
  {
    id: "debt-relief",
    label: "Debt Relief",
    groups: [
      {
        heading: "Get help with",
        links: [
          { to: "/debt-relief", label: "Debt Relief" },
          { to: "/credit-card-debt-relief", label: "Credit Card Debt Relief" },
          { to: "/debt-settlement", label: "Debt Settlement" },
          { to: "/debt-consolidation", label: "Debt Consolidation" },
        ],
      },
      {
        heading: "Compare your options",
        links: [
          { to: "/debt-relief-guide", label: "Debt Relief Guide" },
          { to: "/debt-settlement-vs-bankruptcy", label: "Debt Settlement vs Bankruptcy" },
          { to: "/debt-settlement-vs-debt-consolidation", label: "Debt Settlement vs Consolidation" },
          { to: "/debt-relief-vs-personal-loan", label: "Debt Relief vs Personal Loan" },
        ],
      },
      {
        heading: "Find help near you",
        links: [{ to: "/debt-settlement/cities", label: "Debt Relief by City" }],
        chips: states("/debt-relief"),
      },
    ],
    promo: {
      title: "Estimate your savings",
      text: "See what settling your debt could look like, then talk to a specialist.",
      link: { to: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
      cta: { to: "/get-help?category=debt-relief", label: "Get Free Help" },
    },
  },
  {
    id: "tax-relief",
    label: "Tax Relief",
    groups: [
      {
        heading: "Tax assistance",
        links: [
          { to: "/tax-relief", label: "Tax Relief" },
          { to: "/irs-debt-relief", label: "IRS Debt Relief" },
          { to: "/back-taxes-help", label: "Back Taxes Help" },
        ],
      },
      { heading: "Find help near you", links: [], chips: states("/tax-relief") },
      {
        heading: "Tools & education",
        links: [
          { to: "/financial-tools/insolvency-calculator", label: "1099-C Insolvency Calculator" },
          { to: "/blog/taxes-on-settled-debt-1099-c", label: "Taxes on Settled Debt (1099-C)" },
        ],
      },
    ],
    promo: {
      title: "Owe the IRS or your state?",
      text: "A free, no-obligation review of your tax debt.",
      cta: { to: "/get-help?category=tax-relief", label: "Get Free Help" },
    },
  },
  {
    id: "personal-loans",
    label: "Personal Loans",
    groups: [
      { heading: "Loan options", links: [{ to: "/personal-loans", label: "Personal Loans" }] },
      {
        heading: "Check your numbers",
        links: [
          { to: "/financial-tools/personal-loan-calculator", label: "Personal Loan Calculator" },
          { to: "/financial-tools/dti-calculator", label: "Debt-to-Income Calculator" },
        ],
      },
      {
        heading: "Compare options",
        links: [
          { to: "/debt-consolidation-vs-personal-loan", label: "Debt Consolidation vs Personal Loan" },
          { to: "/blog/can-you-settle-a-personal-loan", label: "Can You Settle a Personal Loan?" },
        ],
      },
    ],
    promo: {
      title: "Looking for a personal loan?",
      text: "Free, no-obligation check of your loan options.",
      cta: { to: "/get-help?category=personal-loans", label: "Check Loan Options" },
    },
  },
  {
    id: "financial-tools",
    label: "Financial Tools",
    groups: [
      {
        heading: "Calculators",
        links: [
          { to: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
          { to: "/financial-tools/insolvency-calculator", label: "1099-C Insolvency Calculator" },
          { to: "/financial-tools/debt-payoff-calculator", label: "Debt Payoff Calculator" },
          { to: "/financial-tools/debt-freedom-planner", label: "Debt Freedom Planner" },
          { to: "/financial-tools/debt-solutions-comparison", label: "Debt Solutions Comparison" },
          { to: "/financial-tools/financial-health-score", label: "Financial Health Score" },
          { to: "/financial-tools/budget-planner", label: "Budget Planner" },
        ],
      },
      {
        heading: "Letters & trackers",
        links: [
          { to: "/financial-tools/letter-generator", label: "Debt Letter Generator" },
          { to: "/debt-validation-letter", label: "Debt Validation Letter" },
          { to: "/financial-tools/multi-letter-builder", label: "Multi-Letter Builder" },
          { to: "/financial-tools/collector-tracker", label: "Collector Call Log" },
          { to: "/financial-tools/consumer-rights-wizard", label: "Consumer Rights Wizard" },
        ],
      },
      {
        heading: "Specialised tools",
        links: [
          { to: "/financial-tools/senior-debt-help", label: "Debt Help for Seniors" },
          { to: "/financial-tools#seniors", label: "Tools for Seniors & Retirees" },
          { to: "/financial-tools/mortgage-refinance-calculator", label: "Mortgage Refinance Calculator" },
        ],
      },
    ],
    footerLink: { to: "/financial-tools", label: "See All Financial Tools" },
  },
  {
    id: "learn",
    label: "Learn",
    groups: [
      {
        heading: "Learning resources",
        links: [
          { to: "/blog", label: "Blog" },
          { to: "/debt-relief-guide", label: "Debt Relief Guide" },
          { to: "/research", label: "Research Reports" },
        ],
      },
      {
        heading: "Consumer rights",
        links: [
          { to: "/consumer-rights", label: "Consumer Rights" },
          { to: "/fdcpa-rights", label: "FDCPA Rights" },
          { to: "/collection-agency-rights", label: "Collection Agency Rights" },
          { to: "/debt-validation", label: "Debt Validation" },
        ],
      },
      {
        heading: "Popular articles",
        links: [
          { to: "/blog/what-happens-if-i-stop-paying-my-credit-cards", label: "What Happens If I Stop Paying My Credit Cards?" },
          { to: "/blog/how-does-debt-settlement-work", label: "How Does Debt Settlement Work?" },
        ],
      },
    ],
  },
  {
    id: "about",
    label: "About",
    narrow: true,
    groups: [
      {
        heading: "Company",
        links: [
          { to: "/about", label: "About Us" },
          { to: "/#how-it-works", label: "How It Works" },
          { to: "/contact", label: "Contact" },
          { to: "/editorial-policy", label: "Editorial Policy" },
        ],
      },
    ],
  },
];

export const POPULAR_TOOLS: NavLink[] = [
  { to: "/debt-settlement-calculator", label: "Debt Settlement Calculator" },
  { to: "/financial-tools/letter-generator", label: "Debt Letter Generator" },
  { to: "/financial-tools/insolvency-calculator", label: "1099-C Calculator" },
];

// ---------- helpers ----------

function pathOf(to: string): string {
  return to.split("#")[0].split("?")[0] || "/";
}

export function isActiveLink(pathname: string, to: string): boolean {
  if (to.includes("#")) return false;
  return pathname === pathOf(to);
}

function sectionLinks(section: NavSection): NavLink[] {
  return section.groups.flatMap((g) => [...g.links, ...(g.chips ?? [])]);
}

export function isSectionActive(pathname: string, section: NavSection): boolean {
  return sectionLinks(section).some((l) => {
    const p = pathOf(l.to);
    return p !== "/" && (pathname === p || pathname.startsWith(`${p}/`));
  });
}

const TAX_PATHS = ["/tax-relief", "/irs-debt-relief", "/back-taxes-help", "/financial-tools/insolvency-calculator", "/blog/taxes-on-settled-debt-1099-c"];
const LOAN_PATHS = [
  "/personal-loans",
  "/financial-tools/personal-loan-calculator",
  "/financial-tools/dti-calculator",
  "/debt-consolidation-vs-personal-loan",
  "/blog/can-you-settle-a-personal-loan",
];
const DEBT_PATHS = [
  "/debt-relief",
  "/credit-card-debt-relief",
  "/debt-settlement",
  "/debt-consolidation",
  "/debt-relief-guide",
  "/debt-settlement-calculator",
  "/debt-settlement-vs-bankruptcy",
  "/debt-settlement-vs-debt-consolidation",
  "/debt-relief-vs-personal-loan",
];
const under = (pathname: string, list: string[]) => list.some((p) => pathname === p || pathname.startsWith(`${p}/`));

/** The Get Free Help link for the page the visitor is on. Same /get-help route; only the category changes. */
export function getHelpHref(pathname: string): string {
  if (under(pathname, TAX_PATHS)) return "/get-help?category=tax-relief";
  if (under(pathname, LOAN_PATHS)) return "/get-help?category=personal-loans";
  if (under(pathname, DEBT_PATHS)) return "/get-help?category=debt-relief";
  return "/get-help";
}

const linkClass = (active: boolean) =>
  `block rounded-xl px-4 py-3 text-sm font-medium transition-colors hover:bg-muted ${
    active ? "bg-primary-soft text-primary" : "text-foreground"
  }`;

const chipClass = (active: boolean) =>
  `inline-flex min-h-11 items-center rounded-full border px-3 text-sm font-medium transition-colors hover:border-primary hover:text-primary ${
    active ? "border-primary bg-primary-soft text-primary" : "border-border text-foreground"
  }`;

const groupHeading = "px-4 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground";

// ---------- desktop ----------

export function DesktopNav({ pathname }: { pathname: string }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const navRef = useRef<HTMLElement>(null);
  const triggers = useRef<Record<string, HTMLButtonElement | null>>({});
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  // When hover has just opened a menu, the click that usually follows must not close it again.
  const hoverOpenedAt = useRef(0);
  const baseId = useId();

  const clearTimer = () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  // Close on navigation.
  useEffect(() => {
    setOpenId(null);
  }, [pathname]);

  // Close on outside click or tap.
  useEffect(() => {
    if (!openId) return;
    const onPointer = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) setOpenId(null);
    };
    document.addEventListener("pointerdown", onPointer);
    return () => document.removeEventListener("pointerdown", onPointer);
  }, [openId]);

  useEffect(() => clearTimer, []);

  const hoverCapable = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const onKeyDown = useCallback(
    (e: ReactKeyboardEvent) => {
      if (e.key === "Escape" && openId) {
        e.preventDefault();
        const id = openId;
        setOpenId(null);
        triggers.current[id]?.focus();
      }
    },
    [openId],
  );

  return (
    <nav ref={navRef} className="hidden items-center lg:flex" aria-label="Main navigation" onKeyDown={onKeyDown}>
      <ul className="flex items-center gap-0.5 xl:gap-1">
        {NAV_SECTIONS.map((section) => {
          const open = openId === section.id;
          const active = isSectionActive(pathname, section);
          const panelId = `${baseId}-${section.id}`;
          return (
            <li
              key={section.id}
              className={section.narrow ? "relative" : undefined}
              onMouseEnter={() => {
                if (!hoverCapable()) return;
                clearTimer();
                if (openId !== section.id) hoverOpenedAt.current = Date.now();
                setOpenId(section.id);
              }}
              onMouseLeave={() => {
                if (!hoverCapable()) return;
                clearTimer();
                closeTimer.current = setTimeout(() => setOpenId((cur) => (cur === section.id ? null : cur)), 150);
              }}
              onBlur={(e) => {
                const next = e.relatedTarget as Node | null;
                if (next && !e.currentTarget.contains(next)) setOpenId((cur) => (cur === section.id ? null : cur));
              }}
            >
              <button
                type="button"
                ref={(el) => {
                  triggers.current[section.id] = el;
                }}
                aria-expanded={open}
                aria-controls={panelId}
                onClick={(e) => {
                  const justHovered = e.detail > 0 && Date.now() - hoverOpenedAt.current < 600;
                  if (open && justHovered) return;
                  setOpenId(open ? null : section.id);
                }}
                className={`flex items-center gap-1 rounded-full px-2.5 py-2 text-sm font-medium transition-colors hover:bg-muted xl:px-3 ${
                  active || open ? "bg-primary-soft text-primary" : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {section.label}
                <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              <DesktopPanel id={panelId} section={section} open={open} pathname={pathname} />
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function DesktopPanel({ id, section, open, pathname }: { id: string; section: NavSection; open: boolean; pathname: string }) {
  const cols = section.groups.length + (section.promo ? 1 : 0);
  const width = section.narrow
    ? "left-0 w-64"
    : cols >= 4
      ? "left-1/2 w-[min(60rem,calc(100vw-2.5rem))] -translate-x-1/2"
      : "left-1/2 w-[min(48rem,calc(100vw-2.5rem))] -translate-x-1/2";
  const grid = section.narrow ? "" : cols >= 4 ? "grid grid-cols-4 gap-2" : "grid grid-cols-3 gap-2";
  return (
    <div
      id={id}
      className={`absolute top-full z-50 rounded-2xl border border-border bg-background p-2 shadow-xl transition ${width} ${
        open ? "visible translate-y-0 opacity-100" : "invisible translate-y-2 opacity-0"
      }`}
    >
      <div className={grid}>
        {section.groups.map((group) => (
          <div key={group.heading}>
            {!section.narrow && <p className={groupHeading}>{group.heading}</p>}
            {group.links.length > 0 && (
              <ul>
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Link href={link.to} className={linkClass(isActiveLink(pathname, link.to))} aria-current={isActiveLink(pathname, link.to) ? "page" : undefined}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
            {group.chips && (
              <ul className="flex flex-wrap gap-2 px-4 pt-2" aria-label={`${section.label} by state`}>
                {group.chips.map((chip) => (
                  <li key={chip.to}>
                    <Link href={chip.to} className={chipClass(isActiveLink(pathname, chip.to))} aria-current={isActiveLink(pathname, chip.to) ? "page" : undefined}>
                      {chip.label}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
        {section.promo && (
          <div className="flex flex-col gap-3 rounded-xl bg-primary-soft/50 p-4">
            <p className="font-display text-base font-semibold text-foreground">{section.promo.title}</p>
            <p className="text-sm text-muted-foreground">{section.promo.text}</p>
            {section.promo.link && (
              <Link href={section.promo.link.to} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-primary hover:underline">
                {section.promo.link.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            )}
            <Link href={section.promo.cta.to} className="btn-cta mt-auto h-11 min-h-0 px-4 text-sm">
              {section.promo.cta.label}
            </Link>
          </div>
        )}
      </div>
      {section.footerLink && (
        <div className="mt-1 border-t border-border px-2 pt-1">
          <Link href={section.footerLink.to} className="inline-flex min-h-11 items-center gap-1 px-2 text-sm font-semibold text-primary hover:underline">
            {section.footerLink.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

// ---------- mobile ----------

export function MobileNav({ pathname, onNavigate }: { pathname: string; onNavigate: () => void }) {
  const baseId = useId();
  const initial = NAV_SECTIONS.find((s) => isSectionActive(pathname, s))?.id ?? null;
  const [openId, setOpenId] = useState<string | null>(initial);

  return (
    <nav className="mt-3 space-y-3" aria-label="Mobile navigation">
      <section className="rounded-2xl border border-border bg-card p-2 shadow-sm" aria-labelledby={`${baseId}-popular`}>
        <p id={`${baseId}-popular`} className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
          Popular tools
        </p>
        <ul className="flex flex-wrap gap-2 px-2 pb-2 pt-1">
          {POPULAR_TOOLS.map((tool) => (
            <li key={tool.to}>
              <Link href={tool.to} onClick={onNavigate} className={chipClass(isActiveLink(pathname, tool.to))} aria-current={isActiveLink(pathname, tool.to) ? "page" : undefined}>
                {tool.label}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="rounded-2xl border border-border bg-card p-2 shadow-sm">
        {NAV_SECTIONS.map((section, i) => {
          const open = openId === section.id;
          const panelId = `${baseId}-${section.id}`;
          const active = isSectionActive(pathname, section);
          return (
            <div key={section.id} className={i > 0 ? "border-t border-border/70" : undefined}>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpenId(open ? null : section.id)}
                className={`flex min-h-12 w-full items-center justify-between gap-3 rounded-xl px-3 text-left text-[15px] font-semibold transition-colors hover:bg-muted ${
                  active ? "text-primary" : "text-foreground"
                }`}
              >
                {section.label}
                <ChevronDown className={`h-5 w-5 shrink-0 transition ${open ? "rotate-180" : ""}`} aria-hidden="true" />
              </button>
              <div id={panelId} hidden={!open} className="pb-2">
                {section.groups.map((group) => (
                  <div key={group.heading}>
                    {section.groups.length > 1 && <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">{group.heading}</p>}
                    <ul className="grid gap-1">
                      {group.links.map((link) => {
                        const isActive = isActiveLink(pathname, link.to);
                        return (
                          <li key={link.to}>
                            <Link
                              href={link.to}
                              onClick={onNavigate}
                              aria-current={isActive ? "page" : undefined}
                              className={`flex min-h-12 items-center rounded-xl px-3 text-[15px] font-medium leading-snug transition-colors ${
                                isActive ? "bg-primary-soft text-primary" : "text-foreground hover:bg-muted"
                              }`}
                            >
                              {link.label}
                            </Link>
                          </li>
                        );
                      })}
                    </ul>
                    {group.chips && (
                      <ul className="flex flex-wrap gap-2 px-3 pt-1" aria-label={`${section.label} by state`}>
                        {group.chips.map((chip) => (
                          <li key={chip.to}>
                            <Link href={chip.to} onClick={onNavigate} className={chipClass(isActiveLink(pathname, chip.to))} aria-current={isActiveLink(pathname, chip.to) ? "page" : undefined}>
                              {chip.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
                {section.promo?.link && (
                  <Link href={section.promo.link.to} onClick={onNavigate} className="mt-1 flex min-h-12 items-center gap-1 rounded-xl px-3 text-[15px] font-semibold text-primary hover:bg-muted">
                    {section.promo.link.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
                {section.promo && (
                  <div className="px-3 pt-2">
                    <Link href={section.promo.cta.to} onClick={onNavigate} className="btn-cta min-h-12 w-full px-3 text-sm">
                      {section.promo.cta.label}
                    </Link>
                  </div>
                )}
                {section.footerLink && (
                  <Link href={section.footerLink.to} onClick={onNavigate} className="mt-1 flex min-h-12 items-center gap-1 rounded-xl px-3 text-[15px] font-semibold text-primary hover:bg-muted">
                    {section.footerLink.label} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </nav>
  );
}
