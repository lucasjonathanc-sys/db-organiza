import { authed, bad } from "@/lib/server/api";
import { geocode } from "@/lib/server/places";
export const GET = authed(async req => {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  if (q.length < 3 || q.length > 200) return bad("Escreva um endereço mais completo.");
  return { results: (await geocode(q)).map(({ lat, lng, name }) => ({ lat, lng, name })) };
});
