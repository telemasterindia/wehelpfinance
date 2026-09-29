import { buildMetadata } from "@/lib/seo";
import type { Metadata } from "next";
import Link from "next/link";
import { LeadForm } from "@/components/LeadForm";
import {
  LEAD_SOURCE_CONTEXT,
  isKnownCategory,
  sanitizeSourceSlug,
} from "@/lib/leads/sourceContext";

export const metadata: Metadata = buildMetadata({
  title: "Get Free Help - Start Your Free Consultation | WeHelpFinance",
  description:
    "Tell us a little about your situation. An independent specialist will reach out to discuss your options - free, confidential, no obligation.",
  path: "/get-help",
});

// REMEDIATION SPRINT A (item 8): calculators now link here with a
// `source` slug (and sometimes a `category`) instead of a bare
// "/get-help", so a visitor coming from a calculator doesn't have to
// re-select information the originating page already implies. Only a
// safe, developer-defined slug and an existing LeadForm category are
// ever accepted — never financial values, contact details, or other
// user-entered data (see src/lib/leads/sourceContext.ts). The user can
// still change the pre-selected category from Step 1 of the form.
export default async function GetHelpPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const rawCategory = typeof params.category === "string" ? params.category : undefined;
  const source = sanitizeSourceSlug(
    typeof params.source === "string" ? params.source : undefined,
  );
  const context = source ? LEAD_SOURCE_CONTEXT[source] : undefined;
  const defaultCategory = isKnownCategory(rawCategory) ? rawCategory : context?.category;

  return (
    <section className="container-page py-14">
      <div className="mx-auto max-w-xl text-center">
        <Link
          href="/"
          className="text-sm text-muted-foreground hover:text-primary"
        >
          Back home
        </Link>
        <h1 className="mt-3">Get free, confidential help</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          It takes about 2 minutes. No obligation, no pressure - just real
          options from real specialists.
        </p>
        {context && (
          <div className="mt-6 rounded-2xl border border-border bg-card p-4 text-left text-sm text-muted-foreground">
            <p>
              <span className="font-semibold text-foreground">Continuing from:</span>{" "}
              {context.label}
            </p>
            {context.note && <p className="mt-1.5">{context.note}</p>}
          </div>
        )}
      </div>
      <div className="mx-auto mt-10 max-w-xl">
        <LeadForm defaultCategory={defaultCategory} source={source} />
      </div>
    </section>
  );
}
