import { iPhone, start, URL_ } from "./base.mjs";
const t = await start("casal"), { ok, go, field, save } = t;
await t.run(async () => {
  const a = await t.person({ ...iPhone }), b = await t.person({ viewport: { width: 1360, height: 900 } });
  await go(a, "/financeiro"); ok(a.url().includes("/entrar?voltar="), "página interna exige login");
  await t.shot(a, "login-iphone", false);
  await t.signup(a, "Marina"); await a.waitForURL("**/comecar");
  const tap = n => a.getByRole("button", { name: n }).click(), cont = () => a.getByRole("button", { name: "Continuar", exact: true }).click(), q = n => a.getByRole("heading", { level: 1, name: n }).waitFor();
  await tap("Começar"); await tap("Sou a noiva"); await q("Como vocês se chamam?"); ok(await a.getByLabel("Nome da noiva").inputValue() === "Marina", "nome da conta já vem preenchido"); await cont(); await a.getByText("Preencha este campo").waitFor(); ok(true, "pede os dois nomes"); await a.getByLabel("Nome do noivo").fill("Teo"); await t.shot(a, "q-nomes", false); await cont();
  await q("Marina e Teo, em que ano pretendem casar?"); await tap("2028"); await t.shot(a, "q-ano", false); await cont();
  await q("Em qual época do ano?"); await tap(/Abril a junho/); await a.getByText("Combinado: entre abril e junho de 2028").waitFor(); await t.shot(a, "q-epoca", false); await cont();
  await q("Em qual cidade?"); await a.reload(); await q("Em qual cidade?"); ok(true, "perguntas retomam de onde pararam"); await tap("Guarujá"); await t.shot(a, "q-cidade", false); await cont();
  await q("Como imaginam"); await tap("Religiosa e civil"); await tap("Praia"); await cont();
  await q("Quantos convidados"); await tap("Voltar"); await q("Como imaginam"); ok(await a.getByRole("button", { name: "Praia" }).getAttribute("aria-pressed") === "true", "voltar mantém a resposta"); await cont(); await a.getByLabel("Ou digite um número").fill("120"); await cont();
  await q("O que já está resolvido?"); await tap("Espaço"); await tap("Vestido"); await t.shot(a, "q-resolvido", false); await tap("Montar nosso cronograma");
  await q("E o dinheiro?"); await a.getByLabel("Quanto pretendem gastar").fill("60.000"); await a.getByLabel("Quanto querem ter guardado").fill("40.000,00"); await cont();
  await q("Tudo pronto, Marina e Teo"); await a.getByRole("heading", { name: "Convide Teo" }).waitFor(); await tap("Criar convite"); const link = await a.getByLabel("Link do convite").inputValue(); await t.shot(a, "q-pronto"); await tap("Ir para o nosso espaço"); await a.waitForURL("**/painel");
  await a.getByText("entre abril e junho de 2028").waitFor(); await a.getByText("Teo ainda não entrou.").waitFor(); ok((await a.getByRole("heading", { level: 1 }).innerText()).includes("Marina e Teo"), "painel usa os nomes e a época respondida"); await a.getByText("cerca de").waitFor(); await a.getByText("Deixe o app na Tela de Início").waitFor(); ok(true, "instrução de instalação no iPhone"); await t.shot(a, "q-painel");
  await go(a, "/cronograma"); await a.getByText("2 de 29 tarefas concluídas").waitFor(); ok(true, "o que já estava resolvido entra como concluído");
  await go(a, "/fornecedores?aba=pesquisar"); ok(await a.getByLabel("Cidade").inputValue() === "Guarujá", "pesquisa começa na cidade respondida");
  await go(a, "/casamento"); await tap("Entre abril e junho de 2028"); await a.getByRole("button", { name: "Junho", exact: true }).click(); await a.getByLabel("E o dia?").fill("2028-06-10"); await a.getByRole("dialog").getByRole("button", { name: "Salvar" }).click(); await tap("Reajustar prazos"); await a.getByText("Prazos reajustados").waitFor(); await a.getByText("10 de junho de 2028", { exact: true }).waitFor(); ok(true, "define o dia e reajusta os prazos");
  await go(a, "/cronograma"); await a.getByText("10/06/2027").first().waitFor(); ok(true, "prazos seguem a data nova");
  // convite
  await b.goto(URL_ + new URL(link).pathname); await b.getByRole("link", { name: "Criar conta" }).click(); await b.getByLabel("Seu nome").fill("Teo"); await b.getByLabel("E-mail").fill(`teo-${t.id}@teste.dev`); await b.getByLabel("Senha").fill("senha-forte-123"); await b.getByRole("button", { name: "Criar conta" }).click();
  await b.getByRole("button", { name: "Aceitar convite" }).click(); await b.waitForURL("**/painel"); ok(await b.getByRole("heading", { level: 1 }).innerText().then(x => x.includes("Teo") && x.includes("Marina")), "par entrou no mesmo espaço");
  // tempo real nos dois sentidos
  await go(a, "/convidados"); await go(b, "/convidados"); for (const p of [a, b]) await p.waitForFunction(() => document.documentElement.dataset.aoVivo === "1", null, { timeout: 15000 });
  await b.getByRole("button", { name: "Adicionar convidado" }).click(); await field(b, "Nome").fill("Tia Lúcia"); await field(b, "Acompanhantes").fill("2"); await save(b);
  await a.getByText("Tia Lúcia").locator("visible=true").first().waitFor(); ok(true, "convidado chega ao outro aparelho sem recarregar");
  await a.getByLabel("Presença de Tia Lúcia").locator("visible=true").selectOption("confirmed"); await b.waitForFunction(() => [...document.querySelectorAll("select[aria-label='Presença de Tia Lúcia']")].some(s => s.value === "confirmed")); ok(true, "resposta volta em tempo real");
  // validação e descarte
  await b.getByRole("button", { name: "Convidado", exact: true }).click(); await b.getByRole("dialog").getByRole("button", { name: "Salvar" }).click(); ok(await b.getByText("Preencha este campo").first().isVisible(), "validação de campo obrigatório");
  await field(b, "Nome").fill("x"); await b.keyboard.press("Escape"); await b.getByRole("alertdialog").getByRole("button", { name: "Descartar" }).click(); ok((await b.locator("dialog[open]").count()) === 0, "descarta com confirmação");
  // importação com duplicado
  await b.locator("input[type=file]").setInputFiles({ name: "lista.csv", mimeType: "text/csv", buffer: Buffer.from("Nome;Telefone;Grupo familiar;Crianças\nTia Lúcia;;;\nJoão Prado;13 99999-0001;Prado;2\nAna Prado;;Prado;0\n") });
  await b.getByRole("button", { name: "Importar 2" }).click(); await b.getByText("Ana Prado").locator("visible=true").first().waitFor(); ok(true, "importa CSV e ignora repetido");
  const [d] = await Promise.all([b.waitForEvent("download"), b.getByRole("button", { name: "Excel", exact: true }).click()]); ok(d.suggestedFilename() === "convidados.xlsx", "exporta Excel");
  await b.locator("input[type=file]").setInputFiles(await d.path().then(async p => ({ name: "volta.xlsx", mimeType: "application/octet-stream", buffer: await (await import("node:fs/promises")).readFile(p) }))); await b.getByText("3 que já estão na lista").waitFor(); ok(true, "reimporta o próprio Excel sem duplicar"); await b.getByRole("dialog").getByRole("button", { name: "Cancelar" }).click();
  // excluir pede confirmação
  await b.getByRole("button", { name: "Excluir Ana Prado" }).locator("visible=true").click(); await b.getByRole("alertdialog").getByRole("button", { name: "Excluir" }).click(); await b.waitForFunction(() => !document.querySelector("table")?.innerText.includes("Ana Prado")); ok(true, "exclui após confirmar");
  await go(a, "/configuracoes?aba=historico"); await a.getByText(/Teo excluiu convidado: Ana Prado/).waitFor(); ok(await a.getByText("presença: Não convidado → Confirmado").isVisible(), "histórico mostra quem e o quê");
  // lembrança privada
  await go(b, "/historia"); await b.getByRole("button", { name: "Escrever a primeira" }).click(); await field(b, "Título").fill("Surpresa secreta"); await b.getByRole("dialog").locator("input[type=file]").setInputFiles({ name: "f.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkqPhfDwAEAgH/q842iQAAAABJRU5ErkJggg==", "base64") }); await field(b, "Quem pode ver").selectOption("private"); await save(b); await b.getByText("Só você vê").waitFor();
  await go(a, "/historia"); await a.getByText("Toda história tem").waitFor(); ok(true, "lembrança privada invisível para o par");
  await b.getByRole("button", { name: "Editar" }).click(); await field(b, "Quem pode ver").selectOption("shared"); await save(b); await a.getByText("Surpresa secreta").waitFor(); await a.waitForFunction(() => document.querySelector("main ol img")?.naturalWidth > 0); ok(true, "ao compartilhar, o par vê o registro e a foto");
  // sessões, senha e saída
  await go(b, "/configuracoes?aba=conta"); await b.getByText("Este aparelho").waitFor(); ok(true, "lista sessões");
  await b.getByRole("button", { name: "Sair", exact: true }).last().click(); await b.waitForURL("**/entrar**"); await go(b, "/recuperar"); await b.getByLabel("E-mail").fill(`teo-${t.id}@teste.dev`); await b.getByRole("button", { name: "Enviar link" }).click(); await b.getByText("Se houver uma conta").waitFor();
  const box = await (await fetch("http://127.0.0.1:54324/api/v1/search?query=" + encodeURIComponent(`to:teo-${t.id}@teste.dev`))).json(), msg = await (await fetch(`http://127.0.0.1:54324/api/v1/message/${box.messages[0].ID}`)).json(), url = msg.HTML.match(/href="([^"]+)"/)[1].replaceAll("&amp;", "&");
  const safari = await t.person({ ...iPhone }); await safari.goto(url); await safari.waitForURL("**/auth/nova-senha"); await safari.getByLabel("Nova senha").fill("outra-senha-456"); await safari.getByRole("button", { name: "Salvar" }).click(); await safari.waitForURL("**/painel"); ok(true, "recuperação de senha funciona em outro navegador");
  await go(b, "/entrar"); await b.getByLabel("E-mail").fill(`teo-${t.id}@teste.dev`); await b.getByLabel("Senha").fill("senha-forte-123"); await b.getByRole("button", { name: "Entrar" }).click(); await b.getByText("E-mail ou senha incorretos").waitFor(); await b.getByLabel("Senha").fill("outra-senha-456"); await b.getByRole("button", { name: "Entrar" }).click(); await b.waitForURL("**/painel"); ok(true, "só a senha nova funciona");
});
