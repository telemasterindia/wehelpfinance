// src/components/tools/AssetProtectionChecker.tsx
//
// "Am I Protected?" — shows which income and assets are usually protected
// from ordinary creditors. Large text and controls for older adults.
// Runs in the browser only; dollar amounts never go to analytics.

"use client";

import { useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { FileText, Printer, ShieldAlert } from "lucide-react";
import { US_STATES } from "@/lib/calculators/usStates";
import {
  INCOME_OPTIONS,
  LETTER_BASE,
  checkProtection,
  type IncomeKey,
  type ProtectionResult,
  type Status,
} from "@/lib/seniors/seniorDebtHelp";
import { trackToolEvent } from "@/lib/calculators/track";

const STATUS: Record<Status, { label: string; cls: string }> = {
  protected: { label: "Protected", cls: "bg-success text-success-foreground" },
  check: { label: "Partly / check", cls: "bg-gold text-gold-foreground" },
  risk: { label: "May be at risk", cls: "bg-destructive text-destructive-foreground" },
};

const inputCls =
  "mt-2 block w-full max-w-sm min-h-14 rounded-xl border-2 border-border bg-card px-4 text-lg text-foreground focus:border-primary focus:outline-none";

function Box({ legend, children }: { legend: string; children: ReactNode }) {
  return (
    <fieldset className="rounded-3xl border-2 border-border bg-card p-5 sm:p-6">
      <legend className="px-2 font-display text-2xl text-foreground">{legend}</legend>
      <div className="grid gap-5">{children}</div>
    </fieldset>
  );
}

function YesNo({ name, label, value, onChange, yes = "Yes", no = "No" }: {
  name: string; label: string; value: boolean; onChange: (v: boolean) => void; yes?: string; no?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label}>
      <p className="text-lg font-semibold text-foreground">{label}</p>
      <div className="mt-2 flex flex-wrap gap-x-8 gap-y-2">
        {[
          [true, yes],
          [false, no],
        ].map(([v, l]) => (
          <label key={String(v)} className="flex min-h-12 cursor-pointer items-center gap-3 text-lg">
            <input
              type="radio"
              name={name}
              checked={value === v}
              onChange={() => onChange(v as boolean)}
              className="h-6 w-6 accent-[var(--primary)]"
            />
            {l as string}
          </label>
        ))}
      </div>
    </div>
  );
}

function Money({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="text-lg font-semibold text-foreground">{label}</label>
      <input
        id={id}
        type="text"
        inputMode="numeric"
        placeholder="$0"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={inputCls}
      />
    </div>
  );
}

const num = (s: string) => {
  const n = Number(s.replace(/[^0-9.]/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
};

export function AssetProtectionChecker() {
  const [state, setState] = useState("");
  const [income, setIncome] = useState<IncomeKey[]>([]);
  const [directDeposit, setDirectDeposit] = useState(true);
  const [mixed, setMixed] = useState(false);
  const [ownsHome, setOwnsHome] = useState(false);
  const [equity, setEquity] = useState("");
  const [tbe, setTbe] = useState(false);
  const [k401, setK401] = useState("");
  const [ira, setIra] = useState("");
  const [car, setCar] = useState("");
  const [cash, setCash] = useState("");
  const [other, setOther] = useState(false);
  const [result, setResult] = useState<ProtectionResult | null>(null);
  const [error, setError] = useState("");
  const headingRef = useRef<HTMLHeadingElement | null>(null);

  useEffect(() => {
    trackToolEvent("calculator_viewed", { tool: "asset_protection_checker" });
  }, []);

  useEffect(() => {
    if (result) headingRef.current?.focus();
  }, [result]);

  const stateName = US_STATES.find((s) => s.code === state)?.name ?? "";

  function submit(e: FormEvent) {
    e.preventDefault();
    const r = checkProtection({
      state,
      stateName,
      income,
      directDeposit,
      mixed,
      ownsHome,
      homeEquity: num(equity),
      tenancyByEntirety: ownsHome && tbe,
      plan401k: num(k401),
      ira: num(ira),
      car: num(car),
      cash: num(cash),
      otherProperty: other,
    });
    if (!r.items.length) {
      setError("Please choose at least one type of income, or enter an amount for something you own.");
      setResult(null);
      return;
    }
    setError("");
    setResult(r);
    trackToolEvent("calculation_completed", {
      tool: "asset_protection_checker",
      state: state || "none",
      protected: r.counts.protected,
      check: r.counts.check,
      risk: r.counts.risk,
      judgment_proof: r.maybeJudgmentProof,
    });
  }

  const headline = !result
    ? ""
    : result.maybeJudgmentProof
      ? "Most of what you have looks protected"
      : result.counts.risk
        ? "Some of what you have may be at risk"
        : "Most of what you have looks protected, with a few things to check";

  return (
    <div className="mx-auto max-w-3xl">
      <form onSubmit={submit} className="grid gap-5 print:hidden">
        <Box legend="Where you live">
          <div>
            <label htmlFor="apc-state" className="text-lg font-semibold text-foreground">Your state</label>
            <select id="apc-state" value={state} onChange={(e) => setState(e.target.value)} className={inputCls}>
              <option value="">Choose your state</option>
              {US_STATES.map((s) => (
                <option key={s.code} value={s.code}>{s.name}</option>
              ))}
            </select>
          </div>
        </Box>

        <Box legend="Your income">
          <div role="group" aria-label="Your income sources">
            <p className="text-lg font-semibold text-foreground">Where does your income come from? Pick all that apply.</p>
            <div className="mt-2 grid gap-1">
              {INCOME_OPTIONS.map((o) => (
                <label key={o.value} className="flex min-h-12 cursor-pointer items-center gap-3 text-lg">
                  <input
                    type="checkbox"
                    checked={income.includes(o.value)}
                    onChange={() =>
                      setIncome(income.includes(o.value) ? income.filter((x) => x !== o.value) : [...income, o.value])
                    }
                    className="h-6 w-6 accent-[var(--primary)]"
                  />
                  {o.label}
                </label>
              ))}
            </div>
          </div>
          <YesNo name="dd" label="Are your benefits paid by direct deposit to your bank?" value={directDeposit} onChange={setDirectDeposit} no="No, paper check or card" />
          <YesNo name="mix" label="Do you put other money (wages, gifts, cash) in the same account as your benefits?" value={mixed} onChange={setMixed} />
        </Box>

        <Box legend="Your home">
          <YesNo name="home" label="Do you own your home?" value={ownsHome} onChange={setOwnsHome} />
          {ownsHome && (
            <>
              <Money id="apc-equity" label="Home value minus what you still owe on it" value={equity} onChange={setEquity} />
              <label className="flex cursor-pointer items-start gap-3 text-lg">
                <input type="checkbox" checked={tbe} onChange={() => setTbe(!tbe)} className="mt-1 h-6 w-6 shrink-0 accent-[var(--primary)]" />
                I&rsquo;m married, we both own the home, and the debt is in only one of our names
              </label>
            </>
          )}
        </Box>

        <Box legend="Savings and property">
          <p className="-mt-2 text-base text-muted-foreground">Rough numbers are fine. Leave blank if none.</p>
          <div className="grid gap-5 sm:grid-cols-2">
            <Money id="apc-401k" label="401(k), 403(b) or pension plan" value={k401} onChange={setK401} />
            <Money id="apc-ira" label="IRA or Roth IRA" value={ira} onChange={setIra} />
            <Money id="apc-car" label="Car value, minus any car loan" value={car} onChange={setCar} />
            <Money id="apc-cash" label="Other savings or cash (not counting the last 2 months of benefits)" value={cash} onChange={setCash} />
          </div>
          <label className="flex cursor-pointer items-start gap-3 text-lg">
            <input type="checkbox" checked={other} onChange={() => setOther(!other)} className="mt-1 h-6 w-6 shrink-0 accent-[var(--primary)]" />
            I own other property: a second home, land, investments outside retirement, or valuable items
          </label>
        </Box>

        {error && (
          <p role="alert" className="rounded-2xl border-2 border-destructive/50 bg-destructive/10 p-4 text-lg text-foreground">
            {error}
          </p>
        )}

        <div>
          <button type="submit" className="inline-flex min-h-14 items-center rounded-xl bg-primary px-8 text-lg font-semibold text-primary-foreground hover:opacity-90">
            Show my results
          </button>
        </div>
      </form>

      {result && (
        <div className="mt-10">
          <h2 ref={headingRef} tabIndex={-1} className="text-3xl outline-none sm:text-4xl">{headline}</h2>
          <div className="mt-4 flex flex-wrap gap-2 text-base font-semibold">
            <span className="rounded-full bg-success/15 px-4 py-1.5 text-foreground">{result.counts.protected} protected</span>
            <span className="rounded-full bg-gold/25 px-4 py-1.5 text-foreground">{result.counts.check} to check</span>
            <span className="rounded-full bg-destructive/15 px-4 py-1.5 text-foreground">{result.counts.risk} may be at risk</span>
          </div>

          <ul className="mt-6 grid gap-3">
            {result.items.map((it) => (
              <li key={it.title} className="grid gap-3 rounded-3xl border-2 border-border bg-card p-5 sm:grid-cols-[auto_1fr] sm:gap-5">
                <span className={`h-fit w-fit rounded-lg px-3 py-1.5 text-base font-semibold sm:min-w-40 sm:text-center ${STATUS[it.status].cls}`}>
                  {STATUS[it.status].label}
                </span>
                <div>
                  <h3 className="font-sans text-xl font-semibold text-foreground">{it.title}</h3>
                  <p className="mt-1 text-lg leading-relaxed text-muted-foreground">{it.detail}</p>
                </div>
              </li>
            ))}
          </ul>

          {result.maybeJudgmentProof && (
            <section className="mt-6 rounded-3xl border-2 border-primary bg-primary-soft/40 p-6">
              <h3 className="font-display text-2xl text-foreground">You may be &ldquo;judgment-proof&rdquo;</h3>
              <p className="mt-2 text-lg leading-relaxed text-foreground/90">
                If everything you own is protected, a collector usually cannot take it, even if it sues and wins.
                You can send a letter explaining this and asking collectors to stop.
              </p>
              <div className="mt-4 flex flex-wrap gap-3 print:hidden">
                {[
                  ["judgment-proof", "Judgment-proof letter"],
                  ["stop-contact", "Stop-contact letter"],
                ].map(([slug, label]) => (
                  <Link
                    key={slug}
                    href={`${LETTER_BASE}/${slug}`}
                    className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-base font-semibold text-primary-foreground hover:opacity-90"
                  >
                    <FileText className="h-5 w-5" aria-hidden="true" />
                    {label}
                  </Link>
                ))}
              </div>
            </section>
          )}

          <section className="mt-6 flex gap-3 rounded-3xl border-2 border-destructive/40 bg-destructive/5 p-6">
            <ShieldAlert className="mt-1 h-7 w-7 shrink-0 text-destructive" aria-hidden="true" />
            <div>
              <h3 className="font-display text-2xl text-foreground">Don&rsquo;t move your things to protect them</h3>
              <p className="mt-2 text-lg leading-relaxed text-foreground/90">
                Moving money or property to family, a trust or an LLC after you have debt can be reversed by a court,
                can remove protection you already have (like your home&rsquo;s), and can hurt Medicaid eligibility. Your
                best protection is usually what the law already gives you.
              </p>
            </div>
          </section>

          {(result.counts.risk > 0 || result.counts.check > 0) && (
            <p className="mt-6 text-lg text-foreground">
              Want a clear answer for {stateName || "your state"}? Free legal aid can check your exact protections:{" "}
              <a href="https://www.lawhelp.org" target="_blank" rel="noopener noreferrer" className="font-semibold text-primary underline">
                LawHelp.org
              </a>
              .
            </p>
          )}

          <div className="mt-6 flex flex-wrap gap-3 print:hidden">
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex min-h-14 items-center gap-2 rounded-xl bg-primary px-6 text-lg font-semibold text-primary-foreground hover:opacity-90"
            >
              <Printer className="h-5 w-5" aria-hidden="true" />
              Print my results
            </button>
            <Link
              href="/financial-tools/senior-debt-help"
              className="inline-flex min-h-14 items-center rounded-xl border-2 border-border px-6 text-lg font-semibold text-foreground hover:border-primary"
            >
              Find my best next step
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
