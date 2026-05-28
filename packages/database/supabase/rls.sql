-- Execute no Supabase SQL Editor depois de aplicar as migrations Prisma.
-- A API backend deve usar service role. O frontend/mobile deve usar Supabase Auth + RLS.

alter table users enable row level security;
alter table seller_profiles enable row level security;
alter table customers enable row level security;
alter table products enable row level security;
alter table warehouses enable row level security;
alter table stocks enable row level security;
alter table stock_movements enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table visits enable row level security;
alter table map_pins enable row level security;
alter table routes enable row level security;
alter table route_stops enable row level security;
alter table whatsapp_conversations enable row level security;
alter table whatsapp_messages enable row level security;
alter table ai_agent_logs enable row level security;
alter table payments enable row level security;
alter table audit_logs enable row level security;

create policy "admin_full_users" on users for all using ((auth.jwt() ->> 'role') = 'ADMIN');
create policy "self_read_users" on users for select using (id::text = auth.uid()::text);

create policy "admin_full_customers" on customers for all using ((auth.jwt() ->> 'role') = 'ADMIN');
create policy "seller_customers" on customers for select using ("assignedSellerId"::text = auth.uid()::text);
create policy "seller_update_customers" on customers for update using ("assignedSellerId"::text = auth.uid()::text);

create policy "products_read_all" on products for select using (active = true);
create policy "products_admin_manager_write" on products for all using ((auth.jwt() ->> 'role') in ('ADMIN', 'GESTOR'));

create policy "stocks_read_privileged" on stocks for select using ((auth.jwt() ->> 'role') in ('ADMIN', 'GESTOR', 'VENDEDOR', 'FINANCEIRO'));
create policy "stock_movements_admin_manager" on stock_movements for all using ((auth.jwt() ->> 'role') in ('ADMIN', 'GESTOR', 'FINANCEIRO'));

create policy "orders_admin_full" on orders for all using ((auth.jwt() ->> 'role') = 'ADMIN');
create policy "orders_seller_read_write" on orders for all using ("sellerId"::text = auth.uid()::text);
create policy "order_items_by_order_scope" on order_items for select using (
  exists (select 1 from orders where orders.id = order_items."orderId" and (orders."sellerId"::text = auth.uid()::text or (auth.jwt() ->> 'role') in ('ADMIN','GESTOR','FINANCEIRO')))
);

create policy "visits_seller_scope" on visits for all using ("sellerId"::text = auth.uid()::text or (auth.jwt() ->> 'role') in ('ADMIN','GESTOR'));
create policy "map_pins_public_or_owner" on map_pins for select using ("isPublic" = true or "createdById"::text = auth.uid()::text or (auth.jwt() ->> 'role') in ('ADMIN','GESTOR','SUPORTE'));
create policy "map_pins_owner_write" on map_pins for all using ("createdById"::text = auth.uid()::text or (auth.jwt() ->> 'role') in ('ADMIN','GESTOR'));

create policy "routes_seller_scope" on routes for select using ("sellerId"::text = auth.uid()::text or (auth.jwt() ->> 'role') in ('ADMIN','GESTOR'));
create policy "route_stops_by_route_scope" on route_stops for select using (
  exists (select 1 from routes where routes.id = route_stops."routeId" and (routes."sellerId"::text = auth.uid()::text or (auth.jwt() ->> 'role') in ('ADMIN','GESTOR')))
);

create policy "whatsapp_support_scope" on whatsapp_conversations for select using ((auth.jwt() ->> 'role') in ('ADMIN','GESTOR','SUPORTE'));
create policy "whatsapp_messages_support_scope" on whatsapp_messages for select using ((auth.jwt() ->> 'role') in ('ADMIN','GESTOR','SUPORTE'));
create policy "ai_logs_support_scope" on ai_agent_logs for select using ((auth.jwt() ->> 'role') in ('ADMIN','GESTOR','SUPORTE'));
create policy "payments_finance_scope" on payments for select using ((auth.jwt() ->> 'role') in ('ADMIN','GESTOR','FINANCEIRO'));
create policy "audit_admin_scope" on audit_logs for select using ((auth.jwt() ->> 'role') = 'ADMIN');
