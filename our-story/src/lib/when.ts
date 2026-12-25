import type { Row } from "./db";
import { fmtDate, fmtLong, today, toISO } from "./format";
export type When = Pick<Row<"wedding_profiles">, "wedding_date" | "wedding_year" | "wedding_period" | "wedding_month">;
export const NO_WHEN: When = { wedding_date: null, wedding_year: null, wedding_period: null, wedding_month: null };
export const PERIODS: [number, string, string][] = [[1, "Janeiro a março", "Verão"], [2, "Abril a junho", "Outono"], [3, "Julho a setembro", "Inverno"], [4, "Outubro a dezembro", "Primavera"]];
export const monthName = (m: number) => new Date(2028, m - 1, 1).toLocaleDateString("pt-BR", { month: "long" });
export const monthsOf = (p: number) => [1, 2, 3].map(i => (p - 1) * 3 + i);
export const windowOf = (w: When): [string, string] | null => {
  if (w.wedding_date) return [w.wedding_date, w.wedding_date];
  const y = w.wedding_year; if (!y) return null;
  const [a, b] = w.wedding_month ? [w.wedding_month, w.wedding_month] : w.wedding_period ? [w.wedding_period * 3 - 2, w.wedding_period * 3] : [1, 12];
  return [toISO(new Date(y, a - 1, 1)), toISO(new Date(y, b, 0))];
};
/** Data usada nos prazos e projeções. Sem o dia certo, conta com o começo do período, para nada ficar apertado. */
export function planDate(w: When, now = today()): string | null {
  const r = windowOf(w); return r && (r[0] > now ? r[0] : r[1]);
}
/** "10 de junho de 2028", "junho de 2028", "entre abril e junho de 2028" ou "2028". */
export function whenLabel(w: When): string | null {
  if (w.wedding_date) return fmtLong(w.wedding_date);
  if (!w.wedding_year) return null;
  if (w.wedding_month) return `${monthName(w.wedding_month)} de ${w.wedding_year}`;
  if (w.wedding_period) { const m = monthsOf(w.wedding_period); return `entre ${monthName(m[0])} e ${monthName(m[2])} de ${w.wedding_year}`; }
  return String(w.wedding_year);
}
/** Explica de onde saíram os prazos. */
export const planNote = (w: When) => { const d = planDate(w); return !d ? "" : w.wedding_date ? `Prazos calculados para ${fmtDate(d)}.` : `Prazos calculados para ${fmtDate(d)}, contando com ${whenLabel(w)}. Quando tiverem o dia certo, eles podem ser reajustados.`; };
