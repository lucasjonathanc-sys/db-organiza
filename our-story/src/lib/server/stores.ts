import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";
import { productRef, SOURCE, type Found } from "../gifts";
import { norm, safeUrl } from "../format";
import { getJson, ServiceError } from "./places";
// Só APIs oficiais, com a chave do próprio casal. Nenhuma página de loja é raspada.
type Obj = Record<string, unknown>;
const env = process.env, base = (k: string, d: string) => (env[k] || d).replace(/\/$/, "");
const arr = (x: unknown) => (Array.isArray(x) ? (x as Obj[]) : []), str = (x: unknown) => (typeof x === "string" && x ? x : null);
const num = (x: unknown) => { const n = Number(x); return x != null && x !== "" && Number.isFinite(n) && n > 0 ? Math.round(n * 100) / 100 : null; };
const https = (x: unknown) => str(x)?.replace(/^http:/, "https:").match(/^https:\/\/\S+$/)?.[0] ?? null;
const clean = (x: unknown, n = 400) => str(x)?.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, n) || null;
const MS = 9000;

// ── Mercado Livre: catálogo. A busca de anúncios de terceiros é fechada, mas o catálogo mostra os preços de cada vendedor.
let token: { v: string; until: number } | null = null;
async function mlToken() {
  if (token && token.until > Date.now()) return token.v;
  const r = await getJson(base("MERCADO_LIVRE_URL", "https://api.mercadolibre.com") + "/oauth/token", { method: "POST", cache: "no-store", body: new URLSearchParams({ grant_type: "client_credentials", client_id: env.MERCADO_LIVRE_APP_ID!, client_secret: env.MERCADO_LIVRE_SECRET! }) }, MS) as Obj;
  const v = str(r.access_token); if (!v) throw new ServiceError("O Mercado Livre não liberou o acesso.");
  token = { v, until: Date.now() + Math.max(60, Number(r.expires_in) || 3600) * 900 };
  return v;
}
const ml = async (path: string) => getJson(base("MERCADO_LIVRE_URL", "https://api.mercadolibre.com") + path, { headers: { Authorization: `Bearer ${await mlToken()}` }, cache: "no-store" }, MS) as Promise<Obj>;
/** Menor preço de produto novo; null quando nenhum vendedor o oferece. */
async function mlPrice(id: string) {
  let r: Obj; try { r = await ml(`/products/${id}/items`); } catch (e) { if (e instanceof ServiceError && e.status === 404) return null; throw e; }
  const xs = arr(r.results).filter(i => (i.condition ?? "new") === "new" && (i.currency_id ?? "BRL") === "BRL" && num(i.price)).sort((a, b) => num(a.price)! - num(b.price)!);
  return xs[0] ? { price: num(xs[0].price)!, list_price: num(xs[0].original_price) } : null;
}
async function mlSearch(q: string): Promise<Found[]> {
  const ref = /^https?:/i.test(q) ? productRef(q)?.external_id : null;
  const ps = ref ? [await ml(`/products/${ref}`)] : arr((await ml(`/products/search?${new URLSearchParams({ status: "active", site_id: "MLB", q, limit: "10" })}`)).results);
  const out = await Promise.all(ps.slice(0, 10).map(async p => {
    const id = str(p.id); if (!id || !/^MLB\d+$/.test(id)) return null;
    const x = await mlPrice(id).catch(() => null);
    return x && { source: "mercado_livre" as const, external_id: id, store: "Mercado Livre", title: clean(p.name) ?? id, url: `https://www.mercadolivre.com.br/p/${id}`, image_url: https(arr(p.pictures)[0]?.url), ...x };
  }));
  return out.filter(x => x != null);
}

// ── Shopee: API de afiliados, assinada com SHA256(app + hora + corpo + segredo).
const FIELDS = "itemId shopId productName priceMin priceDiscountRate offerLink productLink imageUrl shopName";
async function shopee(args: string): Promise<Found[]> {
  const body = JSON.stringify({ query: `{productOfferV2(${args}){nodes{${FIELDS}}}}` }), ts = Math.floor(Date.now() / 1000), app = env.SHOPEE_APP_ID!;
  const sig = createHash("sha256").update(app + ts + body + env.SHOPEE_SECRET!).digest("hex");
  const r = await getJson(base("SHOPEE_URL", "https://open-api.affiliate.shopee.com.br") + "/graphql", { method: "POST", cache: "no-store", body, headers: { "Content-Type": "application/json", Authorization: `SHA256 Credential=${app}, Timestamp=${ts}, Signature=${sig}` } }, MS) as { errors?: unknown[]; data?: { productOfferV2?: { nodes?: unknown } } };
  if (r.errors?.length) throw new ServiceError("A Shopee recusou a consulta.");
  return arr(r.data?.productOfferV2?.nodes).flatMap(n => {
    const price = num(n.priceMin), url = safeUrl(str(n.offerLink) ?? str(n.productLink)), off = Number(n.priceDiscountRate) || 0; if (!price || !url || !n.itemId || !n.shopId) return [];
    return [{ source: "shopee" as const, external_id: `${n.shopId}:${n.itemId}`, store: "Shopee", title: clean(n.productName) ?? "Produto", url, price, list_price: off > 0 && off < 100 ? Math.round(price / (1 - off / 100) * 100) / 100 : null, image_url: https(n.imageUrl) }];
  });
}
const shopeeSearch = (q: string) => { const ref = /^https?:/i.test(q) ? productRef(q)?.external_id.split(":") : null; return shopee(ref ? `shopId:${ref[0]},itemId:${ref[1]}` : `keyword:${JSON.stringify(q)},limit:10,page:1`); };

// ── Lomadee: várias lojas numa chave só, com cupons. Produtos: no máximo 10 consultas por minuto.
const lom = (path: string) => getJson(base("LOMADEE_URL", "https://api.lomadee.com.br") + path, { headers: { "x-api-key": env.LOMADEE_API_KEY! }, cache: "no-store" }, MS) as Promise<Obj>;
const once = <T>(m: Map<string, Promise<T>>, k: string, f: () => Promise<T>) => { let p = m.get(k); if (!p) { p = f(); m.set(k, p); p.catch(() => m.delete(k)); } return p; };
type Coupons = Map<string, Promise<Pick<Found, "coupon_code" | "coupon_note" | "coupon_until">>>;
async function lomCoupon(org: string, m: Coupons) {
  return once(m, org, async () => {
    const r = await lom(`/affiliate/campaigns?${new URLSearchParams({ types: "GenericCoupon", status: "onTime", organizationId: org, limit: "20" })}`);
    const c = arr(r.data).filter(x => str(x.code) && x.organizationId === org).sort((a, b) => Number(!!b.isHighlight) - Number(!!a.isHighlight))[0], end = str((c?.period as Obj | null)?.endAt);
    return { coupon_code: clean(c?.code, 60), coupon_note: c ? clean([c.name, c.description].filter(Boolean).join(". ")) : null, coupon_until: end && !isNaN(Date.parse(end)) ? new Date(end).toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" }) : null };
  }).catch(() => ({}));
}
async function lomSearch(q: string, coupons: Coupons = new Map()): Promise<Found[]> {
  // A documentação diz que o preço vem em centavos, mas o exemplo dela parece estar em reais: dá para trocar sem mexer no código.
  const div = env.LOMADEE_PRECO_EM === "reais" ? 1 : 100, r = await lom(`/affiliate/products?${new URLSearchParams({ search: q, isAvailable: "true", limit: "12" })}`);
  const xs = arr(r.data).flatMap(p => {
    const o = arr(p.options).filter(x => x.available !== false).flatMap(x => arr(x.pricing)).filter(x => num(x.price)).sort((a, b) => num(a.price)! - num(b.price)!)[0], url = safeUrl(str(p.url)), org = str(p.organizationId);
    if (!o || !url || !org || !p.id || p.available === false) return [];
    return [{ org, f: { source: "lomadee" as const, external_id: `${org}:${p.id}`, store: new URL(url).hostname.replace(/^www\./, ""), title: clean(p.name) ?? "Produto", url, price: num(num(o.price)! / div)!, list_price: num(Number(o.listPrice) / div), image_url: https(arr(p.images)[0]?.url) } }];
  });
  return Promise.all(xs.map(async x => ({ ...x.f, ...(await lomCoupon(x.org, coupons)) })));
}

const ON = { mercado_livre: () => !!(env.MERCADO_LIVRE_APP_ID && env.MERCADO_LIVRE_SECRET), shopee: () => !!(env.SHOPEE_APP_ID && env.SHOPEE_SECRET), lomadee: () => !!env.LOMADEE_API_KEY };
type Src = keyof typeof ON;
const FIND: Record<Src, (q: string) => Promise<Found[]>> = { mercado_livre: mlSearch, shopee: shopeeSearch, lomadee: q => lomSearch(q) };
export const connected = () => (Object.keys(ON) as Src[]).filter(k => ON[k]());
/** Procura em todas as lojas ligadas; uma loja fora do ar não derruba as outras. */
export async function searchStores(q: string) {
  const link = /^https?:/i.test(q), on = connected().filter(k => !link || productRef(q)?.source === k), failed: string[] = [];
  const found = (await Promise.all(on.map(k => FIND[k](q).catch(e => { console.error(k, e instanceof Error ? e.message : e); failed.push(SOURCE[k]); return []; })))).flat();
  const words = norm(q).split(/[^a-z0-9]+/).filter(w => w.length > 2), hits = (f: Found) => (link ? 1 : words.filter(w => norm(f.title).includes(w)).length);
  // quem tem mais palavras do nome vem antes; entre iguais, o mais barato
  return { found: found.sort((a, b) => hits(b) - hits(a) || a.price - b.price), connected: connected(), failed };
}

type Saved = { id: string; source: string; external_id: string | null; title: string | null };
export type Fresh = { id: string; price?: number; list_price?: number | null; available: boolean; checked_at: string; coupon_code?: string | null; coupon_note?: string | null; coupon_until?: string | null };
/** Consulta de novo o preço do MESMO produto. O que falhar fica como estava. */
export async function freshPrices(offers: Saved[], maxLomadee = 8): Promise<Fresh[]> {
  const out: Fresh[] = [], coupons: Coupons = new Map(); let left = maxLomadee;
  const todo = offers.filter(o => o.external_id && ON[o.source as Src]?.() && (o.source !== "lomadee" || (o.title && left-- > 0)));
  const one = async (o: Saved) => {
    const at = new Date().toISOString(), id = o.external_id!;
    if (o.source === "mercado_livre") { const x = await mlPrice(id); out.push({ id: o.id, ...x, available: !!x, checked_at: at }); return; }
    if (o.source === "shopee") { const [s, i] = id.split(":"), x = (await shopee(`shopId:${Number(s)},itemId:${Number(i)}`)).find(f => f.external_id === id); out.push({ id: o.id, ...(x && { price: x.price, list_price: x.list_price }), available: !!x, checked_at: at }); return; }
    // a Lomadee não busca por código: se o produto não voltar na pesquisa, nada é concluído
    const x = (await lomSearch(o.title!, coupons)).find(f => f.external_id === id);
    if (x) out.push({ id: o.id, price: x.price, list_price: x.list_price, available: true, checked_at: at, ...("coupon_code" in x && { coupon_code: x.coupon_code, coupon_note: x.coupon_note, coupon_until: x.coupon_until }) });
  };
  const queue = [...todo];
  await Promise.all(Array.from({ length: 6 }, async () => { for (let o = queue.shift(); o; o = queue.shift()) await one(o).catch(e => console.error("preço", o!.source, e instanceof Error ? e.message : e)); }));
  return out;
}
export async function saveFresh(sb: SupabaseClient<Database>, xs: Fresh[]) {
  const r = await Promise.all(xs.map(({ id, ...v }) => sb.from("gift_offers").update(v).eq("id", id)));
  return r.filter(x => !x.error).length;
}
