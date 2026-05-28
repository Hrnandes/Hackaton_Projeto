import { Badge } from '@op/ui';
import { statusTone } from '@/lib/status';

export function StatusBadge({ status }: { status?: string | undefined }) {
  return <Badge tone={statusTone(status) as any}>{status ?? 'N/A'}</Badge>;
}
