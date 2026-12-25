"use client";
import { BookmarkPlus, Check, ExternalLink, Search } from "lucide-react";
import { useState } from "react";
import { EntityList } from "@/components/entity";
import { Attachments, Photo } from "@/components/files";
import { hasPos, mapsLink, MapView } from "@/components/map";
import { Badge, Button, btn, Empty, ErrorBox, Loading, Note, PageHeader, Tabs, toneOf, useTab } from "@/components/ui";
import { QuoteList, VendorList } from "@/components/vendors";
import { api } from "@/lib/api";
import { useCouple, useRows, useWrite } from "@/lib/data";
import { visitFields } from "@/lib/fields";
import { brl, fmtDate, fmtTime, igLink, safeUrl } from "@/lib/format";
import { CITIES, DEAL, label } from "@/lib/labels";
import { PLACE_TYPES, type Place } from "@/lib/places";
import { Options } from "@/components/options";
import { Locate } from "@/components/locate";

const TABS = [["opcoes", "Opções"], ["salvos", "Salvos"], ["pesquisar", "Pesquisar"], ["comparar", "Comparar"], ["orcamentos", "Orçamentos"], ["visitas", "Visitas"], ["mapa", "Mapa"]] as const;
export default function Page() {
  const tab = useTab<string>("opcoes");
  return <><PageHeader title="Espaços e Fornecedores" sub="Encontre opções reais na Baixada Santista, compare e acompanhe cada negociação." /><Tabs tabs={TABS} label="Seções de fornecedores" />
    {tab === "opcoes" ? <Options project="wedding" /> : tab === "salvos" ? <VendorList /> : tab === "pesquisar" ? <Finder /> : tab === "comparar" ? <Compare /> : tab === "orcamentos" ? <QuoteList /> : tab === "visitas" ? <Visits /> : <VendorMap />}</>;
}
function Finder() {
  const [type, setType] = useState("espaco"), [city, setCity] = useState(useCouple().wedding.city || "Santos"), [r, setR] = useState<{ places: Place[]; provider: string | null } | null>(null), [error, setError] = useState<unknown>(null), [busy, setBusy] = useState(false), [asked, setAsked] = useState({ type: "", city: "" });
  const saved = useRows("vendors"), cats = useRows("budget_categories"), w = useWrite(), t = PLACE_TYPES.find(x => x.key === type)!, at = PLACE_TYPES.find(x => x.key === asked.type);
  const go = async () => { setBusy(true); setError(null); setR(null); setAsked({ type, city }); try { setR(await api(`/api/lugares?tipo=${type}&cidade=${encodeURIComponent(city)}`)); } catch (e) { setError(e); } setBusy(false); };
  const save = (p: Place) => { const { photo: _, ...rest } = p; return w.insert("vendors", { ...rest, category_id: cats.rows.find(c => c.project === "wedding" && c.name === at?.category)?.id ?? null, is_venue: !!at?.venue, status: "researching" }, "Fornecedor salvo"); };
  const web = [["Google", `https://www.google.com/search?q=${encodeURIComponent(`${t.term} ${city}`)}`], ["Google Maps", mapsLink(`${t.term} ${city}`)], ["Instagram pelo Google", `https://www.google.com/search?q=${encodeURIComponent(`site:instagram.com ${t.term} ${city}`)}`]];
  return <>
    <form className="mb-5 flex flex-wrap items-end gap-3" onSubmit={e => { e.preventDefault(); void go(); }}><label className="min-w-44 flex-1 sm:max-w-xs"><span className="mb-1 block text-sm font-medium">O que procuram</span><select className="campo" value={type} onChange={e => setType(e.target.value)}>{PLACE_TYPES.map(x => <option key={x.key} value={x.key}>{x.label}</option>)}</select></label>
      <label className="min-w-44 flex-1 sm:max-w-xs"><span className="mb-1 block text-sm font-medium">Cidade</span><input className="campo" list="cidades" required value={city} onChange={e => setCity(e.target.value)} /><datalist id="cidades">{CITIES.map(c => <option key={c} value={c} />)}</datalist></label><Button type="submit" icon={Search} busy={busy}>Pesquisar</Button></form>
    <div className="mb-6 flex flex-wrap items-center gap-2 text-sm"><span className="text-suave">Ampliar a busca:</span>{web.map(([l, h]) => <a key={l} className={btn("secondary", true)} href={h} target="_blank" rel="noopener noreferrer">{l}<ExternalLink className="size-3.5" /></a>)}</div>
    {busy ? <Loading /> : error ? <ErrorBox error={error} retry={go} /> : !r ? <Note>Os resultados vêm de bases públicas, com fonte e data. Só aparece o que a fonte informa: preço, capacidade e disponibilidade precisam ser confirmados com cada lugar.</Note>
      : !r.provider ? <Empty title="Sem base aberta para esta categoria">Use os atalhos acima e cadastre em “Salvos” quem vocês gostarem.</Empty>
      : !r.places.length ? <Empty title="Nada encontrado">A fonte ({r.provider}) não tem registros para esta busca. Tente outra cidade ou os atalhos acima.</Empty>
      : <><p className="mb-3 text-sm text-suave">{r.places.length} resultados para {at?.label.toLowerCase()} em {asked.city}, segundo {r.provider}. Informações ainda não confirmadas.</p><ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{r.places.map(p => { const has = saved.rows.some(v => v.external_id === p.external_id), site = safeUrl(p.website); return <li key={p.external_id} className="cartao flex flex-col overflow-hidden">{p.photo && <Photo url={p.photo} alt={p.name} className="h-40" />}<div className="flex flex-1 flex-col p-4"><h3 className="text-xl font-semibold">{p.name}</h3><p className="text-sm text-suave">{p.address ?? "Endereço não informado"}{p.city && !p.address?.includes(p.city) ? `, ${p.city}` : ""}</p>
        <dl className="num mt-2 space-y-0.5 text-sm">{p.rating != null && <div>Avaliação {p.rating.toLocaleString("pt-BR")} ({p.rating_count ?? 0})</div>}{p.phone && <div><a className="text-vinho underline underline-offset-4" href={`tel:${p.phone.replace(/[^\d+]/g, "")}`}>{p.phone}</a></div>}{p.capacity && <div>Capacidade informada: {p.capacity}</div>}</dl>
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm">{site && <a className="text-vinho underline underline-offset-4" href={site} target="_blank" rel="noopener noreferrer">Site</a>}{p.instagram && <a className="text-vinho underline underline-offset-4" href={igLink(p.instagram) ?? undefined} target="_blank" rel="noopener noreferrer">Instagram</a>}<a className="text-vinho underline underline-offset-4" href={p.source_url} target="_blank" rel="noopener noreferrer">{p.source}</a><span className="text-suave">{fmtDate(p.consulted_at)}</span></p>
        <div className="mt-auto pt-3">{has ? <Badge tone="ok"><Check className="size-3.5" />Salvo</Badge> : <Button small variant="secondary" icon={BookmarkPlus} onClick={() => save(p)}>Salvar</Button>}</div></div></li>; })}</ul></>}
  </>;
}
function Compare() {
  const v = useRows("vendors"), q = useRows("vendor_quotes"), cats = useRows("budget_categories"), [cat, setCat] = useState(""), [sel, setSel] = useState<string[] | null>(null);
  if (v.isPending || q.isPending) return <Loading />; if (v.error) return <ErrorBox error={v.error} />;
  const pool = v.rows.filter(x => !cat || x.category_id === cat).sort((a, b) => Number(b.favorite) - Number(a.favorite) || a.name.localeCompare(b.name)), ids = sel ?? pool.filter(x => x.favorite).slice(0, 4).map(x => x.id), pick = pool.filter(x => ids.includes(x.id)), used = cats.rows.filter(c => v.rows.some(x => x.category_id === c.id));
  if (!v.rows.length) return <Empty title="Nada para comparar ainda">Salve fornecedores e marque os favoritos com a estrela.</Empty>;
  const lines: [string, (x: (typeof pick)[number]) => React.ReactNode][] = [["Categoria", x => cats.rows.find(c => c.id === x.category_id)?.name], ["Melhor orçamento", x => { const a = q.rows.filter(y => y.vendor_id === x.id).map(y => y.amount); return a.length ? <b className="font-semibold">{brl(Math.min(...a))}</b> : null; }], ["Preço publicado", x => x.published_price != null && brl(x.published_price)], ["Serviços inclusos", x => x.services ?? q.rows.find(y => y.vendor_id === x.id && y.included)?.included], ["Capacidade", x => x.capacity && `${x.capacity} pessoas`], ["Avaliações", x => x.rating != null && `${x.rating.toLocaleString("pt-BR")} (${x.rating_count ?? "?"})`], ["Localização", x => [x.address, x.city].filter(Boolean).join(", ")], ["Diferenciais", x => x.differentials], ["Observações", x => x.notes], ["Negociação", x => <Badge tone={toneOf(x.status)}>{label(DEAL, x.status)}</Badge>], ["Informações", x => (x.verified ? <Badge tone="ok">Confirmadas</Badge> : <Badge tone="warn">A confirmar</Badge>)]];
  return <><div className="mb-4 flex flex-wrap items-center gap-2"><select aria-label="Categoria" className="campo w-auto! rounded-full!" value={cat} onChange={e => { setCat(e.target.value); setSel(null); }}><option value="">Todas as categorias</option>{used.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
    <p className="mb-2 text-sm text-suave">Escolha até 4. Os favoritos já vêm marcados.</p><div className="mb-6 flex flex-wrap gap-1.5">{pool.map(x => { const on = ids.includes(x.id); return <button key={x.id} type="button" aria-pressed={on} disabled={!on && pick.length >= 4} className={btn(on ? "primary" : "secondary", true)} onClick={() => setSel(on ? ids.filter(i => i !== x.id) : [...pick.map(p => p.id), x.id])}>{x.name}</button>; })}</div>
    {pick.length ? <div className="cartao overflow-x-auto"><table className="num w-full table-fixed text-left text-[15px]" style={{ minWidth: 130 + pick.length * 170 }}><thead><tr><th className="sticky left-0 w-32 bg-branco p-3"><span className="sr-only">Critério</span></th>{pick.map(x => <th key={x.id} scope="col" className="p-3 align-bottom font-titulo text-xl font-semibold text-vinho">{(x.photo_path || x.photo_url) && <Photo path={x.photo_path} url={x.photo_url} className="mb-2 h-24 rounded-xl" />}{x.name}</th>)}</tr></thead><tbody>{lines.map(([l, f]) => <tr key={l} className="border-t border-fio align-top"><th scope="row" className="sticky left-0 bg-branco p-3 text-sm font-medium text-suave">{l}</th>{pick.map(x => <td key={x.id} className="whitespace-pre-line p-3 [overflow-wrap:anywhere]">{f(x) || <span className="text-suave">Não informado</span>}</td>)}</tr>)}</tbody></table></div> : <Empty title="Escolha quem comparar" />}</>;
}
function Visits() {
  const { rows } = useRows("vendors"), byId = (id: string) => rows.find(v => v.id === id);
  return <EntityList table="vendor_visits" one="Visita" fields={visitFields} empty="Marque visitas técnicas e leve as perguntas prontas." initialSort="visit_date" exportName="Visitas" filters={[{ key: "done", label: "Situação", options: [["0", "A fazer"], ["1", "Realizadas"]], match: (v, x) => v.done === (x === "1") }]} detail={v => { const x = byId(v.vendor_id); return x && <><Locate table="vendors" id={x.id} query={[v.address ?? x.address ?? x.name, x.city].filter(Boolean).join(", ")} located={x.lat != null} /><Attachments link="vendor_id" id={x.id} /></>; }}
    columns={[{ key: "vendor", label: "Fornecedor", value: v => byId(v.vendor_id)?.name ?? null }, { key: "visit_date", label: "Data", render: v => `${fmtDate(v.visit_date)} ${fmtTime(v.visit_time)}` }, { key: "address", label: "Endereço", value: v => v.address ?? byId(v.vendor_id)?.address ?? null }, { key: "quoted_amount", label: "Orçamento", right: true, render: v => brl(v.quoted_amount) }, { key: "done", label: "Situação", value: v => (v.done ? "Realizada" : "A fazer"), render: v => <Badge tone={v.done ? "ok" : "neutral"}>{v.done ? "Realizada" : "A fazer"}</Badge> }, { key: "next_steps", label: "Próximos passos", hide: true }]} />;
}
function VendorMap() { const { rows, isPending } = useRows("vendors"); if (isPending) return <Loading />; return <MapView routable height="30rem" points={rows.filter(hasPos).map(v => ({ id: v.id, lat: v.lat, lng: v.lng, title: v.name, sub: v.address ?? v.city ?? undefined }))} />; }
