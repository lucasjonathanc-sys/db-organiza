import "server-only";
import { PLACE_TYPES, type Place } from "../places";
const UA = { "User-Agent": "OurStoryPlanner/1.0" };
const hoje = () => new Date().toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
export class ServiceError extends Error { constructor(m: string, readonly status?: number) { super(m); } }
export async function getJson(url: string, init: RequestInit = {}, ms = 20000) {
  let r: Response;
  try { r = await fetch(url, { ...init, headers: { ...UA, ...init.headers }, signal: AbortSignal.timeout(ms) }); } catch { throw new ServiceError("O serviço externo não respondeu. Tente de novo em instantes."); }
  if (!r.ok) throw new ServiceError(`O serviço externo recusou a consulta (${r.status}). Tente de novo em instantes.`, r.status);
  try { return await r.json(); } catch { throw new ServiceError("O serviço externo devolveu uma resposta inesperada."); }
}

export async function geocode(q: string) {
  const u = new URL((process.env.NOMINATIM_URL || "https://nominatim.openstreetmap.org") + "/search");
  u.search = new URLSearchParams({ q, format: "jsonv2", limit: "5", "accept-language": "pt-BR" }).toString();
  const r = (await getJson(u.href, { next: { revalidate: 86400 } } as RequestInit)) as { lat: string; lon: string; display_name: string; boundingbox: string[]; osm_type: string; osm_id: number }[];
  return r.map(x => ({ lat: +x.lat, lng: +x.lon, name: x.display_name, box: x.boundingbox.map(Number), osm_type: x.osm_type, osm_id: x.osm_id }));
}

type El = { type: string; id: number; lat?: number; lon?: number; center?: { lat: number; lon: number }; tags?: Record<string, string> };
export function fromOsm(els: El[], city: string): Place[] {
  const seen = new Set<string>();
  return els.flatMap(e => {
    const t = e.tags ?? {}, name = t.name; if (!name) return [];
    const id = `osm:${e.type}/${e.id}`; if (seen.has(id)) return []; seen.add(id);
    const street = [t["addr:street"], t["addr:housenumber"]].filter(Boolean).join(", ");
    const cap = Number(t.capacity);
    return [{ external_id: id, name, address: [street, t["addr:suburb"]].filter(Boolean).join(" · ") || null, city: t["addr:city"] ?? city, lat: e.lat ?? e.center?.lat ?? null, lng: e.lon ?? e.center?.lon ?? null,
      phone: t.phone ?? t["contact:phone"] ?? t["contact:whatsapp"] ?? null, website: t.website ?? t["contact:website"] ?? null, instagram: t["contact:instagram"] ?? null, email: t.email ?? t["contact:email"] ?? null,
      capacity: Number.isInteger(cap) && cap > 0 ? cap : null, rating: null, rating_count: null, photo: null, source: "OpenStreetMap", source_url: `https://www.openstreetmap.org/${e.type}/${e.id}`, consulted_at: hoje() }];
  }).sort((a, b) => Number(!!b.phone || !!b.website) - Number(!!a.phone || !!a.website) || a.name.localeCompare(b.name, "pt-BR"));
}
type G = { id: string; displayName?: { text: string }; formattedAddress?: string; location?: { latitude: number; longitude: number }; nationalPhoneNumber?: string; websiteUri?: string; rating?: number; userRatingCount?: number; googleMapsUri?: string; photos?: { name: string }[]; businessStatus?: string };
export function fromGoogle(ps: G[], city: string): Place[] {
  return ps.filter(p => p.businessStatus !== "CLOSED_PERMANENTLY" && p.displayName?.text).map(p => {
    const ig = p.websiteUri && /instagram\.com/i.test(p.websiteUri);
    return { external_id: `google:${p.id}`, name: p.displayName!.text, address: p.formattedAddress ?? null, city, lat: p.location?.latitude ?? null, lng: p.location?.longitude ?? null, phone: p.nationalPhoneNumber ?? null,
      website: ig ? null : p.websiteUri ?? null, instagram: ig ? p.websiteUri! : null, email: null, capacity: null, rating: p.rating ?? null, rating_count: p.userRatingCount ?? null,
      photo: p.photos?.[0] ? `/api/foto?ref=${encodeURIComponent(p.photos[0].name)}` : null, source: "Google Maps", source_url: p.googleMapsUri ?? "https://maps.google.com", consulted_at: hoje() };
  });
}
export async function searchPlaces(key: string, city: string): Promise<{ places: Place[]; provider: string | null }> {
  const type = PLACE_TYPES.find(x => x.key === key); if (!type) throw new ServiceError("Categoria desconhecida.");
  const g = process.env.GOOGLE_PLACES_API_KEY;
  if (g) {
    const r = await getJson("https://places.googleapis.com/v1/places:searchText", { method: "POST", body: JSON.stringify({ textQuery: `${type.term} em ${city}`, languageCode: "pt-BR", regionCode: "BR", pageSize: 20 }), headers: { "Content-Type": "application/json", "X-Goog-Api-Key": g,
      "X-Goog-FieldMask": ["id", "displayName", "formattedAddress", "location", "nationalPhoneNumber", "websiteUri", "rating", "userRatingCount", "googleMapsUri", "photos", "businessStatus"].map(x => "places." + x).join(",") } });
    return { places: fromGoogle(r.places ?? [], city), provider: "Google Maps" };
  }
  if (!type.osm) return { places: [], provider: null };
  const [area] = (await geocode(`${city}, Brasil`)).filter(x => x.osm_type === "relation" || x.box.length === 4);
  if (!area) throw new ServiceError("Cidade não encontrada. Confira o nome.");
  const scope = area.osm_type === "relation" ? ["area(id:" + (3600000000 + area.osm_id) + ")->.a;", "(area.a)"] : ["", `(${area.box[0]},${area.box[2]},${area.box[1]},${area.box[3]})`];
  const q = `[out:json][timeout:20];${scope[0]}(${type.osm.map(x => `nwr${x}["name"]${scope[1]};`).join("")});out center tags 80;`;
  const r = await getJson(process.env.OVERPASS_URL || "https://overpass-api.de/api/interpreter", { method: "POST", body: new URLSearchParams({ data: q }) }, 25000);
  return { places: fromOsm(r.elements ?? [], city), provider: "OpenStreetMap" };
}
