"use client";
import { Check, Flag, Lock, MapPin, Navigation, Play, Square } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { useCouple, useFinance, useRows, useWrite } from "@/lib/data";
import type { Row } from "@/lib/db";
import { goalBalance } from "@/lib/finance";
import { addDays, brl, fmtDate } from "@/lib/format";
import { bits, cleared, nextNode, rank, regionsOf, score, type Node, type Region } from "@/lib/journey";
import { ART, SCENE } from "./landmarks";
import { kmBetween } from "./map";
import { Button, btn, cx, ErrorBox, Loading, Modal, Progress, useToast } from "./ui";

const W = 390, STEP = 136, HEAD = 150, FOOT = 54;
type Spot = Node & { x: number; y: number; r: number };
type Pt = { x: number; y: number };
const rnd = (n: number) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5; return s - Math.floor(s); };
function layout(rs: Region[]) {
  const spots: Spot[] = [], bands: { r: Region; y: number; h: number; right: boolean }[] = []; let y = 0, i = 0;
  rs.forEach((r, k) => { const h = HEAD + r.nodes.length * STEP + FOOT; const from = spots.at(-1)?.x ?? 332, first = W / 2 + 94 * Math.sin(i * 1.32 + 0.9); bands.push({ r, y, h, right: from + first < W }); r.nodes.forEach((n, j) => { spots.push({ ...n, r: k, x: W / 2 + 94 * Math.sin(i++ * 1.32 + 0.9), y: y + HEAD + j * STEP + 62 }); }); y += h; });
  const p: Pt[] = [{ x: 332, y: 70 }, ...spots]; let d = `M${p[0].x} ${p[0].y}`;
  for (let j = 0; j < p.length - 1; j++) { const a = p[Math.max(0, j - 1)], b = p[j], c = p[j + 1], e = p[Math.min(p.length - 1, j + 2)]; d += `C${b.x + (c.x - a.x) / 6} ${b.y + (c.y - a.y) / 6} ${c.x - (e.x - b.x) / 6} ${c.y - (e.y - b.y) / 6} ${c.x} ${c.y}`; }
  return { spots, bands, d, H: y };
}
/** Trecho já percorrido da trilha. */
const walked = (pts: Pt[], n: number) => (n < 1 ? "" : "M" + pts.slice(0, n + 1).map(p => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("L"));
const Hills = ({ w, y, f, n, amp }: { w: number; y: number; f: string; n: number; amp: number }) => { const k = 5, s = w / k; let d = `M0 ${y + 400}V${y}`; for (let i = 0; i < k; i++) d += `Q${s * i + s / 2} ${y - amp * (0.4 + rnd(n + i))} ${s * (i + 1)} ${y + (rnd(n + i + 9) - 0.5) * 18}`; return <path d={`${d}V${y + 400}z`} fill={f} />; };
const Cloud = ({ x, y, s, f, o }: { x: number; y: number; s: number; f: string; o: number }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path className="nuvem" d="M0 22a12 12 0 0 1 4-23 18 18 0 0 1 33-5 14 14 0 0 1 23 9 10 10 0 0 1 2 19z" fill={f} opacity={o} /></g>;
const Tree = ({ x, y, s, f }: { x: number; y: number; s: number; f: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 0L-13 0-4-18-10-18 0-42 10-18 4-18 13 0z" fill={f} /><path d="M0-42L10-18H4L13 0H0z" fill="#142a20" opacity=".25" /></g>;
/** Cenário de uma fase: céu, astros, relevo e nuvens. */
function Band({ r, y, h, k, right }: { r: Region; y: number; h: number; k: number; right: boolean }) {
  const s = SCENE[r.scene], id = `ceu${k}`, sun = right ? 64 : 316, night = r.scene === "voo" || r.scene === "parque", rows = Math.ceil(h / 300);
  return <g transform={`translate(0 ${y})`}><defs><linearGradient id={id} x1="0" y1="0" x2="0" y2="1"><stop stopColor={s.sky[0]} /><stop offset="1" stopColor={s.sky[1]} /></linearGradient></defs>
    <path d={`M0 ${k ? -22 : 0}${k ? "Q98 -44 195 -20T390 -24" : "H390"}V${h + 1}H0z`} fill={`url(#${id})`} />
    {night ? <><circle cx={sun + 2} cy="112" r="24" fill="#ffeccb" /><circle cx={sun - 8} cy="105" r="21" fill={s.sky[0]} />{Array.from({ length: Math.round(h / 16) }, (_, i) => <circle key={i} cx={rnd(i + k) * W} cy={rnd(i * 3 + 2 + k) * h} r={0.8 + rnd(i * 7) * 1.4} fill="#fff" opacity={0.35 + rnd(i) * 0.6} className={i % 5 ? undefined : "pisca"} />)}</> : <circle cx={sun} cy="96" r="32" fill="#fff6dd" opacity={r.scene === "sintra" ? 0.45 : 0.85} />}
    {Array.from({ length: rows }, (_, i) => { const yy = 210 + i * 300, hh = r.scene === "voo" || r.scene === "volta"; return <g key={i}>{hh ? <><Cloud x={-20} y={yy} s={2.6} f={s.far} o={0.9} /><Cloud x={230} y={yy + 120} s={3} f={s.near} o={0.9} /></> : <><g clipPath={`url(#c${k})`}><Hills w={W} y={yy + 30} f={s.far} n={i + k * 7} amp={120} /><Hills w={W} y={yy + 135} f={s.near} n={i * 3 + k * 5 + 2} amp={90} />{i < rows - 1 && <Hills w={W} y={yy + 250} f={s.far} n={i + 40 + k} amp={70} />}</g>{r.scene === "sintra" && Array.from({ length: 9 }, (_, j) => <Tree key={j} x={rnd(j + i * 5) * W} y={yy + 110 + rnd(j * 3 + i) * 150} s={0.7 + rnd(j + 4) * 0.8} f={j % 2 ? "#2f5a48" : "#3d6b54"} />)}</>}</g>; })}
    <defs><clipPath id={`c${k}`}><path d={`M0 0H390V${h + 1}H0z`} /></clipPath></defs>
    {!night && <><Cloud x={right ? 60 : 250} y={36} s={1.1} f="#fff" o={0.75} /><Cloud x={-24} y={170} s={1.5} f="#fff" o={0.55} /></>}
    {r.scene === "parque" && [[60, 190, "#ffd97a"], [330, 230, "#ff9ab0"], [210, 150, "#c9b6ff"]].map(([x, yy, c], i) => <g key={i} transform={`translate(${x} ${yy})`}><g className="fogos" style={{ animationDelay: `${i * 0.9}s` }} stroke={c as string} strokeWidth="3" strokeLinecap="round">{Array.from({ length: 12 }, (_, j) => { const a = (j / 12) * Math.PI * 2; return <path key={j} d={`M${Math.cos(a) * 14} ${Math.sin(a) * 14}L${Math.cos(a) * 36} ${Math.sin(a) * 36}`} />; })}</g></g>)}
  </g>;
}
const Pawn = ({ x, c, d, t }: { x: number; c: string; d: string; t: string }) => <g transform={`translate(${x} 0)`}><path d="M-13 0q0-24 9-28h8q9 4 9 28z" fill={c} /><path d="M2-28h2q9 4 9 28H4z" fill={d} opacity=".55" /><circle cy="-36" r="12.5" fill={c} /><path d="M3-48.1a12.5 12.5 0 0 1 0 24.2q8-12 0-24.2z" fill={d} opacity=".55" /><text y="-31.6" textAnchor="middle" fontSize="13" fontWeight="700" fill={d}>{t}</text></g>;

/** O que falta antes do embarque sai dos registros do casal: ninguém marca à mão. */
function usePrep(trip: Row<"honeymoon_trips">) {
  const f = useFinance(), bk = useRows("honeymoon_bookings"), ck = useRows("checklist_items"), goal = f.goals.find(g => g.kind === "honeymoon");
  const booked = (k: string) => bk.rows.some(b => b.trip_id === trip.id && b.kind === k && b.stage === "booked"), all = (l: string) => { const x = ck.rows.filter(c => c.list === l); return x.length > 0 && x.every(c => c.done); }, saved = goal ? goalBalance(goal, f.savings) : 0;
  const mk = (id: string, title: string, done: boolean, aba: string, how: string, art: Node["art"] = "mala"): Node => ({ id, title, done, day: 0, optional: false, missions: 0, todo: null, art, at: null, city: null, place: null, notes: null, prep: { href: aba, how } });
  return { pending: f.isPending || bk.isPending || ck.isPending, nodes: [
    mk("grana", "Juntar o dinheiro", !!goal && saved >= goal.target_amount, "/metas", goal ? `${brl(saved, 0)} de ${brl(goal.target_amount, 0)} guardados na meta da lua de mel.` : "Criem a meta da lua de mel em Nossas Metas. Este objetivo acompanha o que vocês guardarem.", "bandeira"),
    mk("voo", "Comprar as passagens", booked("flight"), "/lua-de-mel?aba=reservas", "Fica pronto quando houver um voo marcado como reservado em Reservas.", "aviao"),
    mk("hotel", "Garantir onde dormir", booked("lodging"), "/lua-de-mel?aba=reservas", "Fica pronto quando houver uma hospedagem marcada como reservada em Reservas.", "vila"),
    mk("papel", "Passaportes e seguro", all("trip_docs"), "/lua-de-mel?aba=preparo", "Fica pronto quando a lista Documentação estiver completa."),
    mk("malas", "Fechar as malas", all("packing"), "/lua-de-mel?aba=preparo", "Fica pronto quando a lista Malas estiver completa.")] };
}
export function Journey({ trip }: { trip: Row<"honeymoon_trips"> }) {
  const q = useRows("honeymoon_itinerary"), prep = usePrep(trip); if (q.error) return <ErrorBox error={q.error} />; if (q.isPending || prep.pending) return <Loading rows={6} />;
  return <Board trip={trip} regions={regionsOf(q.rows.filter(x => x.trip_id === trip.id), prep.nodes)} />;
}
function Board({ trip, regions }: { trip: Row<"honeymoon_trips">; regions: Region[] }) {
  const { couple, me, partner, nameOf } = useCouple(), w = useWrite(), toast = useToast(), [open, setOpen] = useState<string | null>(null), [burst, setBurst] = useState<string | null>(null), [tour, setTour] = useState(false);
  const shape = JSON.stringify(regions.map(r => [r.key, r.nodes.map(n => n.id)])), geo = useMemo(() => layout(regions), /* eslint-disable-line react-hooks/exhaustive-deps */ [shape]);
  const all = regions.flatMap(r => r.nodes), spots = geo.spots.map((s, i) => ({ ...s, ...all[i] })), next = nextNode(regions), pts = score(regions), rk = rank(pts), here = spots.findLastIndex(s => s.done);
  const root = useRef<HTMLDivElement>(null), line = useRef<SVGPathElement>(null), token = useRef<SVGGElement>(null), done = useRef<(SVGPathElement | null)[]>([]), trail = useRef<{ pts: Pt[]; at: number[] }>({ pts: [], at: [] }), pos = useRef(-1), raf = useRef(0);
  const place = useCallback((i: number) => {
    const t = trail.current.pts; if (!t.length) return; const k = Math.max(0, Math.min(t.length - 1, i)), a = t[Math.floor(k)], b = t[Math.min(t.length - 1, Math.floor(k) + 1)], f = k % 1; pos.current = k;
    token.current?.setAttribute("transform", `translate(${a.x + (b.x - a.x) * f} ${a.y + (b.y - a.y) * f - 8})`); const d = walked(t, Math.floor(k)); for (const x of done.current) x?.setAttribute("d", d);
  }, []);
  const walk = useCallback((to: number, ms: number, follow?: boolean, end?: () => void) => {
    cancelAnimationFrame(raf.current); const from = Math.max(0, pos.current), t0 = performance.now(); if (matchMedia("(prefers-reduced-motion: reduce)").matches) { place(to); end?.(); return; }
    const go = (now: number) => { const u = Math.min(1, (now - t0) / ms), e = follow ? u : u < 0.5 ? 2 * u * u : 1 - (-2 * u + 2) ** 2 / 2; place(from + (to - from) * e);
      if (follow && root.current) { const b = root.current.getBoundingClientRect(), p = trail.current.pts[Math.floor(pos.current)]; scrollBy(0, (b.top + (p.y / W) * b.width - innerHeight * 0.45) * 0.12); }
      if (u < 1) raf.current = requestAnimationFrame(go); else end?.(); }; raf.current = requestAnimationFrame(go);
  }, [place]);
  // mede a trilha uma vez por roteiro; cada amostra vale 4 unidades
  useLayoutEffect(() => {
    const p = line.current; if (!p) return; const n = Math.ceil(p.getTotalLength() / 4), s = Array.from({ length: n + 1 }, (_, i) => { const q = p.getPointAtLength(i * 4); return { x: q.x, y: q.y }; }); let k = 0;
    trail.current = { pts: s, at: geo.spots.map(c => { let best = k, bd = 1e9; for (let i = k; i < s.length && s[i].y < c.y + 60; i++) { const d = Math.hypot(s[i].x - c.x, s[i].y - c.y); if (d < bd) { bd = d; best = i; } } return (k = best); }) }; pos.current = -1;
  }, [geo]);
  useEffect(() => { const to = here < 0 ? 0 : trail.current.at[here]; if (pos.current < 0) place(to); else walk(to, 1600); return () => cancelAnimationFrame(raf.current); }, [here, geo, place, walk]);
  const stop = useCallback(() => { setTour(false); place(here < 0 ? 0 : trail.current.at[here]); }, [here, place]);
  useEffect(() => { if (!tour) return; const s = () => { cancelAnimationFrame(raf.current); stop(); }; addEventListener("wheel", s, { passive: true }); addEventListener("touchstart", s, { passive: true }); return () => { removeEventListener("wheel", s); removeEventListener("touchstart", s); }; }, [tour, stop]);
  const show = () => { setTour(true); place(0); root.current?.scrollIntoView({ block: "start" }); walk(trail.current.pts.length - 1, spots.length * 850, true, stop); };
  const sel = spots.find(s => s.id === open), initial = (n: string | null | undefined, d: string) => (n?.trim()[0] ?? d).toUpperCase(), other = partner ? nameOf(partner.user_id) : me.role === "groom" ? couple.bride_name : couple.groom_name;
  const goTo = (id: string) => { document.getElementById(`parada-${id}`)?.scrollIntoView({ block: "center", behavior: "smooth" }); setOpen(id); };
  const arrive = async (s: Spot, done: boolean) => {
    if (!(await w.update("honeymoon_itinerary", s.id, { done }, ""))) return; setOpen(null); if (!done) return;
    setBurst(s.id); setTimeout(() => setBurst(null), 1500); navigator.vibrate?.(40); const r = regions[s.r]; if (!cleared(r) && r.nodes.every(n => n.done || n.optional || n.id === s.id)) toast(`Fase completa: ${r.name}. Carimbo no passaporte!`); else toast(`${s.title}: mais 10 pontos`);
  };
  return <div className="space-y-7"><section aria-label="Placar" className="grid gap-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end"><div><p className="text-suave">Vocês são</p><p className="font-titulo text-5xl font-medium leading-none text-vinho">{rk.name}</p><Progress className="mt-4 max-w-xl" label="Pontos até o próximo título" value={rk.next ? ((pts - rk.from) / (rk.next[0] - rk.from)) * 100 : 100} /><p className="num mt-2 text-sm text-suave">{pts} pontos.{rk.next ? ` Faltam ${rk.next[0] - pts} para ${rk.next[1]}.` : " Título máximo."} Cada parada vale 10, cada missão vale 5.</p></div>
      <Button variant="secondary" icon={tour ? Square : Play} onClick={() => (tour ? (cancelAnimationFrame(raf.current), stop()) : show())}>{tour ? "Parar" : "Ver a viagem passar"}</Button></section>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,38rem)_minmax(0,1fr)]"><div className="-mx-4 sm:mx-0"><div ref={root} className="relative overflow-clip sm:rounded-card" style={{ containerType: "inline-size" }}>
        <svg viewBox={`0 0 ${W} ${geo.H}`} className="block w-full" aria-hidden>{geo.bands.map((b, k) => <Band key={b.r.key} {...b} k={k} />)}
          {spots.map((s, i) => { const left = s.x > W / 2; return <g key={s.id} transform={`translate(${left ? 10 : W - 140} ${s.y - 104}) scale(1.08)`} opacity={s.optional && !s.done ? 0.85 : 1}><ellipse cx="60" cy="120" rx="56" ry="7" fill="#1d0a12" opacity=".22" /><g className={i % 3 === 1 && s.art === "aviao" ? "nuvem" : undefined}>{ART[s.art]}</g></g>; })}
          <path ref={line} d={geo.d} fill="none" stroke="#1d0a12" strokeOpacity=".2" strokeWidth="17" strokeLinecap="round" />
          <path d={geo.d} fill="none" stroke="#fff3df" strokeWidth="8" strokeLinecap="round" strokeDasharray="0.1 17" />
          {[["#fff3df", 15], ["#722f42", 9]].map(([c, sw], i) => <path key={i} ref={e => { done.current[i] = e; }} fill="none" stroke={c as string} strokeWidth={sw} strokeLinejoin="round" strokeLinecap="round" />)}
        </svg>
        {geo.bands.map(b => { const ds = [...new Set(b.r.nodes.map(n => n.day))].filter(Boolean); return <h2 key={b.r.key} className={cx("absolute max-w-[56cqw]", b.right ? "right-[5cqw] text-right" : "left-[5cqw]")} style={{ top: `${((b.y + 22) / W) * 100}cqw`, color: SCENE[b.r.scene].ink, fontSize: b.r.name.length > 12 ? "9.5cqw" : "14cqw", lineHeight: 0.9 }}>{b.r.name}<span className="mt-[1.5cqw] block font-sans text-[max(0.9rem,3.6cqw)] font-medium leading-tight tracking-normal">{ds.length ? `${ds.length > 1 ? `Dias ${ds[0]} a ${ds.at(-1)}` : `Dia ${ds[0]}`}${trip.start_date ? `, ${fmtDate(addDays(trip.start_date, ds[0] - 1), { day: "numeric", month: "short" })}` : ""}` : "A fase que já dá para jogar"}{cleared(b.r) && ". Completa"}</span></h2>; })}
        <ol>{spots.map(s => { const on = s.id === next?.id; return <li key={s.id} id={`parada-${s.id}`} className="absolute flex w-[42cqw] -translate-x-1/2 flex-col items-center gap-1.5" style={{ left: `${(s.x / W) * 100}cqw`, top: `calc(${(s.y / W) * 100}cqw - 1.75rem)` }}>
          <button type="button" onClick={() => setOpen(s.id)} aria-label={`${s.title}, ${s.done ? "concluída" : on ? "próximo objetivo" : "em aberto"}`} className={cx("relative grid size-14 shrink-0 place-items-center rounded-full border-4 text-lg font-bold shadow-[0_5px_0_rgb(29_10_18/0.45)] transition-transform active:translate-y-1", s.done ? "border-bege bg-vinho text-branco" : on ? "chamar border-vinho bg-branco text-vinho" : "border-bege bg-[#fff8ec] text-marrom", s.optional && !s.done && "border-dashed")}>{s.done ? <Check className="size-7" strokeWidth={3} /> : on ? <Flag className="size-6" fill="currentColor" /> : s.prep ? <Lock className="size-5" /> : <span className="num">{s.day}</span>}
            {!s.prep && bits(s.missions) > 0 && <span className="num absolute -right-2 -top-2 rounded-full bg-g2 px-1.5 text-[13px] leading-5 text-[#2b1430]">{bits(s.missions)}/3</span>}{burst === s.id && <Confetti />}</button>
          <span aria-hidden className="rounded-lg bg-[#2a0f1a] px-2 py-1 text-center text-[13px] font-semibold leading-tight text-branco sm:text-[15px]">{s.title}</span></li>; })}</ol>
        <svg viewBox={`0 0 ${W} ${geo.H}`} className="pointer-events-none absolute inset-0 w-full" aria-hidden><g ref={token}><ellipse cy="1" rx="30" ry="6" fill="#1d0a12" opacity=".35" /><g className="peao"><Pawn x={-13} c="#f6e6cb" d="#54202f" t={initial(couple.bride_name, "A")} /><Pawn x={14} c="#8e3650" d="#fff3df" t={initial(couple.groom_name ?? other, "B")} /></g></g></svg>
      </div></div>
      <div className="min-w-0 max-lg:contents lg:sticky lg:top-8 lg:self-start">{next ? <section aria-label="Próximo objetivo" className="max-lg:order-first cartao p-5 sm:p-6"><p>{here < 0 ? "Primeiro objetivo" : "Próximo objetivo"}</p><p className="mt-1 font-titulo text-3xl font-semibold leading-tight text-vinho">{next.title}</p><p className="mt-2">{next.prep?.how ?? next.notes ?? `Dia ${next.day}${next.city ? `, em ${next.city}` : ""}`}</p><Button className="mt-5" icon={MapPin} onClick={() => goTo(next.id)}>Abrir objetivo</Button></section> : <section className="cartao p-6"><p className="font-titulo text-5xl leading-none text-vinho">Jornada completa</p><p className="mt-2">Todas as paradas conquistadas. Guardem a melhor cena em Nossa História.</p></section>}
        <section className="lg:mt-9"><h2 className="text-3xl font-medium">Passaporte</h2><p className="mt-1.5 text-sm text-suave">Um carimbo por fase completa.</p><ul className="mt-5 grid grid-cols-3 gap-x-3 gap-y-6 sm:grid-cols-4 lg:grid-cols-3">{regions.map((r, i) => { const ok = cleared(r); return <li key={r.key} className="text-center"><span className={cx("mx-auto grid size-[5.6rem] place-items-center rounded-full border-[3px]", ok ? "border-vinho bg-branco" : "border-dashed border-g3")} style={{ rotate: `${(rnd(i + 3) - 0.5) * 26}deg` }}><svg viewBox="-6 -2 132 126" className={cx("size-14", !ok && "opacity-25 grayscale")} aria-hidden>{ART[r.nodes.find(n => n.art !== "bandeira")?.art ?? "bandeira"]}</svg></span><span className="mt-2 block text-sm leading-tight">{r.name}<span className="num block text-[13px] text-suave">{ok ? "Carimbado" : `${r.nodes.filter(n => n.done).length} de ${r.nodes.length}`}</span></span></li>; })}</ul></section></div></div>
    {sel && <StopSheet s={sel} onClose={() => setOpen(null)} onArrive={d => arrive(sel, d)} onMission={i => void w.update("honeymoon_itinerary", sel.id, { missions: sel.missions ^ (1 << i) }, "")} />}</div>;
}
const Confetti = () => <span aria-hidden className="pointer-events-none absolute left-1/2 top-1/2">{Array.from({ length: 26 }, (_, i) => { const a = (i / 26) * Math.PI * 2, d = 70 + rnd(i) * 90; return <i key={i} className="confete absolute h-3 w-2" style={{ background: ["#f0dfc4", "#b8475f", "#e0a23c", "#fff", "#722f42"][i % 5], "--x": `${Math.cos(a) * d}px`, "--y": `${Math.sin(a) * d + 40}px`, "--r": `${rnd(i + 5) * 720}deg` } as CSSProperties} />; })}</span>;
function StopSheet({ s, onClose, onArrive, onMission }: { s: Spot; onClose: () => void; onArrive: (done: boolean) => Promise<void>; onMission: (i: number) => void }) {
  const [busy, setBusy] = useState(false), [far, setFar] = useState<ReactNode>(null), dest = [s.place ?? s.title, s.city].filter(Boolean).join(", "), fly = s.art === "aviao";
  // a posição fica só no aparelho: serve para dizer a distância e não é guardada
  const locate = () => { if (!navigator.geolocation) return setFar("Este aparelho não informa a posição."); setFar("Procurando vocês…"); navigator.geolocation.getCurrentPosition(p => { const km = kmBetween({ lat: p.coords.latitude, lng: p.coords.longitude }, { lat: s.at![0], lng: s.at![1] }); setFar(km < 0.2 ? "Vocês chegaram! Já podem marcar a parada." : `Faltam cerca de ${km < 1 ? `${Math.round(km * 100) * 10} m` : `${km.toLocaleString("pt-BR", { maximumFractionDigits: km < 20 ? 1 : 0 })} km`}, em linha reta.`); }, () => setFar("Não foi possível ver a posição. Confira a permissão de localização do navegador."), { enableHighAccuracy: true, timeout: 12000 }); };
  return <Modal title={s.title} onClose={onClose}><div className="flex items-end gap-5"><svg viewBox="-4 -6 128 130" className="w-32 shrink-0" aria-hidden>{ART[s.art]}</svg><p className="min-w-0 pb-1">{s.prep ? s.prep.how : <>Dia {s.day}{s.city && `, ${s.city}`}{s.optional && ". Parada opcional"}{s.notes && <span className="mt-1 block text-suave">{s.notes}</span>}</>}</p></div>
    {s.prep ? <div className="mt-6 flex flex-wrap items-center gap-3"><Link href={s.prep.href} className={btn()}>{s.done ? "Ver" : "Resolver agora"}</Link>{s.done && <span className="inline-flex items-center gap-2 font-medium text-ok"><Check className="size-5" />Objetivo cumprido</span>}</div> : <>
      <h3 className="mt-7 text-3xl">Missões</h3><ul className="mt-2">{s.todo!.map((t, i) => { const on = !!(s.missions & (1 << i)); return <li key={t} className="border-t border-fio"><label className="flex min-h-13 items-center gap-3 py-2"><input type="checkbox" className="size-6 shrink-0 accent-vinho" checked={on} onChange={() => onMission(i)} /><span className={cx("min-w-0 flex-1", on && "text-suave line-through")}>{t}</span><span className="num text-sm text-suave">+5</span></label></li>; })}</ul>
      {!fly && <div className="mt-6 flex flex-wrap gap-2"><a className={btn("secondary")} target="_blank" rel="noopener noreferrer" href={`https://www.google.com/maps/dir/?api=1&travelmode=transit&destination=${encodeURIComponent(dest)}`}><Navigation className="size-4" />Como chegar</a>{s.at && <Button variant="secondary" icon={MapPin} onClick={locate}>Estamos perto?</Button>}</div>}{far && <p role="status" className="mt-3">{far}</p>}
      <Button className="mt-7 w-full" variant={s.done ? "secondary" : "primary"} icon={s.done ? undefined : Flag} busy={busy} onClick={async () => { setBusy(true); await onArrive(!s.done); setBusy(false); }}>{s.done ? "Desmarcar parada" : fly ? "Embarcamos!" : "Chegamos!"}</Button></>}</Modal>;
}
