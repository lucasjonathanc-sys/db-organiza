import type { Row } from "./db";
import { digits, norm } from "./format";
import { RSVP } from "./labels";
type G = Row<"guests">;
export const countPeople = (gs: Pick<G, "is_child" | "companions" | "children">[]) => {
  const adults = gs.reduce((a, g) => a + (g.is_child ? 0 : 1) + g.companions, 0);
  const children = gs.reduce((a, g) => a + (g.is_child ? 1 : 0) + g.children, 0);
  return { adults, children, total: adults + children };
};
/** Mesmo nome, telefone ou e-mail. Devolve os ids envolvidos e o motivo. */
export function findDuplicates(gs: Pick<G, "id" | "name" | "phone" | "email">[]) {
  const out = new Map<string, string>();
  const by = (key: (g: (typeof gs)[number]) => string, why: string) => {
    const m = new Map<string, string[]>();
    for (const g of gs) { const k = key(g); if (k) m.set(k, [...(m.get(k) ?? []), g.id]); }
    for (const ids of m.values()) if (ids.length > 1) ids.forEach(i => out.set(i, out.has(i) ? `${out.get(i)}, ${why}` : why));
  };
  by(g => norm(g.name).replace(/\s+/g, " "), "nome");
  by(g => { const d = digits(g.phone); return d.length >= 8 ? d.slice(-11) : ""; }, "telefone");
  by(g => norm(g.email), "e-mail");
  return out;
}
export type New = { name: string; phone: string | null; email: string | null; category: string | null; group: string; dietary: string | null; accessibility: string | null; notes: string | null; is_child: boolean; companions: number; children: number; rsvp: string };
const COLS: [keyof New, RegExp][] = [["companions", /acompanhante/], ["children", /criancas/], ["is_child", /crianca/], ["group", /grupo/], ["name", /^(nome|convidado)/], ["phone", /telefone|celular|whats/], ["email", /e-?mail/], ["category", /categoria/], ["dietary", /restric/], ["accessibility", /acessib/], ["rsvp", /presenca|status|convite/], ["notes", /observ/]];
export function parseGuests(rows: Record<string, string>[]): New[] {
  if (!rows.length) return []; const map = new Map<keyof New, string>();
  for (const h of Object.keys(rows[0])) { const k = COLS.find(([c, re]) => !map.has(c) && re.test(norm(h)))?.[0]; if (k) map.set(k, h); }
  const g = (r: Record<string, string>, k: keyof New) => (r[map.get(k) ?? ""] ?? "").trim(), n = (s: string) => Math.min(50, Math.max(0, parseInt(s, 10) || 0));
  return rows.map(r => ({ name: g(r, "name"), phone: g(r, "phone") || null, email: g(r, "email") || null, category: g(r, "category") || null, group: g(r, "group"), dietary: g(r, "dietary") || null, accessibility: g(r, "accessibility") || null, notes: g(r, "notes") || null, is_child: /^(sim|s|x|1|true|crianca)$/.test(norm(g(r, "is_child"))), companions: n(g(r, "companions")), children: n(g(r, "children")), rsvp: RSVP.find(o => norm(o[1]) === norm(g(r, "rsvp")))?.[0] ?? "not_invited" })).filter(x => x.name);
}
