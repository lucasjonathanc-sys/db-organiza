"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState, type ComponentProps, type FormEvent } from "react";
import { errorText } from "@/lib/db";
import { mailClient, supabase } from "@/lib/supabase/browser";
import { InstallHint } from "./install";
import { Button, Note } from "./ui";

/** Só caminhos internos: impede que o link leve para outro site. */
export const safePath = (p: string | null | undefined, d = "/painel") => (p && /^\/(?![/\\])/.test(p) ? p : d);
export function TextField({ label, hint, ...p }: { label: string; hint?: string } & ComponentProps<"input">) {
  const id = useId();
  return <div><label htmlFor={id} className="mb-1 block text-sm font-medium">{label}</label><input id={id} className="campo" aria-describedby={hint ? id + "h" : undefined} {...p} />{hint && <p id={id + "h"} className="mt-1 text-[13px] text-suave">{hint}</p>}</div>;
}
export function useSubmit(fn: (f: FormData) => Promise<string | void>) {
  const [busy, setBusy] = useState(false), [error, setError] = useState(""), [done, setDone] = useState("");
  return { busy, error, done, onSubmit: async (e: FormEvent<HTMLFormElement>) => { e.preventDefault(); const f = new FormData(e.currentTarget); setBusy(true); setError(""); try { setDone((await fn(f)) ?? ""); } catch (x) { setError(errorText(x)); } setBusy(false); } };
}
export const FormError = ({ children }: { children: string }) => (children ? <p role="alert" className="rounded-md bg-erro-fundo px-4 py-3 text-sm text-erro">{children}</p> : null);
const s = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = () => `${location.origin}/auth/confirmar`;
// navegação completa: o servidor precisa ler os cookies da nova sessão
const enter = (to: string) => { location.assign(to); };

export function LoginForm() {
  const sp = useSearchParams(), to = safePath(sp.get("voltar"));
  const f = useSubmit(async d => { const { error } = await supabase().auth.signInWithPassword({ email: s(d, "email"), password: String(d.get("senha")) }); if (error) throw error; enter(to); });
  return <form onSubmit={f.onSubmit} className="space-y-4"><InstallHint />
    {sp.get("saiu") && <Note>Você saiu da conta.</Note>}
    <TextField label="E-mail" name="email" type="email" autoComplete="email" required /><TextField label="Senha" name="senha" type="password" autoComplete="current-password" required />
    <FormError>{f.error}</FormError><Button type="submit" busy={f.busy} className="w-full">Entrar</Button>
    <div className="flex flex-wrap justify-between gap-2 pt-2 text-sm"><Link className="text-vinho underline underline-offset-4" href="/recuperar">Esqueci a senha</Link><Link className="text-vinho underline underline-offset-4" href={`/cadastro${to !== "/painel" ? `?voltar=${encodeURIComponent(to)}` : ""}`}>Criar conta</Link></div>
  </form>;
}
export function SignupForm() {
  const to = safePath(useSearchParams().get("voltar"));
  const f = useSubmit(async d => {
    const email = s(d, "email");
    const { data, error } = await supabase().auth.signUp({ email, password: String(d.get("senha")), options: { data: { name: s(d, "nome") }, emailRedirectTo: `${back()}?ir=${encodeURIComponent(to)}` } });
    if (error) throw error;
    if (data.session) { enter(to); return; }
    return email; // só acontece se "Confirm email" estiver ligado no Supabase
  });
  if (f.done) return <Note>Enviamos um link para <b>{f.done}</b>. Abra o e-mail para confirmar a conta. Se já existia uma conta com esse endereço, use “Esqueci a senha”.</Note>;
  return <form onSubmit={f.onSubmit} className="space-y-4">
    <TextField label="Seu nome" name="nome" autoComplete="name" required maxLength={120} /><TextField label="E-mail" name="email" type="email" autoComplete="email" required /><TextField label="Senha" name="senha" type="password" autoComplete="new-password" required minLength={8} hint="Pelo menos 8 caracteres" />
    <FormError>{f.error}</FormError><Button type="submit" busy={f.busy} className="w-full">Criar conta</Button>
    <p className="pt-2 text-sm text-suave">Já tem conta? <Link className="text-vinho underline underline-offset-4" href="/entrar">Entrar</Link></p>
  </form>;
}
export function RecoverForm() {
  const f = useSubmit(async d => { const { error } = await mailClient().auth.resetPasswordForEmail(s(d, "email"), { redirectTo: `${back()}?ir=/auth/nova-senha` }); if (error) throw error; return "ok"; });
  if (f.done) return <Note>Se houver uma conta com esse e-mail, o link para criar uma nova senha chega em instantes. Depois de trocar a senha, volte ao app e entre com ela.</Note>;
  return <form onSubmit={f.onSubmit} className="space-y-4"><TextField label="E-mail da conta" name="email" type="email" autoComplete="email" required /><FormError>{f.error}</FormError><Button type="submit" busy={f.busy} className="w-full">Enviar link</Button><p className="text-sm"><Link className="text-vinho underline underline-offset-4" href="/entrar">Voltar para o login</Link></p></form>;
}
export function PasswordForm() {
  const f = useSubmit(async d => { const { error } = await supabase().auth.updateUser({ password: String(d.get("senha")) }); if (error) throw error; enter("/painel"); });
  return <form onSubmit={f.onSubmit} className="space-y-4"><TextField label="Nova senha" name="senha" type="password" autoComplete="new-password" required minLength={8} hint="Pelo menos 8 caracteres" /><FormError>{f.error}</FormError><Button type="submit" busy={f.busy} className="w-full">Salvar e continuar</Button></form>;
}
