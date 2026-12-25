"use client";
import { ArrowLeft, Check } from "lucide-react";
import { useState, type ReactNode } from "react";
import { useCouple, useRows, useWrite } from "@/lib/data";
import { errorText } from "@/lib/db";
import { brl } from "@/lib/format";
import { CEREMONY, CITIES } from "@/lib/labels";
import { supabase } from "@/lib/supabase/browser";
import { SUGGESTIONS, suggestTasks } from "@/lib/tasks";
import { NO_WHEN, planDate, whenLabel, type When } from "@/lib/when";
import { AuthShell } from "./auth";
import { FormFields, useForm, type Field, type Values } from "./form";
import { InviteForm } from "./invite";
import { useOnDevice } from "./shell";
import { Button, cx, Loading, Progress, useToast } from "./ui";
import { Choice, PeriodPicker, YearPicker } from "./when";

export function CreateCouple() {
  const [busy, setBusy] = useState(false), toast = useToast();
  return <Button busy={busy} onClick={async () => { setBusy(true); const { error } = await supabase().rpc("create_couple", {}); if (error) { toast(errorText(error), true); setBusy(false); } else location.reload(); }}>Começar</Button>;
}
const STYLES = ["Clássico", "Moderno", "Rústico", "Praia", "Campo", "Minimalista", "Intimista"], short = 80;
export const COUPLE_FIELDS: Field[] = [{ name: "bride_name", label: "Nome da noiva" }, { name: "groom_name", label: "Nome do noivo" }, { name: "name", label: "Como vocês querem aparecer", full: true, hint: "Usado no convite e no cronograma compartilhado" }, { name: "engagement_date", label: "Data do noivado", type: "date" }, { name: "honeymoon_destination", label: "Destino da lua de mel" }];
export const WEDDING_FIELDS: Field[] = [
  { name: "city", label: "Cidade", suggestions: CITIES }, { name: "ceremony_type", label: "Tipo de cerimônia", type: "select", options: CEREMONY },
  { name: "style", label: "Estilo do casamento", suggestions: STYLES }, { name: "estimated_guests", label: "Convidados (estimativa)", type: "int", max: 5000 }];
const MONEY_FIELDS: Field[] = [{ name: "initial_budget", label: "Quanto pretendem gastar no casamento", type: "money", full: true }, { name: "savings_goal", label: "Quanto querem ter guardado até lá", type: "money", full: true }, { name: "monthly_savings_target", label: "Quanto dá para guardar por mês, os dois juntos", type: "money", full: true }];
/** Itens que costumam ser resolvidos primeiro, com o nome curto. */
const SOLVED: [string, string][] = [["espaco", "Espaço"], ["igreja", "Igreja ou local da cerimônia"], ["assessoria", "Assessoria"], ["foto", "Fotografia"], ["video", "Filmagem"], ["buffet", "Buffet"], ["musica", "Música"], ["decor", "Decoração"], ["padrinhos", "Padrinhos"], ["vestido", "Vestido"], ["traje", "Traje do noivo"], ["convites", "Convites"]];

/** `year` diz se o ano acabou de ser respondido: as perguntas de época e cronograma dependem dele. */
type Q = { next: (year?: boolean) => void };
/** Botões do fim de cada pergunta. */
const Foot = ({ busy, label = "Continuar", disabled, onSkip }: { busy: boolean; label?: string; disabled?: boolean; onSkip?: () => void }) => <div className="mt-8 flex flex-wrap gap-2"><Button type="submit" busy={busy} disabled={disabled}>{label}</Button>{onSkip && <Button variant="ghost" disabled={busy} onClick={onSkip}>Ainda não sabemos</Button>}</div>;
/** Grava e só avança se o banco aceitar. */
function useSave(next: Q["next"]) {
  const [busy, setBusy] = useState(false);
  return { busy, go: async (...jobs: (() => Promise<unknown>)[]) => { setBusy(true); for (const j of jobs) if (!(await j())) { setBusy(false); return; } setBusy(false); next(); } };
}
const Form = ({ onSubmit, children }: { onSubmit: () => void; children: ReactNode }) => <form noValidate onSubmit={e => { e.preventDefault(); onSubmit(); }}>{children}</form>;
const Chips = ({ label, options, value, onPick }: { label: string; options: readonly string[]; value: string; onPick: (v: string) => void }) => <div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map(o => <button key={o} type="button" aria-pressed={value === o} onClick={() => onPick(value === o ? "" : o)} className={cx("min-h-11 rounded-full border px-4 transition-colors", value === o ? "border-vinho bg-vinho text-branco" : "border-fio bg-branco hover:border-vinho")}>{o}</button>)}</div>;

function Who({ next }: Q) {
  const { me } = useCouple(), w = useWrite(), s = useSave(next), pick = (role: string) => s.go(() => w.setMine({ role }, me.user_id, ""));
  return <div className="grid gap-3"><Choice title="Sou a noiva" on={me.role === "bride"} disabled={s.busy} onClick={() => pick("bride")} /><Choice title="Sou o noivo" on={me.role === "groom"} disabled={s.busy} onClick={() => pick("groom")} /></div>;
}
function Names({ next }: Q) {
  const { couple, me, partner } = useCouple(), w = useWrite(), s = useSave(next), mine = me.role === "groom" ? "groom_name" : "bride_name", other = mine === "bride_name" ? "groom_name" : "bride_name";
  const form = useForm(COUPLE_FIELDS.slice(0, 2).map(f => ({ ...f, required: true, full: true })), { ...couple, [mine]: couple[mine] || me.user.name, [other]: couple[other] || partner?.user.name || "" });
  return <Form onSubmit={() => { const v = form.read(); if (!v) return; const n = Object.fromEntries(Object.entries(v).map(([k, x]) => [k, String(x).slice(0, short)])); void s.go(() => w.update("couples", couple.id, n, ""), async () => n[mine] === me.user.name || w.update("users", me.user_id, { name: n[mine] }, "")); }}><FormFields form={form} /><Foot busy={s.busy} /></Form>;
}
function useWhen() {
  const { wedding: x } = useCouple();
  return useState<When>({ wedding_date: x.wedding_date, wedding_year: x.wedding_year, wedding_period: x.wedding_period, wedding_month: x.wedding_month });
}
function Year({ next }: Q) {
  const { wedding } = useCouple(), w = useWrite(), [v, setV] = useWhen(), yes = useSave(() => next(true)), no = useSave(() => next(false)), busy = yes.busy || no.busy;
  const save = (x: When) => (x.wedding_year ? yes : no).go(() => w.update("wedding_profiles", wedding.id, x, ""));
  return <Form onSubmit={() => save(v)}><YearPicker value={v} onChange={setV} /><Foot busy={busy} disabled={!v.wedding_year} onSkip={() => save(NO_WHEN)} /></Form>;
}
function Period({ next }: Q) {
  const { wedding } = useCouple(), w = useWrite(), s = useSave(next), [v, setV] = useWhen();
  return <Form onSubmit={() => s.go(() => w.update("wedding_profiles", wedding.id, v, ""))}><PeriodPicker value={v} onChange={setV} /><Foot busy={s.busy} disabled={!v.wedding_period} onSkip={() => s.go(() => w.update("wedding_profiles", wedding.id, { ...NO_WHEN, wedding_year: wedding.wedding_year }, ""))} /></Form>;
}
function Where({ next }: Q) {
  const { wedding } = useCouple(), w = useWrite(), s = useSave(next), [c, setC] = useState(wedding.city ?? "");
  return <Form onSubmit={() => s.go(() => w.update("wedding_profiles", wedding.id, { city: c.trim() || null }, ""))}><Chips label="Cidades da Baixada Santista" options={CITIES} value={c} onPick={setC} /><label htmlFor="cidade" className="mb-2 mt-6 block font-medium">Outra cidade</label><input id="cidade" className="campo" maxLength={120} value={CITIES.includes(c) ? "" : c} onChange={e => setC(e.target.value)} /><Foot busy={s.busy} disabled={!c.trim()} onSkip={() => s.go(() => w.update("wedding_profiles", wedding.id, { city: null }, ""))} /></Form>;
}
function Style({ next }: Q) {
  const { wedding } = useCouple(), w = useWrite(), s = useSave(next), [c, setC] = useState(wedding.ceremony_type ?? ""), [st, setSt] = useState(wedding.style ?? "");
  return <Form onSubmit={() => s.go(() => w.update("wedding_profiles", wedding.id, { ceremony_type: c || null, style: st || null }, ""))}><p className="mb-2 font-medium">Cerimônia</p><Chips label="Cerimônia" options={CEREMONY.map(x => x[1])} value={c} onPick={setC} /><p className="mb-2 mt-6 font-medium">Estilo da festa</p><Chips label="Estilo da festa" options={STYLES} value={st} onPick={setSt} /><Foot busy={s.busy} disabled={!c && !st} onSkip={() => s.go(() => w.update("wedding_profiles", wedding.id, { ceremony_type: null, style: null }, ""))} /></Form>;
}
function Guests({ next }: Q) {
  const { wedding } = useCouple(), w = useWrite(), s = useSave(next), [n, setN] = useState(String(wedding.estimated_guests ?? "")), ok = /^\d+$/.test(n) && +n > 0 && +n <= 5000;
  return <Form onSubmit={() => s.go(() => w.update("wedding_profiles", wedding.id, { estimated_guests: +n }, ""))}><Chips label="Quantidade de convidados" options={["50", "80", "100", "150", "200", "300"]} value={n} onPick={setN} /><label htmlFor="quantos" className="mb-2 mt-6 block font-medium">Ou digite um número</label><input id="quantos" className="campo" inputMode="numeric" maxLength={4} value={n} aria-invalid={!!n && !ok} onChange={e => setN(e.target.value.replace(/\D/g, ""))} /><Foot busy={s.busy} disabled={!ok} onSkip={() => s.go(() => w.update("wedding_profiles", wedding.id, { estimated_guests: null }, ""))} /></Form>;
}
function Solved({ next }: Q) {
  const { wedding } = useCouple(), tasks = useRows("tasks"), cats = useRows("budget_categories"), w = useWrite(), s = useSave(next), [pick, setPick] = useState<string[] | null>(null);
  const has = tasks.rows.filter(t => t.suggestion_key), on = pick ?? has.filter(t => t.status === "done").map(t => t.suggestion_key!), flip = (k: string) => setPick(on.includes(k) ? on.filter(x => x !== k) : [...on, k]);
  // "Já resolvido" vira tarefa concluída; o resto entra no cronograma com prazo
  const build = () => {
    const have = new Map(has.map(t => [t.suggestion_key!, t])), asked = new Set(SOLVED.map(x => x[0])), fresh = suggestTasks(planDate(wedding)!).filter(x => !have.has(x.key)), flips = [...have].filter(([k, t]) => asked.has(k) && (t.status === "done") !== on.includes(k));
    void s.go(async () => !fresh.length || w.insert("tasks", fresh.map(x => ({ title: x.title, due_date: x.due, suggestion_key: x.key, project: "wedding", status: on.includes(x.key) ? "done" : "todo", category_id: cats.rows.find(c => c.project === "wedding" && c.name === x.category)?.id ?? null })), ""),
      ...flips.map(([k, t]) => () => w.update("tasks", t.id, { status: on.includes(k) ? "done" : "todo" }, "")));
  };
  if (tasks.isPending || cats.isPending) return <Loading rows={3} />;
  return <Form onSubmit={build}><div role="group" aria-label="Já resolvido" className="flex flex-wrap gap-2">{SOLVED.map(([k, l]) => <button key={k} type="button" aria-pressed={on.includes(k)} onClick={() => flip(k)} className={cx("inline-flex min-h-11 items-center gap-2 rounded-full border px-4 transition-colors", on.includes(k) ? "border-vinho bg-vinho text-branco" : "border-fio bg-branco hover:border-vinho")}>{on.includes(k) && <Check className="size-4" aria-hidden />}{l}</button>)}</div>
    <p className="mt-6 text-sm text-suave">Com isso montamos um cronograma de {SUGGESTIONS.length} tarefas, com prazos para {whenLabel(wedding)}. Dá para mudar ou apagar qualquer uma.</p>
    <div className="mt-8 flex flex-wrap gap-2"><Button type="submit" busy={s.busy}>{has.length ? "Continuar" : "Montar nosso cronograma"}</Button>{!has.length && <Button variant="ghost" disabled={s.busy} onClick={() => next()}>Prefiro montar do zero</Button>}</div></Form>;
}
function Money({ next }: Q) {
  const { couple } = useCouple(), w = useWrite(), s = useSave(next), form = useForm(MONEY_FIELDS, couple as Values);
  return <Form onSubmit={() => { const v = form.read(); if (v) void s.go(() => w.update("couples", couple.id, v, "")); }}><FormFields form={form} /><Foot busy={s.busy} onSkip={() => s.go(() => w.update("couples", couple.id, { initial_budget: null, savings_goal: null, monthly_savings_target: null }, ""))} /></Form>;
}
function Done() {
  const { couple, wedding: x, me, partner } = useCouple(), w = useWrite(), [busy, setBusy] = useState(false), other = partner?.user.name || (me.role === "groom" ? couple.bride_name : couple.groom_name) || "seu par";
  const sum = ([["Quando", whenLabel(x)], ["Onde", x.city], ["Cerimônia", [x.ceremony_type, x.style].filter(Boolean).join(", ")], ["Convidados", x.estimated_guests], ["Orçamento", couple.initial_budget == null ? null : brl(couple.initial_budget, 0)], ["Meta de economia", couple.savings_goal == null ? null : brl(couple.savings_goal, 0)]] as [string, ReactNode][]);
  return <><dl className="cartao grid grid-cols-2 gap-x-5 gap-y-4 p-5">{sum.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-sm text-suave">{k}</dt><dd className="font-medium [overflow-wrap:anywhere]">{v || <span className="text-suave">A definir</span>}</dd></div>)}</dl>
    {!partner && <section className="mt-8"><h2 className="mb-2 text-2xl font-semibold">Convide {other}</h2><InviteForm /></section>}
    <Button className="mt-8" busy={busy} onClick={async () => { setBusy(true); if (await w.update("couples", couple.id, { onboarding_done: true }, "")) location.assign("/painel"); else setBusy(false); }}>Ir para o nosso espaço</Button></>;
}

type Step = { title: (n: string) => string; sub: string; body: (p: Q) => ReactNode; needsYear?: boolean };
const STEPS: Step[] = [
  { title: () => "Quem está começando?", sub: "São perguntas rápidas, e dá para mudar tudo depois.", body: Who },
  { title: () => "Como vocês se chamam?", sub: "É assim que os nomes vão aparecer no app.", body: Names },
  { title: n => `${n}, em que ano pretendem casar?`, sub: "Se ainda não é certo, escolham o mais provável.", body: Year },
  { title: () => "Em qual época do ano?", sub: "Não precisa ter o mês nem o dia.", body: Period, needsYear: true },
  { title: () => "Em qual cidade?", sub: "A pesquisa de espaços e fornecedores começa por ela.", body: Where },
  { title: () => "Como imaginam o casamento?", sub: "Escolham o que mais combina com vocês.", body: Style },
  { title: () => "Quantos convidados, mais ou menos?", sub: "Uma ideia já ajuda a comparar espaços.", body: Guests },
  { title: () => "O que já está resolvido?", sub: "Toquem em tudo o que já fecharam. Se nada, é só seguir.", body: Solved, needsYear: true },
  { title: () => "E o dinheiro?", sub: "Preencham o que souberem. Só vocês dois veem.", body: Money },
  { title: n => `Tudo pronto, ${n}`, sub: "O espaço de vocês já começa com estas respostas.", body: Done }];
export function Onboarding() {
  const { couple, wedding } = useCouple(), w = useWrite(), ready = useOnDevice(), [i, setI] = useState(Math.min(couple.onboarding_step, STEPS.length - 1)), [busy, setBusy] = useState(false);
  const fits = (k: number, year = wedding.wedding_year != null) => !STEPS[k].needsYear || year, st = STEPS[i], Body = st.body;
  const move = (d: 1 | -1, year?: boolean) => { let k = i + d; while (!fits(k, year)) k += d; setI(k); scrollTo(0, 0); if (d > 0) void w.update("couples", couple.id, { onboarding_step: k }, ""); };
  const later = async () => { setBusy(true); if (await w.update("couples", couple.id, { onboarding_done: true }, "")) location.assign("/painel"); else setBusy(false); };
  if (!ready) return <AuthShell title="Um instante"><Loading rows={3} /></AuthShell>;
  return <AuthShell key={i} title={st.title(couple.name || "Vocês")} sub={st.sub} top={<div className="mb-6 flex items-center gap-3">{i > 0 && <button type="button" aria-label="Voltar" onClick={() => move(-1)} className="-ml-2 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-vinho hover:bg-bege-claro"><ArrowLeft className="size-5" /></button>}<div className="flex-1"><Progress value={((i + 1) / STEPS.length) * 100} label="Andamento das perguntas" /></div></div>}>
    <Body next={year => move(1, year)} />
    {i > 1 && i < STEPS.length - 1 && <button type="button" disabled={busy} className="mt-8 block min-h-11 text-sm text-suave underline underline-offset-4 hover:text-vinho" onClick={later}>Terminar depois</button>}
  </AuthShell>;
}
