'use client';

import { useForm } from 'react-hook-form';
import { Button, Input } from '@op/ui';

export type ProductFormValues = {
  name: string;
  sku: string;
  category: string;
  salePrice: number;
  minimumStock: number;
};

export function ProductForm({ onSubmit }: { onSubmit?: (values: ProductFormValues) => void }) {
  const { register, handleSubmit, reset } = useForm<ProductFormValues>();
  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={handleSubmit((values) => {
        onSubmit?.(values);
        reset();
      })}
    >
      <Input placeholder="Nome do produto" {...register('name', { required: true })} />
      <Input placeholder="SKU" {...register('sku', { required: true })} />
      <Input placeholder="Categoria" {...register('category', { required: true })} />
      <Input
        placeholder="Preco de venda"
        type="number"
        step="0.01"
        {...register('salePrice', { valueAsNumber: true })}
      />
      <Input
        placeholder="Estoque minimo"
        type="number"
        {...register('minimumStock', { valueAsNumber: true })}
      />
      <Button type="submit">Salvar produto</Button>
    </form>
  );
}
