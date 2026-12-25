"use client";
import { ClipboardPaste, ExternalLink, Gift, Home, Lightbulb, PackageCheck, RefreshCw, Share2, Tags, Users } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { EntityList, useDelete, type Column } from "@/components/entity";
import { EntityForm, useToggle, type Field, type Values } from "@/components/form";
import { OfferPrice } from "@/components/offers";
import { Badge, Button, btn, Empty, ErrorBox, IconButton, Loading, Modal, Note, PageHeader, Stat, Tabs, useConfirm, useTab, useToast } from "@/components/ui";
import { api } from "@/lib/api";
import { useCouple, useRows, useWrite } from "@/lib/data";
import type { Row } from "@/lib/db";
import { brl, fmtDate, fmtLong, norm, safeUrl, today } from "@/lib/format";
import { bestOffer, finalPrice, IDEAS, parsePaste, productRef, rankOffers, searchLinks, SOURCE, storeOf, type Found } from "@/lib/gifts";
import { label, PRIORITY } from "@/lib/labels";
type G = Row<"gifts">; type L = Row<"gift_lists">; type O = Row<"gift_offers">; type R = Row<"gift_reservations">;
const KINDS = [["shower", "Chá de panela"], ["wedding", "Casamento"]] as const;
const LIST: Field[] = [{ name: "title", label: "Nome da lista", required: true, full: true }, { name: "message", label: "Recado para os convidados", type: "textarea" }, { name: "event_date", label: "Data do evento", type: "date" }, { name: "place", label: "Local" }, { name: "opens_on", label: "Abrir a lista em", type: "date", hint: "Antes deste dia, o link só mostra quando a lista abre" }, { name: "delivery_note", label: "Entrega", type: "textarea", hint: "Endereço ou combinado. Só aparece para quem escolher um presente." }];
const GIFT: Field[] = [{ name: "name", label: "Presente", required: true, full: true }, { name: "details", label: "Detalhes", type: "textarea", hint: "Cor, tamanho, voltagem, marca preferida" }, { name: "quantity", label: "Quantidade", type: "int", min: 1, max: 100, required: true }, { name: "priority", label: "Prioridade", type: "select", options: PRIORITY, required: true }, { name: "target_price", label: "Avisar quando custar até", type: "money", hint: "Só vocês veem" }];
const OFFER: Field[] = [{ name: "url", label: "Link do produto", type: "url", required: true, full: true }, { name: "store", label: "Loja", hint: "Em branco, é reconhecida pelo link" }, { name: "price", label: "Preço", type: "money", min: 0.01 }, { name: "list_price", label: "Preço cheio", type: "money", min: 0.01 }, { name: "coupon_code", label: "Cupom" }, { name: "coupon_percent", label: "Desconto do cupom (%)", type: "decimal", min: 0.01, max: 100, show: v => !!v.coupon_code }, { name: "coupon_amount", label: "Desconto do cupom", type: "money", min: 0.01, show: v => !!v.coupon_code }, { name: "coupon_until", label: "Cupom vale até", type: "date", show: v => !!v.coupon_code }];
const DAY = 86_400_000;

export default function Page() {
  const kind = useTab<"shower" | "wedding">("shower"), lists = useRows("gift_lists"), w = useWrite(), { wedding } = useCouple(), l = lists.rows.find(x => x.kind === kind);
  return <><PageHeader title="Lista de Presentes" sub="Vocês escolhem, os convidados encontram pelo melhor preço." /><Tabs label="Listas" tabs={KINDS} />
    {lists.isPending ? <Loading /> : lists.error ? <ErrorBox error={lists.error} retry={() => void lists.refetch()} /> : l ? <List key={l.id} l={l} />
      : <Empty icon={Gift} title={kind === "shower" ? "O chá de panela" : "Os presentes do casamento"} action={<Button icon={Gift} onClick={() => void w.insert("gift_lists", { kind, title: kind === "shower" ? "Nosso chá de panela" : "Lista de casamento", ...(kind === "wedding" && { event_date: wedding.wedding_date }) }, "Lista criada")}>Criar lista</Button>}>A lista nasce particular. Vocês decidem quando abrir para os convidados.</Empty>}</>;
}

function List({ l }: { l: L }) {
  const gifts = useRows("gifts"), offers = useRows("gift_offers"), res = useRows("gift_reservations"), w = useWrite(), toast = useToast(), ask = useConfirm();
  const share = useToggle<true>(), paste = useToggle<true>(), ideas = useToggle<true>(), home = useToggle<true>(), prices = useToggle<string>(), who = useToggle<string>(), [busy, setBusy] = useState(false), tried = useRef(false);
  const mine = useMemo(() => gifts.rows.filter(g => g.list_id === l.id), [gifts.rows, l.id]), day = today(), [now] = useState(() => Date.now());
  const of = (g: { id: string }) => offers.rows.filter(o => o.gift_id === g.id), best = (g: { id: string }) => bestOffer(of(g), day, now), taken = (g: G) => (g.received ? g.quantity : res.rows.filter(r => r.gift_id === g.id).reduce((n, r) => n + r.quantity, 0));
  const total = mine.reduce((n, g) => n + g.quantity, 0), chosen = mine.reduce((n, g) => n + taken(g), 0), low = mine.map(g => { const b = best(g); return b ? finalPrice(b, day) : null; }).filter(x => x != null);
  const auto = offers.rows.filter(o => o.source !== "manual"), old = auto.some(o => now - Date.parse(o.checked_at) > DAY / 2);
  const refresh = async (quiet = false) => {
    setBusy(true);
    try { const r = await api<{ connected: string[]; total: number; updated: number }>("/api/presentes/atualizar", {}); await w.refresh(); if (!quiet) toast(!r.connected.length ? "Nenhuma loja ligada ainda. Confira os preços pelos links." : `${r.updated} de ${r.total} preços conferidos agora`, !r.connected.length); }
    catch (e) { if (!quiet) toast((e as Error).message, true); } finally { setBusy(false); }
  };
  // ao abrir a tela com preços de mais de 12 horas, confere sozinho uma vez
  useEffect(() => { if (old && !tried.current) { tried.current = true; void refresh(true); } }); // eslint-disable-line react-hooks/exhaustive-deps
  const receive = async (g: G) => {
    if (g.received) return void w.update("gifts", g.id, { received: false }, "De volta à lista");
    if (!(await w.update("gifts", g.id, { received: true }, "Presente recebido"))) return;
    if (g.home_item_id && await ask({ title: "Marcar também em Nossa Casa?", body: "O item passa a “Entregue” com preço zero e sai do que falta comprar.", confirm: "Marcar", danger: false })) await w.update("home_items", g.home_item_id, { status: "delivered", price: 0 }, "Nossa Casa atualizada");
  };
  const columns: Column<G>[] = [
    { key: "name", label: "Presente", render: g => <span className="flex items-center gap-3">{safeUrl(g.image_url) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={g.image_url!} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-12 shrink-0 rounded-lg bg-branco object-contain" />}<span className="min-w-0">{g.name}{g.quantity > 1 && ` (${g.quantity})`}{g.details && <span className="block text-[13px] font-normal text-suave">{g.details}</span>}</span></span> },
    { key: "best", label: "Melhor preço", value: g => { const b = best(g); return b ? finalPrice(b, day) ?? b.store : null; }, render: g => { const b = best(g); return b ? <button type="button" className="text-left" onClick={() => prices.set(g.id)}><span className="block text-[13px] text-suave">{b.store}{of(g).length > 1 && `, entre ${of(g).length}`}</span><OfferPrice o={b} day={day} now={now} /></button> : <button type="button" className="text-vinho underline underline-offset-4" onClick={() => prices.set(g.id)}>Procurar preços</button>; } },
    { key: "status", label: "Situação", value: g => (g.received ? "Recebido" : taken(g) >= g.quantity ? "Escolhido" : taken(g) ? `${taken(g)} de ${g.quantity} escolhidos` : "Disponível"), render: g => <Badge tone={g.received || taken(g) >= g.quantity ? "ok" : "neutral"}>{g.received ? "Recebido" : taken(g) >= g.quantity ? "Escolhido" : taken(g) ? `${taken(g)} de ${g.quantity} escolhidos` : "Disponível"}</Badge> },
    { key: "priority", label: "Prioridade", value: g => label(PRIORITY, g.priority), hide: true },
  ];
  if (offers.isPending || res.isPending) return <Loading />;
  const e = offers.error ?? res.error; if (e) return <ErrorBox error={e} />;
  const open = l.published && (!l.opens_on || l.opens_on <= day);
  return <>
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4"><Stat label="Presentes" value={total} hint={`${mine.length} ${mine.length === 1 ? "item" : "itens"}`} /><Stat label="Escolhidos" value={`${chosen} de ${total}`} /><Stat label="Com preço" value={`${low.length} de ${mine.length}`} hint={low.length ? `a partir de ${brl(Math.min(...low), 0)}` : "Procure ou cole um link"} /><Stat label="Link" value={open ? "Aberto" : l.published ? "Agendado" : "Particular"} hint={l.published && !open ? `abre em ${fmtDate(l.opens_on)}` : undefined}><button type="button" className="mt-1 text-sm text-vinho underline underline-offset-4" onClick={() => share.set(true)}>{l.published ? "Ver link" : "Compartilhar"}</button></Stat></div>
    <div className="nao-imprimir mb-5 flex flex-wrap gap-2"><Button small variant="secondary" icon={ClipboardPaste} onClick={() => paste.set(true)}>Colar vários</Button><Button small variant="secondary" icon={Lightbulb} onClick={() => ideas.set(true)}>Ideias</Button><Button small variant="secondary" icon={Home} onClick={() => home.set(true)}>Trazer de Nossa Casa</Button>{auto.length > 0 && <Button small variant="secondary" icon={RefreshCw} busy={busy} onClick={() => void refresh()}>Atualizar preços</Button>}<Button small icon={Share2} onClick={() => share.set(true)}>Compartilhar</Button></div>
    <EntityList table="gifts" one="Presente" where={g => g.list_id === l.id} fields={GIFT} defaults={{ list_id: l.id, quantity: 1, priority: "medium" }} columns={columns} exportName={l.title} empty="Comece com uma ideia, cole os links das lojas ou escreva o que vocês querem ganhar." filters={[{ key: "priority", label: "Prioridade", options: PRIORITY }, { key: "s", label: "Situação", options: [["free", "Disponível"], ["taken", "Escolhido"], ["got", "Recebido"]], match: (g, v) => (v === "got" ? g.received : v === "taken" ? !g.received && taken(g) > 0 : !g.received && taken(g) < g.quantity) }]}
      actions={g => <><IconButton icon={Tags} label={`Preços de ${g.name}`} onClick={() => prices.set(g.id)} />{res.rows.some(r => r.gift_id === g.id) && <IconButton icon={Users} label={`Quem escolheu ${g.name}`} onClick={() => who.set(g.id)} />}<IconButton icon={PackageCheck} label={g.received ? `Desfazer recebimento de ${g.name}` : `Marcar ${g.name} como recebido`} onClick={() => void receive(g)} /></>} />
    {share.open && <Share l={l} empty={!mine.length} onClose={share.close} />}{paste.open && <Paste l={l} onClose={paste.close} />}{ideas.open && <Pick title="Ideias para a lista" l={l} names={IDEAS[l.kind].map(name => ({ name }))} mine={mine} onClose={ideas.close} />}{home.open && <FromHome l={l} mine={mine} onClose={home.close} />}
    {prices.open && (() => { const g = gifts.rows.find(x => x.id === prices.open); return g && <Prices g={g} offers={of(g)} day={day} now={now} onClose={prices.close} />; })()}
    {who.open && (() => { const g = gifts.rows.find(x => x.id === who.open); return g && <Who g={g} rows={res.rows.filter(r => r.gift_id === g.id)} onClose={who.close} />; })()}
  </>;
}

function Prices({ g, offers, day, now, onClose }: { g: G; offers: O[]; day: string; now: number; onClose: () => void }) {
  const w = useWrite(), del = useDelete(), edit = useToggle<O | "new">(), [q, setQ] = useState(g.name), [busy, setBusy] = useState(false), [r, setR] = useState<{ found: Found[]; connected: string[]; failed: string[] } | null>(null), [err, setErr] = useState<string>(), xs = rankOffers(offers, day, now);
  const search = async () => { setBusy(true); setErr(undefined); try { setR(await api(`/api/presentes/buscar?q=${encodeURIComponent(q.trim())}`)); } catch (e) { setErr((e as Error).message); } finally { setBusy(false); } };
  const add = async ({ image_url, ...f }: Found) => { if (await w.insert("gift_offers", { ...f, gift_id: g.id }, "Preço adicionado") && image_url && !g.image_url) await w.update("gifts", g.id, { image_url }, ""); };
  const has = (f: Found) => offers.some(o => o.source === f.source && o.external_id === f.external_id);
  return <Modal title={g.name} onClose={onClose} wide>
    {xs.length ? <ul className="divide-y divide-fio">{xs.map((o, i) => <li key={o.id} className="flex flex-wrap items-start gap-3 py-3"><div className="min-w-48 flex-1"><p className="font-medium">{o.store}{!i && xs.length > 1 && o.available && o.price != null && <span className="ml-2"><Badge tone="ok">Melhor opção</Badge></span>}</p>{o.title && <p className="text-[13px] text-suave">{o.title}</p>}<OfferPrice o={o} day={day} now={now} />{o.lowest_price != null && o.price != null && o.lowest_price < o.price && <p className="num text-[13px] text-suave">Menor que já vimos: {brl(o.lowest_price)}</p>}</div>
      <div className="flex flex-wrap items-center gap-1"><a className={btn("secondary", true)} href={safeUrl(o.url) ?? "#"} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" />Abrir</a>{o.price != null && <Button small variant="ghost" onClick={() => void w.update("gift_offers", o.id, { checked_at: new Date().toISOString() }, "Preço conferido hoje")}>Conferi hoje</Button>}<Button small variant="ghost" onClick={() => edit.set(o)}>Editar</Button><Button small variant="ghost" onClick={() => del("gift_offers", o, o.store)}>Excluir</Button></div></li>)}</ul> : <p className="text-suave">Nenhum preço ainda. Procure abaixo ou cole o link do produto.</p>}
    <Button small variant="secondary" className="mt-3" onClick={() => edit.set("new")}>Colar link do produto</Button>
    <section className="mt-7"><h3 className="text-xl font-semibold">Procurar nas lojas</h3>
      <form className="mt-3 flex gap-2" onSubmit={e => { e.preventDefault(); void search(); }}><input className="campo" aria-label="Produto para procurar" value={q} onChange={e => setQ(e.target.value)} /><Button type="submit" busy={busy} disabled={q.trim().length < 2}>Procurar</Button></form>
      {err && <p role="alert" className="mt-2 text-sm text-erro">{err}</p>}
      {r && <div className="mt-3">{r.failed.length > 0 && <Note tone="warn">Sem resposta agora: {r.failed.join(", ")}.</Note>}
        {!r.connected.length ? <Note>Nenhuma loja está ligada ao app ainda. Abra a pesquisa em uma loja abaixo, copie o link do produto e cole aqui.</Note> : !r.found.length ? <p className="text-suave">Nada encontrado. Tente um nome mais curto.</p>
          : <><p className="text-[13px] text-suave">Adicione só o que for mesmo o produto que vocês querem. O app acompanha o preço dele.</p><ul className="divide-y divide-fio">{r.found.map(f => <li key={f.source + f.external_id} className="flex items-center gap-3 py-3">{f.image_url && /* eslint-disable-next-line @next/next/no-img-element */ <img src={f.image_url} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-14 shrink-0 rounded-lg bg-branco object-contain" />}<div className="min-w-0 flex-1"><p className="text-sm">{f.title}</p><p className="num text-sm"><b>{brl(f.price)}</b> <span className="text-suave">{f.store}{f.source === "lomadee" && ", via Lomadee"}</span></p>{f.coupon_code && <p className="text-[13px] text-vinho">Tem cupom: {f.coupon_code}</p>}</div>{has(f) ? <Badge tone="ok">Na lista</Badge> : <Button small variant="secondary" aria-label={`Adicionar ${f.title}`} onClick={() => void add(f)}>Adicionar</Button>}</li>)}</ul></>}</div>}
      <p className="mt-4 text-sm text-suave">Ou abra a pesquisa pronta em:</p><div className="mt-2 flex flex-wrap gap-2">{q.trim() && searchLinks(q).map(([n, u]) => <a key={n} className={btn("secondary", true)} href={u} target="_blank" rel="noopener noreferrer">{n}</a>)}</div></section>
    {edit.open && <EntityForm table="gift_offers" title={edit.open === "new" ? "Link do produto" : "Editar preço"} fields={OFFER} row={edit.open === "new" ? null : edit.open} defaults={{ gift_id: g.id }} onClose={edit.close} prepare={v => offerValues(v, edit.open === "new" ? null : edit.open as O)} />}
  </Modal>;
}
/** Arruma o que veio do formulário: loja pelo link, código do produto quando dá para acompanhar, cupom vazio sem desconto. */
function offerValues(v: Values, old: O | null): Values | string {
  const url = safeUrl(v.url as string); if (!url) return "Este link não parece válido.";
  const { url: _, ...rest } = v, moved = !old || old.url !== url, ref = productRef(url);
  return { ...rest, url, store: (v.store as string) || storeOf(url), ...(!v.coupon_code && { coupon_percent: null, coupon_amount: null, coupon_until: null, coupon_note: null }), ...(moved && { source: ref?.source ?? "manual", external_id: ref?.external_id ?? null, title: null, available: true }), checked_at: new Date().toISOString() };
}

function Who({ g, rows, onClose }: { g: G; rows: R[]; onClose: () => void }) {
  const w = useWrite(), del = useDelete();
  return <Modal title={g.name} onClose={onClose}>{!rows.length && <p className="text-suave">Ninguém escolheu ainda.</p>}<ul className="divide-y divide-fio">{rows.map(r => <li key={r.id} className="py-3"><p className="font-medium">{r.name}{r.quantity > 1 && ` (${r.quantity})`}</p>{r.message && <p className="whitespace-pre-line text-sm">{r.message}</p>}<p className="text-[13px] text-suave">Escolheu em {fmtDate(r.created_at)}</p><div className="mt-1 flex flex-wrap items-center gap-3"><label className="flex min-h-11 items-center gap-2 text-sm"><input type="checkbox" className="size-5 accent-vinho" checked={r.thanked} onChange={e => void w.update("gift_reservations", r.id, { thanked: e.target.checked }, "")} />Já agradecemos</label><Button small variant="ghost" onClick={() => del("gift_reservations", r, `escolha de ${r.name}`, "O presente volta a ficar disponível para outros convidados.")}>Liberar presente</Button></div></li>)}</ul></Modal>;
}

/** Cria presentes e, quando há link, o primeiro preço de cada um. */
function useAddGifts(l: L) {
  const w = useWrite();
  return async (xs: { name: string; url?: string | null; home_item_id?: string; quantity?: number }[]) => {
    const r = await w.insert("gifts", xs.map(x => ({ list_id: l.id, name: x.name, home_item_id: x.home_item_id ?? null, quantity: x.quantity ?? 1 })), xs.length === 1 ? "Presente adicionado" : `${xs.length} presentes adicionados`); if (!r?.data) return false;
    const links = r.data.flatMap((g, i) => { const url = safeUrl(xs[i].url); if (!url) return []; const ref = productRef(url); return [{ gift_id: g.id, url, store: storeOf(url)!, source: ref?.source ?? "manual", external_id: ref?.external_id ?? null }]; });
    if (links.length) await w.insert("gift_offers", links, "");
    return true;
  };
}
function Paste({ l, onClose }: { l: L; onClose: () => void }) {
  const [text, setText] = useState(""), [busy, setBusy] = useState(false), add = useAddGifts(l), xs = parsePaste(text).slice(0, 200);
  return <Modal title="Colar vários presentes" onClose={onClose} dirty={!!text}><p className="mb-3 text-suave">Um por linha. No app da loja, toque em Compartilhar, copie e cole aqui: o link vira o primeiro preço.</p><textarea aria-label="Presentes para colar" className="campo" rows={8} value={text} onChange={e => setText(e.target.value)} placeholder={"Jogo de panelas https://…\nLiquidificador"} />
    {xs.length > 0 && <ul className="mt-3 max-h-60 divide-y divide-fio overflow-y-auto text-sm">{xs.map((x, i) => <li key={i} className="flex justify-between gap-3 py-2"><span className="min-w-0">{x.name}</span><span className="shrink-0 text-suave">{x.url ? storeOf(x.url) : "sem link"}</span></li>)}</ul>}
    <div className="mt-5 flex justify-end"><Button disabled={!xs.length} busy={busy} onClick={async () => { setBusy(true); if (await add(xs)) onClose(); else setBusy(false); }}>Adicionar {xs.length || ""}</Button></div></Modal>;
}
function Pick({ title, l, names, mine, onClose, empty }: { title: string; l: L; names: { name: string; url?: string | null; home_item_id?: string; quantity?: number }[]; mine: G[]; onClose: () => void; empty?: string }) {
  const [on, setOn] = useState<Set<number>>(new Set()), [busy, setBusy] = useState(false), add = useAddGifts(l), had = new Set(mine.map(g => norm(g.name))), xs = names.map((x, i) => ({ ...x, i })).filter(x => !had.has(norm(x.name)));
  return <Modal title={title} onClose={onClose}>{!xs.length ? <p className="text-suave">{empty ?? "Todas as ideias já estão na lista."}</p> : <><div className="flex flex-wrap gap-2">{xs.map(x => <button key={x.i} type="button" aria-pressed={on.has(x.i)} onClick={() => setOn(o => { const n = new Set(o); if (!n.delete(x.i)) n.add(x.i); return n; })} className="min-h-11 rounded-full border border-fio px-4 text-sm aria-pressed:border-vinho aria-pressed:bg-vinho aria-pressed:text-branco">{x.name}</button>)}</div>
    <div className="mt-6 flex justify-end"><Button disabled={!on.size} busy={busy} onClick={async () => { setBusy(true); if (await add(xs.filter(x => on.has(x.i)))) onClose(); else setBusy(false); }}>Adicionar {on.size || ""}</Button></div></>}</Modal>;
}
function FromHome({ l, mine, onClose }: { l: L; mine: G[]; onClose: () => void }) {
  const { rows, isPending } = useRows("home_items"), all = useRows("gifts"), used = new Set(all.rows.map(g => g.home_item_id));
  return isPending ? null : <Pick title="Trazer de Nossa Casa" l={l} mine={mine} onClose={onClose} empty="Não há itens por comprar em Nossa Casa que já não estejam na lista." names={rows.filter(h => (h.status === "wanted" || h.status === "quoting") && !used.has(h.id)).map(h => ({ name: h.name, url: h.link, home_item_id: h.id, quantity: Math.min(100, h.quantity) }))} />;
}

function Share({ l, empty, onClose }: { l: L; empty: boolean; onClose: () => void }) {
  const w = useWrite(), toast = useToast(), ask = useConfirm(), edit = useToggle<true>(), url = `${location.origin}/lista/${l.token}`, day = today(), later = l.opens_on && l.opens_on > day;
  const text = `${l.title}${l.event_date ? `, ${fmtLong(l.event_date)}` : ""}\n${url}`;
  return <Modal title="Compartilhar a lista" onClose={onClose}><p className="text-suave">Quem abrir o link vê os presentes, o melhor preço de cada um e o cupom, sem criar conta. Quem escolheu o quê, só vocês veem.</p>
    <label className="my-4 flex min-h-11 items-center gap-3"><input type="checkbox" className="size-5 accent-vinho" checked={l.published} onChange={e => void w.update("gift_lists", l.id, { published: e.target.checked }, e.target.checked ? "Link ligado" : "Link desligado")} />Link ligado</label>
    {l.published && later && <Note>Até {fmtLong(l.opens_on!)}, o link só mostra a data de abertura. Vocês recebem um aviso no dia.</Note>}{l.published && !later && empty && <Note tone="warn">A lista ainda está vazia.</Note>}
    {l.published && <div className="mt-4"><input readOnly aria-label="Link da lista" className="campo text-sm" value={url} onFocus={e => e.target.select()} /><div className="mt-2 flex flex-wrap gap-2"><Button small variant="secondary" onClick={() => navigator.clipboard.writeText(url).then(() => toast("Link copiado"), () => toast("Selecione o link e copie.", true))}>Copiar</Button><a className={btn("secondary", true)} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}>WhatsApp</a></div></div>}
    <div className="mt-6 flex flex-wrap gap-2 border-t border-fio pt-4"><Button small variant="secondary" onClick={() => edit.set(true)}>Data, recado e entrega</Button><a className={btn("ghost", true)} target="_blank" rel="noopener noreferrer" href={url}>Ver como convidado</a><Button small variant="ghost" onClick={async () => { if (await ask({ title: "Trocar o link?", body: "O link atual para de funcionar. Quem já escolheu continua registrado.", confirm: "Trocar" })) await w.update("gift_lists", l.id, { token: crypto.randomUUID() }, "Link novo criado"); }}>Trocar link</Button></div>
    {edit.open && <EntityForm table="gift_lists" title="Sobre a lista" fields={LIST} row={l} onClose={edit.close} />}</Modal>;
}
