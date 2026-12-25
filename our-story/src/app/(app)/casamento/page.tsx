"use client";
import { MapPin, Pencil } from "lucide-react";
import Link from "next/link";
import { EntityForm, useToggle, type Field } from "@/components/form";
import { Photo } from "@/components/files";
import { Locate } from "@/components/locate";
import { hasPos, mapsLink, MapView } from "@/components/map";
import { Badge, Button, btn, Card, ErrorBox, Loading, PageHeader, toneOf } from "@/components/ui";
import { useCouple, useFinance, useRows } from "@/lib/data";
import { budgetByCategory } from "@/lib/finance";
import { countPeople } from "@/lib/guests";
import { brl, fmtTime } from "@/lib/format";
import { DEAL, label } from "@/lib/labels";
import { WhenModal } from "@/components/when";
import { whenLabel } from "@/lib/when";
import { WEDDING_FIELDS } from "@/components/onboarding";
import { EntityList } from "@/components/entity";

const FIELDS: Field[] = [{ name: "wedding_time", label: "Horário", type: "time" }, { name: "venue", label: "Local" }, WEDDING_FIELDS[0], { name: "address", label: "Endereço", full: true }, ...WEDDING_FIELDS.slice(1), { name: "palette", label: "Paleta de cores", type: "colors" }, { name: "notes", label: "Observações", type: "textarea" }, { name: "reference_paths", label: "Referências visuais", type: "images" }];
export default function Page() {
  const { wedding: w, couple } = useCouple(), edit = useToggle<string>(), f = useFinance(), guests = useRows("guests"), vendors = useRows("vendors"), tasks = useRows("tasks");
  const people = countPeople(guests.rows.filter(g => g.rsvp !== "declined"));
  const info: [string, React.ReactNode][] = [["Data", <button key="d" type="button" className="text-left underline decoration-fio decoration-1 underline-offset-4 hover:decoration-vinho" onClick={() => edit.set("when")}>{whenLabel(w)?.replace(/^./, c => c.toUpperCase()) ?? "Escolher"}</button>], ["Horário", fmtTime(w.wedding_time)], ["Local", w.venue], ["Cidade", w.city], ["Cerimônia", w.ceremony_type], ["Estilo", w.style], ["Convidados estimados", w.estimated_guests], ["Convidados na lista", people.total || null], ["Orçamento", couple.initial_budget == null ? null : brl(couple.initial_budget, 0)]];
  const lines = budgetByCategory(f.categories, f.data, "wedding");
  return <>
    <PageHeader title={couple.name || "Nosso Casamento"} sub="Tudo o que já está definido e cada frente do planejamento."><Button variant="secondary" onClick={() => edit.set("budget")}>Definir orçamento</Button><Button icon={Pencil} onClick={() => edit.set("profile")}>Editar perfil</Button></PageHeader>
    <Card><dl className="grid grid-cols-2 gap-x-6 gap-y-5 md:grid-cols-3">{info.map(([k, v]) => <div key={k} className="min-w-0"><dt className="text-sm text-suave">{k}</dt><dd className="font-titulo text-[1.9rem] font-medium leading-none [overflow-wrap:anywhere]">{v || <span className="text-g3">A definir</span>}</dd></div>)}</dl>
      <div className="mt-6 flex flex-wrap items-center gap-2 border-t border-fio pt-5"><span className="mr-2 text-sm text-suave">Paleta</span>{w.palette.map((c, i) => <span key={i} title={c} className="size-9 rounded-full border border-fio" style={{ background: c }} />)}{w.address && <a className={btn("ghost", true)} href={mapsLink([w.venue, w.address, w.city].filter(Boolean).join(", "))} target="_blank" rel="noopener noreferrer"><MapPin className="size-4" />{w.address}</a>}</div>
      {w.notes && <p className="mt-4 whitespace-pre-line">{w.notes}</p>}
      {w.reference_paths.length > 0 && <div className="mt-5 grid grid-cols-3 gap-2 sm:grid-cols-5">{w.reference_paths.map(p => <Photo key={p} path={p} alt="Referência visual" className="aspect-square rounded-md" />)}</div>}
      {hasPos(w) && <div className="mt-5"><MapView height="16rem" points={[{ id: w.id, lat: w.lat, lng: w.lng, title: w.venue ?? "Casamento", sub: w.address ?? undefined }]} /></div>}
    </Card>
    <h2 className="mb-1 mt-10 text-3xl font-medium">Categorias</h2><p className="mb-4 text-suave">Cada uma reúne fornecedores, orçamentos, contratos, tarefas e documentos.</p>
    {f.error ? <ErrorBox error={f.error} retry={f.refetch} /> : f.isPending ? <Loading /> : <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{lines.filter(l => l.id).map(l => { const vs = vendors.rows.filter(v => v.category_id === l.id), best = ["paid", "partially_paid", "contracted", "awaiting_approval", "negotiating", "researching"].find(s => vs.some(v => v.status === s) || f.data.contracts.some(c => c.category_id === l.id && c.status === s)), open = tasks.rows.filter(t => t.category_id === l.id && t.status !== "done").length;
      return <li key={l.id}><Link href={`/casamento/${l.id}`} className="cartao block h-full p-4 transition-colors hover:border-vinho"><span className="flex items-start justify-between gap-2"><span className="font-titulo text-[1.7rem] font-medium leading-none text-vinho">{l.name}</span>{best && <Badge tone={toneOf(best)}>{label(DEAL, best)}</Badge>}</span><span className="num mt-2 block text-sm text-suave">{[vs.length && `${vs.length} ${vs.length === 1 ? "fornecedor" : "fornecedores"}`, open && `${open} ${open === 1 ? "tarefa" : "tarefas"}`, l.forecast > 0 && `${brl(l.forecast, 0)} previstos`, l.planned != null && `de ${brl(l.planned, 0)}`].filter(Boolean).join(" · ") || "Nada cadastrado"}</span></Link></li>; })}</ul>}
    <div className="mt-8"><details><summary className="w-fit text-vinho">Editar, criar ou remover categorias</summary><div className="mt-4"><EntityList table="budget_categories" one="Categoria" where={c => c.project === "wedding"} defaults={{ project: "wedding" }} initialSort="sort" empty="" fields={[{ name: "name", label: "Nome", required: true }, { name: "planned_amount", label: "Valor planejado", type: "money" }]} columns={[{ key: "name", label: "Nome" }, { key: "planned_amount", label: "Planejado", right: true, render: c => brl(c.planned_amount, 0) }]} /></div></details></div>
    {edit.open === "when" && <WhenModal onClose={edit.close} />}
    {edit.open === "profile" && <EntityForm table="wedding_profiles" title="Perfil do casamento" fields={FIELDS} row={w} onClose={edit.close}><Locate table="wedding_profiles" id={w.id} query={[w.address, w.city].filter(Boolean).join(", ")} located={w.lat != null} /></EntityForm>}
    {edit.open === "budget" && <EntityForm table="couples" title="Orçamento do casamento" row={couple} fields={[{ name: "initial_budget", label: "Orçamento total", type: "money", full: true, hint: "A divisão por categoria fica em Financeiro, aba Orçamento" }]} onClose={edit.close} />}
  </>;
}
