"use client";
import { createBrowserClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../database.types";
let client: ReturnType<typeof make> | undefined;
const make = () => createBrowserClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { detectSessionInUrl: false } });
/** Só para recuperar a senha: o link precisa valer em qualquer navegador, já que no iPhone
 *  ele abre no Safari, que não divide os cookies com o app da Tela de Início. */
export const mailClient = () => createClient<Database>(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { flowType: "implicit", persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: "correio" } });
/** Um só cliente por aba. detectSessionInUrl fica desligado porque /auth/confirmar trata todos os formatos de link. */
export const supabase = () => (client ??= make());
