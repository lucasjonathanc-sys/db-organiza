"use client";
import { ArrowDown, ArrowUp, Download, Pencil, Plus, Printer, Search, Trash2 } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { removeFiles, useRows, useWrite } from "@/lib/data";
import type { Row, Table } from "@/lib/db";
import { toCSV, toExcel } from "@/lib/export";
import { norm } from "@/lib/format";
import { EntityForm, useToggle, type Field, type Values } from "./form";
import { Button, cx, Empty, ErrorBox, IconButton, Loading, useConfirm } from "./ui";

export type Column<T> = { key: string; label: string; render?: (r: T) => ReactNode; value?: (r: T) => string | number | null; right?: boolean; hide?: boolean };
export type Filter<T> = { key: string; label: string; options: readonly (readonly [string, string])[]; match?: (r: T, v: string) => boolean };

/** Exclusão com confirmação, apagando também os arquivos do registro. */
export function useDelete() {
  const ask = useConfirm(), w = useWrite();
  return async (t: Table, r: Values, name: string, body = "Esta ação não pode ser desfeita. O histórico guarda uma cópia dos dados.") => {
    if (!(await ask({ title: `Excluir “${name}”?`, body, confirm: "Excluir" }))) return false;
    const ok = await w.remove(t, r.id as string);
    if (ok) void removeFiles([r.photo_path, r.file_path, ...((r.photo_paths as string[]) ?? [])] as string[]);
    return !!ok;
  };
}

export function EntityList<T extends Table>({ table, one, fields, columns, filters = [], defaults, prepare, where, initialSort, empty, exportName, actions, detail, wideName, toolbar, onNew, title, compact }: {
  table: T; one: string; fields: Field[]; columns: Column<Row<T>>[]; filters?: Filter<Row<T>>[]; defaults?: Values; prepare?: (v: Values) => Values | string | null;
  where?: (r: Row<T>) => boolean; initialSort?: string; empty: string; exportName?: string; actions?: (r: Row<T>) => ReactNode; detail?: (r: Row<T>) => ReactNode; wideName?: string;
  toolbar?: (visible: Row<T>[]) => ReactNode; onNew?: () => void; title?: string; compact?: boolean;
}) {
  const q = useRows(table), del = useDelete(), edit = useToggle<Row<T> | "new">();
  const [text, setText] = useState(""), [fv, setFv] = useState<Record<string, string>>({});
  const [sort, setSort] = useState(() => { const s = initialSort ?? columns[0].key; return { key: s.replace(/^-/, ""), desc: s.startsWith("-") }; });
  const val = (r: Row<T>, c: Column<Row<T>>) => (c.value ? c.value(r) : ((r as Values)[c.key] as string | number | null));
  const base = useMemo(() => (where ? q.rows.filter(where) : q.rows), [q.rows, where]);
  const c0 = columns.find(c => c.key === sort.key) ?? columns[0], n = norm(text);
  const rows = base.filter(r => (!n || columns.some(c => norm(String(val(r, c) ?? "")).includes(n)) || norm(String((r as Values).notes ?? "")).includes(n)) && filters.every(f => !fv[f.key] || (f.match ? f.match(r, fv[f.key]) : (r as Values)[f.key] === fv[f.key])))
    .sort((a, b) => { const x = val(a, c0), y = val(b, c0); if (x == null || x === "") return y == null || y === "" ? 0 : 1; if (y == null || y === "") return -1; return (typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "pt-BR", { numeric: true })) * (sort.desc ? -1 : 1); });
  const sheet = () => ({ title: exportName!, columns: columns.map(c => c.label), rows: rows.map(r => columns.map(c => val(r, c))) });
  const nameOf = (r: Row<T>) => String(val(r, columns.find(c => c.key === wideName) ?? columns[0]) ?? one);
  const show = (r: Row<T>, c: Column<Row<T>>) => (c.render ? c.render(r) : (val(r, c) ?? <span className="text-suave">—</span>));
  const add = onNew ?? (() => edit.set("new"));
  const filtering = !!text || Object.values(fv).some(Boolean);

  if (q.isPending) return <Loading />;
  if (q.error) return <ErrorBox error={q.error} retry={() => void q.refetch()} />;
  return (
    <div>
      <div className="nao-imprimir mb-4 flex flex-wrap items-center gap-2">
        {title && <h2 className="mr-auto text-[1.45rem] font-semibold">{title}</h2>}
        {!compact && base.length > 0 && <label className="relative min-w-48 flex-1 sm:max-w-xs"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-suave" /><input type="search" aria-label="Pesquisar" placeholder="Pesquisar" value={text} onChange={e => setText(e.target.value)} className="campo rounded-full! pl-10" /></label>}
        {!compact && base.length > 0 && filters.map(f => <select key={f.key} aria-label={f.label} value={fv[f.key] ?? ""} onChange={e => setFv(o => ({ ...o, [f.key]: e.target.value }))} className={cx("campo w-auto! max-w-44 rounded-full! py-2 sm:text-sm!", fv[f.key] && "border-vinho! text-vinho")}><option value="">{f.label}</option>{f.options.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>)}
        {!title && <span className="grow" />}
        {toolbar?.(rows)}
        {exportName && base.length > 0 && <><Button small variant="secondary" icon={Download} onClick={() => toCSV(sheet())}>CSV</Button><Button small variant="secondary" icon={Download} onClick={() => toExcel(exportName, [sheet()])}>Excel</Button><IconButton icon={Printer} label="Imprimir" onClick={() => window.print()} /></>}
        {(base.length > 0 || title) && <Button small icon={Plus} onClick={add}>{one}</Button>}
      </div>
      {!base.length ? <Empty title="Nada por aqui ainda" action={!title && <Button icon={Plus} onClick={add}>Adicionar {one.toLowerCase()}</Button>}>{empty}</Empty>
        : !rows.length ? <Empty title="Nenhum resultado" action={filtering && <Button variant="secondary" onClick={() => { setText(""); setFv({}); }}>Limpar filtros</Button>}>Tente outra pesquisa ou outros filtros.</Empty>
        : <>
          {/* tabela no desktop, fichas no celular */}
          <div className="cartao hidden overflow-x-auto md:block print:block">
            <table className="w-full text-left text-[15px]">
              <thead><tr className="border-b border-fio text-[13px] text-suave">{columns.map(c => <th key={c.key} scope="col" aria-sort={sort.key === c.key ? (sort.desc ? "descending" : "ascending") : undefined} className={cx("px-4 py-2 font-medium", c.right && "text-right", c.hide && "hidden xl:table-cell")}><button type="button" className="inline-flex items-center gap-1 py-1 hover:text-vinho" onClick={() => setSort(s => ({ key: c.key, desc: s.key === c.key && !s.desc }))}>{c.label}{sort.key === c.key && (sort.desc ? <ArrowDown className="size-3" /> : <ArrowUp className="size-3" />)}</button></th>)}<th className="nao-imprimir w-0"><span className="sr-only">Ações</span></th></tr></thead>
              <tbody>{rows.map(r => <tr key={(r as Values).id as string} className="border-b border-fio/60 last:border-0 hover:bg-off">{columns.map((c, i) => <td key={c.key} className={cx("px-4 py-3 align-middle", c.right && "num whitespace-nowrap text-right", c.hide && "hidden xl:table-cell", i === 0 && "font-medium")}>{show(r, c)}</td>)}<td className="nao-imprimir px-2"><div className="flex items-center justify-end">{actions?.(r)}<IconButton icon={Pencil} label={`Editar ${nameOf(r)}`} onClick={() => edit.set(r)} /><IconButton icon={Trash2} label={`Excluir ${nameOf(r)}`} onClick={() => del(table, r as Values, nameOf(r))} /></div></td></tr>)}</tbody>
            </table>
          </div>
          <ul className="space-y-3 md:hidden print:hidden">{rows.map(r => <li key={(r as Values).id as string} className="cartao p-4">
            <div className="flex items-start justify-between gap-2"><div className="min-w-0 pt-1.5 font-medium [overflow-wrap:anywhere]">{show(r, columns[0])}</div><div className="flex shrink-0">{actions?.(r)}<IconButton icon={Pencil} label={`Editar ${nameOf(r)}`} onClick={() => edit.set(r)} /><IconButton icon={Trash2} label={`Excluir ${nameOf(r)}`} onClick={() => del(table, r as Values, nameOf(r))} /></div></div>
            <dl className="mt-2 grid grid-cols-2 gap-x-4 gap-y-2 text-sm">{columns.slice(1).filter(c => { const v = val(r, c); return v != null && v !== ""; }).map(c => <div key={c.key} className="min-w-0"><dt className="text-[13px] text-suave">{c.label}</dt><dd className="num [overflow-wrap:anywhere]">{show(r, c)}</dd></div>)}</dl>
          </li>)}</ul>
          {!compact && <p className="mt-3 text-[13px] text-suave">{rows.length} de {base.length}</p>}
        </>}
      {edit.open && (() => { const row = edit.open === "new" ? null : (q.rows.find(r => (r as Values).id === (edit.open as Values).id) ?? edit.open as Row<T>); return <EntityForm table={table} fields={fields} title={row ? `Editar ${one.toLowerCase()}` : one} row={row} defaults={defaults} prepare={prepare} onClose={edit.close}>{row && detail?.(row)}</EntityForm>; })()}
    </div>
  );
}
