"use client";
import { ExternalLink, Gift } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { errorText } from "@/lib/db";
import { norm, safeUrl, today } from "@/lib/format";
import { finalPrice, rankOffers, searchLinks, type Offer, type SharedGift } from "@/lib/gifts";
import { supabase } from "@/lib/supabase/browser";
import { OfferPrice } from "./offers";
import { Badge, btn, Button, Loading, Modal, Note, Segmented, useConfirm, useToast } from "./ui";
type Mine = Record<string, { token: string; delivery: string | null }>;
const read = (k: string): Mine => { try { return JSON.parse(localStorage.getItem(k) ?? "{}"); } catch { return {}; } };
const never = () => () => {};
/** Data e hora são as do aparelho do convidado, por isso a lista só é desenhada nele. */
export function GuestList(p: { token: string; gifts: SharedGift[] }) { return useSyncExternalStore(never, () => true, () => false) ? <Inner {...p} /> : <div className="mt-8"><Loading /></div>; }
function Inner({ token, gifts }: { token: string; gifts: SharedGift[] }) {
  const key = `presentes:${token}`, router = useRouter(), toast = useToast(), ask = useConfirm(), [mine, setMine] = useState<Mine>(() => read(key)), [live, setLive] = useState<Map<string, Partial<Offer>>>(new Map()), [sort, setSort] = useState("price"), [text, setText] = useState(""), [pick, setPick] = useState<SharedGift | null>(null), [now] = useState(() => Date.now()), day = today();
  // a página abre com os preços guardados e troca pelos de agora assim que as lojas respondem
  useEffect(() => { void fetch(`/api/lista/${token}`).then(r => (r.ok ? r.json() : null)).then(j => j?.offers.length && setLive(new Map(j.offers.map((o: Offer) => [o.id, o])))).catch(() => {}); }, [token]);
  const keep = (m: Mine) => { setMine(m); try { localStorage.setItem(key, JSON.stringify(m)); } catch { /* navegação privada: só não lembra depois */ } };
  const undo = async (g: SharedGift) => {
    if (!(await ask({ title: `Desistir de “${g.name}”?`, body: "Ele volta a ficar disponível para os outros convidados.", confirm: "Desistir" }))) return;
    const { error } = await supabase().rpc("cancel_gift", { p_reservation: mine[g.id].token }); if (error) return toast(errorText(error), true);
    const { [g.id]: _, ...rest } = mine; keep(rest); toast("Presente liberado"); router.refresh();
  };
  const xs = gifts.map(g => { const os = rankOffers(g.offers.map(o => ({ ...o, ...live.get(o.id) })), day, now), b = os.find(o => o.available); return { g, os, b, p: b ? finalPrice(b, day) : null, off: g.left < 1 && !mine[g.id] }; }).filter(x => norm(x.g.name).includes(norm(text)))
    .sort((a, b) => Number(a.off) - Number(b.off) || (sort === "wish" ? "high,medium,low".indexOf(a.g.priority) - "high,medium,low".indexOf(b.g.priority) : 0) || (a.p ?? Infinity) - (b.p ?? Infinity) || a.g.name.localeCompare(b.g.name, "pt-BR"));
  if (!gifts.length) return <p className="mt-8 text-suave">A lista ainda está sendo preparada.</p>;
  return <section className="mt-8"><div className="mb-4 flex flex-wrap items-center gap-2"><input type="search" aria-label="Procurar presente" placeholder="Procurar presente" className="campo min-w-48 flex-1 rounded-full!" value={text} onChange={e => setText(e.target.value)} /><Segmented label="Ordem" value={sort} onChange={setSort} options={[["price", "Menor preço"], ["wish", "Mais desejados"]]} /></div>
    <p className="mb-4 text-[13px] text-suave">A primeira opção é a mais barata que encontramos, já com cupom. Frete não incluído. O valor final é sempre o da loja.</p>
    <ul className="space-y-4">{xs.map(({ g, os, b, off }) => { const rest = os.filter(o => o.available && o !== b); return <li key={g.id} className={`cartao p-5 ${off ? "opacity-60" : ""}`}><div className="flex gap-4">{safeUrl(g.image_url) && /* eslint-disable-next-line @next/next/no-img-element */ <img src={g.image_url!} alt="" loading="lazy" referrerPolicy="no-referrer" className="size-20 shrink-0 rounded-xl bg-branco object-contain" />}<div className="min-w-0 flex-1"><h2 className="text-2xl font-semibold">{g.name}</h2>{g.details && <p className="whitespace-pre-line text-sm text-suave">{g.details}</p>}<div className="mt-1 flex flex-wrap gap-1.5">{mine[g.id] ? <Badge tone="ok">Você vai dar este</Badge> : off ? <Badge>Já escolhido</Badge> : g.quantity > 1 && <Badge>{`Faltam ${g.left} de ${g.quantity}`}</Badge>}{!off && g.priority === "high" && <Badge>Muito desejado</Badge>}</div></div></div>
      {!off && <>{b && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-bege-claro p-4"><div className="min-w-0 flex-1"><p className="text-sm font-medium">{b.store}</p><OfferPrice o={b} day={day} now={now} /></div><a className={btn("primary", true)} href={safeUrl(b.url) ?? "#"} target="_blank" rel="noopener noreferrer"><ExternalLink className="size-4" />Ir à loja</a></div>}
        <details className="mt-3 text-sm"><summary className="min-h-8 cursor-pointer text-vinho">{rest.length ? `Outras opções (${rest.length})` : "Comparar em outras lojas"}</summary><ul className="divide-y divide-fio">{rest.map(o => <li key={o.id} className="flex items-center justify-between gap-3 py-2"><div className="min-w-0"><p>{o.store}</p><OfferPrice o={o} day={day} now={now} /></div><a className={btn("secondary", true)} href={safeUrl(o.url) ?? "#"} target="_blank" rel="noopener noreferrer">Abrir</a></li>)}</ul><div className="mt-2 flex flex-wrap gap-2">{searchLinks(g.name).map(([n, u]) => <a key={n} className={btn("ghost", true)} href={u} target="_blank" rel="noopener noreferrer">{n}</a>)}</div></details>
        <div className="mt-3">{mine[g.id] ? <>{mine[g.id].delivery && <Note><b>Entrega:</b> <span className="whitespace-pre-line">{mine[g.id].delivery}</span></Note>}<Button small variant="ghost" className="mt-2" onClick={() => void undo(g)}>Desistir deste presente</Button></> : <Button icon={Gift} variant="secondary" onClick={() => setPick(g)}>Vou dar este</Button>}</div></>}</li>; })}{!xs.length && <li className="text-suave">Nenhum presente com esse nome.</li>}</ul>
    {pick && <Reserve g={pick} token={token} onClose={() => setPick(null)} onDone={r => { keep({ ...mine, [pick.id]: r }); setPick(null); toast("Presente escolhido. Obrigado!"); router.refresh(); }} />}</section>;
}
function Reserve({ g, token, onClose, onDone }: { g: SharedGift; token: string; onClose: () => void; onDone: (r: Mine[string]) => void }) {
  const [name, setName] = useState(""), [msg, setMsg] = useState(""), [n, setN] = useState("1"), [busy, setBusy] = useState(false), [err, setErr] = useState<string>();
  const send = async (e: FormEvent) => {
    e.preventDefault(); if (!name.trim()) return setErr("Escreva o seu nome.");
    setBusy(true); setErr(undefined);
    const { data, error } = await supabase().rpc("reserve_gift", { p_token: token, p_gift: g.id, p_name: name.trim(), p_quantity: Number(n), p_message: msg.trim() || undefined });
    if (error) { setErr(errorText(error)); return setBusy(false); }
    const r = data as { token: string; delivery_note: string | null }; onDone({ token: r.token, delivery: r.delivery_note });
  };
  return <Modal title={g.name} onClose={onClose}><p className="mb-4 text-suave">O presente fica reservado no seu nome e some para os outros. A compra você faz direto na loja. Só o casal vê quem escolheu.</p><form className="space-y-4" onSubmit={send} noValidate><label className="block text-sm font-medium">Seu nome<input className="campo mt-1" maxLength={80} autoComplete="name" value={name} onChange={e => setName(e.target.value)} /></label>{g.left > 1 && <label className="block text-sm font-medium">Quantos<select className="campo mt-1" value={n} onChange={e => setN(e.target.value)}>{Array.from({ length: g.left }, (_, i) => <option key={i}>{i + 1}</option>)}</select></label>}<label className="block text-sm font-medium">Recado para o casal (opcional)<textarea className="campo mt-1" rows={3} maxLength={500} value={msg} onChange={e => setMsg(e.target.value)} /></label>{err && <p role="alert" className="text-sm text-erro">{err}</p>}<div className="flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Voltar</Button><Button type="submit" busy={busy}>Confirmar</Button></div></form></Modal>;
}
