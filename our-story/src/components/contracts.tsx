"use client";
import { Banknote, CalendarPlus, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { useRows, useWrite } from "@/lib/data";
import type { Row } from "@/lib/db";
import { contractFields } from "@/lib/fields";
import { contractTotal, isFirm, sum } from "@/lib/finance";
import { brl, fmtDate, relDays, today } from "@/lib/format";
import { DEAL, DOC, label, PROJECT } from "@/lib/labels";
import { supabase } from "@/lib/supabase/browser";
import { EntityList, useDelete } from "./entity";
import { Attachments } from "./files";
import { EntityForm, FormFields, useForm, useToggle, type Field, type Values } from "./form";
import { PayForm } from "./pay";
import { Badge, Button, IconButton, Modal, toneOf } from "./ui";
type C = Row<"vendor_contracts">; type I = Row<"installments">;
const GEN: Field[] = [{ name: "down", label: "Entrada", type: "money" }, { name: "downDate", label: "Data da entrada", type: "date" }, { name: "count", label: "Número de parcelas", type: "int", max: 120 }, { name: "first", label: "Vencimento da 1ª parcela", type: "date" }];
function Generate({ c, onClose }: { c: C; onClose: () => void }) {
  const form = useForm(GEN, { downDate: today(), first: today(), count: 1 }), w = useWrite(), [busy, setBusy] = useState(false);
  return <Modal title="Gerar parcelas" onClose={onClose}><p className="mb-4 text-suave">Total de {brl(contractTotal(c))}. As parcelas atuais são substituídas, e os centavos que sobram ficam na última.</p><form noValidate onSubmit={async e => { e.preventDefault(); const v = form.read(); if (!v) return; setBusy(true); if (await w.run(() => supabase().rpc("generate_installments", { p_contract: c.id, p_down: (v.down as number) ?? 0, p_down_date: (v.downDate as string) ?? today(), p_count: (v.count as number) ?? 0, p_first_due: (v.first as string) ?? today() }) as never, "Parcelas geradas")) onClose(); setBusy(false); }}><FormFields form={form} /><div className="mt-6 flex justify-end"><Button type="submit" busy={busy}>Gerar</Button></div></form></Modal>;
}
export function ContractDetail({ c }: { c: C }) {
  const inst = useRows("installments"), tx = useRows("financial_transactions"), del = useDelete(), pay = useToggle<Values>(), gen = useToggle<true>(), edit = useToggle<I | "new">();
  const list = inst.rows.filter(i => i.contract_id === c.id).sort((a, b) => a.number - b.number), paid = tx.rows.filter(t => t.contract_id === c.id), total = contractTotal(c), done = sum(paid.map(t => t.amount)), left = Math.max(0, sum([total, -done])), diff = sum([sum(list.map(i => i.amount)), -total]);
  const base = { contract_id: c.id, project: c.project, category_id: c.category_id };
  return <section className="mt-6"><h3 className="text-xl font-semibold">Pagamentos</h3>
    <dl className="num my-3 grid grid-cols-3 gap-3 text-sm"><div><dt className="text-suave">Total</dt><dd className="font-semibold">{brl(total)}</dd></div><div><dt className="text-suave">Pago</dt><dd className="font-semibold">{brl(done)}</dd></div><div><dt className="text-suave">Saldo devedor</dt><dd className="font-semibold">{brl(left)}</dd></div></dl>
    <ul>{list.map(i => { const late = !i.paid_at && i.due_date < today(); return <li key={i.id} className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-fio py-2"><span className="min-w-24 flex-1">{i.number ? `Parcela ${i.number}` : "Entrada"}<span className={`block text-[13px] ${late ? "font-medium text-erro" : "text-suave"}`}>{i.paid_at ? `Paga em ${fmtDate(i.paid_at)}` : `Vence em ${fmtDate(i.due_date)} (${relDays(i.due_date)})`}</span></span><b className="num font-semibold">{brl(i.amount)}</b>{i.paid_at ? <Badge tone="ok">Paga</Badge> : <><Button small icon={Banknote} onClick={() => pay.set({ ...base, installment_id: i.id, amount: i.amount, description: `${c.vendor_name}: ${i.number ? `parcela ${i.number}` : "entrada"}` })}>Pagar</Button><IconButton icon={Pencil} label={`Editar ${i.number ? `parcela ${i.number}` : "entrada"}`} onClick={() => edit.set(i)} /><IconButton icon={Trash2} label="Excluir parcela" onClick={() => del("installments", i, i.number ? `Parcela ${i.number}` : "Entrada")} /></>}</li>; })}</ul>
    {list.length > 0 && diff !== 0 && <p className="mt-2 text-sm text-alerta">A soma das parcelas está {brl(Math.abs(diff))} {diff > 0 ? "acima" : "abaixo"} do valor do contrato.</p>}
    <div className="mt-3 flex flex-wrap gap-2">{!paid.length && <Button small variant="secondary" icon={CalendarPlus} onClick={() => gen.set(true)}>Gerar parcelas</Button>}<Button small variant="secondary" onClick={() => edit.set("new")}>Adicionar parcela</Button><Button small variant="secondary" icon={Banknote} onClick={() => pay.set({ ...base, amount: left || null, description: c.vendor_name })}>Pagamento avulso</Button></div>
    <Attachments link="contract_id" id={c.id} kind="contract" kinds={DOC} extra={{ vendor_id: c.vendor_id, category_id: c.category_id }} />
    {pay.open && <PayForm link={pay.open} onClose={pay.close} />}{gen.open && <Generate c={c} onClose={gen.close} />}
    {edit.open && <EntityForm table="installments" title="Parcela" row={edit.open === "new" ? null : edit.open} defaults={{ contract_id: c.id, number: Math.max(0, ...list.map(i => i.number)) + 1, amount: left || null }} fields={[{ name: "number", label: "Número", type: "int", required: true, hint: "0 é a entrada" }, { name: "amount", label: "Valor", type: "money", required: true, min: 0.01 }, { name: "due_date", label: "Vencimento", type: "date", required: true }]} onClose={edit.close} />}
  </section>;
}
export function ContractList({ title, where, defaults }: { title?: string; where?: (c: C) => boolean; defaults?: Values }) {
  const tx = useRows("financial_transactions"), inst = useRows("installments"), vendors = useRows("vendors"), paid = (c: C) => sum(tx.rows.filter(t => t.contract_id === c.id).map(t => t.amount)), next = (c: C) => (isFirm(c.status) ? inst.rows.filter(i => i.contract_id === c.id && !i.paid_at).map(i => i.due_date).sort()[0] ?? null : null);
  return <EntityList table="vendor_contracts" one="Contrato" title={title} compact={!!title} where={where} defaults={{ status: "negotiating", project: "wedding", ...defaults }} fields={contractFields} exportName={title ? undefined : "Contratos"} empty="Cadastre um contrato para controlar entrada, parcelas e saldo." detail={c => <ContractDetail c={c} />}
    prepare={v => { const p = { ...v }; if (p.status === "contracted" && p.contracted_amount == null && p.negotiated_amount == null && p.initial_quote == null) return "Informe o valor contratado."; if (p.vendor_id && !vendors.rows.some(x => x.id === p.vendor_id)) p.vendor_id = null; return p; }}
    filters={[{ key: "status", label: "Status", options: DEAL }, { key: "project", label: "Projeto", options: PROJECT }, { key: "due", label: "Vencimento", options: [["late", "Com parcela vencida"], ["month", "Vence em 30 dias"]], match: (c, v) => { const n = next(c), t = today(); return !!n && (v === "late" ? n < t : n >= t && n <= new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10)); } }]}
    columns={[{ key: "vendor_name", label: "Fornecedor", render: c => <>{c.vendor_name}{c.service && <span className="block text-[13px] font-normal text-suave">{c.service}</span>}</> }, { key: "status", label: "Status", value: c => label(DEAL, c.status), render: c => <Badge tone={toneOf(c.status)}>{label(DEAL, c.status)}</Badge> }, { key: "total", label: "Total", right: true, value: contractTotal, render: c => brl(contractTotal(c)) }, { key: "paid", label: "Pago", right: true, value: paid, render: c => brl(paid(c)) }, { key: "left", label: "Saldo devedor", right: true, value: c => (c.status === "cancelled" ? 0 : Math.max(0, sum([contractTotal(c), -paid(c)]))), render: c => (c.status === "cancelled" ? "—" : brl(Math.max(0, sum([contractTotal(c), -paid(c)])))) }, { key: "next", label: "Próximo vencimento", value: next, render: c => { const n = next(c); return n ? <span className={n < today() ? "font-medium text-erro" : ""}>{fmtDate(n)}</span> : "—"; } }]} />;
}
