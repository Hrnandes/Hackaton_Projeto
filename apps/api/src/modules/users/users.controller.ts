import { Body, Controller, Delete, Get, Param, Patch, Post, Query, UsePipes } from '@nestjs/common';
import { z } from 'zod';
import { CurrentUser } from '../../common/current-user.decorator.js';
import { Roles } from '../../common/roles.decorator.js';
import { ZodValidationPipe } from '../../common/zod-validation.pipe.js';
import { UsersService } from './users.service.js';
import type { AuthUser } from '@op/types';

const userSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional().nullable(),
  region: z.string().optional().nullable(),
  role: z.enum(['ADMIN', 'GESTOR', 'VENDEDOR', 'FINANCEIRO', 'SUPORTE']),
  status: z.enum(['ACTIVE', 'INACTIVE']).default('ACTIVE'),
});

const patchUserSchema = userSchema.partial();

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @Roles('ADMIN', 'GESTOR')
  list(@CurrentUser() user: AuthUser, @Query() query: Record<string, string>) {
    return this.usersService.list(user, query);
  }

  @Post()
  @Roles('ADMIN')
  @UsePipes(new ZodValidationPipe(userSchema))
  create(@Body() body: z.infer<typeof userSchema>, @CurrentUser() user: AuthUser) {
    return this.usersService.create(body, user);
  }

  @Patch(':id')
  @Roles('ADMIN')
  @UsePipes(new ZodValidationPipe(patchUserSchema))
  update(@Param('id') id: string, @Body() body: z.infer<typeof patchUserSchema>, @CurrentUser() user: AuthUser) {
    return this.usersService.update(id, body, user);
  }

  @Delete(':id')
  @Roles('ADMIN')
  remove(@Param('id') id: string, @CurrentUser() user: AuthUser) {
    return this.usersService.remove(id, user);
  }
}
