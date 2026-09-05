// src/components/ContactForm.tsx
//
// Sprint C: extracted from app/contact/page.tsx so that file can become a
// server component with a real `metadata` export. Next.js only reads
// `export const metadata` from server components — the page previously
// had "use client" at the top (required for the form's useState/onSubmit),
// which silently made its local `METADATA` object inert. This component
// carries ONLY the interactive form; the metadata/copy/legal reasoning
// below is unchanged from the original page.

"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { ArrowRight } from "lucide-react";

// REMEDIATION SPRINT A (item 4): this was the third of three
// independent Web3Forms integrations on the site, each with its own
// hardcoded access key. Standardized on the same env-var-first pattern
// LeadForm and the consultation modal already use, so a key rotation
// only has to happen in one place going forward.
//
// This form is intentionally left WITHOUT the LeadForm/consultation
// consent checkbox: its own copy ("We respond within one business
// day...") describes ordinary contact-form correspondence, not
// autodialed/text specialist outreach, so an autodialer-style consent
// checkbox here would misrepresent what this page actually does.
// A Privacy Policy link and a short, honest data-use line have been
// added instead. If the business intends this form to also feed
// specialist/marketing outreach, that's a business decision this
// sprint does not make — flag it for review rather than assuming it.
const W3F_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY || "19b473ef-4a3d-4d3e-807d-82ed6bb3be99";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", message: "" });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    try {
      const res = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: W3F_KEY,
          subject: `Contact Form — WeHelpFinance — ${form.name}`,
          from_name: "WeHelpFinance Contact",
          ...form,
          botcheck: "",
        }),
      });
      const json = await res.json() as { success: boolean };
      setStatus(json.success ? "success" : "error");
    } catch {
      setStatus("error");
    }
  }

  return (
    <div>
      <h2 className="text-2xl mb-6">Send us a message</h2>

      {status === "success" ? (
        <div className="rounded-2xl border border-success/30 bg-success/10 p-8 text-center">
          <p className="font-display text-xl font-semibold text-foreground">Message received.</p>
          <p className="mt-2 text-muted-foreground">We'll get back to you within one business day.</p>
          <Link href="/" className="btn-cta mt-6 inline-flex">Back to home</Link>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="block text-sm font-medium mb-1.5">Your name *</label>
              <input
                id="name" type="text" required autoComplete="name"
                value={form.name} onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
                className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
            <div>
              <label htmlFor="phone" className="block text-sm font-medium mb-1.5">Phone number</label>
              <input
                id="phone" type="tel" autoComplete="tel"
                value={form.phone} onChange={(e) => setForm(f => ({ ...f, phone: e.target.value }))}
                className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
              />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-medium mb-1.5">Email address *</label>
            <input
              id="email" type="email" required autoComplete="email"
              value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))}
              className="h-12 w-full rounded-xl border border-input bg-background px-4 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20"
            />
          </div>
          <div>
            <label htmlFor="message" className="block text-sm font-medium mb-1.5">Message *</label>
            <textarea
              id="message" required rows={5}
              placeholder="Tell us what you're dealing with and how we can help..."
              value={form.message} onChange={(e) => setForm(f => ({ ...f, message: e.target.value }))}
              className="w-full rounded-xl border border-input bg-background px-4 py-3 text-base focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 resize-none"
            />
          </div>
          <input type="text" name="botcheck" defaultValue="" style={{ display: "none" }} tabIndex={-1} autoComplete="off" aria-hidden="true" />
          {status === "error" && (
            <p className="text-sm text-destructive">Something went wrong. Please try again or call us at (718) 360-4806.</p>
          )}
          <button type="submit" disabled={status === "submitting"} className="btn-cta disabled:opacity-60">
            {status === "submitting" ? "Sending…" : <>Send message <ArrowRight className="h-4 w-4" /></>}
          </button>
          <p className="text-xs text-muted-foreground">
            We respond within one business day and only use this to reply to your message —
            we don&apos;t auto-dial or text the number you enter here. See our{" "}
            <Link href="/privacy" className="text-primary underline">Privacy Policy</Link>{" "}
            for how we handle information you submit.
          </p>
        </form>
      )}
    </div>
  );
}
