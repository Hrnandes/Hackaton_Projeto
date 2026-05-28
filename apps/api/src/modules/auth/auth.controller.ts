import { Body, Controller, Get, Post, Req, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Public } from '../../common/public.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { AuthService } from './auth.service.js';
import type { AuthUser } from '@op/types';

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('login')
  @UsePipes(new ZodValidationPipe(loginSchema))
  login(@Body() body: z.infer<typeof loginSchema>) {
    return this.authService.login(body.email, body.password);
  }

  @Post('logout')
  logout(@Req() request: Request) {
    const token = String((request.headers as any)?.authorization ?? '').replace('Bearer ', '');
    return this.authService.logout(token);
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return { data: user };
  }
}
