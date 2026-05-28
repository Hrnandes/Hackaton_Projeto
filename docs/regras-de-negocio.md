# Regras de negocio

## Escopo por perfil

- Vendedor ve seus clientes, visitas, pedidos e pins proprios ou publicos.
- Gestor ve vendedores, clientes e pedidos da sua regiao, alem de estoque em leitura.
- Admin ve e edita tudo.
- Financeiro acessa pedidos, pagamentos e estoque em leitura.
- Suporte acessa clientes e WhatsApp.

## Pedidos e estoque

Ao criar pedido, a API valida cliente, vendedor, produtos ativos e disponibilidade. O subtotal, desconto e total sao calculados no backend e a quantidade e reservada no estoque.

Ao entregar, a API cria `StockMovement` de saida, reduz `quantity` e `reservedQuantity` e o pedido entregue vira historico de compra.

Ao cancelar, a reserva e liberada.

## Alertas

- Cliente sem compra entregue nos ultimos 60 dias aparece como inativo.
- Cliente com 3 ou mais pedidos entregues nos ultimos 90 dias aparece como estrategico.

## IA e WhatsApp

O agente nunca inventa preco, estoque, prazo ou status. Ele escala para humano em reclamacao, negociacao financeira, cancelamento, desconto especial, baixa confianca ou mais de 3 mensagens sem resolucao.
