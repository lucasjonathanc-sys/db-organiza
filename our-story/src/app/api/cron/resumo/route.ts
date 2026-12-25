import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { fmtDate } from "@/lib/format";
import { wants, type Prefs } from "@/lib/notify";
import { siteUrl } from "@/lib/server/api";
import { freshPrices, saveFresh } from "@/lib/server/stores";
import { adminClient } from "@/lib/supabase/server";
const esc = (s: string) => s.replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);
export const maxDuration = 120;
// Rotina diária (vercel.json): consulta os preços dos presentes, atualiza os avisos e envia o resumo a quem pediu.
export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET, got = Buffer.from(req.headers.get("authorization") ?? ""), want = Buffer.from(`Bearer ${secret}`);
  if (!secret || got.length !== want.length || !timingSafeEqual(got, want)) return NextResponse.json({ error: "Não autorizado" }, { status: 401 });
  const sb = adminClient(); if (!sb) return NextResponse.json({ error: "SUPABASE_SECRET_KEY não configurada" }, { status: 503 });
  const { data: offers } = await sb.from("gift_offers").select("id, source, external_id, title").neq("source", "manual").order("checked_at").limit(300);
  const precos = await saveFresh(sb, await freshPrices(offers ?? [], 10));
  const r = await sb.rpc("refresh_all_notifications"); if (r.error) return NextResponse.json({ error: r.error.message }, { status: 500 });
  const key = process.env.RESEND_API_KEY, from = process.env.RESUMO_REMETENTE;
  if (!key || !from) return NextResponse.json({ avisos: "atualizados", precos, emails: 0, motivo: "RESEND_API_KEY ou RESUMO_REMETENTE não configurados" });
  const now = new Date(), weekday = now.toLocaleDateString("en-US", { timeZone: "America/Sao_Paulo", weekday: "short" }), day = now.toLocaleDateString("en-CA", { timeZone: "America/Sao_Paulo" });
  const { data: people, error } = await sb.from("couple_members").select("couple_id, user_id, notification_prefs, users(email, name)");
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  let sent = 0, failed = 0;
  for (const p of people) {
    const prefs = p.notification_prefs as Prefs;
    if (!p.users || !(prefs.email === "daily" || (prefs.email === "weekly" && weekday === "Mon"))) continue;
    const { data: list } = await sb.from("notifications").select("*").eq("couple_id", p.couple_id).order("due_on");
    const mine = (list ?? []).filter(n => wants(prefs, n, day) && !n.read_by.includes(p.user_id)); if (!mine.length) continue;
    const html = `<div style="font-family:sans-serif;color:#49372F;background:#F7F2EA;padding:32px"><h1 style="font-family:Georgia,serif;color:#722F42;font-weight:normal">Nossos próximos passos</h1><ul>${mine.map(n => `<li style="margin:8px 0">${esc(n.title)}${n.due_on ? ` <span style="color:#75625A">(${fmtDate(n.due_on)})</span>` : ""}</li>`).join("")}</ul><p><a style="color:#722F42" href="${siteUrl(req)}/notificacoes">Abrir o Our Story 2028</a></p></div>`;
    const x = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to: p.users.email, subject: `Our Story 2028: ${mine.length} ${mine.length === 1 ? "aviso" : "avisos"}`, html }) }).catch(() => null);
    if (x?.ok) sent++; else failed++;
  }
  return NextResponse.json({ avisos: "atualizados", precos, emails: sent, falhas: failed });
}
