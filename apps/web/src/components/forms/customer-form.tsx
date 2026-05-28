'use client';

import { useForm } from 'react-hook-form';
import { Button, Input, Select } from '@op/ui';

export type CustomerFormValues = {
  companyName: string;
  document: string;
  responsibleName: string;
  whatsapp: string;
  addressCity: string;
  customerType: string;
};

export function CustomerForm({ onSubmit }: { onSubmit?: (values: CustomerFormValues) => void }) {
  const { register, handleSubmit, reset } = useForm<CustomerFormValues>();
  return (
    <form
      className="grid gap-4 md:grid-cols-2"
      onSubmit={handleSubmit((values) => {
        onSubmit?.(values);
        reset();
      })}
    >
      <Input placeholder="Razao social" {...register('companyName', { required: true })} />
      <Input placeholder="Documento" {...register('document', { required: true })} />
      <Input placeholder="Responsavel" {...register('responsibleName', { required: true })} />
      <Input placeholder="WhatsApp" {...register('whatsapp')} />
      <Input placeholder="Cidade" {...register('addressCity')} />
      <Select {...register('customerType')}>
        <option value="PADARIA">Padaria</option>
        <option value="MERCADO">Mercado</option>
        <option value="RESTAURANTE">Restaurante</option>
        <option value="LANCHERIA">Lancheria</option>
        <option value="HOTEL">Hotel</option>
        <option value="OUTRO">Outro</option>
      </Select>
      <Button className="md:col-span-2" type="submit">
        Salvar cliente
      </Button>
    </form>
  );
}
