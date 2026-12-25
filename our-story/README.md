# Our Story 2028

App privado do casal para planejar o casamento, cuidar do dinheiro, da lua de mel e da casa. Fica na Tela de Início do iPhone pelo Safari, sem App Store. Os dois usam contas próprias e veem as mudanças um do outro na hora.

Next.js, React, TypeScript e Tailwind, com Supabase (banco, login, arquivos e tempo real). É independente do DB. Organiza, que continua em `../web`.

## Pôr no ar

São duas contas gratuitas: Supabase (dados) e Vercel (site). O GitHub Pages não serve aqui, porque o app precisa de servidor.

### 1. Banco (Supabase)

1. Em [supabase.com](https://supabase.com), crie um projeto. Escolha a região São Paulo.
2. Aplique o banco de uma destas formas:
   - **Pelo site:** em *SQL Editor*, cole e execute os quatro arquivos de `supabase/migrations`, na ordem dos números e uma única vez cada (`…001_esquema`, `…002_regras`, `…003_perguntas_iniciais`, `…004_presentes`). Quem já aplicou os primeiros executa só os que faltam.
   - **Pelo terminal:** `npx supabase login`, `npx supabase link --project-ref SEU_PROJETO` e `npx supabase db push`.
3. Em *Authentication → Sign In / Providers → Email*, **desligue "Confirm email"**. Assim a conta entra direto, sem link por e-mail.
4. Em *Project Settings → API Keys*, anote a URL e a chave *publishable*. Nunca use a chave *secret* em variáveis que começam com `NEXT_PUBLIC_`.

### 2. Site (Vercel)

1. Em [vercel.com](https://vercel.com), importe este repositório e, em **Root Directory**, escolha `our-story`.
2. Preencha as três variáveis obrigatórias da tabela abaixo e publique. Se o endereço final só aparecer depois, ajuste `NEXT_PUBLIC_SITE_URL` e publique de novo.
3. De volta ao Supabase, em *Authentication → URL Configuration*, coloque o endereço do site em **Site URL** e adicione `https://SEU-ENDERECO/auth/confirmar**` em **Redirect URLs**. É usado só para recuperar a senha.

### 3. iPhone

1. Abra o endereço no **Safari**.
2. Toque em **Compartilhar → Adicionar à Tela de Início**.
3. Abra pelo ícone e entre com e-mail e senha.

Uma pessoa cria a conta, responde às perguntas iniciais (nomes, ano e época do casamento, cidade, estilo, convidados, o que já está resolvido e dinheiro), gera o convite e manda o link pelo WhatsApp. A outra abre, cria a conta e aceita. Se já estiver no app instalado, também pode colar o link em "Recebeu um convite do seu par?".

Depois que os dois entrarem, desligue *Allow new users to sign up* no Supabase para ninguém mais criar conta.

## Variáveis

| Variável | Para quê |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | **Obrigatória.** URL do projeto |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | **Obrigatória.** Chave pública |
| `NEXT_PUBLIC_SITE_URL` | **Obrigatória.** Endereço do app |
| `MERCADO_LIVRE_APP_ID` e `MERCADO_LIVRE_SECRET` | Preços do catálogo do Mercado Livre na Lista de Presentes. Crie um aplicativo em developers.mercadolivre.com.br |
| `SHOPEE_APP_ID` e `SHOPEE_SECRET` | Preços da Shopee. Exige conta de afiliado com a Open API liberada |
| `LOMADEE_API_KEY` | Preços e cupons das lojas parceiras da Lomadee. Conta de afiliado, menu *Credenciais de API*, escopos `products:read` e `campaigns:read` |
| `GOOGLE_PLACES_API_KEY` | Pesquisa de fornecedores com fotos e avaliações. Ative a *Places API (New)*, que exige conta de cobrança no Google. Sem ela, a pesquisa usa o OpenStreetMap, sem avaliações |
| `SUPABASE_SECRET_KEY` + `CRON_SECRET` | Atualizam os avisos todo dia, mesmo com o app fechado. `CRON_SECRET` é uma senha longa inventada por vocês |
| `RESEND_API_KEY` + `RESUMO_REMETENTE` | Resumo dos avisos por e-mail. Só vai para quem ligar em Configurações |
| `NEXT_PUBLIC_MAP_TILES`, `NEXT_PUBLIC_MAP_ATTRIBUTION`, `NOMINATIM_URL`, `OVERPASS_URL`, `OSRM_URL`, `CAMBIO_URL` | Trocam os serviços de mapa, rota e câmbio. Os padrões são públicos, para uso leve |

## Rodar no computador

Precisa de Node 22 e Docker.

```bash
cd our-story
npm install
cp .env.example .env.local
npm run db:start      # mostra a URL e a chave publishable para o .env.local
npm run dev           # http://localhost:3000
```

`npm run db:reset` recria o banco **local** do zero e apaga os dados dele. Depois de mudar o esquema, `npm run db:types` atualiza os tipos.

## Testes

```bash
npm run typecheck
npm test              # contas, datas, importação
npm run test:db       # isolamento entre casais e regras do dinheiro, no banco local
```

Os testes de navegador usam o site compilado e o Playwright (`npm i --no-save playwright && npx playwright install chromium`):

```bash
node tests/servicos.mjs &      # respostas falsas de mapa e câmbio, só para teste
npm run build && npm start     # .env.local com os endereços de serviço em http://127.0.0.1:4010
npm run test:e2e
```

## Como funciona

- `supabase/migrations`: tabelas, permissões e regras. Cada linha pertence a um casal e o banco (RLS) só entrega para os dois.
- `src/lib/finance.ts`: todas as contas. Cada valor conta uma vez: **pago** vem dos lançamentos; **pendente** é o saldo do que foi contratado; **estimado** é o que ainda não foi fechado.
- `src/lib/when.ts`: data aproximada. O casal pode responder só o ano, a época, o mês ou o dia. Sem o dia certo, os prazos contam com o começo do período.
- `src/components/onboarding.tsx`: perguntas iniciais. Nada é preenchido por conta própria: o que for pulado aparece como "A definir".
- `src/lib/gifts.ts` e `src/lib/server/stores.ts`: melhor preço da Lista de Presentes e consulta às lojas, só por API oficial. A Amazon exige 10 vendas de afiliado em 30 dias para liberar a API, então entra por link e preço colados. Com `SUPABASE_SECRET_KEY`, os preços também são conferidos quando um convidado abre o link e, com `CRON_SECRET`, uma vez por dia; sem elas, quando o casal abre a tela. As três integrações foram testadas com respostas simuladas, não com chaves reais.
- `src/lib/data.tsx`: leitura, gravação e tempo real.
- `src/app/(app)`: uma pasta por módulo. `src/app/api`: pesquisa de lugares, rota, câmbio e rotina diária.
- O app não acessa banco, não move dinheiro, não contrata e não paga. O saldo da reserva é o que vocês registram.

## Limites conhecidos

- Precisa de internet. Sem conexão, mostra um aviso em vez dos dados.
- Avisos aparecem no app e, se configurado, por e-mail. Não há notificação push.
- Preços de passagem e hospedagem são registrados à mão, com fonte e data.
- O backup é a exportação em Excel e PDF, mais o que o plano do Supabase oferecer.
- Um aparelho desconectado perde o acesso em até 1 hora.
