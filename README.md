# Made Importados · vitrine com pedido por WhatsApp

Vitrine de perfumes árabes e importados. A compradora monta a sacola e o botão **Enviar pedido no WhatsApp** abre a conversa com a loja já com o pedido escrito. O painel em `/admin` gerencia produtos, estoque, promoções, banners, pedidos e o reajuste de preços pelo dólar.

- **Stack:** Next.js 16 (App Router) + TypeScript, Tailwind CSS 4, shadcn/ui (Radix), Zustand, Supabase (Postgres, Auth, Storage).
- **Hospedagem:** Cloudflare Workers (plano gratuito, uso comercial permitido) via [OpenNext](https://opennext.js.org/cloudflare).
- **Custo mensal:** R$ 0 nos planos gratuitos. Só o domínio é pago.

## Rodar localmente

```bash
npm install
npm run dev
```

Sem variáveis de ambiente o site abre em **modo demonstração**, com 8 perfumes de exemplo, e o checkout gera a mensagem do WhatsApp sem gravar nada. O painel pede o Supabase.

## Colocar no ar (uma vez)

### 1. Supabase

1. Crie um projeto em [supabase.com](https://supabase.com) (região São Paulo).
2. **SQL Editor:** rode `supabase/schema.sql` inteiro. Opcional: `supabase/seed.sql` (categorias, marcas e 3 produtos de exemplo).
3. **Authentication → Sign In / Providers:** desligue **Allow new users to sign up**. Assim ninguém cria conta sozinho.
4. **Authentication → Users → Add user:** crie a conta da dona (e-mail e senha).
5. Volte ao SQL Editor e transforme a conta em administradora:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'email-da-dona@exemplo.com';
   ```
6. **Project Settings → API:** copie a URL, a `anon` key e a `service_role` key.

### 2. Cloudflare

1. Crie uma conta gratuita em [cloudflare.com](https://dash.cloudflare.com) e rode `npx wrangler login`.
2. Crie o cache das páginas e cole o id nos dois campos de `wrangler.jsonc`:
   ```bash
   npx wrangler kv namespace create NEXT_INC_CACHE_KV
   ```
3. Variáveis do Worker (Dashboard → Workers → made-importados → Settings → Variables), as mesmas do `.env.example`:
   `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY` (como Secret), `CRON_SECRET` (Secret), `NEXT_PUBLIC_SITE_URL`.
   As `NEXT_PUBLIC_*` também precisam existir no momento do build: crie um `.env.local` (ou `.env.production`) antes do `npm run deploy`.
4. Publique:
   ```bash
   npm run deploy
   ```
   **Publicação automática (Workers Builds):** em Workers → made-importados → Settings → Build, ligue este repositório.
   - Branch de produção: `main` (desligue os builds das outras branches)
   - Build: `npx opennextjs-cloudflare build`
   - Deploy: `npx opennextjs-cloudflare deploy`
   - Variáveis de build: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SITE_URL`

   O banco não é publicado junto: mudou `supabase/schema.sql`, rode o arquivo no SQL Editor.
5. Domínio próprio: Workers → made-importados → Settings → Domains & Routes.

### 3. Rotina diária do dólar (GitHub Actions)

No GitHub: **Settings → Secrets and variables → Actions** e crie `SITE_URL` (ex.: `https://madeimportados.com.br`) e `CRON_SECRET` (o mesmo do Worker). O workflow `.github/workflows/dolar.yml` roda de segunda a sexta às 10h (Brasília) e aos domingos. Ele grava a cotação e mantém o Supabase gratuito ativo, que pausa após 7 dias sem uso.

## Como funciona

| Parte | Onde |
| --- | --- |
| Páginas da vitrine (estáticas, regeneradas a cada 5 min ou quando o painel salva) | `src/app/(site)` |
| Checkout: o servidor relê os preços no banco, grava o pedido e monta o link do WhatsApp | `src/app/actions/checkout.ts`, função `create_order` no SQL |
| Painel | `src/app/admin` |
| Prévia de reajuste pelo dólar | `src/lib/pricing.ts`, `src/lib/usd-preview.ts`, `src/app/admin/dolar` |
| Cotação (AwesomeAPI pelo navegador do painel; na rotina diária, PTAX do Banco Central via Frankfurter como reserva) | `src/lib/usd-awesome.ts`, `src/lib/usd.ts`, `src/app/api/cron/dolar` |
| Banco, regras de acesso e funções | `supabase/schema.sql` |

**Segurança:** toda escrita no banco exige estar na tabela `admins` (RLS + funções `security definer` que checam `is_admin()`). Pedidos só entram pela função `create_order`, chamada pelo servidor da loja com a `SUPABASE_SERVICE_ROLE_KEY`; ela ignora o preço enviado pelo navegador e aceita até 10 pedidos por hora da mesma conexão. Repasse, spread e dólar de referência só a administradora lê.

**Atualizar um banco que já existe:** primeiro publique o código e cadastre a `SUPABASE_SERVICE_ROLE_KEY`, depois rode `supabase/schema.sql`. Na ordem inversa, o checkout para. No `.env.local` a chave também é necessária para fechar pedidos.

**Reserva de estoque:** ao finalizar no site, os itens ficam reservados e a vitrine passa a mostrar só o que sobra (estoque − reservado). No painel, em Pedidos, **Venda concluída** baixa o estoque e soma no Caixa; **Não concluída** libera os itens. Sem resposta, a reserva expira sozinha (24 h por padrão). O prazo e o máximo por produto em cada pedido (3 por padrão) ficam em Configurações. Se o banco já existia, rode `supabase/schema.sql` de novo para criar as colunas e funções da reserva.

**Reajuste pelo dólar:** `novo = arred(atual × [1 + repasse × (dólar_hoje / dólar_ref − 1)])`. Cada produto guarda o dólar do dia em que o preço foi definido (`usd_ref`). O repasse e o arredondamento ficam em Configurações. Cada reajuste aplicado pode ser desfeito.

## Imagens

| Imagem | Tamanho |
| --- | --- |
| Foto de produto | 1200 × 1500 px (4:5), fundo neutro |
| Banner desktop | 1920 × 800 px |
| Banner celular | 1080 × 1350 px |

O painel converte as fotos para WebP no navegador antes de enviar (o plano gratuito do Supabase tem 1 GB de arquivos e 5 GB de tráfego por mês).
