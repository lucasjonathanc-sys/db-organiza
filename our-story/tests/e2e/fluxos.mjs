// Roda os seis fluxos em paralelo; cada um cria o próprio casal.
import { spawn } from "node:child_process";
const r = await Promise.all(["casal", "dinheiro", "modulos", "presentes", "jornada", "opcoes"].map(f => new Promise(done => spawn("node", [new URL(`./${f}.mjs`, import.meta.url).pathname], { stdio: "inherit" }).on("exit", done))));
process.exit(r.some(Boolean) ? 1 : 0);
