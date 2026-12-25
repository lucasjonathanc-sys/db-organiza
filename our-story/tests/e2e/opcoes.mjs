import { iPhone, start } from "./base.mjs";
const t = await start("opcoes"), { ok, go } = t;
await t.run(async () => {
  const p = await t.person(iPhone); await t.signup(p, "Bia"); await t.couple(p);
  await go(p, "/fornecedores"); await p.getByRole("heading", { name: "Espaço e salão" }).waitFor(); ok(await p.getByRole("link", { name: /^Ver em / }).count() > 50, "opções reais já vêm no app, com fonte"); await p.waitForTimeout(500); await t.shot(p, "opcoes", false);
  await p.getByLabel("Categoria").selectOption("Filmagem"); await p.getByRole("button", { name: "Salvar Canuto Films" }).click(); await p.getByText("Salvo em Fornecedores").waitFor(); await p.getByRole("listitem").filter({ hasText: "Canuto Films" }).getByText("Salvo", { exact: true }).waitFor(); ok(true, "salva com um toque");
  await p.getByRole("button", { name: "Só o que cabe" }).click(); await p.getByText("Nenhuma opção com esses filtros").waitFor(); ok(true, "sem valor planejado, não diz que cabe");
  for (const [n, v] of [["Filmagem", "3000"], ["Espaço e salão", "5000"], ["Buffet", "9000"]]) { await go(p, "/financeiro?aba=orcamento"); await p.getByRole("button", { name: n }).locator("visible=true").first().click(); await t.field(p, "Valor planejado").fill(v); await t.save(p); }
  await go(p, "/fornecedores"); await p.getByRole("button", { name: "Só o que cabe" }).click(); await p.getByText("Clay Xavier").waitFor(); ok(!await p.getByText("CW Filmes").isVisible(), "compara com o valor planejado"); await p.waitForTimeout(400); await t.shot(p, "opcoes-cabe", false);
  await go(p, "/fornecedores?aba=salvos"); await p.getByText("Canuto Films").locator("visible=true").first().waitFor(); ok(true, "aparece em Salvos");
  await go(p, "/casa?aba=opcoes"); await p.getByRole("button", { name: "Salvar Sofá retrátil Livia" }).click(); await p.getByText("Salvo na lista da casa").waitFor(); await t.shot(p, "opcoes-casa", false); await go(p, "/casa"); await p.getByText("Sofá retrátil Livia").locator("visible=true").first().waitFor(); ok(true, "produto entra na lista da casa");
  await go(p, "/lua-de-mel?aba=reservas"); await p.getByRole("button", { name: "Salvar Hôtel de France" }).click(); await p.getByText("Salvo em Reservas").waitFor(); ok(true, "hotel entra nas reservas em pesquisa");
  const w = await p.evaluate(() => [document.documentElement.scrollWidth, innerWidth]); ok(w[0] <= w[1], "sem rolagem lateral");
  const d = await t.person({ viewport: { width: 1360, height: 900 }, storageState: await p.context().storageState() }); await go(d, "/fornecedores"); await d.getByRole("heading", { name: "Espaço e salão" }).waitFor(); await d.waitForTimeout(500); await t.shot(d, "opcoes-desktop", false);
});
