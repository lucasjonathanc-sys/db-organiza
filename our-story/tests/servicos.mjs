// Respostas mínimas, no formato dos serviços externos, só para testar sem internet.
// Nunca é usado pelo app: serve apenas quando as variáveis *_URL apontam para cá.
import http from "node:http";
http.createServer((q, r) => {
  const u = new URL(q.url, "http://x"), j = o => { r.setHeader("content-type", "application/json"); r.end(JSON.stringify(o)); };
  if (u.pathname === "/search") return j([{ lat: "38.7075", lon: "-9.1364", display_name: `Resultado de teste para ${u.searchParams.get("q")}`, boundingbox: ["-24", "-23.9", "-46.4", "-46.3"], osm_type: "relation", osm_id: 1 }]);
  if (u.pathname === "/overpass") return j({ elements: [{ type: "node", id: 1, lat: -23.96, lon: -46.33, tags: { name: "Espaço de Teste", phone: "+55 13 0000-0000", "addr:street": "Rua de Teste", capacity: "150" } }, { type: "way", id: 2, center: { lat: -23.97, lon: -46.34 }, tags: { name: "Salão de Teste" } }, { type: "node", id: 3, tags: {} }] });
  if (u.pathname.startsWith("/route/")) return j({ routes: [{ distance: 4200, duration: 600, legs: [{ distance: 4200, duration: 600 }], geometry: { coordinates: [[-46.33, -23.96], [-46.34, -23.97]] } }] });
  if (u.pathname === "/latest") return j({ rates: { BRL: 6 }, date: "2026-12-24" });
  r.statusCode = 404; r.end();
}).listen(4010, "127.0.0.1");
