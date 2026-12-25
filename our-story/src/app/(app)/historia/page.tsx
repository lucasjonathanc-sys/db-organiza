"use client";
import { Lock, Plus } from "lucide-react";
import { useState } from "react";
import { useDelete } from "@/components/entity";
import { Photo } from "@/components/files";
import { useForm, useToggle, useUploads, FormFields, type Field, type Values } from "@/components/form";
import { Button, cx, Empty, ErrorBox, Loading, Modal, PageHeader, Segmented, useToast } from "@/components/ui";
import { removeFiles, useCouple, useRows, useWrite } from "@/lib/data";
import { errorText, type Row } from "@/lib/db";
import { fmtLong, norm, today } from "@/lib/format";
import { label, MEMORY } from "@/lib/labels";
import { supabase } from "@/lib/supabase/browser";
type M = Row<"memories">;
function Editor({ m, onClose }: { m: M | null; onClose: () => void }) {
  const { me, couple } = useCouple(), mine = !m || m.created_by === me.user_id, w = useWrite(), ups = useUploads(), toast = useToast(), [busy, setBusy] = useState(false), priv = `privado/${me.user_id}`;
  const fields: Field[] = [{ name: "title", label: "Título", required: true, full: true }, { name: "kind", label: "Tipo", type: "select", options: MEMORY, required: true }, { name: "date", label: "Data", type: "date", required: true }, { name: "body", label: "Texto", type: "textarea" }, { name: "photo_paths", label: "Fotos", type: "images", folder: v => (v.visibility === "private" ? priv : "memories") }, ...(mine ? [{ name: "visibility", label: "Quem pode ver", type: "select", options: [["shared", "Nós dois"], ["private", "Só eu"]], required: true, full: true, hint: "Registros privados não aparecem para o seu par, nem no histórico" } as Field] : [])];
  const form = useForm(fields, (m as Values) ?? { kind: "moment", date: today(), visibility: "shared" });
  return <Modal title={m ? "Editar lembrança" : "Nova lembrança"} dirty={form.dirty} onClose={onClose}><form noValidate onSubmit={async e => {
    e.preventDefault(); const v = form.read(); if (!v) return; setBusy(true); let added: string[] = [];
    try {
      const r = await ups(fields, { visibility: m?.visibility, ...v }, "memories"); added = r.added; const vis = r.values.visibility as string, moved: [string, string][] = [];
      // fotos antigas mudam de pasta junto com a visibilidade: a pasta privada é protegida no servidor
      if (m && vis !== m.visibility) r.values.photo_paths = await Promise.all((r.values.photo_paths as string[]).map(async p => { if (added.includes(p)) return p; const to = `${couple.id}/${vis === "private" ? priv : "memories"}/${crypto.randomUUID()}.${p.split(".").pop()}`; const { error } = await supabase().storage.from("casal").move(p, to); if (error) throw error; moved.push([p, to]); return to; }));
      const ok = m ? await w.update("memories", m.id, r.values) : await w.insert("memories", r.values);
      if (!ok) { await removeFiles(added); for (const [a, b] of moved) await supabase().storage.from("casal").move(b, a); }
      else { if (m) void removeFiles(m.photo_paths.filter(p => !(r.values.photo_paths as string[]).includes(p) && !moved.some(x => x[0] === p))); onClose(); }
    } catch (x) { await removeFiles(added); toast(errorText(x), true); } setBusy(false);
  }}><FormFields form={form} /><div className="mt-6 flex justify-end gap-2"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" busy={busy}>Salvar</Button></div></form></Modal>;
}
export default function Page() {
  const q = useRows("memories"), { nameOf, couple } = useCouple(), edit = useToggle<M | "new">(), del = useDelete(), [kind, setKind] = useState(""), [text, setText] = useState(""), used = MEMORY.filter(([k]) => q.rows.some(m => m.kind === k)), list = q.rows.filter(m => (!kind || m.kind === kind) && (!text || norm(m.title + " " + m.body).includes(norm(text)))).sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
  return <><PageHeader title="Nossa História" sub="Os momentos que trouxeram vocês até aqui, e os que ainda vêm.">{q.rows.length > 0 && <Button icon={Plus} onClick={() => edit.set("new")}>Nova lembrança</Button>}</PageHeader>
    {q.error ? <ErrorBox error={q.error} /> : q.isPending ? <Loading /> : !q.rows.length ? <Empty title="Toda história tem uma primeira página" action={<Button icon={Plus} onClick={() => edit.set("new")}>Escrever a primeira</Button>}>{couple.engagement_date ? `Que tal começar pelo noivado, em ${fmtLong(couple.engagement_date)}?` : "Que tal começar pelo dia do noivado?"}</Empty> : <><div className="mb-7 flex flex-wrap gap-2"><Segmented label="Tipo" value={kind} onChange={setKind} options={[["", "Tudo"], ...used]} /><input type="search" aria-label="Pesquisar" placeholder="Pesquisar" className="campo w-auto! rounded-full! py-2" value={text} onChange={e => setText(e.target.value)} /></div>
      {!list.length ? <Empty title="Nada encontrado" /> : <ol className="relative ml-1.5 max-w-3xl border-l border-g3 pl-6 sm:pl-10">{list.map(m => <li key={m.id} className="relative mb-12"><span className="absolute -left-[1.86rem] top-2 size-3 rounded-full border-2 border-off bg-vinho sm:-left-[2.86rem]" /><p className="flex flex-wrap items-center gap-x-2 text-sm text-suave">{fmtLong(m.date)} · {label(MEMORY, m.kind)}{m.visibility === "private" && <span className="inline-flex items-center gap-1 text-vinho"><Lock className="size-3.5" />Só você vê</span>}</p><h2 className="text-4xl font-medium">{m.title}</h2>{m.body && <p className="mt-2 whitespace-pre-line [overflow-wrap:anywhere]">{m.body}</p>}{m.photo_paths.length > 0 && <div className={cx("mt-4 grid gap-2", m.photo_paths.length > 1 && "grid-cols-2")}>{m.photo_paths.map((p, i) => <Photo key={p} path={p} alt={`${m.title}, foto ${i + 1}`} className={cx("rounded-card", m.photo_paths.length > 1 ? "aspect-square" : "aspect-[3/2]")} />)}</div>}<p className="nao-imprimir -ml-3 mt-1 flex items-center"><Button small variant="ghost" onClick={() => edit.set(m)}>Editar</Button><Button small variant="ghost" onClick={() => del("memories", m, m.title, m.visibility === "private" ? "Esta ação não pode ser desfeita." : undefined)}>Excluir</Button><span className="ml-2 text-[13px] text-suave">por {nameOf(m.created_by)}</span></p></li>)}</ol>}</>}
    {edit.open && <Editor m={edit.open === "new" ? null : edit.open} onClose={edit.close} />}</>;
}
