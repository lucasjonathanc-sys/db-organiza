"use client";
import { Download, Eye, FileText, Paperclip, Trash2 } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { downloadFile, removeFiles, upload, useCouple, useRows, useSigned, useWrite } from "@/lib/data";
import { errorText, type Row } from "@/lib/db";
import { DOC, label, type Opt } from "@/lib/labels";
import { useDelete } from "./entity";
import { btn, cx, IconButton, Loading, Modal, useToast } from "./ui";

export type DocLink = "vendor_id" | "contract_id" | "quote_id" | "transaction_id" | "task_id" | "booking_id" | "home_item_id" | "category_id";
export const fileSize = (n: number | null) => (n == null ? "" : n < 1048576 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1048576).toFixed(1).replace(".", ",")} MB`);

export function Photo({ path, url, alt = "", className }: { path?: string | null; url?: string | null; alt?: string; className?: string }) {
  const signed = useSigned(path), src = signed ?? (path ? undefined : url);
  return <span className={cx("relative block overflow-hidden bg-bege-claro", className)}>{src && <Image unoptimized fill src={src} alt={alt} className="object-cover" />}</span>;
}
/** Visualização dentro do app: abrir em nova janela tiraria a pessoa do app instalado no iPhone. */
function Viewer({ d, onClose }: { d: Row<"documents">; onClose: () => void }) {
  const url = useSigned(d.file_path);
  return <Modal wide title={d.title} onClose={onClose}>{!url ? <Loading rows={2} /> : d.mime_type?.startsWith("image/") ? <Image unoptimized src={url} alt={d.title} width={1200} height={1200} className="h-auto w-full rounded-md" />
    : <>{d.mime_type === "application/pdf" && <iframe src={url} title={d.title} className="hidden h-[65dvh] w-full rounded-md border border-fio sm:block" />}<p className="mt-4 text-center"><a className={btn()} href={url} target="_blank" rel="noopener noreferrer">Abrir {d.file_name ?? "arquivo"}</a></p></>}</Modal>;
}
export function DocRow({ d, sub }: { d: Row<"documents">; sub?: string }) {
  const del = useDelete(), toast = useToast(), [view, setView] = useState(false);
  return <li className="flex items-center gap-3 py-2"><FileText className="size-5 shrink-0 text-g3" strokeWidth={1.5} /><div className="min-w-0 flex-1"><p className="truncate font-medium">{d.title}</p><p className="truncate text-[13px] text-suave">{sub ?? [label(DOC, d.kind), fileSize(d.file_size)].filter(Boolean).join(" · ")}</p></div>
    <div className="flex shrink-0"><IconButton icon={Eye} label={`Ver ${d.title}`} onClick={() => setView(true)} /><IconButton icon={Download} label={`Baixar ${d.title}`} onClick={() => downloadFile(d.file_path, d.file_name ?? d.title).catch(e => toast(errorText(e), true))} /><IconButton icon={Trash2} label={`Excluir ${d.title}`} onClick={() => del("documents", d, d.title)} /></div>{view && <Viewer d={d} onClose={() => setView(false)} />}</li>;
}
/** Anexos de qualquer registro. São documentos comuns: também aparecem no módulo Documentos. */
export function Attachments({ link, id, kind = "other", kinds, extra }: { link: DocLink; id: string; kind?: string; kinds?: Opt[]; extra?: Partial<Row<"documents">> }) {
  const { rows } = useRows("documents"), { couple } = useCouple(), w = useWrite(), toast = useToast(), [busy, setBusy] = useState(false), [k, setK] = useState(kind);
  const mine = rows.filter(d => d[link] === id);
  const add = async (fs: File[]) => {
    setBusy(true);
    for (const f of fs) try {
      const path = await upload(couple.id, "documents", f);
      if (!(await w.insert("documents", { ...extra, title: f.name.replace(/\.[^.]+$/, "") || f.name, kind: k, file_path: path, file_name: f.name, mime_type: f.type || null, file_size: f.size, [link]: id }, "Arquivo anexado"))) await removeFiles([path]);
    } catch (e) { toast(errorText(e), true); }
    setBusy(false);
  };
  return (
    <section className="mt-6"><h3 className="text-xl font-semibold">Anexos</h3>
      <ul className="divide-y divide-fio">{mine.map(d => <DocRow key={d.id} d={d} />)}</ul>
      <div className="mt-2 flex flex-wrap gap-2">{kinds && <select aria-label="Tipo do anexo" className="campo w-auto! py-2" value={k} onChange={e => setK(e.target.value)}>{kinds.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>}
        <label className="inline-flex min-h-11 items-center gap-2 rounded-full border border-fio bg-branco px-5 font-medium hover:border-vinho hover:text-vinho has-focus-visible:outline-2 has-focus-visible:outline-vinho"><Paperclip className="size-4" />{busy ? "Enviando…" : "Anexar arquivo"}<input type="file" multiple disabled={busy} className="sr-only" onChange={e => { const fs = [...(e.target.files ?? [])]; e.target.value = ""; void add(fs); }} /></label></div>
    </section>
  );
}
