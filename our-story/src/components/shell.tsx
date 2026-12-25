"use client";
import { Bell, BookHeart, CalendarCheck, CheckSquare, FileText, Gift, Home, Images, LayoutDashboard, LogOut, Menu, Plane, Settings, Store, Target, UserRound, UsersRound, Wallet, X, Gem, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useSyncExternalStore, type ReactNode } from "react";
import { useCouple, useRows, useWrite } from "@/lib/data";
import { today } from "@/lib/format";
import { wants, type Prefs } from "@/lib/notify";
import { supabase } from "@/lib/supabase/browser";
import { Brand } from "./brand";
import { cx, IconButton, Loading } from "./ui";

const NAV: { href: string; label: string; icon: LucideIcon; group: string }[] = [
  { href: "/painel", label: "Dashboard", icon: LayoutDashboard, group: "" },
  { href: "/casamento", label: "Nosso Casamento", icon: Gem, group: "Casamento" }, { href: "/convidados", label: "Convidados", icon: UsersRound, group: "Casamento" }, { href: "/padrinhos", label: "Padrinhos", icon: UserRound, group: "Casamento" }, { href: "/fornecedores", label: "Espaços e Fornecedores", icon: Store, group: "Casamento" }, { href: "/presentes", label: "Lista de Presentes", icon: Gift, group: "Casamento" },
  { href: "/financeiro", label: "Financeiro", icon: Wallet, group: "Organização" }, { href: "/cronograma", label: "Cronograma", icon: CheckSquare, group: "Organização" }, { href: "/inspiracoes", label: "Inspirações", icon: Images, group: "Organização" }, { href: "/documentos", label: "Documentos", icon: FileText, group: "Organização" }, { href: "/dia", label: "Dia do Casamento", icon: CalendarCheck, group: "Organização" },
  { href: "/lua-de-mel", label: "Lua de Mel", icon: Plane, group: "Vida a dois" }, { href: "/casa", label: "Nossa Casa", icon: Home, group: "Vida a dois" }, { href: "/metas", label: "Nossas Metas", icon: Target, group: "Vida a dois" }, { href: "/historia", label: "Nossa História", icon: BookHeart, group: "Vida a dois" },
  { href: "/configuracoes", label: "Configurações", icon: Settings, group: " " },
];
export const signOut = async (scope: "local" | "global" = "local") => { await supabase().auth.signOut({ scope }); location.assign("/entrar?saiu=1"); };
export function useNotices() {
  const { me } = useCouple(), { rows, ...q } = useRows("notifications"), prefs = me.notification_prefs as Prefs, now = today();
  const list = rows.filter(n => wants(prefs, n, now)).sort((a, b) => (a.due_on ?? "0").localeCompare(b.due_on ?? "0"));
  return { ...q, list, unread: list.filter(n => !n.read_by.includes(me.user_id)) };
}
function Links({ onGo }: { onGo?: () => void }) {
  const path = usePathname();
  return <ul>{NAV.map((n, i) => { const on = path === n.href || path.startsWith(n.href + "/"); return <li key={n.href}>{n.group !== NAV[i - 1]?.group && i > 0 && <p className="px-3 pb-1 pt-4 text-[13px] text-suave" aria-hidden={!n.group.trim()}>{n.group}</p>}
    <Link href={n.href} onClick={onGo} aria-current={on ? "page" : undefined} className={cx("flex min-h-10 items-center gap-3 rounded-xl px-3 py-1.5 transition-colors", on ? "bg-vinho font-medium text-branco" : "text-marrom hover:bg-bege/60")}><n.icon className="size-[18px] shrink-0" strokeWidth={1.6} />{n.label}</Link></li>; })}</ul>;
}
// "Hoje" e "bom dia" dependem do fuso do aparelho; o servidor roda em UTC. O conteúdo só é desenhado no navegador.
const never = () => () => {};
export const useOnDevice = () => useSyncExternalStore(never, () => true, () => false);
export function Shell({ children }: { children: ReactNode }) {
  const onDevice = useOnDevice(), path = usePathname(), menu = useRef<HTMLDialogElement>(null), { couple, me, members, nameOf } = useCouple(), w = useWrite(), { unread } = useNotices();
  useEffect(() => { void w.run(() => supabase().rpc("refresh_my_notifications") as never); }, [w]);
  useEffect(() => { document.title = `${NAV.find(n => path.startsWith(n.href))?.label ?? "Avisos"} · Our Story 2028`; }, [path]);
  const bell = <Link href="/notificacoes" aria-label={`Avisos: ${unread.length} não lidos`} className="relative inline-flex size-11 items-center justify-center rounded-full text-vinho hover:bg-bege/60"><Bell className="size-5" strokeWidth={1.6} />{unread.length > 0 && <span className="num absolute right-0.5 top-0.5 min-w-5 rounded-full bg-vinho px-1 text-center text-xs font-semibold leading-5 text-branco">{unread.length > 99 ? "99+" : unread.length}</span>}</Link>;
  const foot = <div className="flex items-center gap-2 border-t border-fio pt-3"><div className="min-w-0 flex-1 px-2"><p className="truncate font-medium">{couple.name || members.map(m => nameOf(m.user_id)).join(" e ")}</p><p className="truncate text-[13px] text-suave">{me.user.email}</p></div><IconButton icon={LogOut} label="Sair" onClick={() => signOut()} /></div>;
  const quick = [NAV[0], NAV[6], NAV[7], NAV[2]];
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-vinho focus:px-4 focus:py-2 focus:text-branco">Pular para o conteúdo</a>
      <aside className="nao-imprimir sticky top-0 hidden h-dvh flex-col gap-3 border-r border-fio bg-bege-claro p-4 lg:flex"><div className="flex items-center justify-between pl-3"><Link href="/painel" aria-label="Our Story 2028, início"><Brand /></Link>{bell}</div><nav aria-label="Principal" className="rolagem -mx-1 min-h-0 flex-1 overflow-y-auto px-1">{<Links />}</nav>{foot}</aside>
      <header className="nao-imprimir sticky top-0 z-20 flex items-center justify-between border-b border-fio bg-off/95 px-4 pb-1.5 pt-[max(0.375rem,env(safe-area-inset-top))] backdrop-blur lg:hidden"><Link href="/painel" aria-label="Our Story 2028, início"><Brand className="text-[15px]" /></Link>{bell}</header>
      <main id="conteudo" className="mx-auto w-full min-w-0 max-w-[82rem] px-4 pb-28 pt-6 sm:px-8 sm:pt-9 lg:pb-16">{onDevice ? children : <Loading />}</main>
      <nav aria-label="Atalhos" className="nao-imprimir fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 border-t border-fio bg-off pb-[env(safe-area-inset-bottom)] lg:hidden">
        {quick.map(n => { const on = path.startsWith(n.href); return <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cx("flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs", on ? "font-semibold text-vinho" : "text-suave")}><n.icon className="size-5" strokeWidth={on ? 2 : 1.6} />{n.label === "Dashboard" ? "Início" : n.label}</Link>; })}
        <button type="button" onClick={() => menu.current?.showModal()} className="flex min-h-15 flex-col items-center justify-center gap-0.5 text-xs text-suave"><Menu className="size-5" strokeWidth={1.6} />Mais</button>
      </nav>
      <dialog ref={menu} aria-label="Menu" onClick={e => { if (e.target === menu.current) menu.current.close(); }} className="m-0 ml-auto h-dvh max-h-none w-[min(20rem,88vw)] max-w-none bg-bege-claro lg:hidden"><div className="flex h-full flex-col gap-3 p-4 pt-[max(1rem,env(safe-area-inset-top))]"><div className="flex items-center justify-between pl-3"><Brand /><IconButton icon={X} label="Fechar menu" onClick={() => menu.current?.close()} /></div><nav aria-label="Todos os módulos" className="min-h-0 flex-1 overflow-y-auto"><Links onGo={() => menu.current?.close()} /></nav>{foot}</div></dialog>
    </div>
  );
}
