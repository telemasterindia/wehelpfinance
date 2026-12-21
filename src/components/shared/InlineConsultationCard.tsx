// src/components/shared/InlineConsultationCard.tsx
//
// SPRINT B — the always-visible consultation form that sits beside
// every calculator's results, replacing the old pattern where the only
// path to a specialist was a "Get free help" link/button that routed
// away to /get-help. This component IS the visible conversion surface
// the customer sees immediately, without clicking anything first.
//
// Architecture (explicitly reuses Sprint A infrastructure — this is a
// new PRESENTATION of the existing consultation lead system, not a new
// lead backend):
//   • Consent UI/copy:      ConsentCheckbox (src/components/shared)
//   • Consent version tag:  CONSENT_VERSION (src/lib/leads/consent.ts)
//   • Submission function:  submitConsultationLead (consultationLead.ts)
//   • Field validation:     validateInlineConsultation (consultationLead.ts)
//   • Copy/category/source: LEAD_SOURCE_CONTEXT (sourceContext.ts) — the
//     SAME lookup table /get-help already uses, so a calculator's source
//     slug is defined in exactly one place.
//   • Analytics:            trackToolEvent — reuses "lead_form_started"
//     (first interaction) and "generate_lead" (successful submission)
//     so inline submissions feed the SAME funnel/conversion signals as
//     the primary LeadForm, plus one new "inline_consultation_viewed"
//     event fired on mount (see track.ts).
//
// Absolute rule (Sprint B Phase 3): this component NEVER gates the
// calculator. It is a sibling of the results, never a wrapper around
// them, and nothing here disables, hides, or blurs calculator content.
// It also never transmits anything before the visitor explicitly
// submits — no network request on blur, on calculator input, or on
// calculation, matching the Sprint A LeadForm fix exactly.

"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { Phone, ArrowRight, CheckCircle2 } from "lucide-react";
import { ORGANIZATION } from "@/lib/organizationConfig";
import { trackToolEvent, trackPhoneClick } from "@/lib/calculators/track";
import { HoneypotField } from "@/components/shared/HoneypotField";
import { trackLeadSuccess, trackLeadUnconfirmed } from "@/lib/leads/leadAnalytics";
import { newLeadId } from "@/lib/leads/submitLead";
import { ConsentCheckbox } from "@/components/shared/ConsentCheckbox";
import { ToolSelect } from "@/components/tools/ToolSelect";
import { US_STATES } from "@/lib/calculators/usStates";
import {
  submitConsultationLead,
  validateInlineConsultation,
  markConsultationSubmitted,
} from "@/lib/leads/consultationLead";
import { LEAD_SOURCE_CONTEXT } from "@/lib/leads/sourceContext";

const PHONE_DISPLAY = "(718) 360-4806";
const PHONE_HREF = `tel:${ORGANIZATION.contactPoint.telephone}`;
const STATE_OPTIONS = US_STATES.map((s) => ({ value: s.code, label: s.name }));

const DEFAULT_HEADING = "Want Help With Your Results?";
const DEFAULT_DESCRIPTION =
  "Share a few details if you'd like to discuss your situation with a specialist.";
const DEFAULT_CTA = "Discuss My Options";

export function InlineConsultationCard({
  /** Matches the `tool` slug already used by this calculator's other
   *  trackToolEvent calls, e.g. "debt_payoff". */
  toolName,
  /** Matches a key in LEAD_SOURCE_CONTEXT (sourceContext.ts) — the same
   *  slug already used for this calculator's SoftCTA/help-link source,
   *  so copy, category, and analytics attribution live in one place. */
  source,
}: {
  toolName: string;
  source: string;
}) {
  const config = LEAD_SOURCE_CONTEXT[source];
  const heading = config?.inlineHeading ?? DEFAULT_HEADING;
  const description = config?.inlineDescription ?? DEFAULT_DESCRIPTION;
  const ctaLabel = config?.inlineCta ?? DEFAULT_CTA;
  const category = config?.category;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [consent, setConsent] = useState(false);
  const [honeypot, setHoneypot] = useState("");
  const leadIdRef = useRef<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [consentError, setConsentError] = useState<string | null>(null);
  const startedRef = useRef(false);

  // Submit must stay disabled until every required field is valid AND
  // consent is affirmatively checked (Sprint B Phase 6/14 criterion J).
  const isFormValid =
    !validateInlineConsultation({ firstName, lastName, phone, email, state: stateCode }) && consent;

  useEffect(() => {
    trackToolEvent("inline_consultation_viewed", { tool: toolName, source });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function markStarted() {
    if (startedRef.current) return;
    startedRef.current = true;
    trackToolEvent("lead_form_started", { tool: toolName, source });
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (submitting || submitted) return;

    const err = validateInlineConsultation({ firstName, lastName, phone, email, state: stateCode });
    if (err) {
      setError(err);
      return;
    }
    if (!consent) {
      setError(null);
      setConsentError("Please check the box to confirm you agree to be contacted before continuing.");
      return;
    }
    setError(null);
    setConsentError(null);
    setSubmitting(true);

    const res = await submitConsultationLead(
      {
        fullName: `${firstName} ${lastName}`.trim(),
        firstName,
        lastName,
        phone,
        email,
        state: stateCode,
        consentGiven: consent,
        honeypot,
        leadId: (leadIdRef.current ??= newLeadId()),
      },
      {
        toolName,
        reportGenerated: false,
        reportPrinted: false,
        reportDownloaded: false,
        source,
        category,
      },
      "inline_consultation_card",
    );

    if (!res.ok) {
      if (res.unconfirmed && res.leadId) {
        trackLeadUnconfirmed({ formId: "inline_consultation_card", leadId: res.leadId, backupSent: !!res.backupSent });
      }
      setSubmitting(false);
      setError(res.error ?? "Your request didn't go through. Please try again, or call us directly.");
      return;
    }
    markConsultationSubmitted();
    if (!res.suppressed && res.leadId) {
      // The site's one conversion event, sent once per lead ID.
      await trackLeadSuccess({
        formId: "inline_consultation_card",
        leadId: res.leadId,
        leadType: category ?? "general",
        leadState: stateCode,
        tool: toolName,
        leadSource: source,
      });
    }
    setSubmitting(false);
    setSubmitted(true);
  }

  return (
    <div className="rounded-3xl border border-primary/25 bg-card p-5 sm:p-6">
      {!submitted ? (
        <>
          <h2 className="font-display text-xl text-foreground">{heading}</h2>
          <p className="mt-1.5 text-sm text-muted-foreground">{description}</p>

          <form onSubmit={onSubmit} className="relative mt-5 space-y-4" noValidate>
            <HoneypotField value={honeypot} onChange={setHoneypot} />
            <div className="grid gap-3 sm:grid-cols-2">
              <Field id="ic-first-name" label="First name" required>
                <input
                  id="ic-first-name"
                  type="text"
                  autoComplete="given-name"
                  required
                  value={firstName}
                  onFocus={markStarted}
                  onChange={(e) => { setFirstName(e.target.value); setError(null); }}
                  className={inputClass()}
                />
              </Field>
              <Field id="ic-last-name" label="Last name" required>
                <input
                  id="ic-last-name"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={lastName}
                  onFocus={markStarted}
                  onChange={(e) => { setLastName(e.target.value); setError(null); }}
                  className={inputClass()}
                />
              </Field>
            </div>

            <Field id="ic-phone" label="Phone" required>
              <div className="relative">
                <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-primary" aria-hidden="true" />
                <input
                  id="ic-phone"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  required
                  placeholder="(555) 123-4567"
                  value={phone}
                  onFocus={markStarted}
                  onChange={(e) => { setPhone(e.target.value); setError(null); }}
                  className={`${inputClass()} pl-10`}
                />
              </div>
            </Field>

            <Field id="ic-email" label="Email" required>
              <input
                id="ic-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                placeholder="you@example.com"
                value={email}
                onFocus={markStarted}
                onChange={(e) => { setEmail(e.target.value); setError(null); }}
                className={inputClass()}
              />
            </Field>

            <ToolSelect
              id="ic-state"
              label="State"
              value={stateCode}
              onChange={(e) => { markStarted(); setStateCode(e.target.value); setError(null); }}
              options={STATE_OPTIONS}
              placeholder="Select state"
              required
            />

            {error && (
              <p role="alert" className="text-sm font-medium text-destructive">{error}</p>
            )}

            <ConsentCheckbox
              id={`ic-consent-${toolName}`}
              checked={consent}
              onChange={(checked) => {
                setConsent(checked);
                if (checked) setConsentError(null);
              }}
              error={consentError}
            />

            <button
              type="submit"
              disabled={submitting || submitted || !isFormValid}
              className="btn-cta flex w-full items-center justify-center gap-2 !min-h-[48px] text-sm disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? "Sending…" : ctaLabel}
              {!submitting && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
            </button>
          </form>

          <div className="mt-4 flex items-center justify-center gap-2 border-t border-border pt-4 text-sm text-muted-foreground">
            <span>Prefer to talk now?</span>
            <a
              href={PHONE_HREF}
              onClick={() => trackPhoneClick("content", { page_type: "calculator", source_tool: source })}
              className="inline-flex items-center gap-1.5 font-semibold text-primary hover:underline"
            >
              <Phone className="h-3.5 w-3.5" aria-hidden="true" />
              Call {PHONE_DISPLAY}
            </a>
          </div>

          <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
            Submit your information and a specialist can contact you to discuss your
            situation — free, with no obligation. We never sell your information to unrelated third parties; we share it only with providers matched to your request.
          </p>
        </>
      ) : (
        <div className="py-2 text-center">
          <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-success/15">
            <CheckCircle2 className="h-7 w-7 text-success" aria-hidden="true" />
          </span>
          <h2 className="mt-4 font-display text-xl text-foreground">Thank you — you&rsquo;re all set</h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-muted-foreground">
            A WeHelpFinance specialist will reach out shortly. Prefer to talk now?
          </p>
          <a
            href={PHONE_HREF}
            onClick={() => trackPhoneClick("content", { page_type: "calculator", source_tool: source })}
            className="mt-4 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-primary bg-background px-5 text-sm font-semibold text-primary transition hover:bg-primary-soft focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            Call {PHONE_DISPLAY}
          </a>
        </div>
      )}
    </div>
  );
}

function inputClass(): string {
  return "h-12 w-full rounded-xl border border-input bg-background px-4 text-base text-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20";
}

function Field({
  id,
  label,
  required,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-foreground">
        {label}
        {required && (
          <>
            <span aria-hidden="true" className="ml-0.5 text-destructive">*</span>
            <span className="sr-only"> (required)</span>
          </>
        )}
      </label>
      {children}
    </div>
  );
}
