import { Injectable, UnauthorizedException } from '@nestjs/common';
import { createClient } from '@supabase/supabase-js';
import { PrismaService } from '../../common/prisma.service.js';

@Injectable()
export class AuthService {
  constructor(private readonly prisma: PrismaService) {}

  async login(email: string, password: string) {
    const mockMode = process.env.MOCK_EXTERNAL_SERVICES !== 'false';
    if (mockMode) {
      const user = await this.prisma.user.findUnique({ where: { email } });
      if (!user || user.status !== 'ACTIVE') throw new UnauthorizedException('Credenciais invalidas.');
      return {
        data: {
          accessToken: `mock-token-${user.id}`,
          tokenType: 'Bearer',
          user: {
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            region: user.region,
          },
        },
      };
    }

    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey) {
      throw new UnauthorizedException('Supabase Auth nao configurado.');
    }

    const supabase = createClient(supabaseUrl, supabaseAnonKey);
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) throw new UnauthorizedException('Credenciais invalidas.');
    return {
      data: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        tokenType: data.session.token_type,
        expiresAt: data.session.expires_at,
        user: data.user,
      },
    };
  }

  async logout(token: string) {
    const mockMode = process.env.MOCK_EXTERNAL_SERVICES !== 'false';
    if (mockMode) return { data: { ok: true } };
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseKey) return { data: { ok: true } };
    const supabase = createClient(supabaseUrl, supabaseKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
    });
    await supabase.auth.signOut();
    return { data: { ok: true } };
  }
}
