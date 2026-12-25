"use client";
import { notifyManager, QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { useToast } from "@/components/ui";
import { errorText, type Row, type Table } from "./db";
import { saveFile } from "./export";
import { supabase } from "./supabase/browser";

// avisa a tela antes do próximo quadro: sem isso, uma caixa marcada pisca antes de ficar marcada
notifyManager.setScheduler(queueMicrotask);
export function QueryProvider({ children }: { children: ReactNode }) {
  const [qc] = useState(() => new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 1, refetchOnWindowFocus: "always" } } }));
  return <QueryClientProvider client={qc}>{children}</QueryClientProvider>;
}

// Os dados de um casal são pequenos: cada tabela é carregada inteira (em páginas de 1000)
// e filtrada no navegador. O RLS garante que só venham as linhas do casal.
async function fetchAll<T extends Table>(table: T): Promise<Row<T>[]> {
  const out: Row<T>[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await supabase().from(table as "guests").select("*").order("id").range(from, from + 999);
    if (error) throw error;
    out.push(...(data as unknown as Row<T>[]));
    if (data.length < 1000) return out;
  }
}
export function useRows<T extends Table>(table: T) {
  const q = useQuery({ queryKey: ["rows", table], queryFn: () => fetchAll(table) });
  return { ...q, rows: useMemo(() => (q.data ?? []) as Row<T>[], [q.data]) };
}
export type Rows<T extends Table> = ReturnType<typeof useRows<T>>;

export function useWrite() {
  const qc = useQueryClient(), toast = useToast();
  return useMemo(() => {
    // gatilhos do banco alteram tabelas vizinhas: tudo que está na tela é recarregado
    const refresh = () => qc.invalidateQueries({ queryKey: ["rows"] });
    const run = async <R,>(fn: () => PromiseLike<{ data: R; error: unknown }>, ok?: string): Promise<{ data: R } | null> => {
      try {
        const { data, error } = await fn();
        if (error) throw error;
        if (ok) toast(ok);
        await refresh();
        return { data };
      } catch (e) { toast(errorText(e), true); void refresh(); return null; }
    };
    // mostra a mudança na hora; se o banco recusar, a recarga acima desfaz
    const preview = (t: Table, id: string, v: object) => { void qc.cancelQueries({ queryKey: ["rows", t], exact: true }); qc.setQueryData<{ id: string }[]>(["rows", t], old => old?.map(r => (r.id === id ? { ...r, ...v } : r))); };
    const from = (t: Table) => supabase().from(t as "guests");
    return {
      run, refresh,
      setMine: (v: object, userId: string, ok = "Salvo") => run(() => supabase().from("couple_members").update(v as never).eq("user_id", userId).select() as never, ok),
      insert: <T extends Table>(t: T, v: object | object[], ok = "Salvo") => run<Row<T>[] | null>(() => from(t).insert(v as never).select() as never, ok),
      update: <T extends Table>(t: T, id: string, v: object, ok = "Salvo") => { preview(t, id, v); return run<Row<T> | null>(() => from(t).update(v as never).eq("id", id).select().single() as never, ok); },
      remove: (t: Table, ids: string | string[], ok = "Excluído") => run(() => from(t).delete().in("id", [ids].flat()).select("id") as never, ok),
    };
  }, [qc, toast]);
}

type Member = Row<"couple_members"> & { user: Row<"users"> };
type CoupleCtx = { couple: Row<"couples">; members: Member[]; me: Member; partner?: Member; wedding: Row<"wedding_profiles">; nameOf: (id: string | null | undefined) => string; reload: () => void };
const Couple = createContext<CoupleCtx>(null!);
export const useCouple = () => useContext(Couple);
export type CoupleData = { userId: string; couple: Row<"couples">; members: Member[]; wedding: Row<"wedding_profiles"> };

export function CoupleProvider({ initial, children }: { initial: CoupleData; children: ReactNode }) {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["rows", "couple"], initialData: initial, staleTime: 60_000,
    queryFn: async (): Promise<CoupleData> => {
      const sb = supabase();
      const [c, m, u, w] = await Promise.all([sb.from("couples").select("*").single(), sb.from("couple_members").select("*").order("joined_at"), sb.from("users").select("*"), sb.from("wedding_profiles").select("*").single()]);
      const e = c.error ?? m.error ?? u.error ?? w.error; if (e) throw e;
      return { userId: initial.userId, couple: c.data!, wedding: w.data!, members: m.data!.map(x => ({ ...x, user: u.data!.find(y => y.id === x.user_id)! })) };
    },
  });
  const reload = useCallback(() => { void qc.invalidateQueries({ queryKey: ["rows"] }); }, [qc]);

  // Tempo real: todo registro alterado gera uma linha no histórico; ao recebê-la, a tela se atualiza.
  const coupleId = initial.couple.id;
  useEffect(() => {
    const sb = supabase(); let timer: ReturnType<typeof setTimeout> | undefined, off = false, joined = false;
    const bump = () => { clearTimeout(timer); timer = setTimeout(reload, 250); };
    const ch = sb.channel(`casal:${coupleId}`);
    void sb.auth.getSession().then(({ data: s }) => {
      if (off) return;
      if (s.session) sb.realtime.setAuth(s.session.access_token);
      ch.on("postgres_changes", { event: "INSERT", schema: "public", table: "activity_logs", filter: `couple_id=eq.${coupleId}` }, bump)
        .subscribe(st => { if (st === "SUBSCRIBED") { if (joined) bump(); joined = true; document.documentElement.dataset.aoVivo = "1"; } else delete document.documentElement.dataset.aoVivo; });
    });
    return () => { off = true; clearTimeout(timer); void sb.removeChannel(ch); };
  }, [coupleId, reload]);

  const value = useMemo<CoupleCtx>(() => {
    const me = data.members.find(m => m.user_id === data.userId)!;
    const short = (m?: Member) => m?.user.name.trim().split(/\s+/)[0] || m?.user.email.split("@")[0] || "";
    return { ...data, me, partner: data.members.find(m => m.user_id !== data.userId), reload, nameOf: id => (id ? short(data.members.find(m => m.user_id === id)) || "Quem saiu do casal" : "Os dois") };
  }, [data, reload]);
  return <Couple.Provider value={value}>{children}</Couple.Provider>;
}
export const useMemberOptions = () => { const { members, nameOf } = useCouple(); return members.map(m => [m.user_id, nameOf(m.user_id)] as const); };

export function useFinance() {
  const contracts = useRows("vendor_contracts"), planned = useRows("planned_expenses"), bookings = useRows("honeymoon_bookings"), homeItems = useRows("home_items"),
    transactions = useRows("financial_transactions"), savings = useRows("savings_contributions"), installments = useRows("installments"), categories = useRows("budget_categories"), goals = useRows("financial_goals");
  const all = [contracts, planned, bookings, homeItems, transactions, savings, installments, categories, goals];
  const data = useMemo(() => ({ contracts: contracts.rows, planned: planned.rows, bookings: bookings.rows, homeItems: homeItems.rows, transactions: transactions.rows }), [contracts.rows, planned.rows, bookings.rows, homeItems.rows, transactions.rows]);
  return { data, savings: savings.rows, installments: installments.rows, categories: categories.rows, goals: goals.rows, isPending: all.some(q => q.isPending), error: all.find(q => q.error)?.error ?? null, refetch: () => all.forEach(q => void q.refetch()) };
}

// ── Arquivos ──
const uid = () => crypto.randomUUID();
async function shrink(f: File): Promise<Blob> {
  if (!/^image\/(jpeg|png|webp)$/.test(f.type) || f.size < 600_000) return f;
  try {
    const b = await createImageBitmap(f), k = Math.min(1, 2000 / Math.max(b.width, b.height)), c = document.createElement("canvas");
    c.width = Math.round(b.width * k); c.height = Math.round(b.height * k);
    c.getContext("2d")!.drawImage(b, 0, 0, c.width, c.height);
    const out = await new Promise<Blob | null>(r => c.toBlob(r, f.type === "image/png" ? "image/png" : "image/jpeg", 0.85));
    return out && out.size < f.size ? out : f;
  } catch { return f; }
}
export async function upload(coupleId: string, folder: string, f: File) {
  if (f.size > 25 * 1024 * 1024) throw new Error("O arquivo passa do limite de 25 MB.");
  const isImg = f.type.startsWith("image/"), body = isImg ? await shrink(f) : f;
  const ext = body.type === "image/jpeg" ? "jpg" : (f.name.match(/\.([a-z0-9]{1,8})$/i)?.[1] ?? "bin").toLowerCase();
  const path = `${coupleId}/${folder}/${uid()}.${ext}`;
  const { error } = await supabase().storage.from("casal").upload(path, body, { contentType: body.type || f.type || "application/octet-stream" });
  if (error) throw new Error(/mime/i.test(error.message) ? "Este tipo de arquivo não é aceito. Use imagem, PDF, Word, Excel, CSV ou texto." : errorText(error));
  return path;
}
export const removeFiles = async (paths: (string | null | undefined)[]) => { const p = paths.filter((x): x is string => !!x); if (p.length) await supabase().storage.from("casal").remove(p); };
export function useSigned(path: string | null | undefined) {
  return useQuery({
    queryKey: ["file", path], enabled: !!path, staleTime: 50 * 60_000, refetchOnWindowFocus: false,
    queryFn: async () => { const { data, error } = await supabase().storage.from("casal").createSignedUrl(path!, 3600); if (error) throw error; return data.signedUrl; },
  }).data;
}
export async function downloadFile(path: string, name: string) {
  const { data, error } = await supabase().storage.from("casal").download(path);
  if (error) throw error;
  await saveFile(data, data.type, name);
}
/** Anexa um arquivo a um registro já salvo; devolve false (e apaga o arquivo) se não der certo. */
export function useUploadsSafe() {
  const { couple } = useCouple(), w = useWrite();
  return async (f: File, link: object) => {
    try {
      const path = await upload(couple.id, "documents", f);
      if (await w.insert("documents", { title: f.name.replace(/\.[^.]+$/, "") || f.name, file_path: path, file_name: f.name, mime_type: f.type || null, file_size: f.size, ...link }, "")) return true;
      await removeFiles([path]);
    } catch { /* tratado por quem chamou */ }
    return false;
  };
}
