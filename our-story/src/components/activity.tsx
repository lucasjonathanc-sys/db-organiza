"use client";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { useCouple } from "@/lib/data";
import { brl, fmtDate, fmtDateTime } from "@/lib/format";
import * as L from "@/lib/labels";
import { supabase } from "@/lib/supabase/browser";
import { Button, ErrorBox, Loading } from "./ui";
const VERB = { insert: "adicionou", update: "alterou", delete: "excluiu" } as Record<string, string>;
const FIELD: Record<string, string> = { name: "nome", title: "título", description: "descrição", amount: "valor", date: "data", status: "status", rsvp: "presença", due_date: "prazo", paid_at: "pagamento", wedding_date: "data do casamento", wedding_time: "horário", wedding_year: "ano do casamento", wedding_period: "", wedding_month: "", bride_name: "nome da noiva", groom_name: "nome do noivo", city: "cidade", venue: "local", initial_budget: "orçamento inicial", savings_goal: "meta de economia", planned_amount: "valor planejado", contracted_amount: "valor contratado", negotiated_amount: "valor negociado", initial_quote: "orçamento inicial", stage: "etapa", notes: "observações", phone: "telefone", email: "e-mail", priority: "prioridade", price: "preço", estimated_guests: "convidados", favorite: "favorito", target_amount: "valor desejado", deadline: "prazo", monthly_target: "meta mensal", address: "endereço", completed_at: "", lat: "", lng: "", onboarding_step: "", onboarding_done: "", style: "estilo", done: "concluído", missions: "missões", verified: "verificado" };
const all = [...L.TASK, ...L.DEAL, ...L.STAGE, ...L.RSVP, ...L.PRIORITY, ...L.HOME_STATUS, ...L.BOOKING_STAGE, ...L.PROJECT, ...L.CONFIRM];
function val(k: string, v: unknown): string {
  if (v == null || v === "") return "vazio"; if (typeof v === "boolean") return v ? "sim" : "não";
  if (typeof v === "number") return /amount|budget|goal|price|quote|target/.test(k) ? brl(v) : String(v);
  if (typeof v !== "string") return "…"; if (/^\d{4}-\d\d-\d\d$/.test(v)) return fmtDate(v); if (/^[0-9a-f-]{36}$/.test(v)) return "outro registro";
  return all.find(o => o[0] === v)?.[1] ?? (v.length > 40 ? v.slice(0, 40) + "…" : v);
}
/** Quem fez o quê. Com `details`, mostra o valor antigo e o novo. */
export function ActivityList({ limit = 30, details }: { limit?: number; details?: boolean }) {
  const { nameOf } = useCouple(), [n, setN] = useState(limit);
  const q = useQuery({ queryKey: ["rows", "activity", n], placeholderData: p => p, queryFn: async () => { const { data, error } = await supabase().from("activity_logs").select("*").order("id", { ascending: false }).limit(n); if (error) throw error; return data; } });
  if (q.error) return <ErrorBox error={q.error} />; if (!q.data) return <Loading rows={3} />;
  if (!q.data.length) return <p className="text-sm text-suave">O que cada um fizer aparece aqui.</p>;
  return <><ul className={details ? "divide-y divide-fio" : "space-y-2.5"}>{q.data.map(a => { const ch = a.action === "update" ? Object.entries((a.changes ?? {}) as Record<string, { de: unknown; para: unknown }>).filter(([k]) => FIELD[k]) : []; return <li key={a.id} className={details ? "py-3" : "text-sm"}><p><b className="font-semibold">{a.actor_id ? (a.actor_name?.split(" ")[0] || nameOf(a.actor_id)) : a.entity === "gift_reservations" ? "Convidado" : "Sistema"}</b> {VERB[a.action]} {(L.ENTITY[a.entity] ?? a.entity).toLowerCase()}{a.label && a.entity !== "couples" ? `: ${a.label}` : ""}</p>{details && ch.map(([k, v]) => <p key={k} className="text-sm text-suave">{FIELD[k]}: {val(k, v.de)} → {val(k, v.para)}</p>)}<p className="text-[13px] text-suave">{fmtDateTime(a.created_at)}</p></li>; })}</ul>
    {details && q.data.length >= n && <Button className="mt-4" variant="secondary" onClick={() => setN(n + 50)}>Ver mais</Button>}</>;
}
