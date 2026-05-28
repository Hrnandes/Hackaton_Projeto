import { Badge } from '@op/ui';
import { statusTone } from '@/lib/status';

export function StatusBadge({ status }: { status?: string }) {
  return <Badge tone={statusTone(status) as any}>{status ?? 'N/A'}</Badge>;
}
