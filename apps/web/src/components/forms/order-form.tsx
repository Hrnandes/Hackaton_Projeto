'use client';

import { useFieldArray, useForm } from 'react-hook-form';
import { Button, Input } from '@op/ui';

type OrderFormValues = {
  customerId: string;
  items: Array<{ productId: string; quantity: number; discount: number }>;
};

export function OrderForm({ onSubmit }: { onSubmit?: (values: OrderFormValues) => void }) {
  const { register, control, handleSubmit } = useForm<OrderFormValues>({
    defaultValues: { items: [{ productId: '', quantity: 1, discount: 0 }] },
  });
  const { fields, append, remove } = useFieldArray({ control, name: 'items' });
  return (
    <form className="space-y-4" onSubmit={handleSubmit((values) => onSubmit?.(values))}>
      <Input placeholder="ID do cliente" {...register('customerId', { required: true })} />
      {fields.map((field, index) => (
        <div key={field.id} className="grid gap-3 rounded-2xl bg-freezer p-3 md:grid-cols-[1fr_120px_120px_auto]">
          <Input placeholder="ID do produto" {...register(`items.${index}.productId` as const, { required: true })} />
          <Input type="number" placeholder="Qtd" {...register(`items.${index}.quantity` as const, { valueAsNumber: true })} />
          <Input type="number" placeholder="Desconto" {...register(`items.${index}.discount` as const, { valueAsNumber: true })} />
          <Button type="button" variant="ghost" onClick={() => remove(index)}>
            Remover
          </Button>
        </div>
      ))}
      <div className="flex gap-3">
        <Button type="button" variant="secondary" onClick={() => append({ productId: '', quantity: 1, discount: 0 })}>
          Adicionar item
        </Button>
        <Button type="submit">Enviar pedido</Button>
      </div>
    </form>
  );
}
