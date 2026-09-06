import type { Metadata } from "next";
import Link from "next/link";
import { Phone, Mail, MapPin, Clock, ArrowRight } from "lucide-react";
import { DEFAULT_OG_IMAGE, DEFAULT_TWITTER_IMAGE } from "@/lib/seo";
import { ContactForm } from "@/components/ContactForm";
import { PhoneLink } from "@/components/PhoneLink";

// Sprint C fix: this page was a client component ("use client", for the
// form's useState/onSubmit), so its local `METADATA` object was never
// actually read by Next.js — metadata exports only work from server
// components. The interactive form now lives in ContactForm.tsx
// (unchanged logic/copy), leaving this page a plain server component
// that can export real metadata. No copy, consent, or legal wording
// changed — see ContactForm.tsx for the preserved Sprint A reasoning.

const CANONICAL = "https://www.wehelpfinance.com/contact";
const title = "Contact WeHelpFinance — Get in Touch | WeHelpFinance";
const description =
  "Contact WeHelpFinance by phone, email, or message. Reach our team at (718) 360-4806 or fill out our contact form. We respond within one business day.";

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: CANONICAL },
  openGraph: {
    title,
    description,
    url: CANONICAL,
    type: "website",
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: [DEFAULT_TWITTER_IMAGE],
  },
};

export default function ContactPage() {
  return (
    <>
      {/* Hero */}
      <section className="bg-gradient-to-b from-primary-soft/40 to-background">
        <div className="container-page max-w-4xl py-14 lg:py-20">
          <h1>Get in touch</h1>
          <p className="mt-4 max-w-xl text-lg text-muted-foreground">
            We respond to all messages within one business day. For faster service, call us directly
            at <PhoneLink href="tel:+17183604806" placement="contact" className="text-primary font-medium">(718) 360-4806</PhoneLink>.
          </p>
        </div>
      </section>

      <div className="container-page max-w-5xl py-12 pb-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_400px] lg:items-start">

          <ContactForm />

          {/* Contact details */}
          <aside className="space-y-6">
            <div className="rounded-2xl border border-border bg-card p-6 space-y-5">
              <h3 className="text-lg font-semibold">Contact information</h3>
              <div className="flex items-start gap-3 text-sm">
                <Phone className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-foreground">Phone</p>
                  <PhoneLink href="tel:+17183604806" placement="contact" className="text-muted-foreground hover:text-primary">(718) 360-4806</PhoneLink>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <Mail className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-foreground">Email</p>
                  <a href="mailto:help@wehelpfinance.com" className="text-muted-foreground hover:text-primary">help@wehelpfinance.com</a>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-foreground">Mailing address</p>
                  <address className="text-muted-foreground not-italic">
                    539 W. Commerce St #4251<br />
                    Dallas, TX 75208
                  </address>
                </div>
              </div>
              <div className="flex items-start gap-3 text-sm">
                <Clock className="h-5 w-5 shrink-0 text-primary mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-medium text-foreground">Response time</p>
                  <p className="text-muted-foreground">Within one business day</p>
                  <p className="text-muted-foreground text-xs mt-0.5">Mon–Fri, 9am–6pm CT</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl bg-primary p-6 text-primary-foreground">
              <p className="font-display font-semibold text-lg">Need help now?</p>
              <p className="mt-2 text-sm text-primary-foreground/85">
                If you're dealing with debt, tax problems, or a loan need, our specialist matching
                service is free and available right now.
              </p>
              <Link href="/get-help" className="btn-gold mt-5 inline-flex">
                Get free help <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
