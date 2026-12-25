// Respostas mínimas, no formato dos serviços externos, só para testar sem internet.
// Nunca é usado pelo app: serve apenas quando as variáveis *_URL apontam para cá.
import { createHash } from "node:crypto";
import http from "node:http";
http.createServer((q, r) => {
  const u = new URL(q.url, "http://x"), j = o => { r.setHeader("content-type", "application/json"); r.end(JSON.stringify(o)); };
  if (u.pathname === "/search") return j([{ lat: "38.7075", lon: "-9.1364", display_name: `Resultado de teste para ${u.searchParams.get("q")}`, boundingbox: ["-24", "-23.9", "-46.4", "-46.3"], osm_type: "relation", osm_id: 1 }]);
  if (u.pathname === "/overpass") return j({ elements: [{ type: "node", id: 1, lat: -23.96, lon: -46.33, tags: { name: "Espaço de Teste", phone: "+55 13 0000-0000", "addr:street": "Rua de Teste", capacity: "150" } }, { type: "way", id: 2, center: { lat: -23.97, lon: -46.34 }, tags: { name: "Salão de Teste" } }, { type: "node", id: 3, tags: {} }] });
  if (u.pathname.startsWith("/route/")) return j({ routes: [{ distance: 4200, duration: 600, legs: [{ distance: 4200, duration: 600 }], geometry: { coordinates: [[-46.33, -23.96], [-46.34, -23.97]] } }] });
  if (u.pathname === "/latest") return j({ rates: { BRL: 6 }, date: "2026-12-24" });
  if (u.pathname === "/oauth/token") return j({ access_token: "t", expires_in: 21600 });
  if (u.pathname === "/products/search") return j({ results: [{ id: "MLB1", name: "Jogo de Panelas de Teste", pictures: [] }, { id: "MLB2", name: "Panela sem vendedor", pictures: [] }] });
  if (u.pathname === "/products/MLB1/items") return q.headers.authorization === "Bearer t" ? j({ results: [{ price: 320, currency_id: "BRL", condition: "new" }, { price: 299.9, original_price: 399.9, currency_id: "BRL", condition: "new" }, { price: 100, currency_id: "BRL", condition: "used" }] }) : (r.statusCode = 401, r.end());
  if (u.pathname === "/graphql") { let b = ""; q.on("data", c => b += c).on("end", () => { const m = q.headers.authorization?.match(/^SHA256 Credential=(\w+), Timestamp=(\d+), Signature=(\w+)$/), ok = m && createHash("sha256").update(m[1] + m[2] + b + "segredo").digest("hex") === m[3]; j(ok ? { data: { productOfferV2: { nodes: [{ itemId: 22, shopId: 11, productName: "Jogo de Panelas Shopee", priceMin: "310.00", priceDiscountRate: 10, offerLink: "https://s.shopee.com.br/x", imageUrl: "", shopName: "Loja" }] } } } : { errors: [{ message: "Invalid Signature" }] }); }); return; }
  if (u.pathname === "/affiliate/products") return q.headers["x-api-key"] === "lom" ? j({ data: [{ id: "9", organizationId: "org1", available: true, name: "Jogo de Panelas Parceira", url: "https://www.loja.teste/p", images: [], options: [{ available: true, pricing: [{ listPrice: 35000, price: 30500 }] }] }] }) : (r.statusCode = 401, r.end());
  if (u.pathname === "/affiliate/campaigns") return j({ data: [{ code: "CASA10", name: "Dez por cento", organizationId: "org1", period: { endAt: "2099-01-31T12:00:00Z" } }] });
  r.statusCode = 404; r.end();
}).listen(4010, "127.0.0.1");
