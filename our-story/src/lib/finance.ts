import type { Row } from "./db";
import { addMonths, monthsBetween } from "./format";

// Regra central, para nada contar duas vezes:
//   pago       = lançamentos de despesa pagos (única fonte do dinheiro que saiu)
//   a pagar    = saldo de compromissos firmados + contas pendentes
//   estimado   = saldo do que ainda não foi contratado
// Um lançamento vinculado a um compromisso abate o saldo dele.

export type Stage = "estimated" | "quoted" | "negotiated" | "contracted";
export type Commitment = { source: "contract" | "planned" | "booking" | "home"; id: string; label: string; project: string; category_id: string | null; stage: Stage; total: number; paid: number; remaining: number; date: string | null };
export type FinanceData = {
  contracts: Row<"vendor_contracts">[]; planned: Row<"planned_expenses">[]; bookings: Row<"honeymoon_bookings">[]; homeItems: Row<"home_items">[]; transactions: Row<"financial_transactions">[];
};
const c = (v: number | null | undefined) => Math.round((v ?? 0) * 100);
export const sum = (xs: (number | null | undefined)[]) => xs.reduce<number>((a, b) => a + c(b), 0) / 100;
const sub = (a: number, b: number) => (c(a) - c(b)) / 100;

export const contractTotal = (x: Row<"vendor_contracts">) => x.contracted_amount ?? x.negotiated_amount ?? x.initial_quote ?? 0;
export const isFirm = (status: string) => ["contracted", "partially_paid", "paid"].includes(status);
export const plannedValue = (x: Row<"planned_expenses">) => {
  const all = [x.estimated_amount, x.quoted_amount, x.negotiated_amount, x.contracted_amount];
  const i = { estimated: 0, quoted: 1, negotiated: 2, contracted: 3, paid: 3, cancelled: 3 }[x.stage] ?? 0;
  for (let k = i; k >= 0; k--) if (all[k] != null) return all[k]!;
  return all.find(v => v != null) ?? 0;
};

export function commitments(d: FinanceData): Commitment[] {
  const paidBy = new Map<string, number>();
  for (const t of d.transactions) {
    const k = t.contract_id ?? t.planned_expense_id ?? t.booking_id ?? t.home_item_id;
    if (k && t.status === "paid") paidBy.set(k, (paidBy.get(k) ?? 0) + c(t.amount));
  }
  const mk = (o: Omit<Commitment, "paid" | "remaining">): Commitment => {
    const paid = (paidBy.get(o.id) ?? 0) / 100;
    return { ...o, paid, remaining: Math.max(0, sub(o.total, paid)) };
  };
  const firm = new Set(d.contracts.filter(x => isFirm(x.status)).map(x => x.id));
  return [
    ...d.contracts.filter(x => firm.has(x.id)).map(x => mk({ source: "contract", id: x.id, label: x.vendor_name, project: x.project, category_id: x.category_id, stage: "contracted", total: contractTotal(x), date: null })),
    // vinculada a um contrato firmado, a despesa prevista deixa de contar
    ...d.planned.filter(x => x.stage !== "cancelled" && !(x.contract_id && firm.has(x.contract_id))).map(x => {
      const o = mk({ source: "planned", id: x.id, label: x.description, project: x.project, category_id: x.category_id, stage: (x.stage === "paid" ? "contracted" : x.stage) as Stage, total: plannedValue(x), date: x.expected_on });
      return x.stage === "paid" ? { ...o, remaining: 0 } : o;
    }),
    // opções em pesquisa são alternativas entre si: só a reserva feita vira compromisso
    ...d.bookings.filter(x => x.stage === "booked").map(x => mk({ source: "booking", id: x.id, label: x.title, project: "honeymoon", category_id: x.category_id, stage: "contracted", total: x.price_brl ?? 0, date: x.starts_on })),
    ...d.homeItems.filter(x => x.status !== "cancelled").map(x => mk({ source: "home", id: x.id, label: x.name, project: "home", category_id: x.category_id, stage: x.status === "bought" || x.status === "delivered" ? "contracted" : x.status === "quoting" ? "quoted" : "estimated", total: x.price ?? 0, date: x.delivery_on })),
  ];
}

export type Totals = { paid: number; pending: number; estimated: number; committed: number; forecast: number };
export function totals(d: FinanceData, match: (x: { project: string; category_id: string | null }) => boolean = () => true): Totals {
  const tx = d.transactions.filter(t => t.type === "expense" && match(t)), cm = commitments(d).filter(match);
  const paid = sum(tx.filter(t => t.status === "paid").map(t => t.amount));
  const pending = sum([...tx.filter(t => t.status === "pending").map(t => t.amount), ...cm.filter(x => x.stage === "contracted").map(x => x.remaining)]);
  const estimated = sum(cm.filter(x => x.stage !== "contracted").map(x => x.remaining));
  return { paid, pending, estimated, committed: sum([paid, pending]), forecast: sum([paid, pending, estimated]) };
}

export type BudgetLine = Totals & { id: string | null; name: string; planned: number | null; diff: number | null; over: boolean };
export function budgetByCategory(cats: Row<"budget_categories">[], d: FinanceData, project: string): BudgetLine[] {
  const known = new Set(cats.map(x => x.id));
  const line = (id: string | null, name: string, planned: number | null): BudgetLine => {
    const t = totals(d, x => x.project === project && (id ? x.category_id === id : !x.category_id || !known.has(x.category_id)));
    const diff = planned == null ? null : sub(planned, t.forecast);
    return { id, name, planned, ...t, diff, over: diff != null && diff < 0 };
  };
  const own = cats.filter(x => x.project === project).sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name));
  const rest = line(null, "Sem categoria", null);
  return [...own.map(x => line(x.id, x.name, x.planned_amount)), ...(rest.forecast > 0 ? [rest] : [])];
}

type Saving = Pick<Row<"savings_contributions">, "type" | "amount" | "date" | "member_id" | "goal_id">;
const signed = (x: Saving) => (x.type === "deposit" ? x.amount : -x.amount);
export const savingsBalance = (xs: Saving[]) => sum(xs.map(signed));
export const goalBalance = (g: { id: string; initial_amount: number }, xs: Saving[]) => sum([g.initial_amount, ...xs.filter(x => x.goal_id === g.id).map(signed)]);
export const depositsBy = (xs: Saving[], member: string | null) => sum(xs.filter(x => x.type === "deposit" && x.member_id === member).map(x => x.amount));

export const monthRange = (from: string, to: string) => {
  const n = Math.max(0, monthsBetween(from + "-01", to + "-01"));
  return Array.from({ length: n + 1 }, (_, i) => addMonths(from + "-01", i).slice(0, 7));
};
export function savingsByMonth(xs: Saving[], months: string[]) {
  return months.map(m => ({
    month: m,
    net: sum(xs.filter(x => x.date.startsWith(m)).map(signed)),
    deposits: sum(xs.filter(x => x.type === "deposit" && x.date.startsWith(m)).map(x => x.amount)),
    balance: sum(xs.filter(x => x.date.slice(0, 7) <= m).map(signed)),
  }));
}
/** Média líquida dos últimos `n` meses fechados com histórico; null se ainda não há mês fechado. */
export function monthlyAverage(xs: Saving[], thisMonth: string, n = 6): number | null {
  const first = xs.map(x => x.date.slice(0, 7)).sort()[0];
  if (!first || first >= thisMonth) return null;
  const end = addMonths(thisMonth + "-01", -1).slice(0, 7), start = addMonths(thisMonth + "-01", -n).slice(0, 7);
  const ms = savingsByMonth(xs, monthRange(first > start ? first : start, end));
  return Math.round((ms.reduce((a, b) => a + c(b.net), 0) / ms.length)) / 100;
}
export const project = (balance: number, perMonth: number, months: number) => sum([balance, perMonth * Math.max(0, months)]);
/** Quanto guardar por mês para chegar ao alvo no prazo. */
export const neededPerMonth = (target: number, current: number, months: number) =>
  target <= current ? 0 : months <= 0 ? sub(target, current) : Math.ceil((c(target) - c(current)) / months) / 100;

/** Datas e valores de um lançamento parcelado ou recorrente. */
export function buildSeries(o: { amount: number; date: string; mode: "single" | "installments" | "monthly" | "yearly"; count: number }) {
  if (o.mode === "single" || o.count <= 1) return [{ amount: o.amount, date: o.date, number: null as number | null }];
  const step = o.mode === "yearly" ? 12 : 1, each = Math.floor(c(o.amount) / o.count);
  return Array.from({ length: o.count }, (_, i) => ({
    number: i + 1,
    date: addMonths(o.date, i * step),
    amount: (o.mode === "installments" ? (i === o.count - 1 ? c(o.amount) - each * (o.count - 1) : each) : c(o.amount)) / 100,
  }));
}
