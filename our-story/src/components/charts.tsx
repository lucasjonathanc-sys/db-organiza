"use client";
import { useId, type ReactNode } from "react";
import { Area, AreaChart, Bar, BarChart, CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { brl } from "@/lib/format";
import { cx } from "./ui";

export type Series = { key: string; label: string; color: "g1" | "g2" | "g3"; dashed?: boolean };
const col = (c: string) => `var(--color-${c})`;
const axis = { tickLine: false, axisLine: false, tick: { fill: "var(--color-suave)", fontSize: 12 } } as const;
const compact = (v: number) => (Math.abs(v) >= 1000 ? `${(v / 1000).toLocaleString("pt-BR", { maximumFractionDigits: 1 })} mil` : v.toLocaleString("pt-BR"));
function Tip({ active, payload, label, series, fmt }: { active?: boolean; payload?: readonly { dataKey?: unknown; value?: unknown }[]; label?: unknown; series: Series[]; fmt: (v: number) => string }) {
  if (!active || !payload?.length) return null;
  return <div className="rounded-md border border-fio bg-branco px-3 py-2 text-sm shadow-card"><p className="mb-1 font-medium">{String(label)}</p>{series.map(s => { const v = payload.find(p => p.dataKey === s.key)?.value; return v == null ? null : <p key={s.key} className="num flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ background: col(s.color) }} />{s.label}: <b className="ml-auto pl-3 font-semibold">{fmt(Number(v))}</b></p>; })}</div>;
}
/** Gráfico no tempo ou por categoria, com legenda e os mesmos dados em tabela. */
export function Chart({ data, x, series, kind = "bar", title, height = 240, fmt = v => brl(v, 0), goal, xLabel = "Mês" }: { data: Record<string, unknown>[]; x: string; series: Series[]; kind?: "bar" | "line" | "area"; title: string; height?: number; fmt?: (v: number) => string; goal?: { value: number; label: string }; xLabel?: string }) {
  const id = useId();
  const common = { data, margin: { top: 12, right: 8, left: 0, bottom: 0 } };
  const inner = (<>
    <CartesianGrid vertical={false} stroke="var(--color-fio)" />
    <XAxis dataKey={x} {...axis} minTickGap={18} /><YAxis {...axis} width={52} tickFormatter={compact} domain={goal ? [0, (m: number) => Math.max(m, goal.value) * 1.05] : undefined} />
    <Tooltip cursor={kind === "bar" ? { fill: "var(--color-bege-claro)" } : { stroke: "var(--color-g3)" }} content={p => <Tip {...(p as object)} series={series} fmt={fmt} />} />
    {goal && <ReferenceLine y={goal.value} stroke="var(--color-suave)" strokeWidth={1.5} strokeDasharray="6 4" />}
  </>);
  return (
    <figure aria-labelledby={id}>
      <figcaption id={id} className="sr-only">{title}</figcaption>
      {(series.length > 1 || goal) && <Legend series={series} goal={goal && `${goal.label}: ${fmt(goal.value)}`} />}
      <div style={{ height }} aria-hidden><ResponsiveContainer width="100%" height="100%">
        {kind === "bar" ? <BarChart {...common} barGap={2} accessibilityLayer={false}>{inner}{series.map(s => <Bar key={s.key} dataKey={s.key} fill={col(s.color)} maxBarSize={24} radius={[4, 4, 0, 0]} isAnimationActive={false} />)}</BarChart>
          : kind === "area" ? <AreaChart {...common} accessibilityLayer={false}>{inner}{series.map(s => <Area key={s.key} dataKey={s.key} stroke={col(s.color)} strokeWidth={2} strokeDasharray={s.dashed ? "6 4" : undefined} fill={col(s.color)} fillOpacity={s.dashed ? 0 : 0.1} isAnimationActive={false} />)}</AreaChart>
          : <LineChart {...common} accessibilityLayer={false}>{inner}{series.map(s => <Line key={s.key} dataKey={s.key} stroke={col(s.color)} strokeWidth={2} dot={false} isAnimationActive={false} />)}</LineChart>}
      </ResponsiveContainer></div>
      <DataTable heads={[xLabel, ...series.map(s => s.label)]} rows={data.map(d => [String(d[x]), ...series.map(s => (d[s.key] == null ? "—" : fmt(Number(d[s.key]))))])} />
    </figure>
  );
}
function Legend({ series, goal }: { series: Series[]; goal?: string }) {
  return <ul className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-suave">{series.map(s => <li key={s.key} className="flex items-center gap-1.5"><i className="size-2.5 rounded-full" style={{ background: col(s.color) }} />{s.label}</li>)}{goal && <li className="flex items-center gap-1.5"><i className="w-4 border-t-2 border-dashed border-suave" />{goal}</li>}</ul>;
}
const DataTable = ({ heads, rows }: { heads: string[]; rows: string[][] }) => (
  <details className="nao-imprimir mt-2 text-sm"><summary className="w-fit text-suave hover:text-vinho">Ver em tabela</summary><div className="mt-2 max-h-64 overflow-auto"><table className="num w-full text-left"><thead><tr className="text-suave">{heads.map((h, i) => <th key={h} className={cx("py-1 pr-3 font-medium", i > 0 && "text-right")}>{h}</th>)}</tr></thead><tbody>{rows.map((r, i) => <tr key={i} className="border-t border-fio">{r.map((c, j) => <td key={j} className={cx("py-1 pr-3", j > 0 && "text-right")}>{c}</td>)}</tr>)}</tbody></table></div></details>
);
/** Barras horizontais: uma medida, uma cor, valor sempre escrito. */
export function HBars({ rows, fmt = v => brl(v, 0), empty }: { rows: { label: ReactNode; value: number; key: string }[]; fmt?: (v: number) => string; empty: string }) {
  const max = Math.max(...rows.map(r => r.value), 0);
  if (!max) return <p className="py-8 text-center text-sm text-suave">{empty}</p>;
  return <ul className="space-y-3">{rows.map(r => <li key={r.key}><div className="mb-1 flex justify-between gap-3 text-sm"><span className="min-w-0 truncate">{r.label}</span><span className="num shrink-0 font-medium">{fmt(r.value)}</span></div><div className="h-2.5"><div className="h-full rounded-r bg-g1" style={{ width: `${Math.max(r.value > 0 ? 1 : 0, (r.value / max) * 100)}%` }} /></div></li>)}</ul>;
}
