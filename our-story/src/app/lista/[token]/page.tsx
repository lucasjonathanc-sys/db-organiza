import type { Metadata } from "next";
import { Stage } from "@/components/stage";
import { GuestList } from "@/components/guest-list";
import { fmtLong } from "@/lib/format";
import type { SharedList } from "@/lib/gifts";
import { serverClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Lista de presentes" };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, { data } = /^[0-9a-f-]{36}$/i.test(token) ? await (await serverClient()).rpc("shared_gift_list", { p_token: token }) : { data: null }, l = data as unknown as SharedList | null;
  if (!l) return <main><Stage full p={0} title="Lista indisponível">O link foi desligado ou trocado. Peça o novo ao casal.</Stage></main>;
  if (!l.open) return <main><Stage full p={0.35} title={l.title}><p>{l.couple && `${l.couple}. `}A lista abre em {fmtLong(l.opens_on!)}. Guarde este link.</p></Stage></main>;
  return <main className="pagina pb-16"><Stage title={l.title}><p className="text-lg">{[l.couple, l.event_date && fmtLong(l.event_date), l.place].filter(Boolean).join(", ")}</p>{l.message && <p className="mt-3 whitespace-pre-line">{l.message}</p>}</Stage><div className="pt-6"><GuestList token={token} gifts={l.gifts!} /></div></main>;
}
