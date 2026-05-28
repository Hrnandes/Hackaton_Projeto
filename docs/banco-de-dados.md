# Banco de dados

O schema Prisma esta em `packages/database/prisma/schema.prisma`.

## Principais entidades

- Usuarios e perfis de vendedor.
- Clientes com geolocalizacao, consentimento WhatsApp e status comercial.
- Produtos, depositos, estoque e movimentos.
- Pedidos, itens e pagamentos.
- Visitas, pins, rotas e paradas.
- Conversas WhatsApp, mensagens e logs do agente de IA.
- AuditLog para acoes sensiveis.

## Indices

Foram incluidos indices para latitude/longitude de clientes e pins, vendedor do cliente, cliente/vendedor/status do pedido, produto/deposito do estoque e telefone de conversa WhatsApp.

## RLS

O arquivo `packages/database/supabase/rls.sql` habilita RLS e cria politicas baseadas em `auth.uid()` e claims de role. Ajuste claims no Supabase Auth para refletir os perfis `ADMIN`, `GESTOR`, `VENDEDOR`, `FINANCEIRO` e `SUPORTE`.
