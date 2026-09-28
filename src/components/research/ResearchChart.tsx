"use client";

// components/research/ResearchChart.tsx
//
// Sprint H — lightweight, reusable chart for research-report pages.
// Uses the recharts dependency already in package.json (via the existing
// shadcn-style wrapper at src/components/ui/chart.tsx) rather than adding
// a new charting library. Every chart requires a `source` and `period`
// caption so a reader (and Google) can see exactly what data is shown and
// where it came from — no chart renders without attribution.
//
// `unit` is a plain string (not a formatter function) because this
// component is a Client Component rendered from Server Component pages —
// functions cannot be passed as props across that boundary.

import {
  Line,
  LineChart,
  Bar,
  BarChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";

type SeriesPoint = { label: string; value: number };
type ValueUnit = "trillion-usd" | "percent";

const DEFAULT_CONFIG: ChartConfig = {
  value: { label: "Value", color: "hsl(var(--primary))" },
};

function formatValue(value: number, unit?: ValueUnit): string {
  if (unit === "trillion-usd") return `$${value}T`;
  if (unit === "percent") return `${value}%`;
  return String(value);
}

function ChartCaption({
  title,
  source,
  sourceUrl,
  period,
  note,
}: {
  title: string;
  source: string;
  sourceUrl?: string;
  period: string;
  note?: string;
}) {
  return (
    <figcaption className="mt-3 text-xs text-muted-foreground">
      <p className="font-semibold text-foreground">{title}</p>
      <p className="mt-1">
        Source:{" "}
        {sourceUrl ? (
          <a href={sourceUrl} target="_blank" rel="noopener noreferrer" className="underline hover:text-primary">
            {source}
          </a>
        ) : (
          source
        )}
        {" — "}
        {period}
      </p>
      {note && <p className="mt-1 text-muted-foreground/80">{note}</p>}
    </figcaption>
  );
}

/** A simple time-series line chart — one metric over time (e.g., revolving
 *  credit balance by quarter, average APR by year). Not for comparing two
 *  unrelated series unless `note` explicitly explains the relationship
 *  shown is a simple parallel comparison, not a claimed correlation. */
export function ResearchLineChart({
  title,
  data,
  valueLabel,
  unit,
  source,
  sourceUrl,
  period,
  note,
}: {
  title: string;
  data: SeriesPoint[];
  valueLabel: string;
  unit?: ValueUnit;
  source: string;
  sourceUrl?: string;
  period: string;
  note?: string;
}) {
  const config: ChartConfig = { value: { label: valueLabel, color: "hsl(var(--primary))" } };
  return (
    <figure className="not-prose my-8 rounded-2xl border border-border bg-card p-4 sm:p-6">
      <ChartContainer config={config} className="aspect-[16/9] w-full sm:aspect-[21/9]">
        <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={56}
            tickFormatter={(v) => formatValue(v, unit)}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value) => [formatValue(Number(value), unit), valueLabel]}
              />
            }
          />
          <Line type="monotone" dataKey="value" stroke="var(--color-value)" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ChartContainer>
      <ChartCaption title={title} source={source} sourceUrl={sourceUrl} period={period} note={note} />
    </figure>
  );
}

/** A simple category bar chart — e.g., debt balance by category at a single
 *  point in time. */
export function ResearchBarChart({
  title,
  data,
  valueLabel,
  unit,
  source,
  sourceUrl,
  period,
  note,
}: {
  title: string;
  data: SeriesPoint[];
  valueLabel: string;
  unit?: ValueUnit;
  source: string;
  sourceUrl?: string;
  period: string;
  note?: string;
}) {
  const config = DEFAULT_CONFIG;
  return (
    <figure className="not-prose my-8 rounded-2xl border border-border bg-card p-4 sm:p-6">
      <ChartContainer config={config} className="aspect-[16/9] w-full sm:aspect-[21/9]">
        <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
          <CartesianGrid vertical={false} strokeDasharray="3 3" />
          <XAxis dataKey="label" tickLine={false} axisLine={false} tickMargin={8} />
          <YAxis
            tickLine={false}
            axisLine={false}
            tickMargin={8}
            width={56}
            tickFormatter={(v) => formatValue(v, unit)}
          />
          <ChartTooltip
            content={
              <ChartTooltipContent
                formatter={(value) => [formatValue(Number(value), unit), valueLabel]}
              />
            }
          />
          <Bar dataKey="value" fill="var(--color-value)" radius={[6, 6, 0, 0]} />
        </BarChart>
      </ChartContainer>
      <ChartCaption title={title} source={source} sourceUrl={sourceUrl} period={period} note={note} />
    </figure>
  );
}
