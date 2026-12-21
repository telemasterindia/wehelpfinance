"use client";

// ─────────────────────────────────────────────────────────────────
// REMEDIATION SPRINT A (P0): this form previously transmitted the
// user's phone number to Web3Forms on phone-field blur, before the
// user reached the consent disclosure or clicked Submit. That
// pre-submit PII transmission has been removed — see git history for
// the prior `sendPartialLead()` implementation. The ONLY network
// transmission in this component now happens in `sendFinalLead()`,
// called from `onSubmit()` after the user explicitly submits AND has
// checked the consent box below. See src/lib/leads/consent.ts for the
// consent copy's provisional/not-counsel-reviewed status.
// ─────────────────────────────────────────────────────────────────

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock, Phone } from "lucide-react";
import { ConsentCheckbox } from "@/components/shared/ConsentCheckbox";
import { CONSENT_REQUIRED_ERROR } from "@/lib/leads/consent";
import { getContextualFormHeading } from "@/lib/leads/formHeading";
import { derivePageType, trackPhoneClick } from "@/lib/calculators/track";
import { HoneypotField } from "@/components/shared/HoneypotField";
import { getUtm, newLeadId, submitLead } from "@/lib/leads/submitLead";
import { trackLeadSuccess, trackLeadUnconfirmed } from "@/lib/leads/leadAnalytics";
import { validateEmail, validateName, validatePhone } from "@/lib/leads/validation";

// Re-exported so existing imports keep working; the rules themselves now
// live in src/lib/leads/validation.ts and are shared by every form.
export { stripPhone, validatePhone, validateEmail } from "@/lib/leads/validation";
export { getUtm, getLandingPage, W3F_KEY, W3F_URL } from "@/lib/leads/submitLead";

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

export type Category = "debt-relief" | "personal-loan" | "personal-loans" | "tax-relief";

export type LeadData = {
  category?: Category;
  debtAmount?: string;
  loanAmount?: string;
  taxDebt?: string;
  creditScore?: string;
  employment?: string;
  irsNotice?: string;
  state?: string;
  firstName?: string;
  lastName?: string;
  email?: string;
  phone?: string;
  notes?: string;
  inCollections?: string;
  utm?: Record<string, string>;
  consentGiven?: boolean;
};

const STATES = [
  "AL","AK","AZ","AR","CA","CO","CT","DE","DC","FL","GA","HI","ID","IL","IN","IA",
  "KS","KY","LA","ME","MD","MA","MI","MN","MS","MO","MT","NE","NV","NH","NJ",
  "NM","NY","NC","ND","OH","OK","OR","PA","RI","SC","SD","TN","TX","UT","VT",
  "VA","WA","WV","WI","WY",
];

const CAT_LABEL: Record<Category, string> = {
  "debt-relief": "Debt Relief",
  "personal-loan": "Personal Loan",
  "personal-loans": "Personal Loans",
  "tax-relief": "Tax Relief",
};

const NOTES_MAX = 500;

export function track(event: string, params?: Record<string, string | undefined>) {
  try {
    window.gtag?.("event", event, { event_category: "Lead Form", ...params });
  } catch {
    // Analytics errors should never block the form.
  }
}

/** Which page a lead came from when no calculator `source` was passed.
 *  Before the Dec 2026 audit every embedded form reported "get_help_direct",
 *  so a lead from a blog post or state page looked like a /get-help lead. */
function defaultSourceTool(): string {
  if (typeof window === "undefined") return "get_help_direct";
  const path = window.location.pathname;
  if (path === "/get-help") return "get_help_direct";
  const type = derivePageType(path);
  return type === "page" ? `page_${path.replace(/^\/|\/$/g, "").replace(/[^a-z0-9]+/gi, "_") || "home"}` : `${type}_page`;
}

async function sendFinalLead(
  data: LeadData,
  source: string | undefined,
  honeypot: string,
  leadId: string,
) {
  let qualifier = "";
  if (data.category === "debt-relief") qualifier = data.debtAmount ?? "";
  if (data.category === "personal-loan" || data.category === "personal-loans") qualifier = data.loanAmount ?? "";
  if (data.category === "tax-relief") qualifier = data.taxDebt ?? "";
  return submitLead(
    {
      first_name: data.firstName?.trim() ?? "",
      last_name: data.lastName?.trim() ?? "",
      phone: data.phone ?? "",
      email: data.email ?? "",
      category: CAT_LABEL[data.category ?? "debt-relief"] ?? "",
      qualifier,
      debt_amount: data.debtAmount ?? "",
      loan_amount: data.loanAmount ?? "",
      tax_debt: data.taxDebt ?? "",
      credit_score: data.creditScore ?? "",
      employment: data.employment ?? "",
      irs_notice: data.irsNotice ?? "",
      state: data.state ?? "",
      in_collections: data.inCollections ?? "",
      notes: data.notes ?? "",
      source_tool: source ?? defaultSourceTool(),
    },
    {
      formId: "main_lead_form",
      leadId,
      subject: `New ${CAT_LABEL[data.category ?? "debt-relief"]} Lead - ${data.state ?? "Unknown State"} - ${qualifier}`,
      honeypot,
      includeConsent: true,
      consentGiven: !!data.consentGiven,
    },
  );
}

export function LeadForm({
  defaultCategory,
  source,
  city,
}: {
  defaultCategory?: Category;
  /** Safe, non-PII context slug identifying the calculator/page that
   *  linked here (e.g. "personal_loan_calculator"). Used only for lead
   *  attribution — never influences validation or eligibility. */
  source?: string;
  /** e.g. "Dallas" — display-only context for the step-2 heading
   *  ("A few quick details for Dallas debt relief") on the existing
   *  /debt-settlement/{city} pages. Never transmitted as a field itself
   *  (the existing `state` field already carries geography); omit on
   *  pages with no city context (hub pages, calculators) and the
   *  heading falls back to the plain service-only phrasing. */
  city?: string;
}) {
  const [step, setStep] = useState(defaultCategory ? 2 : 1);
  const [data, setData] = useState<LeadData>({ category: defaultCategory, utm: {} });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [phoneError, setPhoneError] = useState<string | null>(null);
  const [emailError, setEmailError] = useState<string | null>(null);
  const [firstNameError, setFirstNameError] = useState<string | null>(null);
  const [lastNameError, setLastNameError] = useState<string | null>(null);
  const [honeypot, setHoneypot] = useState("");
  const [consentError, setConsentError] = useState<string | null>(null);
  const phoneEnteredRef = useRef(false);
  const startedRef = useRef(false);
  // One lead ID for every retry of this form, so the database keeps one row.
  const leadIdRef = useRef<string | null>(null);

  useEffect(() => {
    const utm = getUtm();
    setData((d) => ({ ...d, utm }));
    try {
      if (!sessionStorage.getItem("whf_landing")) {
        sessionStorage.setItem("whf_landing", window.location.href);
      }
      if (Object.keys(utm).length) {
        sessionStorage.setItem("whf_utm", JSON.stringify(utm));
      }
    } catch {
      // Ignore unavailable storage.
    }
    // A view, not a start. This used to be sent as "form_start", which
    // fired on page load (not on interaction) and shared its name with
    // GA4's own automatic form_start event (Dec 2026 form audit, D6).
    track("lead_form_view", { event_label: source });
  }, [source]);

  function markStarted() {
    if (startedRef.current) return;
    startedRef.current = true;
    track("lead_form_started", { event_label: source, form_id: "main_lead_form" });
  }

  const update = (patch: Partial<LeadData>) => {
    markStarted();
    setData((d) => ({ ...d, ...patch }));
  };

  function pickCategory(c: Category) {
    update({ category: c });
    setStep(2);
    track("step_1_complete", { event_label: c });
  }

  function next2() {
    setStep(3);
    track("step_2_complete", { event_label: data.category });
  }

  function onPhoneBlur() {
    // Validation only — no network request. A prior version of this
    // handler transmitted the phone number to Web3Forms here, before
    // the user ever reached the consent checkbox or clicked Submit.
    // That has been removed (Remediation Sprint A, item 1).
    const err = validatePhone(data.phone ?? "");
    setPhoneError(err);
    if (!err && !phoneEnteredRef.current) {
      phoneEnteredRef.current = true;
      // Funnel-only signal (no phone digits, no PII) — safe to keep.
      track("phone_entered", { event_label: data.category });
    }
  }

  function onEmailBlur() {
    if (data.email) {
      setEmailError(validateEmail(data.email));
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitted || submitting) return;

    // First and last name were never checked before (the form uses
    // noValidate), so leads could arrive with blank names (audit D5).
    const fErr = validateName(data.firstName ?? "", "first name");
    const lErr = validateName(data.lastName ?? "", "last name");
    const pErr = validatePhone(data.phone ?? "");
    const eErr = validateEmail(data.email ?? "");
    setFirstNameError(fErr);
    setLastNameError(lErr);
    setPhoneError(pErr);
    setEmailError(eErr);
    if (fErr || lErr || pErr || eErr) return;

    if (!data.consentGiven) {
      setConsentError(CONSENT_REQUIRED_ERROR);
      return;
    }
    setConsentError(null);

    setSubmitError(null);
    setSubmitting(true);
    leadIdRef.current ??= newLeadId();
    const result = await sendFinalLead({ ...data }, source, honeypot, leadIdRef.current);
    if (!result.ok) {
      if (result.kind === "unconfirmed") {
        trackLeadUnconfirmed({ formId: "main_lead_form", leadId: result.leadId, backupSent: !!result.backupSent });
      }
      setSubmitError(result.error);
      setSubmitting(false);
      return;
    }
    setSubmitted(true);
    if (!result.suppressed) {
      // Waits (max 1.5 s) for GA4 to take the event before leaving the page,
      // so the redirect can't cancel the conversion (audit R3).
      await trackLeadSuccess({
        formId: "main_lead_form",
        leadId: result.leadId,
        leadType: data.category,
        leadState: data.state,
        debtAmount: data.debtAmount,
        leadSource: source ?? defaultSourceTool(),
      });
    }
    window.location.href = "/thank-you";
  }

  return (
    <div className="surface-card">
      <ProgressBar step={step} />
      <div role="status" aria-live="polite" className="sr-only">
        Step {step} of 3: {step === 1 ? "Select your category" : step === 2 ? "Tell us about your situation" : "Your contact information"}
      </div>

      {step === 1 && (
        <div>
          <h3 className="text-xl">What do you need help with?</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick the area where you'd like support. It's free, with no obligation.
          </p>
          <div className="mt-5 grid gap-3">
            {(["debt-relief", "personal-loans", "tax-relief"] as Category[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => pickCategory(c)}
                className="flex min-h-14 items-center justify-between rounded-2xl border border-border bg-background px-5 text-left text-base font-medium transition hover:border-primary hover:bg-primary-soft/40"
              >
                {CAT_LABEL[c]}
                <ArrowRight className="h-5 w-5 text-primary" aria-hidden="true" />
              </button>
            ))}
          </div>
        </div>
      )}

      {step === 2 && data.category && (
        <form onSubmit={(e) => { e.preventDefault(); next2(); }} className="space-y-4">
          <StepHeader title={getContextualFormHeading(city, data.category)} onBack={() => setStep(1)} />

          {data.category === "debt-relief" && (
            <>
              <Field label="Total unsecured debt">
                <Select
                  value={data.debtAmount}
                  onChange={(v) => update({ debtAmount: v })}
                  options={["Under $7,500", "$7,500 - $10,000", "$10,000 - $25,000", "$25,000 - $50,000", "$50,000 - $100,000", "$100,000+"]}
                />
                {data.debtAmount === "Under $7,500" && (
                  <p className="mt-2 rounded-lg bg-primary-soft/60 p-3 text-xs text-foreground">
                    Debt settlement programs typically require $7,500 or more. You may be a better fit for a{" "}
                    <Link href="/personal-loans" className="font-semibold text-primary underline">Personal Loan</Link>.
                  </p>
                )}
              </Field>
              <Field label="Employment status">
                <Select
                  value={data.employment}
                  onChange={(v) => update({ employment: v })}
                  options={["Employed full-time", "Employed part-time", "Self-employed", "Unemployed", "Retired"]}
                />
              </Field>
            </>
          )}

          {(data.category === "personal-loan" || data.category === "personal-loans") && (
            <>
              <Field label="Loan amount needed">
                <Select
                  value={data.loanAmount}
                  onChange={(v) => update({ loanAmount: v })}
                  options={["Under $5,000", "$5,000 - $15,000", "$15,000 - $35,000", "$35,000 - $50,000", "$50,000+"]}
                />
              </Field>
              <Field label="Credit score range">
                <Select
                  value={data.creditScore}
                  onChange={(v) => update({ creditScore: v })}
                  options={["Excellent (720+)", "Good (660-719)", "Fair (600-659)", "Poor (below 600)", "Not sure"]}
                />
              </Field>
            </>
          )}

          {data.category === "tax-relief" && (
            <>
              <Field label="Estimated tax debt">
                <Select
                  value={data.taxDebt}
                  onChange={(v) => update({ taxDebt: v })}
                  options={["Under $10,000", "$10,000 - $25,000", "$25,000 - $50,000", "$50,000 - $100,000", "$100,000+"]}
                />
              </Field>
              <Field label="Have you received an IRS notice?">
                <Select value={data.irsNotice} onChange={(v) => update({ irsNotice: v })} options={["Yes", "No", "Not sure"]} />
              </Field>
              <Field label="Current employment status">
                <Select
                  value={data.employment}
                  onChange={(v) => update({ employment: v })}
                  options={["Employed full-time", "Employed part-time", "Self-employed", "1099", "Unemployed", "Retired"]}
                />
              </Field>
            </>
          )}

          <Field label="State">
            <Select value={data.state} onChange={(v) => update({ state: v })} options={STATES} />
          </Field>

          <button type="submit" className="btn-cta w-full">
            Continue <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </form>
      )}

      {step === 3 && (
        <form onSubmit={onSubmit} className="relative space-y-4" noValidate>
          <StepHeader title="Where should our specialist reach you?" onBack={() => setStep(2)} />

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="First name" htmlFor="lead-first-name" error={firstNameError} errorId="lead-first-name-error">
              <Input id="lead-first-name" value={data.firstName} onChange={(v) => { update({ firstName: v }); setFirstNameError(null); }} autoComplete="given-name" required />
            </Field>
            <Field label="Last name" htmlFor="lead-last-name" error={lastNameError} errorId="lead-last-name-error">
              <Input id="lead-last-name" value={data.lastName} onChange={(v) => { update({ lastName: v }); setLastNameError(null); }} autoComplete="family-name" required />
            </Field>
          </div>

          <Field label="Email" error={emailError} htmlFor="lead-email" errorId="lead-email-error">
            <input
              id="lead-email"
              type="email"
              required
              autoComplete="email"
              placeholder="you@example.com"
              value={data.email ?? ""}
              onChange={(e) => { update({ email: e.target.value }); setEmailError(null); }}
              onBlur={onEmailBlur}
              aria-invalid={!!emailError}
              aria-describedby={emailError ? "lead-email-error" : undefined}
              className={`h-12 w-full rounded-xl border bg-background px-4 text-base focus:outline-none focus:ring-2 focus:ring-primary/20 ${
                emailError ? "border-destructive focus:border-destructive" : "border-input focus:border-primary"
              }`}
            />
          </Field>

          <Field label="Phone number" hint="A specialist will call you - usually within 1 business day." error={phoneError} htmlFor="lead-phone" errorId="lead-phone-error" hintId="lead-phone-hint">
            <div className="relative">
              <Phone className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-primary" aria-hidden="true" />
              <input
                id="lead-phone"
                type="tel"
                required
                inputMode="tel"
                autoComplete="tel"
                placeholder="(555) 123-4567"
                value={data.phone ?? ""}
                onChange={(e) => { update({ phone: e.target.value }); setPhoneError(null); }}
                onBlur={onPhoneBlur}
                aria-invalid={!!phoneError}
                aria-describedby={phoneError ? "lead-phone-error" : "lead-phone-hint"}
                className={`h-14 w-full rounded-2xl border-2 bg-background pl-12 pr-4 text-lg font-semibold tracking-wide focus:outline-none ${
                  phoneError ? "border-destructive focus:border-destructive" : "border-primary/40 focus:border-primary"
                }`}
              />
            </div>
          </Field>

          <Field label="Are any of your accounts currently in collections?">
            <div className="flex gap-3">
              {["Yes", "No", "Not Sure"].map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => update({ inCollections: opt })}
                  className={`flex-1 rounded-xl border py-3 text-sm font-medium transition ${
                    data.inCollections === opt
                      ? "border-primary bg-primary-soft text-primary"
                      : "border-border bg-background text-foreground hover:border-primary/50"
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </Field>

          <Field label="Tell us more about your situation (optional)" htmlFor="lead-notes">
            <textarea
              id="lead-notes"
              maxLength={NOTES_MAX}
              rows={3}
              placeholder="E.g. I have 3 credit cards maxed out and a medical bill in collections..."
              value={data.notes ?? ""}
              onChange={(e) => update({ notes: e.target.value })}
              className="w-full resize-none rounded-xl border border-input bg-background px-4 py-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
            <span className="mt-1 block text-right text-xs text-muted-foreground">
              {(data.notes ?? "").length}/{NOTES_MAX}
            </span>
          </Field>

          <HoneypotField value={honeypot} onChange={setHoneypot} />

          <input type="hidden" name="utm_source" value={data.utm?.utm_source ?? ""} readOnly />
          <input type="hidden" name="utm_medium" value={data.utm?.utm_medium ?? ""} readOnly />
          <input type="hidden" name="utm_campaign" value={data.utm?.utm_campaign ?? ""} readOnly />
          <input type="hidden" name="utm_term" value={data.utm?.utm_term ?? ""} readOnly />
          <input type="hidden" name="utm_content" value={data.utm?.utm_content ?? ""} readOnly />
          <input type="hidden" name="gclid" value={data.utm?.gclid ?? ""} readOnly />
          <input type="hidden" name="fbclid" value={data.utm?.fbclid ?? ""} readOnly />

          {submitError && (
            <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive">
              {submitError}{" "}
              <a
                href="tel:+17183604806"
                onClick={() => trackPhoneClick("content", { service: data.category, city, source_tool: source })}
                className="font-semibold underline"
              >
                Call (718) 360-4806
              </a>
            </div>
          )}

          {/* Affirmative, unchecked-by-default consent — required before
              submission. Wording is provisional; see src/lib/leads/consent.ts. */}
          <ConsentCheckbox
            id="lead-consent"
            checked={!!data.consentGiven}
            onChange={(checked) => {
              update({ consentGiven: checked });
              if (checked) setConsentError(null);
            }}
            error={consentError}
          />

          <button
            type="submit"
            disabled={submitting || submitted || !data.consentGiven}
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
              <>Get My Free Consultation <ArrowRight className="h-4 w-4" aria-hidden="true" /></>
            )}
          </button>

          <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            We never sell your information to unrelated third parties; we share it only with providers matched to your request.
          </p>
        </form>
      )}
    </div>
  );
}

function StepHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <h3 className="text-xl">{title}</h3>
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-sm text-muted-foreground hover:bg-muted"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
      </button>
    </div>
  );
}

function ProgressBar({ step }: { step: number }) {
  return (
    <div className="mb-5 flex items-center gap-2">
      {[1, 2, 3].map((i) => (
        <div
          key={i}
          className={`h-1.5 flex-1 rounded-full transition-colors ${i <= step ? "bg-primary" : "bg-muted"}`}
        />
      ))}
      <span className="ml-2 text-xs font-medium text-muted-foreground">Step {step} of 3</span>
    </div>
  );
}

function Field({
  label,
  children,
  hint,
  error,
  htmlFor,
  errorId,
  hintId,
}: {
  label: string;
  children: ReactNode;
  hint?: string;
  error?: string | null;
  htmlFor?: string;
  errorId?: string;
  hintId?: string;
}) {
  return (
    <div className="block">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium text-foreground">{label}</label>
      ) : (
        <span className="mb-1.5 block text-sm font-medium text-foreground">{label}</span>
      )}
      {children}
      {hint && !error && (
        <span id={hintId} className="mt-1 block text-xs text-muted-foreground">{hint}</span>
      )}
      {error && (
        <span id={errorId} className="mt-1 block text-xs font-medium text-destructive" role="alert">
          {error}
        </span>
      )}
    </div>
  );
}

function Input({
  id,
  value,
  onChange,
  type = "text",
  required,
  autoComplete,
}: {
  id: string;
  value?: string;
  onChange: (v: string) => void;
  type?: string;
  required?: boolean;
  autoComplete?: string;
}) {
  return (
    <input
      id={id}
      type={type}
      required={required}
      autoComplete={autoComplete}
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
    />
  );
}

function Select({
  value,
  onChange,
  options,
}: {
  value?: string;
  onChange: (v: string) => void;
  options: string[];
}) {
  return (
    <select
      required
      value={value ?? ""}
      onChange={(e) => onChange(e.target.value)}
      className="h-12 w-full rounded-xl border border-input bg-background px-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
    >
      <option value="" disabled>Select...</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
  );
}
