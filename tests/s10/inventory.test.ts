import { describe, expect, it } from 'vitest';
import { loadStock, reserve } from '../../src/inventory/index.js';

const stock = loadStock();

describe('inventory (as generated)', () => {
  it('reserves what is in stock', () => {
    expect(reserve({ orderRef: 'X', items: [{ sku: 'KRT-TEA-500', quantity: 3 }] }, stock)).toEqual({ ok: true, reserved: [{ sku: 'KRT-TEA-500', quantity: 3 }] });
  });
  it('treats quantity 0 as an error: its own assumption, not capture’s', () => {
    expect(reserve({ orderRef: 'X', items: [{ sku: 'KRT-TEA-500', quantity: 0 }] }, stock)).toEqual({ ok: false, code: 'ZERO_QUANTITY', sku: 'KRT-TEA-500' });
  });
  it('reports unknown and out-of-stock SKUs', () => {
    expect(reserve({ orderRef: 'X', items: [{ sku: 'NOPE', quantity: 1 }] }, stock)).toMatchObject({ ok: false, code: 'UNKNOWN_SKU' });
    expect(reserve({ orderRef: 'X', items: [{ sku: 'KRT-IRON', quantity: 2 }] }, stock)).toMatchObject({ ok: false, code: 'OUT_OF_STOCK' });
  });
});
