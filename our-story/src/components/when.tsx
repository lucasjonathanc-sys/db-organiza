"use client";
import { useState } from "react";
import { useCouple, useRows, useWrite } from "@/lib/data";
import { addDays, today, toISO } from "@/lib/format";
import { suggestTasks } from "@/lib/tasks";
import { supabase } from "@/lib/supabase/browser";
import { monthName, monthsOf, NO_WHEN, PERIODS, planDate, whenLabel, windowOf, type When } from "@/lib/when";
import { Button, cx, Modal, useConfirm } from "./ui";

/** Resposta em cartão: uma escolha entre várias. */
export function Choice({ on, title, sub, ...p }: { on: boolean; title: string; sub?: string; disabled?: boolean; onClick: () => void }) {
  return <button type="button" aria-pressed={on} {...p} className={cx("min-h-13 rounded-2xl border px-4 py-3 text-left transition-colors disabled:opacity-45", on ? "border-vinho bg-vinho text-branco" : "border-fio bg-branco hover:border-vinho")}><span className="block font-medium">{title}</span>{sub && <span className={cx("block text-sm", on ? "text-bege" : "text-suave")}>{sub}</span>}</button>;
}
export function YearPicker({ value: v, onChange }: { value: When; onChange: (w: When) => void }) {
  const y0 = Number(addDays(today(), 60).slice(0, 4)), years = [...new Set([...Array.from({ length: 6 }, (_, i) => y0 + i), ...(v.wedding_year ? [v.wedding_year] : [])])].sort();
  return <div role="group" aria-label="Ano do casamento" className="grid grid-cols-3 gap-2">{years.map(y => <Choice key={y} title={String(y)} on={v.wedding_year === y} onClick={() => onChange(y === v.wedding_year ? v : { ...NO_WHEN, wedding_year: y, wedding_period: windowOf({ ...NO_WHEN, wedding_year: y, wedding_period: v.wedding_period })![1] < today() ? null : v.wedding_period })} />)}</div>;
}
/** Vai do geral ao específico, e para onde o casal souber responder. */
export function PeriodPicker({ value: v, onChange }: { value: When; onChange: (w: When) => void }) {
  const now = today(), year = v.wedding_year, at = (p: Partial<When>): When => ({ ...NO_WHEN, wedding_year: year, ...p }), past = (w: When) => windowOf(w)![1] < now, m = v.wedding_month;
  if (!year) return null;
  return <div className="space-y-6">
    <div role="group" aria-label="Época do ano" className="grid grid-cols-2 gap-2">{PERIODS.map(([p, l, s]) => <Choice key={p} title={l} sub={s} on={v.wedding_period === p} disabled={past(at({ wedding_period: p }))} onClick={() => v.wedding_period !== p && onChange(at({ wedding_period: p }))} />)}</div>
    {v.wedding_period && <div className="surge"><p className="mb-2 font-medium">Já sabem o mês?</p><div role="group" aria-label="Mês" className="flex flex-wrap gap-2">{monthsOf(v.wedding_period).map(k => <Choice key={k} title={monthName(k).replace(/^./, c => c.toUpperCase())} on={m === k} disabled={past(at({ wedding_month: k }))} onClick={() => onChange(at({ wedding_period: v.wedding_period, wedding_month: m === k ? null : k }))} />)}</div></div>}
    {m && <div className="surge"><label className="mb-2 block font-medium" htmlFor="dia-certo">E o dia?</label><input id="dia-certo" type="date" className="campo" min={toISO(new Date(year, m - 1, 1))} max={toISO(new Date(year, m, 0))} value={v.wedding_date ?? ""} onChange={e => { const d = e.target.value; onChange(d ? { wedding_date: d, wedding_year: +d.slice(0, 4), wedding_month: +d.slice(5, 7), wedding_period: Math.ceil(+d.slice(5, 7) / 3) } : at({ wedding_period: v.wedding_period, wedding_month: m })); }} /></div>}
    <p className="text-sm text-suave" aria-live="polite">{v.wedding_date ? `Então será em ${whenLabel(v)}.` : v.wedding_period ? `Combinado: ${whenLabel(v)}. Dá para definir o resto depois.` : "Se ainda não sabem, tudo bem: podem pular."}</p>
  </div>;
}
/** Troca a data e oferece reajustar os prazos que vieram das sugestões. */
export function WhenModal({ onClose }: { onClose: () => void }) {
  const { wedding } = useCouple(), start: When = { wedding_date: wedding.wedding_date, wedding_year: wedding.wedding_year, wedding_period: wedding.wedding_period, wedding_month: wedding.wedding_month };
  const [v, setV] = useState(start), [busy, setBusy] = useState(false), w = useWrite(), ask = useConfirm(), tasks = useRows("tasks"), dirty = JSON.stringify(v) !== JSON.stringify(start);
  const save = async () => {
    if (!dirty) return onClose();
    setBusy(true);
    if (!(await w.update("wedding_profiles", wedding.id, v, "Data salva"))) return setBusy(false);
    const to = planDate(v), due = new Map(to ? suggestTasks(to).map(s => [s.key, s.due]) : []), late = tasks.rows.filter(t => t.status !== "done" && t.suggestion_key && due.has(t.suggestion_key) && due.get(t.suggestion_key) !== t.due_date);
    if (late.length && (await ask({ title: "Reajustar os prazos?", body: `${late.length} ${late.length === 1 ? "tarefa sugerida em aberto pode" : "tarefas sugeridas em aberto podem"} seguir a nova data. Prazos dessas tarefas que vocês mudaram à mão também serão recalculados.`, confirm: "Reajustar prazos" }))) {
      const days = new Map<string, string[]>(); for (const t of late) { const d = due.get(t.suggestion_key!)!; days.set(d, [...(days.get(d) ?? []), t.id]); }
      await w.run(async () => { const rs = await Promise.all([...days].map(([d, ids]) => supabase().from("tasks").update({ due_date: d }).in("id", ids))); return { data: null, error: rs.find(r => r.error)?.error ?? null }; }, "Prazos reajustados");
    }
    onClose();
  };
  return <Modal title="Quando vai ser?" dirty={dirty} onClose={onClose}><div className="space-y-6"><YearPicker value={v} onChange={setV} /><PeriodPicker value={v} onChange={setV} /></div>
    <div className="mt-7 flex flex-wrap justify-end gap-2">{v.wedding_year && <Button variant="ghost" onClick={() => setV(NO_WHEN)}>Ainda não sabemos</Button>}<Button busy={busy} disabled={tasks.isPending} onClick={save}>Salvar</Button></div></Modal>;
}
