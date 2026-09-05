"use client";

import { useState } from "react";
import { ChevronDown } from "lucide-react";

export type FAQItem = { q: string; a: string };

export function FAQ({ items, title = "Frequently asked questions" }: { items: FAQItem[]; title?: string }) {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <section className="container-page py-16">
      <div className="mx-auto max-w-3xl">
        <h2 className="text-center">{title}</h2>
        <div className="mt-8 divide-y divide-border rounded-3xl border border-border bg-card">
          {items.map((it, i) => {
            const isOpen = open === i;
            const answerId = `faq-answer-${i}`;
            return (
              <div key={i}>
                <button
                  type="button"
                  onClick={() => setOpen(isOpen ? null : i)}
                  className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                >
                  <span className="font-display text-lg text-foreground">{it.q}</span>
                  <ChevronDown className={`h-5 w-5 shrink-0 text-primary transition-transform ${isOpen ? "rotate-180" : ""}`} />
                </button>
                {/* AEO/technical-SEO fix: previously this whole block only
                    entered the DOM when isOpen (`{isOpen && (...)}`), so
                    server-rendered HTML (and anything reading it without
                    executing a click — AI answer engines, non-interactive
                    crawlers) only ever saw the first FAQ's answer text; the
                    other answers existed only inside the FAQPage JSON-LD
                    script tag, not as visible page text. The answer is now
                    always rendered and merely hidden/shown with the native
                    `hidden` attribute, so every answer is present in the
                    actual HTML regardless of accordion state. Visual
                    behavior is unchanged. */}
                <div
                  id={answerId}
                  hidden={!isOpen}
                  className="px-5 pb-5 text-[15px] leading-relaxed text-muted-foreground"
                >
                  {it.a}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function faqJsonLd(items: FAQItem[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((it) => ({
      "@type": "Question",
      name: it.q,
      acceptedAnswer: { "@type": "Answer", text: it.a },
    })),
  };
}

export function breadcrumbJsonLd(crumbs: { name: string; path: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.name,
      item: c.path,
    })),
  };
}
