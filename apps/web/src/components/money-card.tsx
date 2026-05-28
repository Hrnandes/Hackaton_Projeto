import { formatBRL } from '@op/utils';
import { MetricCard } from './metric-card';

export function MoneyCard({ title, value, hint }: { title: string; value: number; hint?: string }) {
  return <MetricCard title={title} value={formatBRL(value)} hint={hint} />;
}
