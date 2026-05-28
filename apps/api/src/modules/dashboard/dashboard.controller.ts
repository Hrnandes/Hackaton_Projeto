import { Controller, Get, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { DashboardService } from './dashboard.service.js';
import type { AuthUser } from '@op/types';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('summary')
  summary(@CurrentUser() user: AuthUser) {
    return this.dashboardService.summary(user);
  }

  @Get('sales-by-seller')
  salesBySeller(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.dashboardService.salesBySeller(user, query);
  }

  @Get('sales-by-product')
  salesByProduct(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.dashboardService.salesByProduct(user, query);
  }

  @Get('sales-by-region')
  salesByRegion(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.dashboardService.salesByRegion(user, query);
  }

  @Get('inactive-customers')
  inactiveCustomers(@CurrentUser() user: AuthUser) {
    return this.dashboardService.inactiveCustomers(user);
  }

  @Get('strategic-customers')
  strategicCustomers(@CurrentUser() user: AuthUser) {
    return this.dashboardService.strategicCustomers(user);
  }

  @Get('stock-alerts')
  stockAlerts() {
    return this.dashboardService.stockAlerts();
  }

  @Get('map-summary')
  mapSummary(@CurrentUser() user: AuthUser) {
    return this.dashboardService.mapSummary(user);
  }
}
