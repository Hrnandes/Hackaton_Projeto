# API

Base local: `http://localhost:3333`.

Em modo mock, envie `x-user-email: admin@op.local` ou `x-user-email: vendedor1@op.local`.

## Endpoints

- Auth: `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
- Users: `GET /users`, `POST /users`, `PATCH /users/:id`, `DELETE /users/:id`.
- Customers: CRUD, pedidos, visitas, resumo, exportacao LGPD e anonimizacao.
- Products: `GET /products`, `POST /products`, `PATCH /products/:id`, `DELETE /products/:id`.
- Stock: `GET /stock`, `POST /stock/movement`, `GET /stock/movements`, `GET /stock/low-stock`.
- Orders: CRUD e transicoes `approve`, `separate`, `deliver`, `cancel`.
- Visits: listagem, criacao e consultas por cliente/vendedor.
- Map: pins, heatmap, nearby, geocode e reverse-geocode.
- Routes: rotas e paradas.
- Dashboard: summary, vendas, alertas, clientes inativos/estrategicos e mapa.
- WhatsApp: webhook Meta, envio de texto/template e inbox.
- AI: atendimento, proxima acao, resumo e sugestao de pedido.

Todos os endpoints de escrita usam Zod e RBAC.
