"use client";
import { Pencil, Plus } from "lucide-react";
import { useState } from "react";
import { Checklist } from "@/components/checklist";
import { EntityForm, useToggle } from "@/components/form";
import { Bookings, Currency, Itinerary, Prices, TRIP_FIELDS, TripBudget, TripMap } from "@/components/trip";
import { Options } from "@/components/options";
import { Journey } from "@/components/journey";
import { Attachments } from "@/components/files";
import { Button, Card, Empty, ErrorBox, Loading, Note, PageHeader, Tabs, useTab } from "@/components/ui";
import { useRows } from "@/lib/data";
import { fmtDate } from "@/lib/format";
export default function Page() {
  const q = useRows("honeymoon_trips"), tab = useTab<string>("jornada"), edit = useToggle<true | "new">(), [sel, setSel] = useState(""), cats = useRows("budget_categories"), trips = [...q.rows].sort((a, b) => a.created_at.localeCompare(b.created_at)), t = trips.find(x => x.id === sel) ?? trips[0], docs = cats.rows.find(c => c.project === "honeymoon" && c.name === "Passagens");
  if (q.error) return <ErrorBox error={q.error} />; if (q.isPending) return <Loading />;
  const form = edit.open && <EntityForm table="honeymoon_trips" title="Viagem" fields={TRIP_FIELDS} row={edit.open === "new" ? null : t} defaults={{ adults: 2 }} onSaved={r => setSel(r.id)} onClose={edit.close} prepare={v => (v.start_date && v.end_date && String(v.end_date) < String(v.start_date) ? "A volta precisa ser depois da ida." : null)} />;
  if (!t) return <><PageHeader title="Lua de Mel" /><Empty title="Para onde vocês vão?" action={<Button icon={Plus} onClick={() => edit.set("new")}>Criar viagem</Button>} />{form}</>;
  return <><PageHeader title={t.name} sub={[t.start_date ? `${fmtDate(t.start_date)}${t.end_date ? ` a ${fmtDate(t.end_date)}` : ""}` : t.period_note, t.days && `${t.days} dias`, `${t.adults} adultos`].filter(Boolean).join(" · ")}>{trips.length > 1 && <select aria-label="Viagem" className="campo w-auto! rounded-full!" value={t.id} onChange={e => setSel(e.target.value)}>{trips.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}</select>}<Button variant="secondary" icon={Pencil} onClick={() => edit.set(true)}>Editar viagem</Button></PageHeader>
    <Tabs label="Seções da viagem" tabs={[["jornada", "Jornada"], ["roteiro", "Roteiro"], ["mapa", "Mapa"], ["reservas", "Reservas"], ["precos", "Preços"], ["orcamento", "Orçamento"], ["moedas", "Moedas"], ["preparo", "Malas e documentos"]]} />
    {tab === "jornada" ? <Journey trip={t} /> : tab === "mapa" ? <TripMap trip={t} /> : tab === "reservas" ? <><Bookings trip={t} /><h2 className="mb-3 mt-10 text-3xl font-medium">Opções de hotel</h2><Options project="honeymoon" tripId={t.id} /></> : tab === "precos" ? <Prices trip={t} /> : tab === "orcamento" ? <TripBudget trip={t} /> : tab === "moedas" ? <Currency /> : tab === "preparo" ? <div className="space-y-4"><Note>Regras de entrada, seguro e documentos mudam. Confirmem nos sites oficiais dos consulados e da companhia aérea antes de viajar.</Note><div className="grid items-start gap-4 lg:grid-cols-2"><Checklist list="packing" title="Malas" starters={["Passaportes", "Adaptador de tomada europeu", "Remédios de uso pessoal", "Roupas para 8 dias", "Casaco leve", "Tênis confortável", "Carregadores e bateria portátil", "Protetor solar"]} /><Checklist list="trip_docs" title="Documentação" starters={["Conferir a validade dos passaportes", "Conferir as exigências de entrada em Portugal e na França", "Contratar seguro viagem", "Imprimir reservas de hotel", "Salvar passagens no celular", "Avisar o banco sobre a viagem"]} /></div>{docs && <Card title="Arquivos da viagem" sub="Também aparecem em Documentos"><Attachments link="category_id" id={docs.id} kind="ticket" kinds={[["ticket", "Passagem"], ["lodging", "Hospedagem"], ["insurance", "Seguro"], ["reservation", "Reserva"], ["other", "Outro"]]} extra={{ folder: "Lua de mel" }} /></Card>}</div>
      : <>{t.premises && <div className="mb-5"><Note>{t.premises}</Note></div>}<Itinerary trip={t} /></>}{form}</>;
}
