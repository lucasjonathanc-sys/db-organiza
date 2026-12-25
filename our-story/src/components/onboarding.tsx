"use client";
import { useState } from "react";
import { useCouple, useWrite } from "@/lib/data";
import { errorText } from "@/lib/db";
import { CEREMONY, CITIES } from "@/lib/labels";
import { supabase } from "@/lib/supabase/browser";
import { AuthShell } from "./auth";
import { FormFields, useForm, type Field, type Values } from "./form";
import { InviteForm } from "./invite";
import { Button, Progress, useToast } from "./ui";

export function CreateCouple() {
  const [busy, setBusy] = useState(false), toast = useToast();
  return <Button busy={busy} onClick={async () => { setBusy(true); const { error } = await supabase().rpc("create_couple", {}); if (error) { toast(errorText(error), true); setBusy(false); } else location.reload(); }}>Criar nosso espaço</Button>;
}
export const COUPLE_FIELDS: Field[] = [{ name: "name", label: "Como vocês querem aparecer", placeholder: "Os dois nomes", full: true, hint: "Usado na saudação e no cronograma compartilhado" }, { name: "engagement_date", label: "Data do noivado", type: "date" }, { name: "honeymoon_destination", label: "Destino da lua de mel" }];
export const WEDDING_FIELDS: Field[] = [
  { name: "wedding_date", label: "Data prevista do casamento", type: "date", hint: "Pode mudar depois" }, { name: "city", label: "Cidade", suggestions: CITIES },
  { name: "ceremony_type", label: "Tipo de cerimônia", type: "select", options: CEREMONY }, { name: "style", label: "Estilo do casamento", suggestions: ["Clássico", "Moderno", "Rústico", "Praia", "Campo", "Minimalista", "Intimista"] }, { name: "estimated_guests", label: "Convidados (estimativa)", type: "int", max: 5000 }];
export const MONEY_FIELDS: Field[] = [{ name: "initial_budget", label: "Orçamento inicial do casamento", type: "money" }, { name: "savings_goal", label: "Meta de economia", type: "money", hint: "Quanto querem ter guardado até o casamento" }, { name: "monthly_savings_target", label: "Meta mensal, os dois juntos", type: "money" }];
const STEPS: { title: string; sub: string; fields: Field[]; table: "couples" | "wedding_profiles" }[] = [
  { title: "Vocês", sub: "O básico sobre o casal.", fields: COUPLE_FIELDS, table: "couples" },
  { title: "O casamento", sub: "Se ainda não decidiram, deixe em branco.", fields: WEDDING_FIELDS, table: "wedding_profiles" },
  { title: "O dinheiro", sub: "Estes valores alimentam as metas e o orçamento.", fields: MONEY_FIELDS, table: "couples" }];

function Step({ i, next }: { i: number; next: () => void }) {
  const st = STEPS[i], { couple, wedding } = useCouple(), w = useWrite(), [busy, setBusy] = useState(false);
  const row = (st.table === "couples" ? couple : wedding) as Values, form = useForm(st.fields, row);
  const save = async (leave: boolean) => {
    const v = form.read(); if (!v) return; setBusy(true);
    const patch = Object.fromEntries(Object.entries(v).filter(([k]) => form.changed(k)));
    const ok = !Object.keys(patch).length || (await w.update(st.table, row.id as string, patch, ""));
    if (ok && (await w.update("couples", couple.id, { onboarding_step: i + 1, ...(leave && { onboarding_done: true }) }, ""))) { if (leave) location.assign("/painel"); else next(); }
    setBusy(false);
  };
  return <form noValidate onSubmit={e => { e.preventDefault(); void save(false); }}><FormFields form={form} /><div className="mt-7 flex flex-wrap gap-2"><Button type="submit" busy={busy}>Salvar e continuar</Button><Button variant="ghost" disabled={busy} onClick={() => save(true)}>Terminar depois</Button></div></form>;
}
export function Onboarding() {
  const { couple } = useCouple(), w = useWrite(), [i, setI] = useState(Math.min(couple.onboarding_step, STEPS.length)), st = STEPS[i], [busy, setBusy] = useState(false);
  return <AuthShell title={st?.title ?? "Convide seu par"} sub={st?.sub ?? "Cada um entra com a própria conta, e tudo fica sincronizado."}>
    <Progress value={((i + 1) / (STEPS.length + 1)) * 100} label="Etapas do cadastro" className="mb-7" />
    {st ? <Step key={i} i={i} next={() => setI(i + 1)} /> : <><InviteForm /><Button className="mt-8" busy={busy} onClick={async () => { setBusy(true); if (await w.update("couples", couple.id, { onboarding_done: true }, "")) location.assign("/painel"); else setBusy(false); }}>Ir para o nosso espaço</Button></>}
    {i > 0 && <button type="button" className="mt-6 block text-sm text-suave underline underline-offset-4 hover:text-vinho" onClick={() => setI(i - 1)}>Voltar uma etapa</button>}
  </AuthShell>;
}
