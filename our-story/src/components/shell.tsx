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
function Links({ onGo, big }: { onGo?: () => void; big?: boolean }) {
  const path = usePathname();
  return <ul>{NAV.map((n, i) => { const on = path === n.href || path.startsWith(n.href + "/"), cut = i > 0 && n.group !== NAV[i - 1].group; return <li key={n.href} className={cx(cut && (big ? "mt-5" : "mt-4"))}>{cut && n.group.trim() && <p className="pb-1 text-[13px] text-g3">{n.group}</p>}
    <Link href={n.href} onClick={onGo} aria-current={on ? "page" : undefined} className={cx("relative flex items-center transition-[color,translate] duration-200 hover:translate-x-1", big ? "min-h-12 font-titulo text-[2.35rem] leading-none tracking-tight" : "min-h-10 text-[15px]", on ? "font-semibold text-branco" : "text-bege hover:text-branco")}>{on && <i aria-hidden className={cx("corda-clara absolute top-1/2 h-2 -translate-y-1/2", big ? "-left-6 w-4" : "-left-5 w-3.5")} />}{n.label}</Link></li>; })}</ul>;
}
// "Hoje" e "bom dia" dependem do fuso do aparelho; o servidor roda em UTC. O conteúdo só é desenhado no navegador.
const never = () => () => {};
export const useOnDevice = () => useSyncExternalStore(never, () => true, () => false);
export function Shell({ children }: { children: ReactNode }) {
  const onDevice = useOnDevice(), path = usePathname(), menu = useRef<HTMLDialogElement>(null), { couple, me, members, nameOf } = useCouple(), w = useWrite(), { unread } = useNotices();
  useEffect(() => { void w.run(() => supabase().rpc("refresh_my_notifications") as never); }, [w]);
  useEffect(() => { document.title = `${NAV.find(n => path.startsWith(n.href))?.label ?? "Avisos"} · Our Story 2028`; }, [path]);
  const bell = <Link href="/notificacoes" aria-label={`Avisos: ${unread.length} não lidos`} className="relative inline-flex size-11 items-center justify-center rounded-md text-branco hover:bg-vinho"><Bell className="size-5" strokeWidth={1.6} />{unread.length > 0 && <span className="num absolute right-0.5 top-0.5 min-w-5 rounded-full bg-bege px-1 text-center text-xs font-semibold leading-5 text-vinho-escuro">{unread.length > 99 ? "99+" : unread.length}</span>}</Link>;
  const foot = <div className="flex items-center gap-2 border-t border-vinho pt-3"><div className="min-w-0 flex-1"><p className="truncate font-medium">{couple.name || members.map(m => nameOf(m.user_id)).join(" e ")}</p><p className="truncate text-[13px] text-g3">{me.user.email}</p></div><IconButton icon={LogOut} label="Sair" light onClick={() => signOut()} /></div>;
  const quick = [NAV[0], NAV[6], NAV[7], NAV[2]];
  return (
    <div className="lg:grid lg:grid-cols-[17rem_minmax(0,1fr)]">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-vinho focus:px-4 focus:py-2 focus:text-branco">Pular para o conteúdo</a>
      <aside className="nao-imprimir sticky top-0 hidden h-dvh flex-col gap-5 bg-vinho-escuro p-6 pb-4 text-branco lg:flex"><div className="flex items-center justify-between"><Link href="/painel" aria-label="Our Story 2028, início"><Brand light /></Link>{bell}</div><nav aria-label="Principal" className="rolagem -ml-6 min-h-0 flex-1 overflow-y-auto overflow-x-clip pl-6">{<Links />}</nav>{foot}</aside>
      <header className="nao-imprimir sticky top-0 z-20 flex items-center justify-between bg-vinho px-[1.125rem] pb-1 pt-[max(0.25rem,env(safe-area-inset-top))] lg:hidden"><Link href="/painel" aria-label="Our Story 2028, início"><Brand light className="text-[14px]" /></Link>{bell}</header>
      <main id="conteudo" className="pagina w-full min-w-0 pb-32 lg:min-h-dvh lg:pb-20">{onDevice ? children : <div className="pt-8"><Loading /></div>}</main>
      <nav aria-label="Atalhos" className="nao-imprimir fixed inset-x-0 bottom-0 z-20 grid grid-cols-5 bg-vinho-escuro pb-[env(safe-area-inset-bottom)] lg:hidden">
        {quick.map(n => { const on = path.startsWith(n.href); return <Link key={n.href} href={n.href} aria-current={on ? "page" : undefined} className={cx("relative flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] tracking-tight", on ? "font-semibold text-branco" : "text-bege")}>{on && <i aria-hidden className="corda-clara absolute inset-x-3 top-0 h-1.5" />}<n.icon className="size-5" strokeWidth={on ? 2 : 1.6} />{n.label === "Dashboard" ? "Início" : n.label}</Link>; })}
        <button type="button" onClick={() => menu.current?.showModal()} className="flex min-h-16 flex-col items-center justify-center gap-1 text-[13px] text-bege"><Menu className="size-5" strokeWidth={1.6} />Mais</button>
      </nav>
      <dialog ref={menu} aria-label="Menu" className="m-0 h-dvh max-h-none w-full max-w-none overflow-hidden bg-vinho-escuro text-branco lg:hidden"><div className="relative flex h-full flex-col gap-2 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-[max(0.5rem,env(safe-area-inset-top))]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/no.webp" alt="" aria-hidden className="pointer-events-none absolute left-[94%] top-[20%] w-[150%] max-w-none -translate-x-1/2 -translate-y-1/2 rotate-[72deg]" />
        <div className="relative flex items-center justify-between px-[1.125rem]"><Brand light className="text-[14px]" /><IconButton icon={X} label="Fechar menu" light onClick={() => menu.current?.close()} /></div>
        <nav aria-label="Todos os módulos" className="rolagem relative min-h-0 flex-1 overflow-y-auto overflow-x-clip px-9 pb-6"><Links big onGo={() => menu.current?.close()} /></nav><div className="relative px-[1.125rem]">{foot}</div></div></dialog>
    </div>
  );
}
