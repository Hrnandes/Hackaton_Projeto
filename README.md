# OP Distribuidora

Sistema full-stack para gestao de distribuicao de paes e salgados congelados.

## Stack

- Monorepo com pnpm workspaces.
- Web: Next.js 15, TypeScript, Tailwind CSS, componentes estilo shadcn/ui.
- Mobile: Expo + React Native + NativeWind.
- Backend: NestJS.
- Banco: Supabase PostgreSQL + Prisma.
- Auth: Supabase Auth com RBAC.
- Realtime: Supabase Realtime previsto para pedidos, estoque e WhatsApp.
- Mapas: Google Maps Platform, Advanced Markers, MarkerClusterer e deck.gl HeatmapLayer.
- WhatsApp: Meta WhatsApp Business Cloud API.
- IA: OpenAI API com modo mock local.

## Setup rapido

Para rodar automaticamente em modo local:

- Windows: execute `run.bat` ou `.\run.ps1`.
- Linux/macOS: execute `sh run.sh`.
- Pelo terminal: execute `pnpm run:local`.

O executor instala dependencias quando necessario, gera o Prisma Client, compila os pacotes compartilhados, sobe API e Web, valida os endpoints locais e abre `http://localhost:3000/dashboard`.

1. Instale pnpm 9+.
2. Copie `.env.example` para `.env` e preencha `DATABASE_URL` e `DIRECT_URL`.
3. Copie os `.env.example` de `apps/api`, `apps/web` e `apps/mobile`.
4. Rode `pnpm install`.
5. Rode `pnpm db:generate`.
6. Rode `pnpm libs:build`.
7. Rode `pnpm db:migrate`.
8. Rode `pnpm db:seed`.
9. Suba a API com `pnpm --filter @op/api dev`.
10. Suba o web com `pnpm --filter @op/web dev`.
11. Suba o mobile com `pnpm --filter @op/mobile dev`.

Em desenvolvimento, `MOCK_EXTERNAL_SERVICES=true` permite usar Maps, WhatsApp e IA sem credenciais reais.

## Apps

- `apps/api`: API NestJS com RBAC, Zod, Prisma, auditoria e integracoes.
- `apps/web`: dashboard administrativo.
- `apps/mobile`: app Expo para vendedores com offline sync basico.

## Pacotes

- `packages/database`: Prisma schema, seed e SQL RLS.
- `packages/types`: tipos compartilhados.
- `packages/utils`: formatacao, calculos e helpers.
- `packages/ui`: componentes compartilhados.
- `packages/config`: constantes e validacao de ambiente.

## Credenciais externas necessarias

- Supabase project URL, anon key, service role key, database URL e direct URL.
- Google Maps API key com Maps JavaScript API, Geocoding API e Maps SDK Android/iOS.
- Meta WhatsApp Business Cloud API access token, phone number id, verify token e app secret.
- OpenAI API key.

Veja `docs/setup.md` para detalhes.
