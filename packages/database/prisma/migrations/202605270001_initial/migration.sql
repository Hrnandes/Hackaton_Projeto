create extension if not exists "pgcrypto";

create type "Role" as enum ('ADMIN','GESTOR','VENDEDOR','FINANCEIRO','SUPORTE');
create type "UserStatus" as enum ('ACTIVE','INACTIVE');
create type "CustomerType" as enum ('PADARIA','MERCADO','RESTAURANTE','LANCHERIA','HOTEL','OUTRO');
create type "CustomerStatus" as enum ('LEAD','PROSPECT','ACTIVE','INACTIVE','LOST');
create type "StockMovementType" as enum ('IN','OUT','ADJUSTMENT','RETURN','LOSS');
create type "StockReferenceType" as enum ('PURCHASE','SALE','MANUAL','RETURN','DAMAGE');
create type "OrderStatus" as enum ('DRAFT','SENT','APPROVED','SEPARATING','OUT_FOR_DELIVERY','DELIVERED','CANCELLED');
create type "PaymentStatus" as enum ('PENDING','PAID','OVERDUE','PARTIAL');
create type "MapPinType" as enum ('CLIENTE','LEAD','CONCORRENTE','PONTO_INTERESSE','EQUIPAMENTO','OPORTUNIDADE');
create type "RouteStatus" as enum ('PLANNED','IN_PROGRESS','FINISHED','CANCELLED');
create type "WhatsAppConversationStatus" as enum ('OPEN','WAITING_CUSTOMER','WAITING_AGENT','CLOSED');
create type "WhatsAppDirection" as enum ('INBOUND','OUTBOUND');
create type "WhatsAppMessageType" as enum ('TEXT','IMAGE','AUDIO','DOCUMENT','TEMPLATE','INTERACTIVE');
create type "PaymentMethod" as enum ('PIX','BOLETO','CASH','CARD','TRANSFER');
create type "PaymentRecordStatus" as enum ('PENDING','PAID','OVERDUE','CANCELLED');

create table users (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null unique,
  phone text,
  region text,
  role "Role" not null,
  status "UserStatus" not null default 'ACTIVE',
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table seller_profiles (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null unique references users(id) on delete cascade,
  region text not null,
  "commissionRate" numeric(5,2) not null default 0,
  active boolean not null default true,
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  "companyName" text not null,
  "tradeName" text,
  document text not null unique,
  "stateRegistration" text,
  "responsibleName" text not null,
  phone text,
  whatsapp text,
  email text,
  "addressStreet" text not null,
  "addressNumber" text not null,
  "addressDistrict" text not null,
  "addressCity" text not null,
  "addressState" text not null,
  "addressZip" text not null,
  latitude numeric(10,7),
  longitude numeric(10,7),
  "customerType" "CustomerType" not null,
  status "CustomerStatus" not null default 'LEAD',
  "assignedSellerId" uuid references users(id) on delete set null,
  notes text,
  "whatsappConsent" boolean not null default false,
  "whatsappConsentAt" timestamp(3),
  "anonymizedAt" timestamp(3),
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table products (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  sku text not null unique,
  category text not null,
  description text,
  unit text not null,
  "packageQuantity" integer not null,
  "costPrice" numeric(12,2) not null,
  "salePrice" numeric(12,2) not null,
  "minimumStock" integer not null default 0,
  active boolean not null default true,
  "imageUrl" text,
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table warehouses (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  address text not null,
  latitude numeric(10,7),
  longitude numeric(10,7),
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table stocks (
  id uuid primary key default gen_random_uuid(),
  "productId" uuid not null references products(id) on delete cascade,
  "warehouseId" uuid not null references warehouses(id) on delete cascade,
  quantity integer not null default 0,
  "reservedQuantity" integer not null default 0,
  "updatedAt" timestamp(3) not null default current_timestamp,
  constraint stocks_product_warehouse_unique unique ("productId", "warehouseId")
);

create table stock_movements (
  id uuid primary key default gen_random_uuid(),
  "productId" uuid not null references products(id) on delete restrict,
  "warehouseId" uuid not null references warehouses(id) on delete restrict,
  type "StockMovementType" not null,
  quantity integer not null,
  reason text,
  "referenceType" "StockReferenceType",
  "referenceId" text,
  "createdById" uuid references users(id) on delete set null,
  "createdAt" timestamp(3) not null default current_timestamp
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  "customerId" uuid not null references customers(id) on delete restrict,
  "sellerId" uuid not null references users(id) on delete restrict,
  status "OrderStatus" not null default 'DRAFT',
  "paymentStatus" "PaymentStatus" not null default 'PENDING',
  subtotal numeric(12,2) not null default 0,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null default 0,
  notes text,
  "deliveryDate" timestamp(3),
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  "orderId" uuid not null references orders(id) on delete cascade,
  "productId" uuid not null references products(id) on delete restrict,
  quantity integer not null,
  "unitPrice" numeric(12,2) not null,
  discount numeric(12,2) not null default 0,
  total numeric(12,2) not null
);

create table visits (
  id uuid primary key default gen_random_uuid(),
  "customerId" uuid not null references customers(id) on delete cascade,
  "sellerId" uuid not null references users(id) on delete restrict,
  "visitDate" timestamp(3) not null,
  latitude numeric(10,7) not null,
  longitude numeric(10,7) not null,
  objective text not null,
  result text,
  notes text,
  "nextAction" text,
  "nextVisitDate" timestamp(3),
  "createdAt" timestamp(3) not null default current_timestamp
);

create table map_pins (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  type "MapPinType" not null,
  latitude numeric(10,7) not null,
  longitude numeric(10,7) not null,
  address text,
  "isPublic" boolean not null default true,
  "createdById" uuid references users(id) on delete set null,
  "customerId" uuid references customers(id) on delete set null,
  metadata jsonb,
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table routes (
  id uuid primary key default gen_random_uuid(),
  "sellerId" uuid not null references users(id) on delete restrict,
  date timestamp(3) not null,
  name text not null,
  status "RouteStatus" not null default 'PLANNED',
  "createdAt" timestamp(3) not null default current_timestamp
);

create table route_stops (
  id uuid primary key default gen_random_uuid(),
  "routeId" uuid not null references routes(id) on delete cascade,
  "customerId" uuid not null references customers(id) on delete restrict,
  sequence integer not null,
  "estimatedArrival" timestamp(3),
  visited boolean not null default false,
  notes text,
  constraint route_stops_route_sequence_unique unique ("routeId", sequence)
);

create table whatsapp_conversations (
  id uuid primary key default gen_random_uuid(),
  "customerId" uuid references customers(id) on delete set null,
  phone text not null,
  status "WhatsAppConversationStatus" not null default 'OPEN',
  "assignedUserId" uuid references users(id) on delete set null,
  "lastMessageAt" timestamp(3),
  "createdAt" timestamp(3) not null default current_timestamp,
  "updatedAt" timestamp(3) not null default current_timestamp
);

create table whatsapp_messages (
  id uuid primary key default gen_random_uuid(),
  "conversationId" uuid not null references whatsapp_conversations(id) on delete cascade,
  direction "WhatsAppDirection" not null,
  "senderName" text,
  phone text not null,
  "messageType" "WhatsAppMessageType" not null default 'TEXT',
  content text not null,
  "whatsappMessageId" text,
  metadata jsonb,
  "createdAt" timestamp(3) not null default current_timestamp
);

create table ai_agent_logs (
  id uuid primary key default gen_random_uuid(),
  "conversationId" uuid not null references whatsapp_conversations(id) on delete cascade,
  input text not null,
  output text not null,
  intent text not null,
  confidence numeric(4,3) not null,
  "escalatedToHuman" boolean not null default false,
  "escalationReason" text,
  "createdAt" timestamp(3) not null default current_timestamp
);

create table payments (
  id uuid primary key default gen_random_uuid(),
  "orderId" uuid not null references orders(id) on delete cascade,
  "customerId" uuid not null references customers(id) on delete restrict,
  amount numeric(12,2) not null,
  "dueDate" timestamp(3) not null,
  "paidAt" timestamp(3),
  status "PaymentRecordStatus" not null default 'PENDING',
  method "PaymentMethod" not null,
  "createdAt" timestamp(3) not null default current_timestamp
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid references users(id) on delete set null,
  action text not null,
  entity text not null,
  "entityId" text not null,
  "oldValue" jsonb,
  "newValue" jsonb,
  "createdAt" timestamp(3) not null default current_timestamp
);

create index users_role_idx on users(role);
create index users_region_idx on users(region);
create index seller_profiles_region_idx on seller_profiles(region);
create index customers_latitude_longitude_idx on customers(latitude, longitude);
create index customers_assigned_seller_idx on customers("assignedSellerId");
create index customers_status_idx on customers(status);
create index customers_city_state_idx on customers("addressCity", "addressState");
create index products_category_idx on products(category);
create index products_active_idx on products(active);
create index stocks_product_warehouse_idx on stocks("productId", "warehouseId");
create index stock_movements_product_idx on stock_movements("productId");
create index stock_movements_warehouse_idx on stock_movements("warehouseId");
create index stock_movements_type_idx on stock_movements(type);
create index stock_movements_created_at_idx on stock_movements("createdAt");
create index orders_customer_idx on orders("customerId");
create index orders_seller_idx on orders("sellerId");
create index orders_status_idx on orders(status);
create index orders_created_at_idx on orders("createdAt");
create index order_items_order_idx on order_items("orderId");
create index order_items_product_idx on order_items("productId");
create index visits_customer_idx on visits("customerId");
create index visits_seller_idx on visits("sellerId");
create index visits_visit_date_idx on visits("visitDate");
create index map_pins_latitude_longitude_idx on map_pins(latitude, longitude);
create index map_pins_type_idx on map_pins(type);
create index map_pins_created_by_idx on map_pins("createdById");
create index routes_seller_idx on routes("sellerId");
create index routes_date_idx on routes(date);
create index routes_status_idx on routes(status);
create index route_stops_route_idx on route_stops("routeId");
create index route_stops_customer_idx on route_stops("customerId");
create index whatsapp_conversations_phone_idx on whatsapp_conversations(phone);
create index whatsapp_conversations_status_idx on whatsapp_conversations(status);
create index whatsapp_conversations_last_message_idx on whatsapp_conversations("lastMessageAt");
create index whatsapp_messages_conversation_idx on whatsapp_messages("conversationId");
create index whatsapp_messages_created_at_idx on whatsapp_messages("createdAt");
create index ai_agent_logs_conversation_idx on ai_agent_logs("conversationId");
create index ai_agent_logs_created_at_idx on ai_agent_logs("createdAt");
create index payments_order_idx on payments("orderId");
create index payments_customer_idx on payments("customerId");
create index payments_status_idx on payments(status);
create index payments_due_date_idx on payments("dueDate");
create index audit_logs_user_idx on audit_logs("userId");
create index audit_logs_entity_idx on audit_logs(entity, "entityId");
create index audit_logs_created_at_idx on audit_logs("createdAt");
