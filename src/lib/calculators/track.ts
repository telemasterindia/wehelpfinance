// src/lib/calculators/track.ts
//
// Tiny GA4 event helper shared by every Financial Tools module.
// GA4 is loaded globally by <Analytics /> (src/components/Analytics.tsx),
// which defines window.gtag. This helper is safe on the server, safe
// before gtag loads, and never throws.

type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    gtag?: GtagFn;
  }
}

export type ToolEvent =
  | "calculator_viewed"
  | "calculation_completed"
  | "strategy_switched"
  | "mode_switched"
  | "tool_option_changed"
  | "cta_clicked"
  | "lead_form_started"
  | "report_download_clicked"
  | "report_print_clicked"
  | "report_action_modal_viewed"
  | "report_action_modal_accepted"
  | "report_action_modal_dismissed"
  // Sprint B — visible inline consultation card (one per calculator).
  // "inline_consultation_viewed" fires once on mount (the card is always
  // rendered, unconditional on any calculation).
  | "inline_consultation_viewed";
// The `generate_lead` conversion is NOT sent from here. It goes only through
// trackLeadSuccess() in src/lib/leads/leadAnalytics.ts, which fires it once
// per lead ID, after the lead was accepted, with form_id and page_path.

export function trackToolEvent(
  event: ToolEvent,
  params: Record<string, string | number | boolean> = {},
): void {
  try {
    if (typeof window === "undefined" || typeof window.gtag !== "function")
      return;
    // GA4 reads an event parameter named `source` as a traffic source, so
    // tool slugs such as "letter_generator" were replacing the visit's
    // real source in acquisition reports (Dec 2026 form audit, D7). The
    // value is still sent, under `lead_source`.
    const { source, ...rest } = params;
    window.gtag("event", event, {
      event_category: "financial_tools",
      ...rest,
      ...(source !== undefined ? { lead_source: source } : {}),
    });
  } catch {
    // Analytics must never break the tool.
  }
}

// Sprint G.4C — sitewide phone-click attribution.
//
// This is deliberately NOT routed through trackToolEvent(): that helper
// hardcodes event_category: "financial_tools", which is correct for
// calculator events but wrong for a phone link in the global header,
// footer, or a blog CTA — pages with nothing to do with "tools". Phone
// links exist in ~10 different components across the site (see the
// Sprint G.4C audit), most of which have no per-page service/city/state
// context available to them (the header/footer are rendered once,
// outside any specific page's data). So the only value every call site
// can guarantee is `placement`; everything else is optional, and
// page_path is derived internally (from window.location.pathname)
// rather than trusted to every caller, so it can never be missing or
// wrong.
//
// This intentionally REPLACES the previous "phone_clicked" event (which
// only fired from 3 of the ~10 phone-link locations, with no page_path
// and no page/city/state context at all) rather than adding a second,
// parallel phone event — see the Sprint G.4C report for why keeping
// both would have meant double-counting the same click on the pages
// that already had it wired up.
export type PhoneClickPlacement =
  | "header"
  | "mobile_header"
  | "hero"
  | "sticky"
  | "footer"
  | "content"
  | "contact"
  | "get_help";

// Cheap, deterministic classification from the URL path alone — no data
// import, no guessing at content the page hasn't told us about. Used
// only as a default for callers that don't already know their own
// page_type (e.g. the global header/footer); a caller that DOES know
// (a city page's own consultation form, for instance) should pass its
// own value instead.
export function derivePageType(pathPath: string): string {
  if (pathPath === "/") return "home";
  if (pathPath.startsWith("/debt-settlement/")) return "city";
  if (
    (pathPath.startsWith("/debt-relief/") ||
      pathPath.startsWith("/personal-loans/") ||
      pathPath.startsWith("/tax-relief/")) &&
    pathPath.split("/").filter(Boolean).length >= 2
  )
    return "state";
  if (pathPath.startsWith("/financial-tools/") || pathPath.startsWith("/debt-settlement-calculator")) return "calculator";
  if (pathPath.startsWith("/blog/")) return "blog";
  if (pathPath.startsWith("/research/")) return "research";
  return "page";
}

export type PhoneClickContext = {
  /** Only pass this to override the automatic URL-based guess — most
   *  callers should omit it. */
  page_type?: string;
  service?: string;
  city?: string;
  state?: string;
  source_tool?: string;
};

/** Fires the one canonical `phone_number_click` event. Never sends the
 *  phone number itself, or any user-entered form data — only public
 *  page context (path, service/city/state the PAGE already establishes,
 *  and which UI element was clicked). Safe to call from any component;
 *  never throws, never blocks the tel: navigation. */
export function trackPhoneClick(
  placement: PhoneClickPlacement,
  context: PhoneClickContext = {},
): void {
  try {
    if (typeof window === "undefined" || typeof window.gtag !== "function")
      return;
    const page_path = window.location.pathname;
    const { page_type, ...restContext } = context;
    window.gtag("event", "phone_number_click", {
      event_category: "phone",
      page_path,
      page_type: page_type ?? derivePageType(page_path),
      placement,
      ...restContext,
    });
  } catch {
    // Analytics must never block a call.
  }
}
