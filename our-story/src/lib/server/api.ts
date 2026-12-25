import "server-only";
import { NextResponse } from "next/server";
import { requireUser } from "../supabase/server";
import { ServiceError } from "./places";
type Ctx = Awaited<ReturnType<typeof requireUser>>;
/** Rota para usuários logados, com erros externos traduzidos em mensagem. */
export const authed = (fn: (req: Request, c: Ctx & { user: NonNullable<Ctx["user"]> }) => Promise<unknown>) => async (req: Request) => {
  const { sb, user } = await requireUser();
  if (!user) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
  try { const r = await fn(req, { sb, user }); return r instanceof Response ? r : NextResponse.json(r); }
  catch (e) {
    if (e instanceof ServiceError) return NextResponse.json({ error: e.message }, { status: 502 });
    console.error(e); return NextResponse.json({ error: "Algo deu errado. Tente de novo." }, { status: 500 });
  }
};
export const bad = (error: string) => NextResponse.json({ error }, { status: 400 });
export const siteUrl = (req: Request) => (process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin).replace(/\/$/, "");
