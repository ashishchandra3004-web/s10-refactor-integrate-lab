// Behaviour of today's checkout, through its one entry point. These stay true through the refactor.
import { describe, expect, it } from 'vitest';
import type { RawCart } from '../../src/capture/index.js';
import { checkout } from '../../src/checkout/glue.js';
import { loadStock } from '../../src/inventory/index.js';

const stock = loadStock();
const cart = (lines: RawCart['lines']): RawCart => ({ cartId: 'CART-T1', customer: { id: 'C1', name: 'Asha' }, lines, placedAt: '2025-12-12T06:30:00Z' });

describe('checkout today', () => {
  it('accepts an order, reserves stock and confirms it', () => {
    const out = checkout(cart([{ sku: 'KRT-KETTLE', qty: 1, unitPricePaise: 149900 }, { sku: 'KRT-TEA-500', qty: 2, unitPricePaise: 24900 }]), stock);
    expect(out).toMatchObject({
      orderRef: 'CART-T1', status: 'accepted', reason: null,
      reserved: [{ sku: 'KRT-KETTLE', quantity: 1 }, { sku: 'KRT-TEA-500', quantity: 2 }],
    });
    expect(out.message).toMatch(/^Hi Asha, your Kartly order CART-T1 is confirmed/);
  });

  it('rejects out-of-stock promo items with a message saying which', () => {
    const out = checkout(cart([{ sku: 'KRT-AIRFRY', qty: 1, unitPricePaise: 499900 }]), stock);
    expect(out).toMatchObject({ status: 'rejected', reason: 'OUT_OF_STOCK', reserved: [] });
    expect(out.message).toContain('KRT-AIRFRY is out of stock');
  });
});
