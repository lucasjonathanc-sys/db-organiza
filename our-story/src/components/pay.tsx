"use client";
import { useCouple } from "@/lib/data";
import { today } from "@/lib/format";
import { PAYMENT } from "@/lib/labels";
import { EntityForm, type Field, type Values } from "./form";
const FIELDS: Field[] = [{ name: "description", label: "Descrição", required: true, full: true }, { name: "amount", label: "Valor pago", type: "money", required: true, min: 0.01 }, { name: "date", label: "Data do pagamento", type: "date", required: true }, { name: "responsible_id", label: "Quem pagou", type: "member" }, { name: "payment_method", label: "Forma de pagamento", type: "select", options: PAYMENT }, { name: "from_savings", label: "Pago com a reserva conjunta", type: "bool", full: true, hint: "Registra a retirada na poupança automaticamente" }, { name: "notes", label: "Observações", type: "textarea" }];
/** Um único jeito de quitar contrato, parcela, reserva, item da casa ou despesa prevista. */
export function PayForm({ link, onClose }: { link: Values; onClose: () => void }) {
  const { me } = useCouple();
  return <EntityForm table="financial_transactions" title="Registrar pagamento" submitLabel="Registrar" fields={FIELDS} defaults={{ type: "expense", status: "paid", date: today(), responsible_id: me.user_id, ...link }} onClose={onClose} />;
}
