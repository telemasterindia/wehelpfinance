// src/components/tools/ResultsWithConsultation.tsx
//
// SPRINT D — shared "report + sticky consultation rail" layout used by
// every calculator/wizard's results area.
//
// Root cause this replaces (see Sprint D report): Sprint B placed the
// InlineConsultationCard as the first child of a single tall results
// column. That put the form beside the calculator's INPUT column at
// the top of the page, but as soon as the customer scrolled down into
// the actual report (charts, breakdowns, action plans), the form had
// already scrolled out of view — it was never actually positioned
// beside the content the customer was reading. A couple of tools also
// wrapped the whole [form + results] block in `lg:sticky`, which does
// nothing useful once that block is taller than the viewport: a sticky
// element can't move within a containing block that's exactly its own
// height, so it never visibly "sticks."
//
// This component fixes both problems with the standard CSS sticky-
// sidebar pattern: the REPORT sets the row's height, and the FORM sits
// in a grid cell that is stretched to match that height (thanks to
// `lg:items-start` on the container, which keeps each cell's content
// top-aligned instead of stretched) — a shorter sticky child positioned
// inside a taller cell that DOES have room to move is exactly the
// condition `position: sticky` needs to actually stick.
//
// Desktop (lg+): report ~ 3fr, form a fixed comfortable rail — measured
// out to roughly 65–75% / 25–35% at both 1280 and 1440px, per Sprint D
// Phase 7. Mobile: no grid at all — plain document flow, report then
// form, per Phase 8.

import type { ReactNode } from "react";

export function ResultsWithConsultation({
  report,
  form,
}: {
  /** The calculator's results/report content — empty-state notice or
   *  the full report, charts included. Sets the row's height. */
  report: ReactNode;
  /** The InlineConsultationCard (or equivalent) — stays sticky beside
   *  the report on desktop, follows it in normal flow on mobile. */
  form: ReactNode;
}) {
  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_336px] lg:items-start xl:grid-cols-[minmax(0,1fr)_368px]">
      <div className="min-w-0 space-y-5">{report}</div>
      <div className="lg:sticky lg:top-24">{form}</div>
    </div>
  );
}
