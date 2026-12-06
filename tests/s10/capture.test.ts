import { describe, expect, it } from 'vitest';
import { captureOrder, type RawCart } from '../../src/capture/index.js';

const cart = (lines: RawCart['lines']): RawCart => ({ cartId: 'CART-T1', customer: { id: 'C1', name: 'Asha' }, lines, placedAt: '2025-12-12T06:30:00Z' });
const l = (sku: string, qty: number, unitPricePaise = 10000) => ({ sku, qty, unitPricePaise });

describe('capture (as generated)', () => {
  it('drops quantity-0 lines and merges repeated SKUs', () => {
    const r = captureOrder(cart([l('A', 2), l('B', 0), l('A', 1)]));
    expect(r).toMatchObject({ ok: true, order: { lines: [{ sku: 'A', qty: 3 }], totalPaise: 30000 } });
  });
  it('rejects negative quantities and empty carts', () => {
    expect(captureOrder(cart([l('A', -1)]))).toMatchObject({ ok: false, code: 'INVALID_QTY' });
    expect(captureOrder(cart([l('A', 0)]))).toMatchObject({ ok: false, code: 'EMPTY_CART' });
  });
});
