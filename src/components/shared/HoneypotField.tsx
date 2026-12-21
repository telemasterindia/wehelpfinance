"use client";

// Hidden anti-spam field (Dec 2026 form audit, D8). Real visitors never see
// or fill it; simple bots fill every input. The form passes its value to
// submitLead(), which drops the submission when it is not empty. Before
// this, each form rendered a "botcheck" input whose value was never read.

export function HoneypotField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div aria-hidden="true" style={{ position: "absolute", left: "-10000px", width: 1, height: 1, overflow: "hidden" }}>
      <label>
        Leave this field empty
        <input
          type="text"
          name="company_website"
          tabIndex={-1}
          autoComplete="off"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </label>
    </div>
  );
}
