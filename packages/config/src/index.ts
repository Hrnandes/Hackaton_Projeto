import { z } from 'zod';

export const timezone = 'America/Sao_Paulo';
export const currency = 'BRL';

export const envSchema = z.object({
  DATABASE_URL: z.string().optional(),
  DIRECT_URL: z.string().optional(),
  SUPABASE_URL: z.string().optional(),
  SUPABASE_ANON_KEY: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  GOOGLE_MAPS_API_KEY: z.string().optional(),
  WHATSAPP_ACCESS_TOKEN: z.string().optional(),
  WHATSAPP_PHONE_NUMBER_ID: z.string().optional(),
  WHATSAPP_VERIFY_TOKEN: z.string().optional(),
  WHATSAPP_BUSINESS_ACCOUNT_ID: z.string().optional(),
  META_APP_SECRET: z.string().optional(),
  OPENAI_API_KEY: z.string().optional(),
  APP_URL: z.string().url().default('http://localhost:3000'),
  API_URL: z.string().url().default('http://localhost:3333'),
  JWT_SECRET: z.string().default('dev-secret-change-me'),
  MOCK_EXTERNAL_SERVICES: z.coerce.boolean().default(true),
});

export type AppEnv = z.infer<typeof envSchema>;

export function parseEnv(env: Record<string, string | undefined>): AppEnv {
  return envSchema.parse(env);
}

export const roleHierarchy = {
  ADMIN: 5,
  GESTOR: 4,
  FINANCEIRO: 3,
  SUPORTE: 2,
  VENDEDOR: 1,
} as const;

export const publicPinTypes = ['CLIENTE', 'LEAD', 'CONCORRENTE', 'PONTO_INTERESSE', 'OPORTUNIDADE'];
