"use client";
import { AlertTriangle, Check, ChevronLeft, Inbox, Loader2, X, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState, type ButtonHTMLAttributes, type ReactNode } from "react";
import { errorText } from "@/lib/db";
import { btn, cx, type Variant } from "./style";

export { btn, cx };
export function Button({ variant = "primary", small, busy, icon: Icon, children, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean; busy?: boolean; icon?: LucideIcon }) {
  return (
    <button type="button" {...p} disabled={p.disabled || busy} aria-busy={busy || undefined} className={cx(btn(variant, small), className)}>
      {busy ? <Loader2 className="size-4 animate-spin" /> : Icon && <Icon className="size-4 shrink-0" />}{children}
    </button>
  );
}
export function IconButton({ icon: Icon, label, className, ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { icon: LucideIcon; label: string }) {
  return <button type="button" aria-label={label} title={label} {...p} className={cx("inline-flex size-10 shrink-0 items-center justify-center rounded-full text-suave transition-colors hover:bg-bege-claro hover:text-vinho disabled:opacity-50", className)}><Icon className="size-[18px]" /></button>;
}

export function Card({ title, action, children, className, sub }: { title?: ReactNode; sub?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx("cartao min-w-0 p-5 sm:p-6", className)}>
      {(title || action) && (
        <header className="mb-4 flex items-start justify-between gap-3">
          <div className="min-w-0"><h2 className="text-[1.45rem] font-semibold">{title}</h2>{sub && <p className="text-sm text-suave">{sub}</p>}</div>
          {action && <div className="shrink-0">{action}</div>}
        </header>
      )}
      {children}
    </section>
  );
}

export function PageHeader({ title, sub, children, back }: { title: string; sub?: ReactNode; children?: ReactNode; back?: { href: string; label: string } }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0 max-w-2xl">
        {back && <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-sm text-suave hover:text-vinho"><ChevronLeft className="size-4" />{back.label}</Link>}
        <h1 className="text-[2.4rem] font-medium sm:text-5xl">{title}</h1>
        {sub && <p className="mt-1.5 text-suave">{sub}</p>}
      </div>
      {children && <div className="nao-imprimir flex flex-wrap gap-2">{children}</div>}
    </header>
  );
}

type Tone = "neutral" | "wine" | "ok" | "warn" | "bad";
const TONE: Record<Tone, string> = { neutral: "bg-bege-claro text-marrom", wine: "bg-vinho text-branco", ok: "bg-ok-fundo text-ok", warn: "bg-alerta-fundo text-alerta", bad: "bg-erro-fundo text-erro" };
export const Badge = ({ tone = "neutral", children }: { tone?: Tone; children: ReactNode }) => <span className={cx("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[13px] font-medium", TONE[tone])}>{children}</span>;
const TONES: Record<string, Tone> = {
  confirmed: "ok", paid: "ok", done: "ok", delivered: "ok", booked: "ok", contracted: "wine", partially_paid: "wine", bought: "wine",
  declined: "bad", late: "bad", high: "wine", awaiting: "warn", awaiting_approval: "warn", waiting: "warn", pending: "warn",
};
export const toneOf = (v: string | null | undefined): Tone => TONES[v ?? ""] ?? "neutral";

export function Progress({ value, label, className }: { value: number; label: string; className?: string }) {
  const v = Math.max(0, Math.min(100, Math.round(value)));
  return <div role="progressbar" aria-label={label} aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} className={cx("h-2 overflow-hidden rounded-full bg-bege", className)}><div className="h-full rounded-full bg-vinho transition-[width] duration-500" style={{ width: `${v}%` }} /></div>;
}

export function Stat({ label, value, hint, tone, children }: { label: string; value: ReactNode; hint?: ReactNode; tone?: "bad"; children?: ReactNode }) {
  return (
    <div className="cartao min-w-0 p-5">
      <p className="text-sm text-suave">{label}</p>
      <p className={cx("num mt-1 text-[1.35rem] font-semibold leading-tight [overflow-wrap:anywhere] sm:text-2xl", tone === "bad" ? "text-erro" : "text-marrom")}>{value}</p>
      {hint && <p className="mt-1 text-[13px] leading-snug text-suave">{hint}</p>}{children}
    </div>
  );
}

export function Empty({ title, children, action, icon: Icon = Inbox }: { title: string; children?: ReactNode; action?: ReactNode; icon?: LucideIcon }) {
  return (
    <div className="flex flex-col items-center rounded-card border border-dashed border-fio px-6 py-12 text-center">
      <Icon className="mb-3 size-7 text-g3" strokeWidth={1.5} />
      <p className="font-titulo text-2xl font-semibold text-vinho">{title}</p>
      {children && <p className="mt-1 max-w-md text-sm text-suave">{children}</p>}{action && <div className="mt-5">{action}</div>}
    </div>
  );
}
export const Loading = ({ rows = 4 }: { rows?: number }) => <div role="status" aria-label="Carregando" className="space-y-3">{Array.from({ length: rows }, (_, i) => <div key={i} className="h-16 animate-pulse rounded-card bg-bege-claro" />)}</div>;
export function ErrorBox({ error, retry }: { error: unknown; retry?: () => void }) {
  return <div role="alert" className="flex flex-wrap items-center gap-3 rounded-card bg-erro-fundo p-4 text-erro"><AlertTriangle className="size-5 shrink-0" /><p className="min-w-0 flex-1">{errorText(error)}</p>{retry && <Button small variant="secondary" onClick={retry}>Tentar de novo</Button>}</div>;
}
export const Note = ({ children, tone = "neutral" }: { children: ReactNode; tone?: "neutral" | "warn" }) => <p className={cx("rounded-xl px-4 py-3 text-sm", tone === "warn" ? "bg-alerta-fundo text-alerta" : "bg-bege-claro text-marrom")}>{children}</p>;

export function Modal({ title, onClose, children, wide, dirty }: { title: string; onClose: () => void; children: ReactNode; wide?: boolean; dirty?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null), id = useId(), ask = useConfirm();
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal(); }, []);
  const close = async () => { if (!dirty || (await ask({ title: "Descartar o que você digitou?", confirm: "Descartar" }))) onClose(); };
  return (
    <dialog ref={ref} aria-labelledby={id} onCancel={e => { if (e.target === ref.current) { e.preventDefault(); void close(); } }}
      className={cx("m-0 h-dvh max-h-none w-full max-w-none bg-transparent sm:m-auto sm:h-fit sm:max-h-[90dvh]", wide ? "sm:max-w-3xl" : "sm:max-w-xl")}>
      <div className="flex h-full flex-col overflow-hidden bg-off sm:max-h-[90dvh] sm:rounded-card">
        <header className="flex items-center justify-between gap-3 border-b border-fio px-5 py-3"><h2 id={id} className="min-w-0 truncate text-2xl font-semibold">{title}</h2><IconButton icon={X} label="Fechar" onClick={close} /></header>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5">{children}</div>
      </div>
    </dialog>
  );
}

// ── Confirmação e avisos ──
type Ask = { title: string; body?: string; confirm?: string; danger?: boolean };
const Ctx = createContext<{ ask: (a: Ask) => Promise<boolean>; toast: (m: string, bad?: boolean) => void }>(null!);
export const useConfirm = () => useContext(Ctx).ask;
export const useToast = () => useContext(Ctx).toast;
export function Feedback({ children }: { children: ReactNode }) {
  const [q, setQ] = useState<(Ask & { done: (v: boolean) => void }) | null>(null);
  const [msgs, setMsgs] = useState<{ id: number; m: string; bad?: boolean }[]>([]);
  const d = useRef<HTMLDialogElement>(null), box = useRef<HTMLDivElement>(null), n = useRef(0);
  const ask = useCallback((a: Ask) => new Promise<boolean>(done => setQ({ ...a, done })), []);
  const toast = useCallback((m: string, bad?: boolean) => { const id = ++n.current; setMsgs(x => [...x.slice(-2), { id, m, bad }]); setTimeout(() => setMsgs(x => x.filter(y => y.id !== id)), bad ? 7000 : 3500); }, []);
  useEffect(() => { if (q && !d.current?.open) d.current?.showModal(); }, [q]);
  // popover: aparece acima de janelas modais abertas
  useEffect(() => { const b = box.current; if (!b?.showPopover) return; if (b.matches(":popover-open")) b.hidePopover(); if (msgs.length) b.showPopover(); }, [msgs]);
  const answer = (v: boolean) => { d.current?.close(); q?.done(v); setQ(null); };
  return (
    <Ctx.Provider value={{ ask, toast }}>
      {children}
      {q && (
        <dialog ref={d} role="alertdialog" aria-label={q.title} onCancel={e => { e.preventDefault(); e.stopPropagation(); answer(false); }} className="m-auto w-[min(26rem,92vw)] rounded-card bg-off p-6">
          <div><h2 className="text-2xl font-semibold">{q.title}</h2>{q.body && <p className="mt-2 text-suave">{q.body}</p>}
            <div className="mt-6 flex flex-wrap justify-end gap-2"><Button variant="secondary" onClick={() => answer(false)}>Voltar</Button><Button variant={q.danger === false ? "primary" : "danger"} onClick={() => answer(true)}>{q.confirm ?? "Confirmar"}</Button></div></div>
        </dialog>
      )}
      <div ref={box} popover="manual" role="status" aria-live="polite" className="nao-imprimir fixed inset-x-0 bottom-20 top-auto m-auto w-fit max-w-[92vw] space-y-2 bg-transparent md:bottom-6">
        {msgs.map(x => <p key={x.id} className={cx("flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm text-branco shadow-card", x.bad ? "bg-erro" : "bg-marrom")}>{x.bad ? <AlertTriangle className="size-4 shrink-0" /> : <Check className="size-4 shrink-0" />}{x.m}</p>)}
      </div>
    </Ctx.Provider>
  );
}

/** Abas guardadas na URL (?aba=), para links, recarregar e botão voltar funcionarem. */
export function useTab<T extends string>(first: T) {
  const sp = useSearchParams();
  return (sp.get("aba") as T | null) ?? first;
}
export function Tabs({ tabs, label }: { tabs: readonly (readonly [string, string])[]; label: string }) {
  const tab = useTab(tabs[0][0]), path = usePathname(), ref = useRef<HTMLDivElement>(null);
  useEffect(() => { const n = ref.current, a = n?.querySelector<HTMLElement>("[aria-current]"); if (n && a) n.scrollLeft = a.offsetLeft - 40; }, [tab]);
  return (
    <nav aria-label={label} className="nao-imprimir relative -mx-4 mb-6 border-b border-fio sm:mx-0">
      <div ref={ref} className="rolagem relative flex gap-1 overflow-x-auto px-4 sm:px-0">
        {tabs.map(([k, l]) => <Link key={k} scroll={false} href={k === tabs[0][0] ? path : `${path}?aba=${k}`} aria-current={tab === k ? "page" : undefined}
          className={cx("-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 transition-colors", tab === k ? "border-vinho font-semibold text-vinho" : "border-transparent text-suave hover:text-vinho")}>{l}</Link>)}
      </div>
    </nav>
  );
}
export function Segmented({ value, onChange, options, label }: { value: string; onChange: (v: string) => void; options: readonly (readonly [string, string])[]; label: string }) {
  return <div role="group" aria-label={label} className="rolagem flex max-w-full overflow-x-auto rounded-full bg-bege-claro p-1">{options.map(([k, l]) => <button key={k} type="button" aria-pressed={value === k} onClick={() => onChange(k)} className={cx("min-h-9 whitespace-nowrap rounded-full px-3.5 text-sm transition-colors", value === k ? "bg-vinho font-medium text-branco" : "text-marrom hover:text-vinho")}>{l}</button>)}</div>;
}
export const useGo = () => { const r = useRouter(); return r.push; };
