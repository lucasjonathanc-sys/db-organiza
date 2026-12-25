"use client";
import Link from "next/link";
import { useNotices } from "@/components/shell";
import { Button, btn, cx, Empty, ErrorBox, Loading, PageHeader } from "@/components/ui";
import { useCouple, useWrite } from "@/lib/data";
import { fmtDate, relDays, today } from "@/lib/format";
import { supabase } from "@/lib/supabase/browser";
export default function Page() {
  const n = useNotices(), { me } = useCouple(), w = useWrite(), mark = (ids: string[], read = true) => void w.run(() => supabase().rpc("mark_notifications", { p_ids: ids, p_read: read }) as never);
  return <><PageHeader title="Avisos" sub="Prazos, pagamentos e datas que pedem atenção."><Link className={btn("secondary")} href="/configuracoes?aba=avisos">Preferências</Link>{n.unread.length > 0 && <Button onClick={() => mark(n.unread.map(x => x.id))}>Marcar tudo como lido</Button>}</PageHeader>
    {n.error ? <ErrorBox error={n.error} /> : n.isPending ? <Loading /> : !n.list.length ? <Empty title="Tudo em dia">Quando um prazo se aproximar, ele aparece aqui.</Empty> : <ul className="cartao divide-y divide-fio/70 px-5">{n.list.map(x => { const read = x.read_by.includes(me.user_id), late = x.due_on && x.due_on < today(); return <li key={x.id} className="flex items-center gap-3 py-3"><span className={cx("size-2 shrink-0 rounded-full", read ? "bg-transparent" : "bg-vinho")} aria-label={read ? undefined : "Não lido"} /><Link href={x.link ?? "/painel"} onClick={() => { if (!read) mark([x.id]); }} className="min-w-0 flex-1 hover:text-vinho"><span className={cx("block", !read && "font-medium")}>{x.title}</span><span className={cx("text-[13px]", late ? "font-medium text-erro" : "text-suave")}>{[x.body, x.due_on && `${fmtDate(x.due_on)}, ${relDays(x.due_on)}`].filter(Boolean).join(" · ")}</span></Link><Button small variant="ghost" onClick={() => mark([x.id], !read)}>{read ? "Não lido" : "Lido"}</Button></li>; })}</ul>}</>;
}
