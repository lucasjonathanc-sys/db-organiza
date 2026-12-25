import "server-only";
import { redirect } from "next/navigation";
import type { CoupleData } from "./data";
import { requireUser } from "./supabase/server";
export async function loadCouple(): Promise<CoupleData | null> {
  const { sb, user } = await requireUser(); if (!user) redirect("/entrar");
  const [c, m, u, w] = await Promise.all([sb.from("couples").select("*").maybeSingle(), sb.from("couple_members").select("*").order("joined_at"), sb.from("users").select("*"), sb.from("wedding_profiles").select("*").maybeSingle()]);
  const e = c.error ?? m.error ?? u.error ?? w.error; if (e) throw new Error(e.message);
  if (!c.data || !w.data) return null;
  return { userId: user.id, couple: c.data, wedding: w.data, members: m.data!.map(x => ({ ...x, user: u.data!.find(y => y.id === x.user_id)! })) };
}
