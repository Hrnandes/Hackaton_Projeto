import { Select } from '@op/ui';

export function SellerSelector({ sellers = [] }: { sellers?: Array<{ id: string; name: string }> }) {
  return (
    <Select aria-label="Selecionar vendedor">
      <option value="">Todos os vendedores</option>
      {sellers.map((seller) => (
        <option key={seller.id} value={seller.id}>
          {seller.name}
        </option>
      ))}
    </Select>
  );
}
