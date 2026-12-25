import { authed, bad } from "@/lib/server/api";
import { searchStores } from "@/lib/server/stores";
export const GET = authed(async req => {
  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  return q.length < 2 || q.length > 2000 || (q.length > 200 && !/^https?:/i.test(q)) ? bad("Escreva o nome do produto.") : searchStores(q);
});
