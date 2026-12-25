"use client";
import { Copy, Link as LinkIcon, MessageCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { useRows, useWrite } from "@/lib/data";
import { errorText } from "@/lib/db";
import { fmtDateTime } from "@/lib/format";
import { supabase } from "@/lib/supabase/browser";
import { Button, btn, IconButton, useConfirm, useToast } from "./ui";

export function AcceptInvite({ token }: { token: string }) {
  const [busy, setBusy] = useState(false), ask = useConfirm(), toast = useToast();
  const go = async (discard = false): Promise<void> => {
    setBusy(true);
    const { error } = await supabase().rpc("accept_invite", { p_token: token, p_discard_mine: discard });
    if (!error) { location.assign("/painel"); return; }
    setBusy(false);
    if (error.hint === "has_couple") { if (await ask({ title: "Você já tem um espaço próprio", body: "Ao aceitar, o espaço que você criou sozinho é apagado com tudo o que está nele, e você passa a usar o espaço do convite.", confirm: "Apagar o meu e aceitar" })) return go(true); return; }
    toast(errorText(error), true);
  };
  return <Button busy={busy} onClick={() => go()}>Aceitar convite</Button>;
}
const linkOf = (t: string) => `${location.origin}/convite/${t}`;
export function InviteForm() {
  const { rows } = useRows("couple_invites"), w = useWrite(), toast = useToast(), [busy, setBusy] = useState(false), open = rows.find(i => !i.accepted_at && i.expires_at > new Date().toISOString());
  const make = async () => { setBusy(true); await w.run(() => supabase().rpc("create_invite") as never, "Convite criado"); setBusy(false); };
  if (!open) return <><p className="mb-4 text-suave">Crie um link e mande para o seu par. Ele serve para uma pessoa só e vale por 7 dias.</p><Button icon={LinkIcon} busy={busy} onClick={make}>Criar convite</Button></>;
  const link = linkOf(open.token), text = `Vem organizar tudo comigo no Our Story 2028: ${link}`;
  return <div className="space-y-3"><input aria-label="Link do convite" readOnly className="campo text-sm" value={link} onFocus={e => e.target.select()} /><div className="flex flex-wrap items-center gap-2"><a className={btn()} target="_blank" rel="noopener noreferrer" href={`https://wa.me/?text=${encodeURIComponent(text)}`}><MessageCircle className="size-4" />Enviar no WhatsApp</a><Button variant="secondary" icon={Copy} onClick={() => navigator.clipboard.writeText(link).then(() => toast("Link copiado"), () => toast("Não foi possível copiar. Selecione o link e copie.", true))}>Copiar</Button><IconButton icon={Trash2} label="Cancelar convite" onClick={() => w.remove("couple_invites", open.id, "Convite cancelado")} /></div><p className="text-sm text-suave">Quem tiver este link entra no espaço de vocês: mande só para o seu par. Vale até {fmtDateTime(open.expires_at)}.</p></div>;
}
/** Para quem criou a conta direto pelo app instalado: basta colar o link recebido. */
export function PasteInvite() {
  const [v, setV] = useState(""), toast = useToast();
  return <form className="mt-8 border-t border-fio pt-6" onSubmit={e => { e.preventDefault(); const t = v.match(/[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}/i)?.[0]; if (t) location.assign(`/convite/${t}`); else toast("Cole o link completo do convite.", true); }}><label htmlFor="cola" className="mb-1 block text-sm font-medium">Recebeu um convite do seu par?</label><div className="flex gap-2"><input id="cola" className="campo" autoCapitalize="none" placeholder="Cole o link aqui" value={v} onChange={e => setV(e.target.value)} /><Button type="submit" variant="secondary">Abrir</Button></div></form>;
}
