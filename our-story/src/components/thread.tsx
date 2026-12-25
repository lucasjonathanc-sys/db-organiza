"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { fmtDate } from "@/lib/format";
import { cx } from "./style";
export type Bead = { id: string; date: string; title: string; kind: string; href: string; right?: string };
const long = (m: string) => new Date(+m.slice(0, 4), +m.slice(5) - 1, 1);
/** O fio do tempo: um cordão que vai de hoje até o casamento, com uma conta por mês que tem algo a fazer. */
export function Thread({ months, items, today, end }: { months: string[]; items: Bead[]; today: string; end: string | null }) {
  const at = (d: string) => (d.slice(0, 7) < months[0] ? months[0] : d.slice(0, 7)), by = new Map(months.map(m => [m, items.filter(i => at(i.date) === m)])), max = Math.max(1, ...[...by.values()].map(x => x.length));
  const [pick, setPick] = useState<string | null>(null), on = pick && by.has(pick) ? pick : (months.find(m => by.get(m)!.length) ?? months[0]), list = by.get(on)!.sort((a, b) => a.date.localeCompare(b.date)), box = useRef<HTMLDivElement>(null);
  useEffect(() => { const b = box.current, a = b?.querySelector<HTMLElement>("[aria-pressed=true]"); if (b && a && !pick) b.scrollLeft = a.offsetLeft - 24; }, [pick]);
  return <section aria-label="O caminho até o sim" className="largo bg-bege pb-8 pt-7">
    <h2 className="mx-auto max-w-[83rem] px-[1.125rem] text-[2.6rem] sm:px-10 sm:text-6xl">O caminho até o sim</h2>
    <div ref={box} className="rolagem mt-3 overflow-x-auto"><div className="relative flex w-max min-w-full px-[1.125rem] sm:px-10"><i aria-hidden className="corda absolute inset-x-0 top-[3.35rem] h-3.5" />
      {months.map((m, i) => { const n = by.get(m)!.length, s = n ? 22 + 34 * Math.sqrt(n / max) : 0, last = m === end; return <button key={m} type="button" aria-pressed={m === on} aria-label={`${long(m).toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}: ${n} ${n === 1 ? "item" : "itens"}`} onClick={() => setPick(m)} className="relative flex w-[4.6rem] shrink-0 flex-col items-center">
        <span className="grid h-[7.6rem] place-items-center">{last ? <i aria-hidden className={cx("relative block size-16 rounded-full border-[0.8rem]", m === on ? "border-vinho-escuro" : "border-vinho")} /> : n ? <i aria-hidden className={cx("num relative grid place-items-center rounded-full font-semibold not-italic transition-[scale] duration-300", m === on ? "scale-110 bg-vinho text-branco" : "bg-branco text-vinho")} style={{ width: s, height: s }}>{n}</i> : null}</span>
        <span className={cx("-mt-3 whitespace-nowrap text-sm", m === on ? "font-semibold text-vinho-escuro" : "text-marrom")}>{long(m).toLocaleDateString("pt-BR", { month: "short" }).replace(".", "")}{(i === 0 || m.endsWith("-01")) && <span className="num"> {m.slice(0, 4)}</span>}</span></button>; })}</div></div>
    <div className="mx-auto max-w-[83rem] px-[1.125rem] sm:px-10"><ul key={on} className="surge mt-6 border-t border-g3" aria-live="polite">{list.slice(0, 5).map(i => <li key={i.kind + i.id}><Link href={i.href} className="grid min-h-14 grid-cols-[3.4rem_minmax(0,1fr)_auto] items-center gap-3 border-b border-g3 py-2.5 hover:text-vinho"><span className={cx("num font-titulo text-[1.9rem] leading-none", i.date < today ? "text-erro" : "text-vinho")}>{fmtDate(i.date, { day: "2-digit" })}</span><span className="min-w-0"><span className="block truncate font-medium">{i.title}</span><span className="block text-sm">{i.date < today ? `${i.kind}, atrasado desde ${fmtDate(i.date, { day: "2-digit", month: "short" })}` : i.kind}</span></span><span className="num text-sm font-medium">{i.right}</span></Link></li>)}{!list.length && <li className="border-b border-g3 py-4">{on === end ? "O mês do casamento. Nada mais pendente por aqui." : "Nada marcado neste mês."}</li>}{list.length > 5 && <li className="pt-3 text-sm">e mais {list.length - 5} neste mês, no <Link href="/cronograma" className="font-semibold underline underline-offset-4">Cronograma</Link></li>}</ul></div>
  </section>;
}
