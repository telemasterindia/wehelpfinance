// src/components/shared/ConsentCheckbox.tsx
//
// Shared, unchecked-by-default consent checkbox used by every
// lead-capture surface (LeadForm, FinancialConsultationModal) so the
// consent UX and wording stay identical everywhere it appears.
//
// See src/lib/leads/consent.ts for the PROVISIONAL WORDING notice —
// this component only renders that copy; it does not decide it.

"use client";

import Link from "next/link";
import {
  CONSENT_DISCLOSURE_TEXT,
  CONSENT_PRIVACY_LEAD_IN,
  CONSENT_PRIVACY_LINK_TEXT,
} from "@/lib/leads/consent";

export function ConsentCheckbox({
  id,
  checked,
  onChange,
  error,
}: {
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
  error?: string | null;
}) {
  const errorId = `${id}-error`;

  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="flex items-start gap-3 text-xs leading-relaxed text-muted-foreground">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-input text-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
        />
        <span>
          {/* Rendered text must equal CONSENT_DISPLAYED_TEXT (consent.ts),
              which is what each lead stores as its consent evidence. */}
          {CONSENT_DISCLOSURE_TEXT} {CONSENT_PRIVACY_LEAD_IN}{" "}
          <Link href="/privacy" className="text-primary underline">
            {CONSENT_PRIVACY_LINK_TEXT}
          </Link>
          .
        </span>
      </label>
      {error && (
        <span id={errorId} role="alert" className="text-xs font-medium text-destructive">
          {error}
        </span>
      )}
    </div>
  );
}
