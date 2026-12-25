import { iPhone, start } from "./base.mjs";
const t = await start("jornada"), { ok, go, field, save } = t;
await t.run(async () => {
  const p = await t.person({ ...iPhone, permissions: ["geolocation"], geolocation: { latitude: 38.7075, longitude: -9.1364 } }), stop = n => p.getByRole("button", { name: new RegExp(`^${n}, `) }), sheet = p.getByRole("dialog");
  await t.signup(p, "Bia"); await t.couple(p); await go(p, "/lua-de-mel"); await p.getByText("Sonhadores").waitFor(); await p.waitForTimeout(600); await t.shot(p, "jornada-inicio", false);
  await p.getByRole("button", { name: "Abrir objetivo" }).click(); await sheet.getByText("Criem a meta da lua de mel").waitFor(); ok(true, "a jornada começa pelo que falta antes de embarcar"); await sheet.getByRole("button", { name: "Fechar" }).click();
  // reserva feita em Reservas vale como objetivo cumprido
  await go(p, "/lua-de-mel?aba=reservas"); await p.getByRole("button", { name: "Adicionar reserva" }).click(); await field(p, "Descrição").fill("Ida"); await field(p, "Situação").selectOption("booked"); await save(p);
  await go(p, "/lua-de-mel"); await stop("Comprar as passagens").waitFor(); ok((await stop("Comprar as passagens").getAttribute("aria-label")).includes("concluída"), "voo reservado cumpre o objetivo sozinho");
  await stop("Praça do Comércio").click(); await sheet.getByLabel("Achar o rei a cavalo").check(); await sheet.getByLabel("Molhar a mão").check(); await sheet.getByRole("button", { name: "Estamos perto?" }).click(); await sheet.getByText("Vocês chegaram!").waitFor(); ok((await sheet.getByRole("link", { name: "Como chegar" }).getAttribute("href")).includes("Pra%C3%A7a"), "guia até a parada e reconhece a chegada"); await t.shot(p, "jornada-parada", false);
  await sheet.getByRole("button", { name: "Chegamos!" }).click(); await p.getByText("mais 10 pontos").waitFor(); await p.getByText("30 pontos.").waitFor(); ok(true, "parada e missões somam pontos");
  await stop("Rua Augusta").click(); await sheet.getByRole("button", { name: "Chegamos!" }).click(); for (const n of ["Sé de Lisboa", "Alfama", "Miradouro de Santa Luzia", "Castelo de São Jorge", "Chiado"]) { await stop(n).click(); await sheet.getByRole("button", { name: "Chegamos!" }).click(); await sheet.waitFor({ state: "detached" }); }
  await p.getByText("Fase completa: Lisboa").waitFor(); ok(true, "fase completa carimba o passaporte"); await p.reload(); await p.getByText("90 pontos.").waitFor(); ok(await p.getByText("Carimbado").count() === 1, "progresso fica salvo"); await p.waitForTimeout(800); await t.shot(p, "jornada");
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], "sem rolagem lateral");
  await p.getByRole("button", { name: "Ver a viagem passar" }).click(); await p.waitForTimeout(2500); ok(await p.evaluate(() => scrollY) > 300, "prévia acompanha o caminho"); await p.getByRole("button", { name: "Parar" }).click({ force: true }).catch(() => {});
  const st = await p.context().storageState(), d = await t.person({ viewport: { width: 1360, height: 900 }, storageState: st }); await go(d, "/lua-de-mel"); await d.getByRole("heading", { name: "Passaporte" }).waitFor(); await d.mouse.wheel(0, 700); await d.waitForTimeout(700); await t.shot(d, "jornada-desktop", false);
});
