// src/components/tools/SeniorHelpResources.tsx
//
// Free help from our team for older adults with debt, plus the
// not-legal-advice notice. Shared by the senior debt help tool pages.

import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function SeniorHelpResources() {
  return (
    <section className="container-page max-w-3xl py-10" aria-labelledby="senior-free-help">
      <h2 id="senior-free-help" className="text-3xl">Free help from real people</h2>
      <div className="mt-5 rounded-2xl border-2 border-border bg-card p-6 text-lg">
        <p className="text-foreground">
          Talk to one of our debt specialists for free. We&rsquo;ll look at your debts, your income and what you own,
          and explain your options in plain English. There&rsquo;s no cost and no obligation.
        </p>
        <Link
          href="/get-help"
          className="mt-4 inline-flex min-h-14 items-center rounded-xl bg-primary px-6 text-lg font-semibold text-primary-foreground hover:opacity-90"
        >
          Get my free debt review
        </Link>
      </div>
      <div className="mt-6 flex gap-3 rounded-2xl border border-amber-300/60 bg-amber-50 px-4 py-4 text-base text-amber-950">
        <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
        <p>
          <strong>Educational information, not legal advice.</strong> WeHelpFinance is not a law firm. These tools
          describe general U.S. federal rules; state laws differ and change. Your answers stay in your browser and are
          never sent to us or sold. For help with your own situation, talk to our team.
        </p>
      </div>
    </section>
  );
}
