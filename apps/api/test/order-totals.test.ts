import { describe, expect, it } from 'vitest';
import { calculateOrderTotals } from '@op/utils';

describe('calculateOrderTotals', () => {
  it('calcula subtotal, desconto e total', () => {
    const result = calculateOrderTotals(
      [
        { quantity: 2, unitPrice: 10, discount: 1 },
        { quantity: 3, unitPrice: 5, discount: 0 },
      ],
      2,
    );
    expect(result).toEqual({ subtotal: 35, discount: 3, total: 32 });
  });

  it('nao permite total negativo', () => {
    const result = calculateOrderTotals([{ quantity: 1, unitPrice: 10, discount: 20 }], 5);
    expect(result.total).toBe(0);
  });
});
