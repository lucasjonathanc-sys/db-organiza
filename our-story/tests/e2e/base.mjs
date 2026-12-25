import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
let pw; try { pw = require("playwright"); } catch { pw = createRequire("/opt/node22/lib/node_modules/")("playwright"); }
export const URL_ = process.env.APP_URL ?? "http://127.0.0.1:3000", SHOTS = process.env.SHOTS;
export const iPhone = pw.devices["iPhone 15"];
export async function start(name) {
  const b = await pw.chromium.launch(), id = Date.now().toString(36) + name, errors = [];
  let n = 0; const ok = (c, m) => { if (!c) throw new Error("FALHOU: " + m); n++; };
  const person = async (opt = {}) => {
    const ctx = await b.newContext({ locale: "pt-BR", timezoneId: "America/Sao_Paulo", ...opt }), p = await ctx.newPage(); p.setDefaultTimeout(8000);
    p.on("pageerror", e => errors.push(e.message)); p.on("console", m => { if (m.type() === "error" && !/status of (400|409|415)|tile\.openstreetmap|ERR_(CONNECTION|TUNNEL|CERT|NAME|PROXY|ABORTED|FAILED|BLOCKED)|favicon/.test(m.text() + m.location().url)) errors.push(m.text() + " " + m.location().url); });
    return p;
  };
  const go = (p, path) => p.goto(URL_ + path, { waitUntil: "load" });
  const field = (p, l) => p.getByRole("dialog").last().getByLabel(l, { exact: false }).first();
  const save = async (p, l = "Salvar") => { const d = p.getByRole("dialog").last(), h = await p.locator("dialog[open]").count(); await d.getByRole("button", { name: l, exact: true }).click(); await p.waitForFunction(k => document.querySelectorAll("dialog[open]").length < k, h); };
  const signup = async (p, nome) => { await go(p, "/cadastro"); await p.getByLabel("Seu nome").fill(nome); await p.getByLabel("E-mail").fill(`${nome.toLowerCase()}-${id}@teste.dev`); await p.getByLabel("Senha").fill("senha-forte-123"); await p.getByRole("button", { name: "Criar conta" }).click(); await p.waitForURL(u => !u.pathname.startsWith("/cadastro")); };
  const names = async (p, par, role = "Sou a noiva") => { await p.getByRole("button", { name: "Começar", exact: true }).click(); await p.getByRole("button", { name: role }).click(); await p.getByLabel(role === "Sou a noiva" ? "Nome do noivo" : "Nome da noiva").fill(par); await p.getByRole("button", { name: "Continuar" }).click(); await p.getByRole("group", { name: "Ano do casamento" }).waitFor(); };
  const couple = async p => { await names(p, "Par"); await p.getByRole("button", { name: "Terminar depois" }).click(); await p.waitForURL("**/painel"); };
  const shot = (p, f, full = true) => SHOTS && p.screenshot({ path: `${SHOTS}/${f}.png`, fullPage: full });
  const run = async fn => { try { await fn(); ok(!errors.length, "erros no console: " + errors.slice(0, 5).join(" | ")); console.log(`== ${name}: ${n} verificações ok`); } catch (e) { process.exitCode = 1; console.log(`== ${name}: ${n} ok, depois ${e.stack?.split("\n").slice(0, 14).join("\n")}\nconsole: ${errors.join(" | ")}`); for (const c of b.contexts()) for (const [i, p] of c.pages().entries()) await p.screenshot({ path: `${SHOTS ?? "."}/falha-${name}-${i}.png` }).catch(() => {}); } await b.close(); };
  return { b, ok, person, go, field, save, signup, names, couple, shot, run, id };
}
