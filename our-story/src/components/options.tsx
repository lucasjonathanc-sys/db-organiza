"use client";
import { BookmarkPlus, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge, Button, btn, Empty, ErrorBox, Loading, Note } from "@/components/ui";
import { useCouple, useRows, useWrite } from "@/lib/data";
import { brl, fmtDate, money, norm } from "@/lib/format";
import { CONSULTED, estimate, fit, OPTIONS, type Fit, type Option } from "@/lib/options";

const RANK: Record<Fit, number> = { fits: 0, unknown: 1, over: 2, size: 3 };
const PER: Record<Option["unit"], string> = { total: "", pessoa: " por pessoa", convite: " por convite", lembranca: " por unidade", noite: " por noite", solto: "" };
const priceText = (o: Option) => { if (o.price == null) return "Preço sob consulta"; const f = (v: number) => (o.unit === "noite" ? money(v, "EUR") : brl(v)); return `${o.project === "home" ? "" : "A partir de "}${f(o.price)}${PER[o.unit]}${o.to ? `, até ${f(o.to)}` : ""}`; };

/** Opções reais por categoria, comparadas com o valor que o casal planejou. */
export function Options({ project, tripId }: { project: Option["project"]; tripId?: string }) {
  const { wedding } = useCouple(), cats = useRows("budget_categories"), saved = useRows(project === "wedding" ? "vendors" : project === "home" ? "home_items" : "honeymoon_bookings"), write = useWrite();
  const all = OPTIONS.filter(o => o.project === project), [group, setGroup] = useState(""), [city, setCity] = useState(""), [only, setOnly] = useState(false), [busy, setBusy] = useState("");
  if (cats.error) return <ErrorBox error={cats.error} />; if (cats.isPending || saved.isPending) return <Loading />;
  const guests = wedding.estimated_guests, own = norm(wedding.city), cat = (o: Option) => cats.rows.find(c => c.project === project && c.name === o.group), plan = (o: Option) => cat(o)?.planned_amount, state = (o: Option) => fit(o, guests, plan(o));
  const groups = [...new Set(all.map(o => o.group))], cities = [...new Set(all.map(o => o.city))], shown = all.filter(o => (!group || o.group === group) && (!city || o.city === city) && (!only || state(o) === "fits"));
  const has = (o: Option) => (saved.rows as { name?: string; title?: string }[]).some(r => (r.name ?? r.title) === o.name);
  const save = async (o: Option) => {
    setBusy(o.id); const category_id = cat(o)?.id ?? null, notes = [`${priceText(o)}, segundo ${o.source}. A confirmar.`, o.note].filter(Boolean).join(" ");
    if (project === "wedding") await write.insert("vendors", { external_id: o.id, name: o.name, category_id, is_venue: o.group === "Espaço e salão", city: o.city, address: o.address, phone: o.phone, capacity: o.cap && o.cap[1] < 9999 ? o.cap[1] : null, published_price: o.unit === "total" ? o.price : null, source: o.source, source_url: o.url, consulted_at: CONSULTED, status: "researching", notes }, "Salvo em Fornecedores");
    else if (project === "home") await write.insert("home_items", { name: o.name, category_id, room: o.room, kind: o.kind, price: o.price, store: o.source === "Portal 6" ? "Magazine Luiza" : o.source, link: o.url, status: "wanted", notes }, "Salvo na lista da casa");
    else await write.insert("honeymoon_bookings", { trip_id: tripId!, title: o.name, kind: "lodging", stage: "researching", category_id, address: [o.address, o.city].filter(Boolean).join(", "), source: o.source, source_url: o.url, consulted_at: CONSULTED, notes }, "Salvo em Reservas");
    setBusy("");
  };
  const noPlan = project !== "honeymoon" && groups.some(g => all.some(o => o.group === g && plan(o) == null));
  return <section aria-label="Opções reais">
    <div className="mb-4 space-y-3">
      <Note>{project === "wedding" ? "Lugares e profissionais reais da Baixada Santista." : project === "home" ? "Produtos reais, com o preço visto na loja." : "Hotéis reais em Lisboa e Paris. A diária muda com a data."} O preço é o publicado na fonte, consultada em {fmtDate(CONSULTED)}. Confirmem valor e disponibilidade antes de fechar.</Note>
      {(noPlan || (project === "wedding" && !guests)) && <p className="text-sm text-suave">Para ver o que cabe no bolso, definam {noPlan && <Link className="text-vinho underline underline-offset-4" href="/financeiro?aba=orcamento">quanto planejam por categoria</Link>}{noPlan && project === "wedding" && !guests && " e "}{project === "wedding" && !guests && <Link className="text-vinho underline underline-offset-4" href="/casamento">o número de convidados</Link>}.</p>}
    </div>
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {groups.length > 1 && <select aria-label="Categoria" className="campo w-auto! min-w-[40%] flex-1 rounded-full! sm:min-w-0 sm:flex-none" value={group} onChange={e => setGroup(e.target.value)}><option value="">Todas as categorias</option>{groups.map(g => <option key={g}>{g}</option>)}</select>}
      {cities.length > 1 && <select aria-label="Cidade" className="campo w-auto! min-w-[40%] flex-1 rounded-full! sm:min-w-0 sm:flex-none" value={city} onChange={e => setCity(e.target.value)}><option value="">Todas as cidades</option>{cities.map(c => <option key={c}>{c}</option>)}</select>}
      {project !== "honeymoon" && <button type="button" aria-pressed={only} className={btn(only ? "primary" : "secondary", true)} onClick={() => setOnly(!only)}>Só o que cabe no orçamento</button>}
    </div>
    {!shown.length && <Empty title="Nenhuma opção com esses filtros">{only ? "Vejam se a categoria já tem um valor planejado no Financeiro." : "Tentem outra cidade ou categoria."}</Empty>}
    {groups.filter(g => shown.some(o => o.group === g)).map(g => { const xs = shown.filter(o => o.group === g).sort((a, b) => RANK[state(a)] - RANK[state(b)] || Number(norm(b.city) === own) - Number(norm(a.city) === own) || (a.price ?? 1e9) - (b.price ?? 1e9)), p = plan(xs[0]); return <section key={g} className="mb-8"><div className="mb-3 flex flex-wrap items-baseline justify-between gap-x-3"><h2 className="text-2xl font-semibold">{g}</h2>{project !== "honeymoon" && <span className="num text-sm text-suave">{p == null ? "Sem valor planejado" : `Planejado: ${brl(p, 0)}`}</span>}</div>
      <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{xs.map(o => { const s = state(o), e = estimate(o, guests); return <li key={o.id} className="cartao flex flex-col p-4"><div className="flex items-start justify-between gap-2"><h3 className="text-xl font-semibold">{o.name}</h3>{s === "fits" ? <Badge tone="ok">{project === "home" ? "Cabe" : "Preço inicial cabe"}</Badge> : s === "over" ? <Badge tone="warn">Acima do planejado</Badge> : s === "size" && <Badge tone="warn">{guests! > o.cap![1] ? "Pequeno demais" : "Pede mais convidados"}</Badge>}</div>
        {project !== "home" && <p className="text-sm text-suave">{[o.address, o.city].filter(Boolean).join(", ")}</p>}<p className="num mt-2 font-medium">{priceText(o)}</p>{o.unit !== "total" && e != null && <p className="num text-sm">Para {guests} convidados, a partir de {brl(e, 0)}</p>}{o.unit === "solto" && <p className="text-sm text-suave">A fonte não diz se é por pessoa ou por unidade.</p>}
        {o.cap && <p className="num text-sm text-suave">{o.cap[1] >= 9999 ? `A partir de ${o.cap[0]} convidados` : o.cap[0] > 1 ? `De ${o.cap[0]} a ${o.cap[1]} convidados` : `Até ${o.cap[1]} convidados`}</p>}{o.note && <p className="mt-1 text-sm text-suave">{o.note}</p>}
        <p className="mt-1 flex flex-wrap gap-x-3 text-sm">{o.phone && <a className="text-vinho underline underline-offset-4" href={`tel:+55${o.phone.replace(/\D/g, "")}`}>{o.phone}</a>}<a className="text-vinho underline underline-offset-4" href={o.url} target="_blank" rel="noopener noreferrer">Ver em {o.source}</a></p>
        <div className="mt-auto pt-3">{has(o) ? <Badge tone="ok"><Check className="size-3.5" />Salvo</Badge> : <Button small variant="secondary" icon={BookmarkPlus} busy={busy === o.id} aria-label={`Salvar ${o.name}`} onClick={() => save(o)}>Salvar</Button>}</div></li>; })}</ul></section>; })}
  </section>;
}
