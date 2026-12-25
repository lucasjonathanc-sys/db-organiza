import { NextResponse } from "next/server";
import type { SharedList } from "@/lib/gifts";
import { freshPrices, saveFresh } from "@/lib/server/stores";
import { adminClient, serverClient } from "@/lib/supabase/server";
export const maxDuration = 30;
// Preços de agora para quem abriu o link. A resposta fica guardada por 1 hora, para muitos convidados não virarem muitas consultas.
export async function GET(_req: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, { data } = /^[0-9a-f-]{36}$/i.test(token) ? await (await serverClient()).rpc("shared_gift_list", { p_token: token }) : { data: null }, l = data as unknown as SharedList | null;
  if (!l?.open) return NextResponse.json({ error: "Lista indisponível" }, { status: 404 });
  const old = Date.now() - 6 * 3600_000, ids = l.gifts!.filter(g => g.left > 0).flatMap(g => g.offers).filter(o => o.source !== "manual" && Date.parse(o.checked_at) < old).sort((a, b) => a.checked_at.localeCompare(b.checked_at)).slice(0, 60).map(o => o.id);
  let offers: Awaited<ReturnType<typeof freshPrices>> = [];
  const sb = adminClient();
  // sem a chave do servidor não há como ler os códigos nem gravar: valem os preços da última atualização do casal
  if (sb && ids.length) { const r = await sb.from("gift_offers").select("id, source, external_id, title").in("id", ids); offers = await freshPrices(r.data ?? []); await saveFresh(sb, offers); }
  return NextResponse.json({ offers }, { headers: { "Cache-Control": "public, max-age=0, s-maxage=3600" } });
}
