"use client";
import { ArrowDown, ArrowUp, Eye, EyeOff, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { ActivityList } from "@/components/activity";
import { Chart, HBars } from "@/components/charts";
import { InstallHint } from "@/components/install";
import { Knot } from "@/components/knot";
import { Thread, type Bead } from "@/components/thread";
import { WhenModal } from "@/components/when";
import { useNotices } from "@/components/shell";
import { Button, btn, Card, cx, ErrorBox, IconButton, Loading, Modal, Progress, Stat } from "@/components/ui";
import { useCouple, useFinance, useRows, useWrite } from "@/lib/data";
import { goalBalance, monthRange, savingsBalance, savingsByMonth, sum, totals } from "@/lib/finance";
import { addMonths, brl, daysBetween, fmtDate, fmtMonth, fmtTime, monthsBetween, relDays, today } from "@/lib/format";
import { DEAL, TASK_ALL } from "@/lib/labels";
import { planDate, whenLabel, windowOf } from "@/lib/when";
import { effStatus } from "@/lib/tasks";

const Row = ({ href, title, sub, right }: { href: string; title: string; sub?: string; right: ReactNode }) => <li><Link href={href} className="flex items-center gap-3 border-t border-fio/70 py-2.5 hover:text-vinho"><span className="min-w-0 flex-1"><span className="block truncate">{title}</span>{sub && <span className="block truncate text-[13px] text-suave">{sub}</span>}</span><span className="num shrink-0 text-right text-sm">{right}</span></Link></li>;
const List = ({ items, empty }: { items: ReactNode[]; empty: string }) => (items.length ? <ul className="-mt-2">{items}</ul> : <p className="text-sm text-suave">{empty}</p>);
const CARDS: [string, string, (2 | 3)?][] = [["numbers", "Resumo financeiro", 3], ["tasks", "Próximas tarefas"], ["payments", "Próximos pagamentos"], ["pending", "Pendências importantes"], ["evolution", "Evolução financeira", 2], ["goal", "Meta de economia"], ["progress", "Progresso do casamento"], ["spread", "Distribuição de despesas"], ["deals", "Situação das contratações"], ["honeymoon", "Lua de mel"], ["visits", "Próximas visitas"], ["activity", "Últimas atividades"]];
/** Parcelas e contas ainda em aberto, da mais próxima para a mais distante. */
function payments(f: ReturnType<typeof useFinance>) {
  return [...f.installments.filter(i => !i.paid_at).flatMap(i => { const c = f.data.contracts.find(x => x.id === i.contract_id); return c && ["contracted", "partially_paid", "paid"].includes(c.status) ? [{ id: i.id, title: c.vendor_name, sub: i.number ? `Parcela ${i.number}` : "Entrada", amount: i.amount, date: i.due_date, href: "/financeiro?aba=contratos" }] : []; }),
      ...f.data.transactions.filter(t => t.status === "pending" && t.type === "expense").map(t => ({ id: t.id, title: t.description, sub: "Conta pendente", amount: t.amount, date: t.date, href: "/financeiro?aba=lancamentos" }))].sort((a, b) => a.date.localeCompare(b.date));
}
type Config = { order?: string[]; hidden?: string[] };

export default function Page() {
  const { couple, wedding, me, partner, nameOf } = useCouple(), f = useFinance(), tasks = useRows("tasks"), visits = useRows("vendor_visits"), vendors = useRows("vendors"), trips = useRows("honeymoon_trips"), itinerary = useRows("honeymoon_itinerary"), { list } = useNotices(), [edit, setEdit] = useState(false), [ask, setAsk] = useState(false);
  const now = today(), date = wedding.wedding_date, when = whenLabel(wedding), other = partner ? nameOf(partner.user_id) : me.role === "groom" ? couple.bride_name : me.role === "bride" ? couple.groom_name : null, span = windowOf(wedding), plan = planDate(wedding), months = span && plan && span[0] > now ? monthsBetween(now, plan) : 0, left = date ? daysBetween(now, date) : null;
  const cfg = me.dashboard_config as Config, known = CARDS.map(c => c[0]), order = [...(cfg.order ?? []).filter(k => known.includes(k)), ...known.filter(k => !cfg.order?.includes(k))];
  const top = tasks.rows.filter(t => !t.parent_id && t.project === "wedding"), done = top.filter(t => t.status === "done").length, pct = top.length ? (done / top.length) * 100 : 0;
  const hour = new Date().getHours(), hi = hour < 5 ? "Boa noite" : hour < 12 ? "Bom dia" : hour < 18 ? "Boa tarde" : "Boa noite";
  const error = f.error ?? tasks.error ?? visits.error, pending = f.isPending || tasks.isPending;

  const cards = (): Record<string, ReactNode> => {
    const w = totals(f.data, x => x.project === "wedding"), hm = totals(f.data, x => x.project === "honeymoon"), balance = savingsBalance(f.savings), budget = couple.initial_budget;
    const pays = payments(f);
    const months = monthRange(addMonths(now, -5).slice(0, 7), now.slice(0, 7)), sv = savingsByMonth(f.savings, months);
    const evo = months.map((m, i) => ({ m: fmtMonth(m), reserva: sv[i].balance, gasto: sum(f.data.transactions.filter(t => t.type === "expense" && t.status === "paid" && t.date.startsWith(m)).map(t => t.amount)) }));
    const spread = f.categories.filter(c => c.project === "wedding").map(c => ({ key: c.id, label: c.name, value: totals(f.data, x => x.category_id === c.id).committed })).filter(x => x.value > 0).sort((a, b) => b.value - a.value);
    const spreadTop = spread.length > 7 ? [...spread.slice(0, 6), { key: "o", label: "Demais categorias", value: sum(spread.slice(6).map(x => x.value)) }] : spread;
    const trip = trips.rows[0], stops = itinerary.rows.filter(i => i.trip_id === trip?.id), booked = f.data.bookings.filter(b => b.stage === "booked").length, hmGoal = f.goals.find(g => g.kind === "honeymoon"), hmBudget = couple.honeymoon_budget ?? trip?.budget_economy ?? null, hmSaved = hmGoal ? goalBalance(hmGoal, f.savings) : null;
    return {
      numbers: <div className="grid grid-cols-2 gap-x-5 gap-y-3 lg:grid-cols-4 lg:gap-x-10">
        <Stat label="Orçamento do casamento" value={budget == null ? "A definir" : brl(budget, 0)} hint={budget == null ? <Link className="underline" href="/casamento">Definir agora</Link> : `${brl(w.forecast, 0)} previstos até agora`} />
        <Stat label="Já gasto no casamento" value={brl(w.paid, 0)} hint={budget ? `${Math.round((w.paid / budget) * 100)}% do orçamento` : "Pagamentos registrados"} />
        <Stat label="Reserva conjunta" value={brl(balance, 0)} hint="Saldo informado por vocês" />
        <Stat label="Despesas futuras" value={brl(sum([w.pending, w.estimated]), 0)} hint={`${brl(w.pending, 0)} contratados, ${brl(w.estimated, 0)} estimados`} /></div>,
      tasks: <Card title="Próximas tarefas" action={<Link className={btn("ghost", true)} href="/cronograma">Ver todas</Link>}><List empty="Nenhuma tarefa com prazo. No Cronograma há sugestões prontas para a data de vocês." items={tasks.rows.filter(t => t.status !== "done" && t.due_date).sort((a, b) => a.due_date!.localeCompare(b.due_date!)).slice(0, 5).map(t => <Row key={t.id} href="/cronograma" title={t.title} sub={nameOf(t.assignee_id)} right={<span className={t.due_date! < now ? "font-medium text-erro" : ""}>{relDays(t.due_date!)}</span>} />)} /></Card>,
      payments: <Card title="Próximos pagamentos" action={<Link className={btn("ghost", true)} href="/financeiro">Financeiro</Link>}><List empty="Nenhum pagamento pendente." items={pays.slice(0, 5).map(p => <Row key={p.id} href={p.href} title={p.title} sub={p.sub} right={<><b className="font-semibold">{brl(p.amount)}</b><span className={cx("block text-[13px]", p.date < now ? "font-medium text-erro" : "text-suave")}>{relDays(p.date)}</span></>} />)} /></Card>,
      pending: <Card title="Pendências importantes" action={<Link className={btn("ghost", true)} href="/notificacoes">Avisos</Link>}><List empty="Tudo em dia." items={list.filter(n => n.kind === "overdue" || n.kind === "contract" || n.kind === "document" || (n.due_on && n.due_on < now)).slice(0, 5).map(n => <Row key={n.id} href={n.link ?? "/notificacoes"} title={n.title} right={n.due_on ? relDays(n.due_on) : ""} />)} /></Card>,
      evolution: <Card title="Evolução financeira" sub="Saldo da reserva e gastos pagos em cada mês"><Chart title="Evolução financeira" kind="bar" data={evo} x="m" series={[{ key: "reserva", label: "Saldo da reserva", color: "g1" }, { key: "gasto", label: "Gastos do mês", color: "g2" }]} /></Card>,
      goal: <Card title="Meta de economia" action={<Link className={btn("ghost", true)} href="/financeiro?aba=poupanca">Poupança</Link>}>{couple.savings_goal ? <><p className="num font-titulo text-8xl font-light leading-[0.8] tracking-tighter text-vinho">{Math.floor((balance / couple.savings_goal) * 100)}%</p><p className="num mb-3 mt-3 text-suave">{brl(balance, 0)} de {brl(couple.savings_goal, 0)}</p><Progress label="Meta de economia" value={(balance / couple.savings_goal) * 100} /></> : <p className="text-sm text-suave">Defina a meta em Financeiro, aba Poupança, para acompanhar o progresso aqui.</p>}</Card>,
      progress: <Card title="Progresso do casamento" sub={top.length ? `${done} de ${top.length} tarefas concluídas` : undefined}><HBars fmt={v => String(v)} empty="Adicione tarefas no Cronograma para ver o progresso." rows={TASK_ALL.map(([k, l]) => ({ key: k, label: l, value: top.filter(t => effStatus(t) === k).length }))} /></Card>,
      spread: <Card title="Distribuição de despesas" sub="Pago mais contratado, por categoria"><HBars empty="Os gastos do casamento aparecem aqui por categoria." rows={spreadTop} /></Card>,
      deals: <Card title="Situação das contratações" action={<Link className={btn("ghost", true)} href="/fornecedores">Fornecedores</Link>}><HBars fmt={v => String(v)} empty="Salve fornecedores para acompanhar cada negociação." rows={DEAL.map(([k, l]) => ({ key: k, label: l, value: vendors.rows.filter(v => v.status === k).length }))} /></Card>,
      honeymoon: <Card title="Lua de mel" sub={trip?.name} action={<Link className={btn("ghost", true)} href="/lua-de-mel">Abrir</Link>}><dl className="num grid grid-cols-2 gap-3 text-sm"><div><dt className="text-suave">Reservas feitas</dt><dd className="text-xl font-semibold">{booked}</dd></div><div><dt className="text-suave">Passeios no roteiro</dt><dd className="text-xl font-semibold">{stops.length}</dd></div><div><dt className="text-suave">Pago</dt><dd className="text-xl font-semibold">{brl(hm.paid, 0)}</dd></div><div><dt className="text-suave">Meta de gasto</dt><dd className="text-xl font-semibold">{brl(hmBudget, 0)}</dd></div></dl>{hmGoal && hmSaved != null && <><p className="num mb-1.5 mt-4 text-sm text-suave">{brl(hmSaved, 0)} guardados de {brl(hmGoal.target_amount, 0)}</p><Progress label="Guardado para a lua de mel" value={(hmSaved / hmGoal.target_amount) * 100} /></>}</Card>,
      visits: <Card title="Próximas visitas" action={<Link className={btn("ghost", true)} href="/fornecedores?aba=visitas">Visitas</Link>}><List empty="Nenhuma visita marcada." items={visits.rows.filter(v => !v.done && v.visit_date >= now).sort((a, b) => a.visit_date.localeCompare(b.visit_date)).slice(0, 4).map(v => <Row key={v.id} href="/fornecedores?aba=visitas" title={vendors.rows.find(x => x.id === v.vendor_id)?.name ?? "Fornecedor"} sub={v.address ?? undefined} right={<>{fmtDate(v.visit_date, { day: "2-digit", month: "short" })}<span className="block text-[13px] text-suave">{fmtTime(v.visit_time)}</span></>} />)} /></Card>,
      activity: <Card title="Últimas atividades" action={<Link className={btn("ghost", true)} href="/configuracoes?aba=historico">Histórico</Link>}><ActivityList limit={6} /></Card>,
    };
  };
  const body = !pending && !error ? cards() : null;
  const names = `${nameOf(me.user_id)}${other ? ` e ${other}` : ""}`, unit = left != null ? (left === 1 ? "dia" : "dias") : months === 1 ? "mês" : "meses", big = left != null ? left : months;
  const beads: Bead[] = [...tasks.rows.filter(t => t.status !== "done" && t.due_date).map(t => ({ id: t.id, date: t.due_date!, title: t.title, kind: "Tarefa", href: "/cronograma" })), ...payments(f).map(p => ({ id: p.id, date: p.date, title: p.title, kind: "Pagamento", href: p.href, right: brl(p.amount, 0) })), ...visits.rows.filter(v => !v.done && v.visit_date >= now).map(v => ({ id: v.id, date: v.visit_date, title: vendors.rows.find(x => x.id === v.vendor_id)?.name ?? "Fornecedor", kind: "Visita", href: "/fornecedores?aba=visitas" }))];
  const first = now.slice(0, 7), goal = plan && plan >= now ? plan.slice(0, 7) : null, last = [goal ?? first, addMonths(now, 5).slice(0, 7), ...beads.map(b => b.date.slice(0, 7))].sort().at(-1)!, road = monthRange(first, last).slice(0, 48);
  return <>
    <section className="palco flex min-h-[calc(100svh-8.5rem)] flex-col lg:min-h-dvh">
      <Knot p={pending ? 0 : 0.08 + pct * 0.0092} zoom={1.02} className="-mb-3 min-h-44 w-full flex-1" />
      <div className="dentro pointer-events-none relative grid gap-x-10 gap-y-6 pb-7 *:pointer-events-auto lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end lg:pb-12">
        <div className="min-w-0"><p className="text-bege">{hi}</p><h1 className={cx("subir mt-1 [overflow-wrap:anywhere]", names.length > 22 ? "text-[clamp(3.2rem,13vw,8rem)]" : "text-[clamp(4.4rem,19vw,11rem)]")} style={{ lineHeight: 0.82 }}><span>{names}</span></h1>
          <p className="mt-4 text-lg text-bege">{when ? <><span className="inline-block first-letter:uppercase">{when}</span>{wedding.city ? `, ${wedding.city}` : ""}</> : "A data do casamento ainda está em aberto."}</p>
          {!date && <Button small variant="secondary" className="mt-4" onClick={() => setAsk(true)}>{when ? "Já temos a data" : "Definir a data"}</Button>}</div>
        <div className="flex items-end justify-between gap-6 lg:flex-col lg:items-end lg:gap-3">
          {left != null && left <= 0 ? <p className="font-titulo text-6xl leading-none">{left === 0 ? "É hoje!" : `Casados há ${-left} ${left === -1 ? "dia" : "dias"}`}</p>
            : big > 0 && <p className="flex items-end gap-2 leading-none"><span className="num font-titulo text-[clamp(5.4rem,23vw,12rem)] font-light leading-[0.74] tracking-tighter">{big}</span><span className="text-bege">{left == null && <span className="block">cerca de</span>}{unit}<span className="block">para o sim</span></span></p>}
          {top.length > 0 && <p className="max-w-40 text-right text-sm text-bege"><b className="num font-semibold text-branco">{done} de {top.length}</b> tarefas feitas. A cada uma, o nó aperta.</p>}</div>
      </div>
    </section>
    {!pending && !error && <Thread months={road} items={beads} today={now} end={goal} />}
    <div className="mt-8"><InstallHint /></div>
    {!partner && <Card className="mb-6"><div className="flex flex-wrap items-center justify-between gap-3"><p><b className="font-semibold">{other ? `${other} ainda não entrou.` : "Falta o seu par."}</b> Mande o convite para organizarem tudo em conjunto.</p><Link className={btn("primary", true)} href="/configuracoes?aba=casal">Convidar</Link></div></Card>}
    {error ? <ErrorBox error={error} retry={f.refetch} /> : !body ? <Loading rows={5} /> : <div className="grid items-start gap-x-10 gap-y-6 lg:grid-cols-2 xl:grid-cols-3">{order.filter(k => !cfg.hidden?.includes(k)).map(k => <div key={k} className={cx("min-w-0", ["", "", "lg:col-span-2", "lg:col-span-2 xl:col-span-3"][CARDS.find(c => c[0] === k)?.[2] ?? 0])}>{body[k]}</div>)}</div>}
    <div className="mt-6 text-center"><Button variant="ghost" small icon={SlidersHorizontal} onClick={() => setEdit(true)}>Personalizar painel</Button></div>
    {ask && <WhenModal onClose={() => setAsk(false)} />}
    {edit && <Customize order={order} hidden={cfg.hidden ?? []} onClose={() => setEdit(false)} />}
  </>;
}
function Customize({ order, hidden, onClose }: { order: string[]; hidden: string[]; onClose: () => void }) {
  const [o, setO] = useState(order), [h, setH] = useState(hidden), [busy, setBusy] = useState(false), { me } = useCouple(), w = useWrite();
  const move = (i: number, d: number) => setO(x => { const y = [...x]; [y[i], y[i + d]] = [y[i + d], y[i]]; return y; });
  return <Modal title="Personalizar painel" onClose={onClose}><p className="mb-3 text-sm text-suave">Vale só para você. Seu par tem a própria versão.</p><ul>{o.map((k, i) => { const l = CARDS.find(c => c[0] === k)![1], off = h.includes(k); return <li key={k} className="flex items-center gap-1 border-t border-fio py-1"><span className={cx("flex-1", off && "text-suave line-through")}>{l}</span><IconButton icon={ArrowUp} label={`Subir ${l}`} disabled={!i} onClick={() => move(i, -1)} /><IconButton icon={ArrowDown} label={`Descer ${l}`} disabled={i === o.length - 1} onClick={() => move(i, 1)} /><IconButton icon={off ? EyeOff : Eye} label={`${off ? "Mostrar" : "Ocultar"} ${l}`} onClick={() => setH(x => (off ? x.filter(y => y !== k) : [...x, k]))} /></li>; })}</ul>
    <div className="mt-5 flex justify-end gap-2"><Button variant="secondary" onClick={() => { setO(CARDS.map(c => c[0])); setH([]); }}>Restaurar padrão</Button><Button busy={busy} onClick={async () => { setBusy(true); if (await w.setMine({ dashboard_config: { order: o, hidden: h } }, me.user_id, "Painel salvo")) onClose(); setBusy(false); }}>Salvar</Button></div></Modal>;
}
