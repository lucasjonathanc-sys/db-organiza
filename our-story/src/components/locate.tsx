"use client";
import { MapPinned } from "lucide-react";
import { useState } from "react";
import { api } from "@/lib/api";
import { useWrite } from "@/lib/data";
import { errorText, type Table } from "@/lib/db";
import { Button, useToast } from "./ui";
type Hit = { lat: number; lng: number; name: string };
/** Busca a posição do endereço e grava no registro, com a pessoa escolhendo o resultado certo. */
export function Locate({ table, id, query, located }: { table: Table; id: string; query: string; located: boolean }) {
  const [hits, setHits] = useState<Hit[] | null>(null), [busy, setBusy] = useState(false), [q, setQ] = useState(query), w = useWrite(), toast = useToast();
  const go = async () => { setBusy(true); try { setHits((await api<{ results: Hit[] }>(`/api/geocodificar?q=${encodeURIComponent(q)}`)).results); } catch (e) { toast(errorText(e), true); } setBusy(false); };
  return (
    <section className="mt-6"><h3 className="text-xl font-semibold">Posição no mapa</h3><p className="mb-2 text-sm text-suave">{located ? "Já localizado. Busque de novo para corrigir." : "Ainda não aparece no mapa."}</p>
      <div className="flex flex-wrap gap-2"><input aria-label="Endereço para localizar" className="campo min-w-0 flex-1" value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => { if (e.key === "Enter") { e.preventDefault(); void go(); } }} /><Button variant="secondary" icon={MapPinned} busy={busy} onClick={go}>Localizar no mapa</Button></div>
      {hits && <ul className="mt-2 space-y-1">{hits.length ? hits.map((h, i) => <li key={i}><button type="button" className="w-full rounded-xl px-3 py-2 text-left text-sm hover:bg-bege-claro" onClick={async () => { if (await w.update(table, id, { lat: h.lat, lng: h.lng }, "Posição salva")) setHits(null); }}>{h.name}</button></li>) : <li className="text-sm text-suave">Nenhum resultado. Tente incluir rua, número e cidade.</li>}</ul>}
    </section>
  );
}
