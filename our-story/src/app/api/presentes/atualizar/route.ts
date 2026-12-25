import { authed } from "@/lib/server/api";
import { connected, freshPrices, saveFresh } from "@/lib/server/stores";
export const maxDuration = 60;
// Os mais antigos primeiro; o RLS só entrega as ofertas do casal.
export const POST = authed(async (_req, { sb }) => {
  const { data, error } = await sb.from("gift_offers").select("id, source, external_id, title").neq("source", "manual").order("checked_at").limit(150);
  if (error) throw error;
  return { connected: connected(), total: data.length, updated: await saveFresh(sb, await freshPrices(data)) };
});
