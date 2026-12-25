"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AuthShell } from "@/components/auth";
import { safePath } from "@/components/auth-forms";
import { btn, Loading } from "@/components/ui";
import { errorText } from "@/lib/db";
import { supabase } from "@/lib/supabase/browser";
// Recebe todos os formatos de link do Supabase: ?code (PKCE), #access_token e ?token_hash.
export default function Page() {
  const [error, setError] = useState(""), ran = useRef(false);
  useEffect(() => {
    if (ran.current) return; ran.current = true;
    void (async () => {
      const q = new URLSearchParams(location.search), h = new URLSearchParams(location.hash.slice(1)), a = supabase().auth, to = safePath(q.get("ir"));
      history.replaceState(null, "", location.pathname);
      try {
        const code = h.get("error_code") ?? q.get("error_code"); if (code) throw { code, message: h.get("error_description") ?? q.get("error_description") };
        let r: { error: unknown };
        if (h.get("access_token")) r = await a.setSession({ access_token: h.get("access_token")!, refresh_token: h.get("refresh_token")! });
        else if (q.get("token_hash")) r = await a.verifyOtp({ token_hash: q.get("token_hash")!, type: (q.get("type") ?? "email") as "email" });
        else if (q.get("code")) { r = await a.exchangeCodeForSession(q.get("code")!); if (r.error) throw new Error("Seu e-mail foi confirmado, mas o link foi aberto em outro navegador. Entre com seu e-mail e senha."); }
        else throw new Error("Este link está incompleto. Peça um novo.");
        if (r.error) throw r.error;
        location.replace(to);
      } catch (e) { setError(errorText(e)); }
    })();
  }, []);
  return <AuthShell title={error ? "Não deu certo" : "Só um instante"} sub={error || "Estamos confirmando seu acesso."}>{error ? <Link href="/entrar" className={btn()}>Ir para o login</Link> : <Loading rows={1} />}</AuthShell>;
}
