import { authed, bad } from "@/lib/server/api";
// Repassa a foto do Google sem expor a chave da API.
export const GET = authed(async req => {
  const ref = new URL(req.url).searchParams.get("ref") ?? "", key = process.env.GOOGLE_PLACES_API_KEY;
  if (!key || !/^places\/[\w-]+\/photos\/[\w-]+$/.test(ref)) return bad("Foto inválida.");
  const r = await fetch(`https://places.googleapis.com/v1/${ref}/media?maxWidthPx=640`, { headers: { "X-Goog-Api-Key": key }, signal: AbortSignal.timeout(15000) });
  if (!r.ok || !r.headers.get("content-type")?.startsWith("image/")) return new Response(null, { status: 404 });
  return new Response(r.body, { headers: { "Content-Type": r.headers.get("content-type")!, "Cache-Control": "private, max-age=86400" } });
});
