# Setup

## Banco

Configure `DATABASE_URL` e `DIRECT_URL` com as strings do Supabase.

```bash
pnpm install
pnpm db:generate
pnpm libs:build
pnpm db:migrate
pnpm db:seed
```

Depois, execute `packages/database/supabase/rls.sql` no SQL Editor do Supabase.

## API

```bash
cp apps/api/.env.example apps/api/.env
pnpm --filter @op/api dev
```

## Web

```bash
cp apps/web/.env.example apps/web/.env.local
pnpm --filter @op/web dev
```

## Mobile

```bash
cp apps/mobile/.env.example apps/mobile/.env
pnpm --filter @op/mobile dev
```

## Modo mock

Com `MOCK_EXTERNAL_SERVICES=true`, as chamadas de WhatsApp, Maps e OpenAI usam respostas locais. Para producao, defina `MOCK_EXTERNAL_SERVICES=false` e preencha as credenciais reais.
