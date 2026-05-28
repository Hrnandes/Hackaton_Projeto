# Arquitetura

O sistema usa monorepo pnpm com quatro camadas:

- Apps: `apps/api`, `apps/web`, `apps/mobile`.
- Pacotes compartilhados: tipos, UI, utils, config e database.
- Servicos externos: WhatsApp, IA e Maps.
- Documentacao operacional em `docs`.

## Backend

A API NestJS centraliza regras sensiveis: RBAC, validacao Zod, auditoria, chamadas Meta/OpenAI/Google e regras de estoque. O frontend nunca recebe tokens privados.

## Web

O dashboard Next.js consome a API REST, renderiza paginas administrativas e carrega o Google Maps no client. O mapa de calor usa `deck.gl` via `GoogleMapsOverlay` e `HeatmapLayer`, nao `google.maps.visualization.HeatmapLayer`.

## Mobile

O app Expo e focado no vendedor. Dados criados offline entram em SQLite na tabela `sync_queue` e sao reenviados quando a conexao volta.

## Sincronizacao

- API e banco sao a fonte de verdade.
- Supabase Realtime publica mudancas de pedidos, estoque e mensagens pelos helpers `subscribeOperationalRealtime` e `subscribeMobileRealtime`.
- Mobile usa fila local com UUID local para evitar duplicidade.
