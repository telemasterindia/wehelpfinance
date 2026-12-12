// src/components/tools/SeniorDebtFinder.tsx
//
// Debt Help Finder for older adults — one large question per screen,
// big tap targets, plain-language plan. Runs entirely in the browser:
// no lead capture, no PII in analytics (bands/labels only).

"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, ArrowRight, Check, FileText, Printer, RotateCcw } from "lucide-react";
import {
  FINDER_QUESTIONS,
  LETTER_BASE,
  LETTER_LABELS,
  buildFinderPlan,
  type FinderAnswers,
  type FinderPlan,
} from "@/lib/seniors/seniorDebtHelp";
import { trackToolEvent } from "@/lib/calculators/track";

const isExternal = (href: string) => href.startsWith("http");

export function SeniorDebtFinder() {
  const [answers, setAnswers] = useState<FinderAnswers>({});
  const [step, setStep] = useState(0);
  const [plan, setPlan] = useState<FinderPlan | null>(null);
  const headingRef = useRef<HTMLHeadingElement | null>(null);
  const started = useRef(false);

  useEffect(() => {
    trackToolEvent("calculator_viewed", { tool: "senior_debt_finder" });
  }, []);

  useEffect(() => {
    if (started.current) headingRef.current?.focus();
    started.current = true;
  }, [step, plan]);

  const q = FINDER_QUESTIONS[step];
  const total = FINDER_QUESTIONS.length;

  function finish(a: FinderAnswers) {
    const p = buildFinderPlan(a);
    setPlan(p);
    trackToolEvent("calculation_completed", {
      tool: "senior_debt_finder",
      primary: p.primary,
      urgent: p.urgent ?? "none",
      judgment_proof: p.judgmentProof,
    });
  }

  function choose(value: string) {
    if (q.multi) {
      const cur = answers.types ?? [];
      setAnswers({ ...answers, types: cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value] });
      return;
    }
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (step < total - 1) setStep(step + 1);
    else finish(next);
  }

  function next() {
    if (step < total - 1) setStep(step + 1);
    else finish(answers);
  }

  function restart() {
    setAnswers({});
    setPlan(null);
    setStep(0);
  }

  if (plan) {
    return (
      <div className="mx-auto max-w-3xl">
        <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">
          Your plan
        </h2>

        {plan.urgent && (
          <div role="alert" className="mt-6 rounded-3xl bg-destructive p-6 text-destructive-foreground">
            <p className="flex items-center gap-2 font-display text-2xl">
              <AlertTriangle className="h-7 w-7 shrink-0" aria-hidden="true" />
              {plan.urgent === "sued" ? "Start here: answer the court papers" : "First: check whether you have court papers"}
            </p>
            <p className="mt-3 text-lg leading-relaxed">
              If you were sued, you usually have only 14 to 30 days to file a written answer with the court. If you
              do nothing, the collector can win automatically and ask the court to take money from your bank.
            </p>
            <ul className="mt-3 list-disc space-y-1 pl-6 text-lg">
              <li>Call the court clerk or the court&rsquo;s self-help center. Many courts have free answer forms.</li>
              <li>
                Call free legal aid today:{" "}
                <a href="https://www.lawhelp.org" className="font-semibold underline">LawHelp.org</a>
              </li>
              <li>Go to every court date.</li>
            </ul>
          </div>
        )}

        <div className="mt-6 grid gap-4">
          {plan.cards.map((c, idx) => (
            <section
              key={c.key}
              className={`rounded-3xl border-2 bg-card p-6 ${idx === 0 ? "border-primary" : "border-border"}`}
            >
              {c.tag && (
                <span className="inline-flex rounded-full bg-primary px-3 py-1 text-sm font-semibold text-primary-foreground">
                  {c.tag}
                </span>
              )}
              <h3 className="mt-2 font-display text-2xl text-foreground">{c.title}</h3>
              <p className="mt-2 text-lg leading-relaxed text-foreground/90">{c.body}</p>
              {c.bullets.length > 0 && (
                <ul className="mt-3 list-disc space-y-1.5 pl-6 text-lg text-foreground/90">
                  {c.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {(c.letters.length > 0 || c.links?.length) && (
                <div className="mt-4 flex flex-wrap gap-3 print:hidden">
                  {c.letters.map((l) => (
                    <Link
                      key={l}
                      href={`${LETTER_BASE}/${l}`}
                      className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary-soft px-4 py-2 text-base font-semibold text-primary hover:bg-primary hover:text-primary-foreground"
                    >
                      <FileText className="h-5 w-5" aria-hidden="true" />
                      {LETTER_LABELS[l]}
                    </Link>
                  ))}
                  {c.links?.map((l) =>
                    isExternal(l.href) ? (
                      <a
                        key={l.href}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-12 items-center rounded-xl border-2 border-border px-4 py-2 text-base font-semibold text-foreground hover:border-primary"
                      >
                        {l.label}
                      </a>
                    ) : (
                      <Link
                        key={l.href}
                        href={l.href}
                        className="inline-flex min-h-12 items-center rounded-xl border-2 border-border px-4 py-2 text-base font-semibold text-foreground hover:border-primary"
                      >
                        {l.label}
                      </Link>
                    ),
                  )}
                </div>
              )}
            </section>
          ))}
        </div>

        <section className="mt-6 rounded-3xl bg-muted/60 p-6">
          <h3 className="font-display text-2xl text-foreground">Please don&rsquo;t</h3>
          <ul className="mt-3 list-disc space-y-1.5 pl-6 text-lg text-foreground/90">
            <li>Move your home, savings or car to a family member, trust or LLC to hide them. Courts can undo this, and it can hurt Medicaid eligibility later.</li>
            <li>Change your address or phone to avoid collectors. You could miss court papers.</li>
            <li>Use retirement savings or home equity to pay credit cards. That money is usually protected; once spent, it&rsquo;s gone.</li>
            <li>Pay anyone a large upfront fee to &ldquo;make your debt go away.&rdquo;</li>
          </ul>
        </section>

        <div className="mt-6 flex flex-wrap gap-3 print:hidden">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-primary px-6 text-lg font-semibold text-primary-foreground hover:opacity-90"
          >
            <Printer className="h-5 w-5" aria-hidden="true" />
            Print my plan
          </button>
          <button
            type="button"
            onClick={restart}
            className="inline-flex min-h-14 items-center gap-2 rounded-xl border-2 border-border px-6 text-lg font-semibold text-foreground hover:border-primary"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
            Start over
          </button>
        </div>
      </div>
    );
  }

  const selected = (v: string) => (q.multi ? (answers.types ?? []).includes(v) : answers[q.id] === v);

  return (
    <div className="mx-auto max-w-3xl">
      <div className="h-3 overflow-hidden rounded-full bg-muted" aria-hidden="true">
        <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(step / total) * 100}%` }} />
      </div>
      <p className="mt-3 text-base text-muted-foreground">
        Question {step + 1} of {total}
      </p>

      <h2 ref={headingRef} tabIndex={-1} className="mt-4 text-3xl outline-none sm:text-4xl">
        {q.title}
      </h2>
      {q.help && <p className="mt-3 text-lg text-muted-foreground">{q.help}</p>}

      <div className="mt-6 grid gap-3" role="group" aria-label={q.title}>
        {q.options.map((o) => {
          const on = selected(o.value);
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={on}
              onClick={() => choose(o.value)}
              className={`flex min-h-16 items-center gap-4 rounded-2xl border-2 px-5 py-4 text-left text-xl font-semibold transition ${
                on ? "border-primary bg-primary-soft/60 text-foreground" : "border-border bg-card text-foreground hover:border-primary"
              }`}
            >
              <span
                className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 ${
                  on ? "border-primary bg-primary text-primary-foreground" : "border-border"
                }`}
                aria-hidden="true"
              >
                {on && <Check className="h-5 w-5" />}
              </span>
              {o.label}
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => setStep(Math.max(0, step - 1))}
          disabled={step === 0}
          className="inline-flex min-h-14 items-center gap-2 rounded-xl border-2 border-border px-6 text-lg font-semibold text-foreground hover:border-primary disabled:opacity-40"
        >
          <ArrowLeft className="h-5 w-5" aria-hidden="true" />
          Back
        </button>
        {q.multi && (
          <button
            type="button"
            onClick={next}
            className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-primary px-6 text-lg font-semibold text-primary-foreground hover:opacity-90"
          >
            {step === total - 1 ? "See my plan" : "Next"}
            <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
