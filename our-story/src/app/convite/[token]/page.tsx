import type { Metadata } from "next";
import Link from "next/link";
import { AcceptInvite } from "@/components/invite";
import { AuthShell } from "@/components/auth";
import { btn } from "@/components/style";
import { requireUser } from "@/lib/supabase/server";
export const metadata: Metadata = { title: "Convite" };
export default async function Page({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params, here = `/convite/${encodeURIComponent(token)}`, { sb, user } = await requireUser();
  if (!user) return <AuthShell title="Vocês dois, no mesmo lugar" sub="Você recebeu um convite. Crie seu acesso individual para participar."><div className="flex flex-wrap gap-2"><Link className={btn()} href={`/cadastro?voltar=${encodeURIComponent(here)}`}>Criar conta</Link><Link className={btn("secondary")} href={`/entrar?voltar=${encodeURIComponent(here)}`}>Já tenho conta</Link></div></AuthShell>;
  const valid = /^[0-9a-f-]{36}$/i.test(token), { data } = valid ? await sb.rpc("invite_info", { p_token: token }) : { data: null }, inv = data?.[0];
  if (!inv) return <AuthShell title="Convite não disponível" sub={`Ele pode ter expirado ou já ter sido usado. Você entrou como ${user.email}.`}><Link className={btn()} href="/painel">Continuar</Link></AuthShell>;
  return <AuthShell title="Vocês dois, no mesmo lugar" sub={`${inv.invited_by || "Seu par"} convidou você para organizar tudo em conjunto${inv.couple_name ? ` em “${inv.couple_name}”` : ""}.`}><AcceptInvite token={token} /></AuthShell>;
}
