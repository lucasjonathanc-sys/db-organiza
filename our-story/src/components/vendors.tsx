"use client";
import { Star } from "lucide-react";
import { useRows, useWrite } from "@/lib/data";
import type { Row } from "@/lib/db";
import { quoteFields, vendorFields } from "@/lib/fields";
import { brl, fmtDate, igLink, safeUrl } from "@/lib/format";
import { DEAL, DOC, label } from "@/lib/labels";
import { EntityList } from "./entity";
import { Attachments, Photo } from "./files";
import type { Values } from "./form";
import { Locate } from "./locate";
import { mapsLink } from "./map";
import { Badge, IconButton, toneOf } from "./ui";
type V = Row<"vendors">;
export const VendorDetail = ({ v }: { v: V }) => { const { rows } = useRows("vendor_quotes"), qs = rows.filter(q => q.vendor_id === v.id), links = [["Site", safeUrl(v.website)], ["Instagram", v.instagram && igLink(v.instagram)], ["Fonte", safeUrl(v.source_url)], ["Google Maps", mapsLink([v.name, v.address, v.city].filter(Boolean).join(", "))]].filter((x): x is [string, string] => !!x[1]);
  return <><p className="mt-6 flex flex-wrap gap-x-4 gap-y-1">{links.map(([l, h]) => <a key={l} href={h} target="_blank" rel="noopener noreferrer" className="text-vinho underline underline-offset-4">{l}</a>)}</p>{qs.length > 0 && <section className="mt-6"><h3 className="text-xl font-semibold">Orçamentos</h3><ul>{qs.map(q => <li key={q.id} className="num flex justify-between gap-3 border-t border-fio py-2"><span>{q.description}</span><b className="font-semibold">{brl(q.amount)}</b></li>)}</ul></section>}
    <Locate table="vendors" id={v.id} query={[v.address ?? v.name, v.city].filter(Boolean).join(", ")} located={v.lat != null} /><Attachments link="vendor_id" id={v.id} kinds={DOC} kind="contract" /></>; };
export function VendorList({ title, where, defaults }: { title?: string; where?: (v: V) => boolean; defaults?: Values }) {
  const w = useWrite(), { rows: cats } = useRows("budget_categories"), wed = cats.filter(c => c.project === "wedding").sort((a, b) => a.sort - b.sort), cities = [...new Set(useRows("vendors").rows.map(v => v.city).filter((c): c is string => !!c))].sort();
  return <EntityList table="vendors" one="Fornecedor" title={title} compact={!!title} where={where} defaults={{ status: "researching", ...defaults }} fields={vendorFields} empty="Cadastre quem vocês já conhecem ou use a pesquisa para encontrar opções reais na região." exportName={title ? undefined : "Fornecedores"} wideName="name"
    filters={[{ key: "category_id", label: "Categoria", options: wed.map(c => [c.id, c.name] as const) }, { key: "city", label: "Cidade", options: cities.map(c => [c, c] as const) }, { key: "status", label: "Negociação", options: DEAL }, { key: "fav", label: "Favoritos", options: [["1", "Só favoritos"]], match: v => v.favorite }]}
    actions={v => <IconButton icon={Star} label={v.favorite ? `Tirar ${v.name} dos favoritos` : `Favoritar ${v.name}`} aria-pressed={v.favorite} className={v.favorite ? "text-vinho [&_svg]:fill-vinho" : ""} onClick={() => w.update("vendors", v.id, { favorite: !v.favorite }, "")} />} detail={v => <VendorDetail v={v} />}
    columns={[{ key: "name", label: "Nome", render: v => <span className="flex items-center gap-3">{(v.photo_path || v.photo_url) && <Photo path={v.photo_path} url={v.photo_url} className="size-10 shrink-0 rounded-lg" />}<span>{v.name}{v.verified && <span className="block text-[13px] font-normal text-ok">Informações confirmadas</span>}</span></span> },
      { key: "category_id", label: "Categoria", value: v => cats.find(c => c.id === v.category_id)?.name ?? null }, { key: "city", label: "Cidade" }, { key: "status", label: "Negociação", value: v => label(DEAL, v.status), render: v => <Badge tone={toneOf(v.status)}>{label(DEAL, v.status)}</Badge> }, { key: "published_price", label: "Preço publicado", right: true, render: v => brl(v.published_price, 0), hide: true }, { key: "capacity", label: "Capacidade", right: true, hide: true }, { key: "source", label: "Fonte", hide: true, value: v => (v.source ? `${v.source}${v.consulted_at ? `, ${fmtDate(v.consulted_at)}` : ""}` : null) }]} />;
}
export function QuoteList({ title, where }: { title?: string; where?: (q: Row<"vendor_quotes">) => boolean }) {
  const { rows } = useRows("vendors"), name = (id: string) => rows.find(v => v.id === id)?.name ?? null;
  return <EntityList table="vendor_quotes" one="Orçamento" title={title} compact={!!title} where={where} fields={quoteFields} exportName={title ? undefined : "Orçamentos"} empty="Registre os orçamentos recebidos para comparar as propostas." initialSort="amount" detail={q => <Attachments link="quote_id" id={q.id} kind="quote" extra={{ vendor_id: q.vendor_id }} />}
    columns={[{ key: "vendor_id", label: "Fornecedor", value: q => name(q.vendor_id) }, { key: "description", label: "Descrição" }, { key: "amount", label: "Valor", right: true, render: q => brl(q.amount) }, { key: "valid_until", label: "Válido até", render: q => fmtDate(q.valid_until) }]} />;
}
