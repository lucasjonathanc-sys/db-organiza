import { authed, bad } from "@/lib/server/api";
import { searchPlaces } from "@/lib/server/places";
export const GET = authed(async req => {
  const p = new URL(req.url).searchParams, city = (p.get("cidade") ?? "").trim();
  if (!city || city.length > 80) return bad("Informe a cidade.");
  return searchPlaces(p.get("tipo") ?? "", city);
});
