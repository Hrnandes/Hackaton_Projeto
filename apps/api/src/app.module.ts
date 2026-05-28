import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthGuard } from './common/auth.guard.js';
import { RolesGuard } from './common/roles.guard.js';
import { CommonModule } from './common/common.module.js';
import { IntegrationsModule } from './integrations/integrations.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { CustomersModule } from './modules/customers/customers.module.js';
import { ProductsModule } from './modules/products/products.module.js';
import { StockModule } from './modules/stock/stock.module.js';
import { OrdersModule } from './modules/orders/orders.module.js';
import { VisitsModule } from './modules/visits/visits.module.js';
import { MapModule } from './modules/map/map.module.js';
import { RoutesModule } from './modules/routes/routes.module.js';
import { DashboardModule } from './modules/dashboard/dashboard.module.js';
import { WhatsAppModule } from './modules/whatsapp/whatsapp.module.js';
import { AiModule } from './modules/ai/ai.module.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({ envFilePath: ['.env', '../../.env'], isGlobal: true }),
    ThrottlerModule.forRoot([{ ttl: 60_000, limit: 120 }]),
    CommonModule,
    IntegrationsModule,
    AuthModule,
    UsersModule,
    CustomersModule,
    ProductsModule,
    StockModule,
    OrdersModule,
    VisitsModule,
    MapModule,
    RoutesModule,
    DashboardModule,
    WhatsAppModule,
    AiModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
  controllers: [HealthController],
})
export class AppModule {}
