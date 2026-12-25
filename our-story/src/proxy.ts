import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC = ["/entrar", "/cadastro", "/recuperar", "/auth", "/convite", "/compartilhar", "/lista", "/api/lista", "/api/cron"];

// Renova a sessão e barra páginas internas para quem não entrou. O isolamento dos dados é do banco (RLS).
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  const sb = createServerClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, {
    cookies: {
      getAll: () => req.cookies.getAll(),
      setAll: list => {
        list.forEach(c => req.cookies.set(c.name, c.value));
        res = NextResponse.next({ request: req });
        list.forEach(c => res.cookies.set(c.name, c.value, c.options));
      },
    },
  });
  const { data } = await sb.auth.getClaims();
  const path = req.nextUrl.pathname;
  const go = (to: string) => {
    const r = NextResponse.redirect(new URL(to, req.url));
    res.cookies.getAll().forEach(c => r.cookies.set(c));
    return r;
  };
  if (!data?.claims && !PUBLIC.some(p => path === p || path.startsWith(p + "/"))) {
    if (path.startsWith("/api/")) return NextResponse.json({ error: "Entre na sua conta." }, { status: 401 });
    return go(path === "/" ? "/entrar" : `/entrar?voltar=${encodeURIComponent(path + req.nextUrl.search)}`);
  }
  if (data?.claims && (path === "/" || path === "/entrar" || path === "/cadastro")) return go("/painel");
  return res;
}
export const config = { matcher: ["/((?!_next/static|_next/image|icon|apple-icon|manifest.webmanifest|robots.txt|sw.js|offline.html|no.webp).*)"] };
