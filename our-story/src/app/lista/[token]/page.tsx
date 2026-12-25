import type { Metadata } from "next";
import { Brand } from "@/components/brand";
import { GuestList } from "@/components/guest-list";
import { fmtLong } from "@/lib/format";
import type { SharedList } from "@/lib/gifts";
import { serverClient } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Lista de presentes" };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, { data } = /^[0-9a-f-]{36}$/i.test(token) ? await (await serverClient()).rpc("shared_gift_list", { p_token: token }) : { data: null }, l = data as unknown as SharedList | null;
  if (!l) return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><h1 className="text-5xl">Lista indisponível</h1><p className="mt-2 text-suave">O link foi desligado ou trocado. Peça o novo ao casal.</p></div></main>;
  if (!l.open) return <main className="grid min-h-dvh place-items-center p-6 text-center"><div><Brand /><h1 className="mt-8 text-5xl">{l.title}</h1><p className="mt-3 text-suave">{l.couple && `${l.couple}. `}A lista abre em {fmtLong(l.opens_on!)}. Guarde este link.</p></div></main>;
  return <main className="mx-auto max-w-3xl px-4 pb-16 pt-10"><Brand /><h1 className="mt-8 text-5xl font-medium">{l.title}</h1><p className="mt-2 text-suave">{[l.couple, l.event_date && fmtLong(l.event_date), l.place].filter(Boolean).join(", ")}</p>{l.message && <p className="mt-4 whitespace-pre-line">{l.message}</p>}<GuestList token={token} gifts={l.gifts!} /></main>;
}
