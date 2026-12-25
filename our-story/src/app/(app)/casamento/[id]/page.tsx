"use client";
import { useParams } from "next/navigation";
import { ContractList } from "@/components/contracts";
import { EntityList } from "@/components/entity";
import { Attachments } from "@/components/files";
import { QuoteList, VendorList } from "@/components/vendors";
import { Badge, Empty, Loading, PageHeader, Stat, toneOf } from "@/components/ui";
import { useFinance, useRows } from "@/lib/data";
import { taskFields } from "@/lib/fields";
import { budgetByCategory } from "@/lib/finance";
import { brl, fmtDate } from "@/lib/format";
import { DOC, label, TASK_ALL } from "@/lib/labels";
import { effStatus } from "@/lib/tasks";
export default function Page() {
  const { id } = useParams<{ id: string }>(), f = useFinance(), vendors = useRows("vendors"), back = { href: "/casamento", label: "Nosso Casamento" };
  if (f.isPending) return <Loading />;
  const c = f.categories.find(x => x.id === id); if (!c) return <><PageHeader title="Categoria" back={back} /><Empty title="Esta categoria não existe mais">Ela pode ter sido removida por um de vocês.</Empty></>;
  const l = budgetByCategory([c], f.data, c.project)[0], ids = new Set(vendors.rows.filter(v => v.category_id === id).map(v => v.id));
  return <><PageHeader title={c.name} back={back} />
    <div className="mb-10 grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Planejado" value={brl(l.planned, 0)} /><Stat label="Pago" value={brl(l.paid, 0)} /><Stat label="Contratado a pagar" value={brl(l.pending, 0)} /><Stat label="Previsão total" value={brl(l.forecast, 0)} tone={l.over ? "bad" : undefined} hint={l.over ? `Passa ${brl(-l.diff!, 0)} do planejado` : undefined} /></div>
    <div className="space-y-10"><VendorList title="Fornecedores" where={v => v.category_id === id} defaults={{ category_id: id }} />
      <QuoteList title="Orçamentos" where={q => ids.has(q.vendor_id)} />
      <ContractList title="Contratos" where={x => x.category_id === id} defaults={{ category_id: id, project: c.project }} />
      <EntityList compact title="Tarefas" one="Tarefa" table="tasks" where={t => t.category_id === id && !t.parent_id} defaults={{ category_id: id, project: c.project, status: "todo", priority: "medium" }} fields={taskFields} initialSort="due_date" empty="Nenhuma tarefa nesta categoria." columns={[{ key: "title", label: "Tarefa" }, { key: "status", label: "Status", render: t => <Badge tone={toneOf(effStatus(t))}>{label(TASK_ALL, effStatus(t))}</Badge> }, { key: "due_date", label: "Prazo", render: t => fmtDate(t.due_date) }]} />
      <Attachments link="category_id" id={id} kinds={DOC} kind="quote" /></div></>;
}
