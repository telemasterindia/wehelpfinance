// src/components/tools/ToolField.tsx
//
// Reusable, fully-accessible form control for all Financial Tools.
// Matches the existing WeHelpFinance input style exactly (same classes
// as LeadForm / DebtSettlementCalculator inputs) and bakes in the
// label/id pairing, aria-invalid, aria-describedby and role="alert"
// error announcement pattern from the site's accessibility standard.
//
// REMEDIATION SPRINT A (items 6 & 7): two conventions are now
// centralized here so every calculator gets them without editing each
// call site's own markup:
//
//   1. Every placeholder is rendered as "e.g. <value>" so a realistic
//      example number (e.g. "15,000") can never be mistaken for a
//      value the site already knows about the visitor. Call sites keep
//      passing their own bare example value exactly as before — this
//      component adds the "e.g." once, in one place. A prefix/suffix
//      (e.g. "$", "%") is shown as a separate visual affordance next to
//      the input and is intentionally NOT duplicated inside the
//      placeholder text.
//
//   2. `required` renders a visible "*" next to the label (plus a
//      screen-reader-only "required" and native aria-required/required
//      attributes) so a mandatory field is never ambiguous. Only pass
//      `required` for fields the calculation genuinely cannot run
//      without — optional fields must not set it.

"use client";

import type { ChangeEvent } from "react";

export interface ToolFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (e: ChangeEvent<HTMLInputElement>) => void;
  /** Visual prefix inside the input, e.g. "$" */
  prefix?: string;
  /** Visual suffix inside the input, e.g. "%" */
  suffix?: string;
  /** Bare example value, e.g. "15,000" — rendered as "e.g. 15,000".
   *  Don't include "$"/"%" here when prefix/suffix already shows it. */
  placeholder?: string;
  error?: string;
  /** Compact variant for dense multi-column debt rows. */
  size?: "md" | "lg";
  inputMode?: "decimal" | "numeric" | "text";
  autoComplete?: string;
  srOnlyLabel?: boolean;
  /** Only set for fields the calculation cannot run without. Shows a
   *  visible "*" and wires native required/aria-required. */
  required?: boolean;
}

function exampleText(placeholder?: string): string | undefined {
  if (!placeholder) return undefined;
  return /^e\.?g\.?\s/i.test(placeholder) ? placeholder : `e.g. ${placeholder}`;
}

export function ToolField({
  id,
  label,
  value,
  onChange,
  prefix,
  suffix,
  placeholder,
  error,
  size = "md",
  inputMode = "decimal",
  autoComplete = "off",
  srOnlyLabel = false,
  required = false,
}: ToolFieldProps) {
  const errorId = `${id}-error`;
  const height = size === "lg" ? "h-14 text-lg" : "h-12 text-base";
  const padLeft = prefix ? "pl-9" : "pl-4";
  const padRight = suffix ? "pr-10" : "pr-4";

  return (
    <div className="w-full">
      <label
        htmlFor={id}
        className={
          srOnlyLabel
            ? "sr-only"
            : "mb-1.5 block text-sm font-medium text-foreground"
        }
      >
        {label}
        {required && (
          <>
            <span aria-hidden="true" className="ml-0.5 text-destructive">*</span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </label>
      <div className="relative">
        {prefix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            {prefix}
          </span>
        )}
        <input
          id={id}
          type="text"
          inputMode={inputMode}
          autoComplete={autoComplete}
          value={value}
          onChange={onChange}
          placeholder={exampleText(placeholder)}
          required={required}
          aria-required={required || undefined}
          aria-invalid={!!error}
          aria-describedby={error ? errorId : undefined}
          className={`${height} w-full rounded-xl border border-input bg-background ${padLeft} ${padRight} text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20`}
        />
        {suffix && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground"
          >
            {suffix}
          </span>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
