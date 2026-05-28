'use client';

import { useForm } from 'react-hook-form';
import { Button, Input, Select } from '@op/ui';

type StockMovementValues = {
  productId: string;
  warehouseId: string;
  type: string;
  quantity: number;
  reason?: string;
};

export function StockMovementForm({ onSubmit }: { onSubmit?: (values: StockMovementValues) => void }) {
  const { register, handleSubmit } = useForm<StockMovementValues>({ defaultValues: { type: 'IN' } });
  return (
    <form className="grid gap-4 md:grid-cols-2" onSubmit={handleSubmit((values) => onSubmit?.(values))}>
      <Input placeholder="ID do produto" {...register('productId', { required: true })} />
      <Input placeholder="ID do deposito" {...register('warehouseId', { required: true })} />
      <Select {...register('type')}>
        <option value="IN">Entrada</option>
        <option value="OUT">Saida</option>
        <option value="ADJUSTMENT">Ajuste</option>
        <option value="RETURN">Retorno</option>
        <option value="LOSS">Perda</option>
      </Select>
      <Input type="number" placeholder="Quantidade" {...register('quantity', { valueAsNumber: true })} />
      <Input className="md:col-span-2" placeholder="Motivo" {...register('reason')} />
      <Button type="submit">Registrar movimento</Button>
    </form>
  );
}
