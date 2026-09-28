"use client";

// components/CityConsultationForm.tsx
//
// Sprint G.3 form-UX correction — a compact, single-step consultation
// form for the 5 city guide pages (Miami, Tampa, Orlando, Nashville,
// Memphis), replacing LeadForm's 3-step wizard on those pages only.
//
// WHY A SEPARATE COMPONENT rather than editing LeadForm.tsx directly:
// LeadForm is the shared form used across the hub pages and all 21
// existing /debt-settlement/{city} pages. The Business Owner's required
// field set for the city guide pages (a single screen: name/phone/email
// + 3 qualification selects, no Last Name, no State, no "in collections"
// question, no notes field, plus a new Credit Rating field the
// debt-relief category doesn't currently ask) is a materially different
// form, not a trimmed version of the same one. Changing LeadForm itself
// to match would alter the form on every other page that renders it —
// exactly the "unrelated changes" this correction is scoped to avoid.
// This component instead REUSES LeadForm's validation, submission,
// consent, and analytics building blocks (exported from LeadForm.tsx
// for this purpose) rather than reimplementing them.
//
// BACKEND COMPATIBILITY (see Sprint G.3 form-fix report for the full
// field-mapping table): submits to the exact same Web3Forms endpoint,
// with the exact same JSON payload shape `sendFinalLead` already sends
// site-wide — no new backend field, column, or endpoint. "Total
// Unsecured Debt" and "Employment Status" reuse the exact option
// strings already used by LeadForm's own debt-relief category (so the
// values landing in the lead notification email are identical to what
// every other debt-relief page already sends). "Credit Rating" is a new
// field for this category, but the underlying payload key
// (`credit_score`) already exists in the shared payload shape (used by
// the personal-loan category) — see the report for why its option
// labels were simplified per the Business Owner's explicit spec rather
// than reusing the personal-loan category's numeric-range labels.
// "State" is not asked — the city already establishes it, so it's
// passed through automatically from `city.stateAbbr`.

import { useState, type FormEvent } from "react";
import { ArrowRight, Phone } from "lucide-react";
import { ConsentCheckbox } from "@/components/shared/ConsentCheckbox";
import { CONSENT_VERSION, CONSENT_REQUIRED_ERROR } from "@/lib/leads/consent";
import {
  validatePhone,
  validateEmail,
  getUtm,
  getLandingPage,
  track,
  W3F_KEY,
  W3F_URL,
  type Category,
} from "@/components/LeadForm";
import { getContextualFormHeading } from "@/lib/leads/formHeading";
import { trackPhoneClick } from "@/lib/calculators/track";

// Same option strings LeadForm's debt-relief category already sends —
// preserves the existing backend values rather than inventing new ones.
const DEBT_OPTIONS = [
  "Under $7,500",
  "$7,500 - $10,000",
  "$10,000 - $25,000",
  "$25,000 - $50,000",
  "$50,000 - $100,000",
  "$100,000+",
];
const EMPLOYMENT_OPTIONS = [
  "Employed full-time",
  "Employed part-time",
  "Self-employed",
  "Unemployed",
  "Retired",
];
// New, simplified labels per the Business Owner's explicit spec for this
// form (no numeric score ranges) — sent as-is in the existing
// `credit_score` payload field, which has no fixed server-side enum
// (Web3Forms relays whatever string is sent), so this doesn't break
// anything the personal-loan category's own labels rely on.
const CREDIT_OPTIONS = ["Excellent", "Good", "Fair", "Poor", "Not sure"];

type FormState = {
  firstName: string;
  phone: string;
  email: string;
  debtAmount: string;
  employment: string;
  creditRating: string;
  consentGiven: boolean;
};

const EMPTY: FormState = {
  firstName: "",
  phone: "",
  email: "",
  debtAmount: "",
  employment: "",
  creditRating: "",
  consentGiven: false,
};

export function CityConsultationForm({
  citySlug,
  cityLabel,
  stateAbbr,
  category = "debt-relief",
}: {
  /** e.g. "miami" — used only as a lead-attribution source slug. */
  citySlug: string;
  /** e.g. "Miami" — used only in on-page copy, not transmitted as a field beyond the existing `landing_page`/`source_tool` context. */
  cityLabel: string;
  /** e.g. "FL" — passed through automatically as the lead's state field; the user is never asked for it. */
  stateAbbr: string;
  /** Drives both the "for {city} {service}" heading and the lead's
   *  `category` payload field. Defaults to "debt-relief" since every
   *  current caller (the 5 city guide pages) is that vertical; passing a
   *  different existing Category makes this component reusable for a
   *  future city + personal-loans/tax-relief page without further
   *  changes here. */
  category?: Category;
}) {
  const [data, setData] = useState<FormState>(EMPTY);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const update = (patch: Partial<FormState>) => setData((d) => ({ ...d, ...patch }));

  const isValid =
    data.firstName.trim().length > 0 &&
    !validatePhone(data.phone) &&
    !validateEmail(data.email) &&
    !!data.debtAmount &&
    !!data.employment &&
    !!data.creditRating &&
    data.consentGiven;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || submitted) return;

    const pErr = validatePhone(data.phone);
    const eErr = validateEmail(data.email);
    setPhoneError(pErr);
    setEmailError(eErr);
    if (pErr || eErr || !data.firstName.trim() || !data.debtAmount || !data.employment || !data.creditRating) return;

    if (!data.consentGiven) {
      setConsentError(CONSENT_REQUIRED_ERROR);
      return;
    }
    setConsentError(null);
    setSubmitError(null);
    setSubmitting(true);

    const utm = getUtm();
    try {
      const res = await fetch(W3F_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: W3F_KEY,
          subject: `New Debt Relief Lead - ${cityLabel}, ${stateAbbr} - ${data.debtAmount}`,
          // Lead Email Notification Fix: see LeadForm.tsx's sendFinalLead
          // for the full rationale — from_name identifies the business
          // (never the customer) as the Gmail sender; replyto is set
          // explicitly to the customer's email so "Reply" in Gmail
          // addresses them.
          from_name: "WeHelpFinance Leads",
          replyto: data.email,
          first_name: data.firstName.trim(),
          last_name: "",
          phone: data.phone,
          email: data.email,
          category: "Debt Relief",
          qualifier: data.debtAmount,
          debt_amount: data.debtAmount,
          loan_amount: "",
          tax_debt: "",
          credit_score: data.creditRating,
          employment: data.employment,
          irs_notice: "",
          state: stateAbbr,
          in_collections: "",
          notes: "",
          utm_source: utm.utm_source ?? "",
          utm_medium: utm.utm_medium ?? "",
          utm_campaign: utm.utm_campaign ?? "",
          utm_term: utm.utm_term ?? "",
          utm_content: utm.utm_content ?? "",
          gclid: utm.gclid ?? "",
          fbclid: utm.fbclid ?? "",
          landing_page: getLandingPage(),
          source_tool: `city_${citySlug}`,
          timestamp: new Date().toISOString(),
          consent_given: data.consentGiven ? "yes" : "no",
          consent_version: CONSENT_VERSION,
          botcheck: "",
        }),
      });
      const json = (await res.json()) as { success: boolean; message?: string };
      if (!res.ok || !json.success) {
        setSubmitError(json.message ?? "Something went wrong submitting your information. Please try again, or call us directly.");
        setSubmitting(false);
        return;
      }
    } catch {
      setSubmitError("Network error - please try again, or call us directly.");
      setSubmitting(false);
      return;
    }

    setSubmitted(true);
    track("generate_lead", { lead_type: "debt-relief", lead_state: stateAbbr, event_label: `city_${citySlug}` });
    window.location.href = "/thank-you";
  }

  return (
    <div className="surface-card">
      <h3 className="text-xl">{getContextualFormHeading(cityLabel, category)}</h3>
      <p className="mt-1 text-sm text-muted-foreground">
        Give us your basic information so you can discuss available options.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-4 space-y-3.5">
        <FormField label="First name" htmlFor="city-first-name">
          <input
            id="city-first-name"
            type="text"
            required
            autoComplete="given-name"
            value={data.firstName}
            onChange={(e) => update({ firstName: e.target.value })}
            className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
          />
        </FormField>

        <FormField label="Phone number" error={phoneError} htmlFor="city-phone" errorId="city-phone-error">
          <div className="relative">
            <Phone className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" aria-hidden="true" />
            <input
              id="city-phone"
              type="tel"
              required
              inputMode="tel"
              autoComplete="tel"
              placeholder="(555) 123-4567"
              value={data.phone}
              onChange={(e) => { update({ phone: e.target.value }); setPhoneError(null); }}
              onBlur={() => setPhoneError(validatePhone(data.phone))}
              aria-invalid={!!phoneError}
              aria-describedby={phoneError ? "city-phone-error" : undefined}
              className={`h-12 w-full rounded-xl border-2 bg-background pl-11 pr-4 text-base font-medium focus:outline-none ${
                phoneError ? "border-destructive focus:border-destructive" : "border-primary/40 focus:border-primary"
              }`}
            />
          </div>
        </FormField>

        <FormField label="Email address" error={emailError} htmlFor="city-email" errorId="city-email-error">
          <input
            id="city-email"
            type="email"
            required
            autoComplete="email"
            placeholder="you@example.com"
            value={data.email}
            onChange={(e) => { update({ email: e.target.value }); setEmailError(null); }}
            onBlur={() => { if (data.email) setEmailError(validateEmail(data.email)); }}
            aria-invalid={!!emailError}
            aria-describedby={emailError ? "city-email-error" : undefined}
            className={`h-12 w-full rounded-xl border bg-background px-4 text-base focus:outline-none focus:ring-2 focus:ring-primary/20 ${
              emailError ? "border-destructive focus:border-destructive" : "border-input focus:border-primary"
            }`}
          />
        </FormField>

        <FormField label="Total unsecured debt" htmlFor="city-debt">
          <SelectField id="city-debt" value={data.debtAmount} onChange={(v) => update({ debtAmount: v })} options={DEBT_OPTIONS} />
        </FormField>

        <FormField label="Employment status" htmlFor="city-employment">
          <SelectField id="city-employment" value={data.employment} onChange={(v) => update({ employment: v })} options={EMPLOYMENT_OPTIONS} />
        </FormField>

        <FormField label="Credit rating" htmlFor="city-credit">
          <SelectField id="city-credit" value={data.creditRating} onChange={(v) => update({ creditRating: v })} options={CREDIT_OPTIONS} />
        </FormField>

        {submitError && (
          <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
            {submitError}{" "}
            <a
              href="tel:+17183604806"
              onClick={() => trackPhoneClick("content", { page_type: "city", service: category, city: cityLabel, state: stateAbbr, source_tool: `city_${citySlug}` })}
              className="font-semibold underline"
            >
              Call (718) 360-4806
            </a>
          </div>
        )}

        <ConsentCheckbox
          id="city-consent"
          checked={data.consentGiven}
          onChange={(checked) => { update({ consentGiven: checked }); if (checked) setConsentError(null); }}
          error={consentError}
        />

        <button
          type="submit"
          disabled={submitting || submitted || !isValid}
          className="btn-cta w-full disabled:cursor-not-allowed disabled:opacity-60"
        >
          {submitting ? (
            <span className="flex items-center justify-center gap-2">
              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
              </svg>
              Submitting...
            </span>
          ) : (
            <>See My Options <ArrowRight className="h-4 w-4" aria-hidden="true" /></>
          )}
        </button>
      </form>
    </div>
  );
}

function FormField({
  label,
  children,
  error,
  htmlFor,
  errorId,
}: {
  label: string;
  children: React.ReactNode;
  error?: string | null;
  htmlFor: string;
  errorId?: string;
}) {
  return (
    <div>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      {children}
      {error && (
        <span id={errorId} className="mt-1 block text-xs font-medium text-destructive" role="alert">{error}</span>
      )}
    </div>
  );
}

function SelectField({
  id,
  value,
  onChange,
  options,
}: {
  id: string;
  value: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      id={id}
      required
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
    >
      <option value="" disabled>Select...</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
