import { Input } from '@op/ui';

export function DateRangePicker() {
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <Input type="date" aria-label="Data inicial" />
      <Input type="date" aria-label="Data final" />
    </div>
  );
}
