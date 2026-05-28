import { Card } from '@op/ui';

export function MetricCard({
  title,
  value,
  hint,
}: {
  title: string;
  value: string | number;
  hint?: string | undefined;
}) {
  return (
    <Card className="animate-rise-in overflow-hidden">
      <p className="text-sm font-semibold text-slate-500">{title}</p>
      <strong className="mt-3 block text-3xl font-black text-slate-950">{value}</strong>
      {hint ? <p className="mt-2 text-xs text-slate-500">{hint}</p> : null}
    </Card>
  );
}
