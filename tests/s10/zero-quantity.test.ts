// Errata entry 1 as a test: last year's bug class. A quantity-0 line is a cart leftover, never a reason to
// reject the order, and a cart with only leftovers is EMPTY_CART, as it was before the contract.
import { describe, expect, it } from 'vitest';
import { captureOrder, type RawCart } from '../../src/capture/index.js';
import { checkout } from '../../src/checkout/glue.js';
import { loadStock } from '../../src/inventory/index.js';

const cart = (lines: RawCart['lines']): RawCart => ({ cartId: 'CART-0002', customer: { id: 'C1', name: 'Kavya' }, lines, placedAt: '2025-12-12T06:30:20Z' });

describe('zero-quantity lines across the seam', () => {
  it('drops the leftover and accepts the rest (CART-0002 from the replay)', () => {
    const out = checkout(cart([{ sku: 'KRT-ATTA-5K', qty: 0, unitPricePaise: 28900 }, { sku: 'KRT-BISC-6', qty: 2, unitPricePaise: 12000 }, { sku: 'KRT-DAL-1K', qty: 3, unitPricePaise: 15900 }]), loadStock());
    expect(out).toMatchObject({ status: 'accepted', reserved: [{ sku: 'KRT-BISC-6', quantity: 2 }, { sku: 'KRT-DAL-1K', quantity: 3 }] });
  });

  it('keeps EMPTY_CART for a cart of leftovers only', () => {
    expect(captureOrder(cart([{ sku: 'KRT-ATTA-5K', qty: 0, unitPricePaise: 28900 }]))).toMatchObject({ ok: false, code: 'EMPTY_CART' });
  });

  it('keeps INVALID_QTY for a negative quantity', () => {
    expect(captureOrder(cart([{ sku: 'KRT-ATTA-5K', qty: -1, unitPricePaise: 28900 }]))).toMatchObject({ ok: false, code: 'INVALID_QTY' });
  });
});
