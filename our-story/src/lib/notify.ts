import { daysBetween } from "./format";
export type Prefs = { off?: string[]; days?: number; email?: "off" | "daily" | "weekly" };
/** Antecedência padrão: 7 dias. Vencidos e avisos sem data aparecem sempre. */
export const wants = (p: Prefs, n: { kind: string; due_on: string | null }, day: string) => !p.off?.includes(n.kind) && (n.kind === "date" || !n.due_on || daysBetween(day, n.due_on) <= (p.days ?? 7));
