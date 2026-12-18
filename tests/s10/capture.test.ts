import { describe, expect, it } from 'vitest';
import { captureOrder, type RawCart } from '../../src/capture/index.js';
import { Order } from '../../src/contracts/order.js';

const cart = (lines: RawCart['lines']): RawCart => ({ cartId: 'CART-T1', customer: { id: 'C1', name: 'Asha' }, lines, placedAt: '2025-12-12T06:30:00Z' });
const l = (sku: string, qty: number, unitPricePaise = 10000) => ({ sku, qty, unitPricePaise });

describe('capture produces an Order', () => {
  it('returns a contract Order with quantity, merged SKUs and a paise total', () => {
    const r = captureOrder(cart([l('A', 2), l('B', 1, 24900), l('A', 1)]));
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(Order.parse(r.order)).toEqual(r.order);
    expect(r.order.lines).toEqual([{ sku: 'A', quantity: 3, unitPricePaise: 10000 }, { sku: 'B', quantity: 1, unitPricePaise: 24900 }]);
    expect(r.order.totalPaise).toBe(54900);
  });

  it('rejects negative quantities and empty carts with the codes checkout already uses', () => {
    expect(captureOrder(cart([l('A', -1)]))).toMatchObject({ ok: false, code: 'INVALID_QTY' });
    expect(captureOrder(cart([]))).toMatchObject({ ok: false, code: 'EMPTY_CART' });
  });
});
