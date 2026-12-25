"use client";
import "leaflet/dist/leaflet.css";
import type { LayerGroup, Map as LMap } from "leaflet";
import { MapPin, Navigation, Route as RouteIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { api } from "@/lib/api";
import { errorText } from "@/lib/db";
import { Button, btn, Empty, useToast } from "./ui";

export type Point = { id: string; lat: number; lng: number; title: string; sub?: string };
export const hasPos = <T extends { lat: number | null; lng: number | null }>(x: T): x is T & { lat: number; lng: number } => x.lat != null && x.lng != null;
export const kmBetween = (a: { lat: number; lng: number }, b: { lat: number; lng: number }) => {
  const r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lng - a.lng) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
};
export { mapsLink } from "./maps-link";
export const directions = (pts: { lat: number; lng: number }[], mode?: string) => {
  const s = pts.map(p => `${p.lat},${p.lng}`), u = new URLSearchParams({ api: "1", destination: s.at(-1)! });
  if (s.length > 1) u.set("origin", s[0]); if (s.length > 2) u.set("waypoints", s.slice(1, -1).join("|")); if (mode) u.set("travelmode", mode);
  return `https://www.google.com/maps/dir/?${u}`;
};
const km = (n: number) => `${n.toLocaleString("pt-BR", { maximumFractionDigits: 1 })} km`;
type Rota = { km: number; minutes: number; line: [number, number][] };

/** Mapa com numeração na ordem dos pontos e trajeto opcional entre os selecionados. */
export function MapView({ points, routable, empty = "Os lugares com posição no mapa aparecem aqui. Use “Localizar no mapa” ao editar um endereço.", height = "24rem", ordered }: { points: Point[]; routable?: boolean; empty?: string; height?: string; ordered?: boolean }) {
  const box = useRef<HTMLDivElement>(null), map = useRef<LMap | null>(null), layer = useRef<LayerGroup | null>(null), toast = useToast();
  const [sel, setSel] = useState<string[]>([]), [route, setRoute] = useState<Rota | null>(null), [busy, setBusy] = useState(false), [ready, setReady] = useState(false);
  const key = JSON.stringify(points.map(p => [p.id, p.lat, p.lng, p.title, p.sub])), has = points.length > 0;
  useEffect(() => {
    if (!has) return; let off = false;
    void import("leaflet").then(({ default: L }) => {
      if (off || !box.current) return;
      const m = L.map(box.current, { scrollWheelZoom: false }).setView([points[0].lat, points[0].lng], 13);
      L.tileLayer(process.env.NEXT_PUBLIC_MAP_TILES || "https://tile.openstreetmap.org/{z}/{x}/{y}.png", { attribution: process.env.NEXT_PUBLIC_MAP_ATTRIBUTION || "© OpenStreetMap", maxZoom: 19 }).addTo(m);
      map.current = m; layer.current = L.layerGroup().addTo(m); setReady(true);
    });
    return () => { off = true; map.current?.remove(); map.current = null; setReady(false); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [has]);
  useEffect(() => { setRoute(null); setSel(s => s.filter(i => points.some(p => p.id === i))); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);
  useEffect(() => {
    if (!ready) return;
    void import("leaflet").then(({ default: L }) => {
      const m = map.current, g = layer.current; if (!m || !g) return; g.clearLayers();
      points.forEach((p, i) => {
        const pop = document.createElement("div"), b = document.createElement("strong"); b.textContent = p.title; pop.append(b); if (p.sub) { const s = document.createElement("div"); s.textContent = p.sub; pop.append(s); }
        L.marker([p.lat, p.lng], { title: p.title, alt: p.title, icon: L.divIcon({ className: "", iconSize: [30, 30], iconAnchor: [15, 15], html: `<span style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:99px;background:#722F42;color:#fff;border:2px solid #fff;font:600 13px Figtree Variable,sans-serif;box-shadow:0 2px 6px rgb(73 55 47/.35)">${ordered ? i + 1 : ""}</span>` }) }).bindPopup(pop).addTo(g);
      });
      if (route) L.polyline(route.line, { color: "#722F42", weight: 4, opacity: 0.8 }).addTo(g);
      const all = route ? route.line : points.map(p => [p.lat, p.lng] as [number, number]);
      if (all.length) m.fitBounds(L.latLngBounds(all).pad(0.15), { maxZoom: 15 });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key, route]);
  if (!has) return <Empty icon={MapPin} title="Nenhum lugar no mapa">{empty}</Empty>;
  const chosen = sel.map(i => points.find(p => p.id === i)).filter((p): p is Point => !!p);
  const straight = chosen.slice(1).reduce((a, p, i) => a + kmBetween(chosen[i], p), 0);
  const calc = async () => { setBusy(true); try { setRoute(await api<Rota>(`/api/rota?pontos=${chosen.map(p => `${p.lat},${p.lng}`).join(";")}`)); } catch (e) { toast(errorText(e), true); } setBusy(false); };
  return (
    <div className="nao-imprimir">
      <div ref={box} style={{ height }} className="isolate z-0 overflow-hidden rounded-card border border-fio" role="region" aria-label="Mapa" />
      {routable && points.length > 1 && <div className="mt-3">
        <p className="mb-2 text-sm text-suave">Toque nos lugares, na ordem do trajeto:</p>
        <div className="flex flex-wrap gap-1.5">{points.map(p => { const i = sel.indexOf(p.id); return <button key={p.id} type="button" aria-pressed={i >= 0} onClick={() => { setRoute(null); setSel(s => (i >= 0 ? s.filter(x => x !== p.id) : [...s, p.id])); }} className={btn(i >= 0 ? "primary" : "secondary", true)}>{i >= 0 && <span className="num">{i + 1}.</span>}{p.title}</button>; })}</div>
        {chosen.length > 1 && <div className="mt-3 flex flex-wrap items-center gap-2"><p className="num mr-2">{route ? <><strong>{km(route.km)}</strong> de carro, cerca de {Math.round(route.minutes)} min</> : <><strong>{km(straight)}</strong> em linha reta</>}</p>
          <Button small variant="secondary" icon={RouteIcon} busy={busy} onClick={calc}>Calcular trajeto</Button>
          <a className={btn("secondary", true)} target="_blank" rel="noopener noreferrer" href={directions(chosen, "transit")}><Navigation className="size-4" />Transporte público no Google Maps</a></div>}
      </div>}
    </div>
  );
}
