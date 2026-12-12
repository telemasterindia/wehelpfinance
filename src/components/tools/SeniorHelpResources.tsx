// src/components/tools/SeniorHelpResources.tsx
//
// Free, non-commercial help for older adults with debt, plus the
// not-legal-advice notice. Shared by the senior debt help tool pages.

import { ShieldAlert } from "lucide-react";

const RESOURCES = [
  { label: "Free legal aid near you", name: "LawHelp.org", href: "https://www.lawhelp.org" },
  { label: "Local services for older adults (Eldercare Locator, 1-800-677-1116)", name: "eldercare.acl.gov", href: "https://eldercare.acl.gov" },
  { label: "Nonprofit credit counseling", name: "NFCC.org", href: "https://www.nfcc.org" },
  { label: "Benefits you may be missing", name: "BenefitsCheckUp.org", href: "https://www.benefitscheckup.org" },
  { label: "Report a collector who breaks the rules", name: "CFPB complaint form", href: "https://www.consumerfinance.gov/complaint/" },
];

export function SeniorHelpResources() {
  return (
    <section className="container-page max-w-3xl py-10" aria-labelledby="senior-free-help">
      <h2 id="senior-free-help" className="text-3xl">Free help from real people</h2>
      <ul className="mt-5 grid gap-3">
        {RESOURCES.map((r) => (
          <li key={r.href} className="rounded-2xl border-2 border-border bg-card p-4 text-lg">
            <span className="text-muted-foreground">{r.label}: </span>
            <a href={r.href} target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
              {r.name}
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-4 text-base text-amber-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>
          <strong>Educational information, not legal advice.</strong> WeHelpFinance is not a law firm. These tools
          describe general U.S. federal rules; state laws differ and change. Your answers stay in your browser and are
          never sent to us or sold. For advice about your own case, talk to a licensed attorney or a free legal aid
          office.
        </p>
      </div>
    </section>
  );
}
