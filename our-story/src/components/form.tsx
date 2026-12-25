"use client";
import { ImagePlus, X } from "lucide-react";
import Image from "next/image";
import { useEffect, useId, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { removeFiles, upload, useCouple, useMemberOptions, useRows, useSigned, useWrite } from "@/lib/data";
import { errorText, type Row, type Table } from "@/lib/db";
import { moneyInput, parseMoney } from "@/lib/format";
import { Button, cx, Modal, useToast } from "./ui";

export type Values = Record<string, unknown>;
export type Field = {
  name: string; label: string;
  type?: "text" | "textarea" | "money" | "int" | "decimal" | "date" | "time" | "select" | "member" | "bool" | "image" | "images" | "url" | "email" | "tel" | "category" | "ref" | "colors";
  options?: readonly (readonly [string, string])[]; suggestions?: readonly string[];
  /** category: projeto fixo; sem ele, usa o campo "project" do formulário */
  project?: string; table?: Table; refLabel?: string; exclude?: (r: Values, v: Values) => boolean;
  required?: boolean; full?: boolean; hint?: string; min?: number; max?: number; placeholder?: string; empty?: string;
  show?: (v: Values) => boolean; folder?: (v: Values) => string;
};
type FV = string | boolean | File | (string | File)[] | null;
type FormState = Record<string, FV>;

const toForm = (f: Field, v: unknown): FV => {
  if (f.type === "bool") return !!v;
  if (f.type === "images" || f.type === "colors") return (v as string[]) ?? [];
  if (f.type === "image") return (v as string) ?? null;
  if (v == null) return "";
  if (f.type === "money") return moneyInput(v as number);
  if (f.type === "decimal") return String(v).replace(".", ",");
  if (f.type === "time") return String(v).slice(0, 5);
  return String(v);
};
export function fromForm(f: Field, v: FV): { value?: unknown; error?: string } {
  if (f.type === "bool" || f.type === "images" || f.type === "colors" || f.type === "image") return f.required && !v ? { error: "Escolha uma imagem" } : { value: v };
  const s = String(v ?? "").trim();
  if (!s) return f.required ? { error: "Preencha este campo" } : { value: null };
  switch (f.type) {
    case "money": { const n = parseMoney(s); return n == null || n < 0 || n > 999_999_999 ? { error: "Valor inválido. Ex.: 1.500,00" } : n < (f.min ?? 0) ? { error: "Informe um valor maior que zero" } : { value: n }; }
    case "int": case "decimal": { const n = Number(s.replace(",", ".")); return !Number.isFinite(n) || (f.type === "int" && !Number.isInteger(n)) ? { error: "Número inválido" } : n < (f.min ?? 0) || n > (f.max ?? 1e9) ? { error: `Use de ${f.min ?? 0} a ${f.max ?? "…"}` } : { value: n }; }
    case "email": return /^\S+@\S+\.\S+$/.test(s) ? { value: s } : { error: "E-mail inválido" };
    default: return { value: s };
  }
}

export function useForm(fields: Field[], initial: Values) {
  const [start] = useState(() => Object.fromEntries(fields.map(f => [f.name, toForm(f, initial[f.name])])) as FormState);
  const [v, setV] = useState<FormState>(start);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const live = v as Values;
  const visible = fields.filter(f => !f.show || f.show(live));
  const read = () => {
    const out: Values = {}, err: Record<string, string> = {};
    for (const f of visible) { const r = fromForm(f, v[f.name]); if (r.error) err[f.name] = r.error; else out[f.name] = r.value; }
    setErrors(err);
    const first = visible.find(f => err[f.name]);
    if (first) { requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-campo="${first.name}"] :is(input,select,textarea,button)`)?.focus()); return null; }
    return out;
  };
  return { v, visible, errors, read, dirty: JSON.stringify(start) !== JSON.stringify(v) || Object.values(v).some(x => x instanceof File || (Array.isArray(x) && x.some(y => y instanceof File))), changed: (n: string) => v[n] !== start[n],
    set: (n: string, x: FV) => { setV(o => ({ ...o, [n]: x })); setErrors(({ [n]: _, ...e }) => e); } };
}

function Thumb({ src, onRemove }: { src: string | File; onRemove: () => void }) {
  const signed = useSigned(typeof src === "string" ? src : null);
  const [local, setLocal] = useState<string>();
  useEffect(() => { if (src instanceof File) { const u = URL.createObjectURL(src); setLocal(u); return () => URL.revokeObjectURL(u); } }, [src]);
  const url = local ?? signed;
  return <span className="relative block size-24 overflow-hidden rounded-xl bg-bege-claro">{url && <Image unoptimized fill src={url} alt="" className="object-cover" />}<button type="button" onClick={onRemove} aria-label="Remover imagem" className="absolute right-1 top-1 flex size-7 items-center justify-center rounded-full bg-marrom/80 text-branco"><X className="size-4" /></button></span>;
}
function Images({ value, onChange, many, id }: { value: FV; onChange: (v: FV) => void; many: boolean; id: string }) {
  const list = (many ? value : value ? [value] : []) as (string | File)[];
  return (
    <div className="flex flex-wrap gap-2">
      {list.map((s, i) => <Thumb key={typeof s === "string" ? s : s.name + i} src={s} onRemove={() => onChange(many ? list.filter((_, j) => j !== i) : null)} />)}
      {(many || !list.length) && <label className="flex size-24 flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-g3 text-center text-[13px] text-suave hover:border-vinho hover:text-vinho has-focus-visible:outline-2 has-focus-visible:outline-vinho"><ImagePlus className="size-5" />Adicionar<input id={id} type="file" accept="image/*" multiple={many} className="sr-only" onChange={e => { const fs = [...(e.target.files ?? [])]; e.target.value = ""; if (fs.length) onChange(many ? [...list, ...fs] : fs[0]); }} /></label>}
    </div>
  );
}

function RefSelect({ f, v, all, onChange, ...p }: { f: Field; v: string; all: Values; onChange: (s: string) => void; id: string; invalid: boolean }) {
  const { rows } = useRows(f.type === "category" ? "budget_categories" : f.table!);
  const opts = (rows as unknown as Values[]).filter(r => (f.type === "category" ? r.project === (f.project ?? all.project) : !f.exclude?.(r, all)));
  const key = f.refLabel ?? "name";
  opts.sort((a, b) => (f.type === "category" ? Number(a.sort) - Number(b.sort) : 0) || String(a[key]).localeCompare(String(b[key]), "pt-BR"));
  return <select id={p.id} className="campo" aria-invalid={p.invalid} value={opts.some(o => o.id === v) ? v : ""} onChange={e => onChange(e.target.value)}><option value="">{f.empty ?? (f.required ? "Escolha…" : "Nenhum")}</option>{opts.map(o => <option key={String(o.id)} value={String(o.id)}>{String(o[key])}</option>)}</select>;
}

export function FieldInput({ f, value, all, error, onChange }: { f: Field; value: FV; all: Values; error?: string; onChange: (v: FV) => void }) {
  const id = useId(), members = useMemberOptions(), t = f.type ?? "text", s = typeof value === "string" ? value : "";
  const common = { id, "aria-invalid": !!error, "aria-describedby": error || f.hint ? id + "d" : undefined, className: "campo", value: s, placeholder: f.placeholder };
  const on = (e: { target: { value: string } }) => onChange(e.target.value);
  let el: ReactNode;
  if (t === "bool") return <label data-campo={f.name} className={cx("flex min-h-11 items-center gap-3", f.full && "sm:col-span-2")}><input type="checkbox" checked={!!value} onChange={e => onChange(e.target.checked)} className="size-5 shrink-0 accent-vinho" /><span>{f.label}{f.hint && <span className="block text-[13px] leading-snug text-suave">{f.hint}</span>}</span></label>;
  if (t === "textarea") el = <textarea {...common} rows={3} onChange={on} />;
  else if (t === "select" || t === "member") el = <select {...common} onChange={on}>{(!f.required || !s) && <option value="">{t === "member" ? f.empty ?? "Os dois" : f.required ? "Escolha…" : f.empty ?? "Não definido"}</option>}{(t === "member" ? members : f.options!).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
  else if (t === "category" || t === "ref") el = <RefSelect f={f} v={s} all={all} id={id} invalid={!!error} onChange={onChange} />;
  else if (t === "image" || t === "images") el = <Images id={id} many={t === "images"} value={value} onChange={onChange} />;
  else if (t === "colors") { const cs = value as string[]; el = <div className="flex flex-wrap items-center gap-2">{cs.map((c, i) => <span key={i} className="relative"><input type="color" aria-label={`Cor ${i + 1}`} value={c} onChange={e => onChange(cs.map((x, j) => (j === i ? e.target.value : x)))} className="size-12 cursor-pointer rounded-full border border-fio bg-branco p-1" /><button type="button" aria-label={`Remover cor ${i + 1}`} onClick={() => onChange(cs.filter((_, j) => j !== i))} className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-marrom text-branco"><X className="size-3" /></button></span>)}{cs.length < 8 && <Button small variant="secondary" onClick={() => onChange([...cs, "#E8D8C3"])}>Adicionar cor</Button>}</div>; }
  else {
    const input = <input {...common} type={t === "date" || t === "time" || t === "email" || t === "tel" ? t : "text"} inputMode={t === "money" || t === "decimal" ? "decimal" : t === "int" ? "numeric" : t === "url" ? "url" : undefined}
      autoCapitalize={t === "url" || t === "email" ? "none" : undefined} list={f.suggestions ? id + "l" : undefined} className={cx("campo num", t === "money" && "pl-10")} onChange={on} />;
    el = <span className="relative block">{t === "money" && <span aria-hidden className="absolute left-3.5 top-1/2 -translate-y-1/2 text-suave">R$</span>}{input}{f.suggestions && <datalist id={id + "l"}>{f.suggestions.map(x => <option key={x} value={x} />)}</datalist>}</span>;
  }
  return (
    <div data-campo={f.name} className={cx("min-w-0", (f.full || t === "textarea" || t === "images" || t === "colors") && "sm:col-span-2")}>
      <label htmlFor={id} className="mb-1 block text-sm font-medium">{f.label}{f.required && <span className="text-vinho" aria-hidden> *</span>}</label>
      {el}
      {(error || f.hint) && <p id={id + "d"} className={cx("mt-1 text-[13px] leading-snug", error ? "text-erro" : "text-suave")}>{error ?? f.hint}</p>}
    </div>
  );
}

/** Envia arquivos escolhidos e devolve os valores prontos para o banco. */
export function useUploads() {
  const { couple } = useCouple();
  return async (fields: Field[], v: Values, folder: string) => {
    const added: string[] = [], out = { ...v };
    try {
      for (const f of fields) {
        const x = out[f.name], dir = f.folder?.(v) ?? folder;
        const up = async (y: unknown) => { if (!(y instanceof File)) return y; const p = await upload(couple.id, dir, y); added.push(p); return p; };
        if (f.type === "image") out[f.name] = await up(x);
        if (f.type === "images") { const l = []; for (const y of x as unknown[]) l.push(await up(y)); out[f.name] = l; }
      }
    } catch (e) { await removeFiles(added); throw e; }
    return { values: out, added };
  };
}

export function FormFields({ form }: { form: ReturnType<typeof useForm> }) {
  return <div className="grid gap-x-4 gap-y-4 sm:grid-cols-2">{form.visible.map(f => <FieldInput key={f.name} f={f} value={form.v[f.name]} all={form.v as Values} error={form.errors[f.name]} onChange={x => form.set(f.name, x)} />)}</div>;
}

export function EntityForm<T extends Table>({ table, fields, title, row, defaults, prepare, onClose, onSaved, children, submitLabel }: {
  table: T; fields: Field[]; title: string; row?: Row<T> | null; defaults?: Values; prepare?: (v: Values) => Values | string | null;
  onClose: () => void; onSaved?: (r: Row<T>) => void; children?: ReactNode; submitLabel?: string;
}) {
  const form = useForm(fields, (row as Values) ?? defaults ?? {}), w = useWrite(), ups = useUploads(), toast = useToast(), [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    let v = form.read(); if (!v) return;
    if (prepare) { const p = prepare(v); if (typeof p === "string") return toast(p, true); if (p) v = p; }
    setBusy(true);
    try {
      const { values, added } = await ups(fields, v, table);
      // só o que mudou: assim os dois podem editar campos diferentes do mesmo registro
      const old = row as Values | null | undefined;
      const patch = old ? Object.fromEntries(Object.entries(values).filter(([k, x]) => JSON.stringify(x) !== JSON.stringify(typeof old[k] === "string" && /^\d\d:\d\d:\d\d$/.test(old[k] as string) ? (old[k] as string).slice(0, 5) : old[k]))) : { ...defaults, ...values };
      if (old && !Object.keys(patch).length) return onClose();
      const r = old ? await w.update(table, old.id as string, patch) : await w.insert(table, patch);
      if (!r) { await removeFiles(added); return; }
      if (old) { // apaga do armazenamento as imagens que saíram do registro
        const gone = fields.filter(f => f.type === "image" || f.type === "images").flatMap(f => [old[f.name] ?? []].flat().filter(p => ![values[f.name] ?? []].flat().includes(p as never))) as string[];
        void removeFiles(gone);
      }
      onSaved?.((Array.isArray(r.data) ? r.data[0] : r.data) as Row<T>);
      onClose();
    } catch (err) { toast(errorText(err), true); } finally { setBusy(false); }
  };
  const meta = row as Values | undefined, { nameOf } = useCouple();
  return (
    <Modal title={title} onClose={onClose} dirty={form.dirty} wide={fields.length > 8}>
      <form onSubmit={submit} noValidate>
        <FormFields form={form} />
        <div className="sticky -bottom-5 -mx-5 mt-6 flex items-center justify-end gap-2 border-t border-fio bg-off px-5 py-3"><Button variant="secondary" onClick={onClose}>Cancelar</Button><Button type="submit" busy={busy}>{submitLabel ?? "Salvar"}</Button></div>
      </form>
      {children}
      {meta?.created_at != null && <p className="mt-6 text-[13px] text-suave">Criado por {nameOf(meta.created_by as string)} em {new Date(meta.created_at as string).toLocaleDateString("pt-BR")}{meta.updated_by && meta.updated_at !== meta.created_at ? `, editado por ${nameOf(meta.updated_by as string)} em ${new Date(meta.updated_at as string).toLocaleDateString("pt-BR")}` : ""}.</p>}
    </Modal>
  );
}

export function useToggle<T>() { const [open, setOpen] = useState<T | null>(null); return useMemo(() => ({ open, set: setOpen, close: () => setOpen(null) }), [open]); }
