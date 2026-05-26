# SimpleImob CRM MVP

CRM imobiliario mobile-first para corretores solo e pequenas equipes com escopo operacional.

## Stack
- Next.js App Router + TypeScript strict
- PostgreSQL + Prisma ORM
- Supabase (Postgres + Storage) para producao
- Zod + React Hook Form + TanStack Query
- Tailwind CSS

## Funcionalidades MVP
- Autenticacao com cookie de sessao assinado (HttpOnly)
- Gestao de imoveis com imagens
- Gestao de leads com historico de etapas
- Pipeline Kanban com drag and drop e persistencia
- Tarefas e follow-ups (inclui atrasadas e hoje)
- Dashboard com KPIs e graficos de performance
- Match lead-imovel deterministico (score 0-100 com explicacao)
- Comissao por imovel (percentual/fixo) + ganhos no dashboard

## Regras importantes aplicadas
- `role` existe para extensibilidade, sem impacto de permissao neste MVP
- Consultas e mutacoes estritamente owner-scoped (`owner_user_id`)
- Leads novos sempre iniciam em `status = new`
- Toda mudanca de etapa gera `lead_stage_history`
- Imoveis/leads usam arquivamento (`archived_at`) em vez de hard delete
- Hard delete permitido para tarefas/atividades/imagens

## Setup local
1. Copie `.env.example` para `.env`
2. Ajuste `DATABASE_URL`, `DIRECT_URL` e `SESSION_SECRET`
3. Instale dependencias:
   ```bash
   npm install
   ```
4. Gere Prisma Client:
   ```bash
   npm run prisma:generate
   ```
5. Rode migracoes:
   ```bash
   npm run prisma:migrate
   ```
6. Crie usuario inicial:
   ```bash
   npm run seed
   ```
7. Inicie a aplicacao:
   ```bash
   npm run dev
   ```

## Supabase + Vercel (producao)

### 1) Criar projeto no Supabase
- Crie um projeto no Supabase.
- Em `Project Settings > Database`, copie:
  - `Connection string` (session pooler) para `DATABASE_URL`
  - `Connection string` (direct connection) para `DIRECT_URL`
- Em `Storage`, crie um bucket **publico** chamado `property-images`.

### 2) Variaveis de ambiente na Vercel
Configure no projeto Vercel:
- `DATABASE_URL`
- `DIRECT_URL`
- `SESSION_SECRET`
- `NEXT_PUBLIC_APP_NAME`
- `NODE_ENV=production`
- `IMAGE_STORAGE_PROVIDER=supabase`
- `SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`
- `SUPABASE_STORAGE_BUCKET=property-images`

### 3) Migracoes em producao
Rode a migration no banco de producao (localmente, apontando para o banco do Supabase):
```bash
npx prisma migrate deploy
```

### 4) Deploy na Vercel
- Conecte o repositorio GitHub na Vercel.
- Build command: `npm run build`
- Output default do Next.js.

## Credenciais seed
- Email: `admin@simpleimob.local`
- Senha: `Admin@12345`

## Scripts uteis
- `npm run lint`
- `npm run typecheck`
- `npm test`
- `npm run build`
- `npm run prisma:migrate`
- `npm run prisma:deploy`

## Observacoes
- Em producao (Vercel), use `IMAGE_STORAGE_PROVIDER=supabase` para evitar armazenamento local efemero.
- `next lint` esta depreciado em versoes recentes do Next.js, mas ainda funcional neste projeto.
