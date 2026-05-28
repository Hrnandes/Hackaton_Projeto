import { Controller, Get } from '@nestjs/common';
import { Public } from './common/public.decorator.js';

@Controller('health')
export class HealthController {
  @Public()
  @Get()
  check() {
    return {
      status: 'ok',
      database: process.env.DATABASE_URL ? 'configured' : 'not_configured',
      mockExternalServices: process.env.MOCK_EXTERNAL_SERVICES !== 'false',
    };
  }
}
