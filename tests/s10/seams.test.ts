// Contract tests at both seams, over every cart from last year's opening afternoon.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { captureOrder, type RawCart } from '../../src/capture/index.js';
import { checkout } from '../../src/checkout/glue.js';
import { Order } from '../../src/contracts/order.js';
import { loadStock, reserve } from '../../src/inventory/index.js';
import { confirmationMessage } from '../../src/notify/index.js';

const carts = readFileSync(resolve(import.meta.dirname, '../../data/s10/replay/opening-afternoon.jsonl'), 'utf8')
  .trim().split('\n').map((l) => JSON.parse(l) as RawCart);
const stock = loadStock();
const rupees = (paise: number) => `₹${new Intl.NumberFormat('en-IN', { minimumFractionDigits: 2 }).format(paise / 100)}`;

describe('seam 1: capture → inventory', () => {
  it('every captured order passes the contract and inventory never sees a quantity-0 line', () => {
    let captured = 0;
    for (const cart of carts) {
      const r = captureOrder(cart);
      if (!r.ok) continue;
      captured++;
      expect(Order.safeParse(r.order).success, cart.cartId).toBe(true);
      const res = reserve({ orderRef: r.order.orderRef, items: r.order.lines.map(({ sku, quantity }) => ({ sku, quantity })) }, stock);
      expect(res.ok || res.code !== 'ZERO_QUANTITY', cart.cartId).toBe(true);
    }
    expect(captured).toBeGreaterThan(900);
  });

  it('a cart with a quantity-0 leftover is captured, not rejected', () => {
    const withLeftover = carts.filter((c) => c.lines.some((l) => l.qty === 0) && c.lines.some((l) => l.qty > 0) && c.lines.every((l) => l.qty >= 0));
    expect(withLeftover.length).toBeGreaterThan(0);
    for (const c of withLeftover) expect(captureOrder(c).ok, c.cartId).toBe(true);
  });
});

describe('seam 2: inventory → notify', () => {
  it('every confirmation states the order total in rupees and the item count', () => {
    for (const cart of carts) {
      const r = captureOrder(cart);
      if (!r.ok || checkout(cart, stock).status !== 'accepted') continue;
      const msg = confirmationMessage(r.order);
      const count = r.order.lines.reduce((n, l) => n + l.quantity, 0);
      expect(msg, cart.cartId).toContain(`${count} item${count === 1 ? '' : 's'}, ${rupees(r.order.totalPaise)}.`);
    }
  });
});
