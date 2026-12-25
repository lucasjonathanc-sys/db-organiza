import { norm, safeUrl } from "./format";
export type Offer = { id: string; source: string; store: string; title: string | null; url: string; price: number | null; list_price: number | null; lowest_price: number | null; coupon_code: string | null; coupon_percent: number | null; coupon_amount: number | null; coupon_until: string | null; coupon_note: string | null; available: boolean; checked_at: string };
export type SharedGift = { id: string; name: string; details: string | null; priority: string; image_url: string | null; quantity: number; left: number; offers: Offer[] };
export type SharedList = { open: boolean; title: string; couple: string; opens_on: string | null; message?: string | null; event_date?: string | null; place?: string | null; gifts?: SharedGift[] };
/** Oferta encontrada numa loja, ainda não salva. */
export type Found = { source: "mercado_livre" | "shopee" | "lomadee"; external_id: string; store: string; title: string; url: string; price: number; list_price: number | null; image_url: string | null; coupon_code?: string | null; coupon_note?: string | null; coupon_until?: string | null };
export const SOURCE: Record<string, string> = { mercado_livre: "Mercado Livre", shopee: "Shopee", lomadee: "Lomadee" };

type Priced = Pick<Offer, "price" | "coupon_code" | "coupon_percent" | "coupon_amount" | "coupon_until">;
export const couponOk = (o: Pick<Offer, "coupon_code" | "coupon_until">, day: string) => !!o.coupon_code && (!o.coupon_until || o.coupon_until >= day);
/** Preço com o cupom, quando ele vale e o desconto é conhecido. */
export function finalPrice(o: Priced, day: string): number | null {
  if (o.price == null) return null;
  if (!couponOk(o, day)) return o.price;
  return Math.max(0, Math.round(o.price * (100 - (o.coupon_percent ?? 0)) - (o.coupon_amount ?? 0) * 100) / 100);
}
const DAY = 86_400_000;
/** Preço digitado envelhece em 14 dias; o consultado na loja, em 3. */
export const isStale = (o: Pick<Offer, "source" | "checked_at">, now: number) => now - Date.parse(o.checked_at) > (o.source === "manual" ? 14 : 3) * DAY;
/** Do melhor para o pior: disponível, conferido há pouco e mais barato já com cupom. Preço velho nunca passa na frente de um recente. */
export function rankOffers<T extends Offer>(xs: T[], day: string, now: number): T[] {
  const w = (o: T) => (!o.available ? 3 : o.price == null ? 2 : isStale(o, now) ? 1 : 0);
  return [...xs].sort((a, b) => w(a) - w(b) || (finalPrice(a, day) ?? 0) - (finalPrice(b, day) ?? 0) || Number(couponOk(b, day)) - Number(couponOk(a, day)) || a.store.localeCompare(b.store));
}
export const bestOffer = <T extends Offer>(xs: T[], day: string, now: number): T | undefined => rankOffers(xs, day, now).find(o => o.available);
/** Quanto está abaixo do preço cheio informado pela loja, em %. */
export const discount = (o: Offer, day: string) => { const f = finalPrice(o, day), full = Math.max(o.list_price ?? 0, o.price ?? 0); return f != null && full > f ? Math.round((1 - f / full) * 100) : 0; };

const STORES: [RegExp, string][] = [[/(^|\.)(mercadolivre\.com(\.br)?|mercadolibre\.com|meli\.la)$/, "Mercado Livre"], [/(^|\.)(amazon\.com\.br|amazon\.com|amzn\.to|a\.co)$/, "Amazon"], [/(^|\.)(shopee\.com\.br|shope\.ee)$/, "Shopee"], [/(^|\.)(magazineluiza\.com\.br|magalu\.com|magazinevoce\.com\.br|magalu\.com\.br)$/, "Magalu"], [/(^|\.)casasbahia\.com\.br$/, "Casas Bahia"], [/(^|\.)americanas\.com\.br$/, "Americanas"], [/(^|\.)pontofrio\.com\.br$/, "Ponto"], [/(^|\.)camicado\.com\.br$/, "Camicado"], [/(^|\.)tokstok\.com\.br$/, "Tok&Stok"], [/(^|\.)havan\.com\.br$/, "Havan"], [/(^|\.)leroymerlin\.com\.br$/, "Leroy Merlin"], [/(^|\.)shein\.com$/, "Shein"], [/(^|\.)aliexpress\.com$/, "AliExpress"]];
export function storeOf(url: string | null | undefined): string | null {
  const s = safeUrl(url); if (!s) return null;
  const h = new URL(s).hostname.toLowerCase();
  return STORES.find(([r]) => r.test(h))?.[1] ?? h.replace(/^www\./, "");
}
/** Código do produto dentro do link: com ele o preço pode ser acompanhado sozinho. */
export function productRef(url: string): { source: "mercado_livre" | "shopee"; external_id: string } | null {
  const s = safeUrl(url), store = storeOf(url); if (!s) return null;
  if (store === "Mercado Livre") { const m = s.match(/\/p\/(MLB\d+)/i); return m && { source: "mercado_livre", external_id: m[1].toUpperCase() }; }
  if (store === "Shopee") { const m = s.match(/-i\.(\d+)\.(\d+)/) ?? s.match(/\/product\/(\d+)\/(\d+)/); return m && { source: "shopee", external_id: `${m[1]}:${m[2]}` }; }
  return null;
}
/** Pesquisa pronta em cada loja, para comparar mesmo sem integração. */
export const searchLinks = (name: string): [string, string][] => { const q = encodeURIComponent(name.trim()); return [
  ["Mercado Livre", `https://lista.mercadolivre.com.br/${encodeURIComponent(norm(name).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, ""))}`], ["Amazon", `https://www.amazon.com.br/s?k=${q}`], ["Shopee", `https://shopee.com.br/search?keyword=${q}`], ["Magalu", `https://www.magazineluiza.com.br/busca/${q}/`], ["Google Shopping", `https://www.google.com/search?tbm=shop&q=${q}`]]; };

/** Um presente por linha; o link, se houver, vira o primeiro preço. Um link sozinho gruda no nome da linha de cima. */
export function parsePaste(text: string): { name: string; url: string | null }[] {
  const out: { name: string; url: string | null }[] = [];
  for (const raw of text.split(/\r?\n/)) {
    const url = raw.match(/https?:\/\/\S+/i)?.[0].replace(/[),.;]+$/, "") ?? null;
    const name = raw.replace(/https?:\/\/\S+/gi, "").replace(/^\s*(?:[-*•]+|\d{1,3}[.)])\s+/, "").replace(/[\s:–—-]+$/, "").trim().slice(0, 200), last = out.at(-1);
    if (name) out.push({ name, url });
    else if (url && last && !last.url) last.url = url;
    else if (url) out.push({ name: nameFromUrl(url), url });
  }
  return out;
}
function nameFromUrl(url: string) {
  try {
    const u = new URL(url), part = u.pathname.split("/").map(x => decodeURIComponent(x).replace(/-i\.\d+\.\d+$/, "")).filter(x => /[a-z]{3,}.*-/i.test(x)).sort((a, b) => b.length - a.length)[0];
    const s = part?.replace(/^MLB-?\d+-/i, "").replace(/[-_]+/g, " ").replace(/\s*JM$/, "").trim();
    return s ? (s[0].toUpperCase() + s.slice(1)).slice(0, 200) : `Presente em ${storeOf(url)}`;
  } catch { return "Presente"; }
}
/** Ideias comuns, para marcar o que interessa. Sem marca, loja ou preço. */
export const IDEAS: Record<string, string[]> = {
  shower: ["Jogo de panelas", "Frigideira antiaderente", "Panela de pressão", "Assadeiras", "Jogo de facas", "Tábua de corte", "Utensílios de silicone", "Potes herméticos", "Tigelas", "Escorredor de macarrão", "Ralador", "Abridor de garrafas", "Medidores", "Peneiras", "Panos de prato", "Escorredor de louça", "Garrafa térmica", "Chaleira", "Formas de bolo", "Lixeira de pia", "Porta-temperos", "Avental"],
  wedding: ["Aparelho de jantar", "Faqueiro", "Jogo de taças", "Jogo de copos", "Jogo de cama", "Jogo de toalhas", "Edredom", "Travesseiros", "Liquidificador", "Batedeira", "Fritadeira elétrica", "Cafeteira", "Sanduicheira", "Micro-ondas", "Aspirador de pó", "Ferro de passar", "Mixer", "Travessas de servir", "Manta para sofá", "Mala de viagem"],
};
