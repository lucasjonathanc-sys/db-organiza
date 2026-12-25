import "server-only";
import { createServerClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import type { Database } from "../database.types";

export async function serverClient() {
  const jar = await cookies();
  return createServerClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll: list => { try { list.forEach(c => jar.set(c.name, c.value, c.options)); } catch { /* em Server Components quem renova é o proxy */ } },
    },
  });
}
/** Ignora RLS: só para convite por e-mail e rotina diária, nunca exposto ao navegador. */
export function adminClient() {
  const key = process.env.SUPABASE_SECRET_KEY;
  return key ? createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, key, { auth: { persistSession: false, autoRefreshToken: false } }) : null;
}
/** Usuário logado, validado no servidor; as rotas de API devolvem 401 sem ele. */
export async function requireUser() {
  const sb = await serverClient();
  const { data } = await sb.auth.getUser();
  return { sb, user: data.user };
}
