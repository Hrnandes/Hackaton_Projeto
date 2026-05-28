import { createClient } from '@supabase/supabase-js';

export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL ?? 'http://localhost:54321',
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? 'dev-anon-key',
);

export function subscribeOperationalRealtime(onChange: (payload: unknown) => void) {
  return supabase
    .channel('op-operational-sync')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'stocks' }, onChange)
    .on('postgres_changes', { event: '*', schema: 'public', table: 'whatsapp_messages' }, onChange)
    .subscribe();
}
