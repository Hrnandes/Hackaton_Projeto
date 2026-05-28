import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { createClient } from '@supabase/supabase-js';
import type { AuthUser } from '@op/types';
import { IS_PUBLIC_KEY } from './public.decorator.js';
import { PrismaService } from './prisma.service.js';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const request = context.switchToHttp().getRequest();
    const mockMode = process.env.MOCK_EXTERNAL_SERVICES !== 'false';
    const bearer = this.getBearerToken(request.headers.authorization);

    if (mockMode) {
      const email = request.headers['x-user-email'] ?? 'admin@op.local';
      if (!process.env.DATABASE_URL) {
        request.user = this.toMockAuthUser(String(email));
        return true;
      }

      const user = await this.prisma.user.findUnique({ where: { email: String(email) } });
      if (!user) throw new UnauthorizedException('Usuario mock nao encontrado.');
      request.user = this.toAuthUser(user);
      return true;
    }

    if (!bearer) throw new UnauthorizedException('Token ausente.');
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey)
      throw new UnauthorizedException('Supabase Auth nao configurado.');

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { data, error } = await supabase.auth.getUser(bearer);
    if (error || !data.user?.email) throw new UnauthorizedException('Token invalido.');

    const appUser = await this.prisma.user.findUnique({ where: { email: data.user.email } });
    if (!appUser || appUser.status !== 'ACTIVE')
      throw new UnauthorizedException('Usuario inativo.');
    request.user = this.toAuthUser(appUser);
    return true;
  }

  private getBearerToken(header?: string) {
    if (!header?.startsWith('Bearer ')) return null;
    return header.slice('Bearer '.length);
  }

  private toMockAuthUser(email: string): AuthUser {
    return {
      id: 'dev-admin',
      name: 'Admin Local',
      email,
      phone: null,
      role: 'ADMIN',
      region: null,
    };
  }

  private toAuthUser(user: {
    id: string;
    name: string;
    email: string;
    phone: string | null;
    role: AuthUser['role'];
    region: string | null;
  }): AuthUser {
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      region: user.region,
    };
  }
}
