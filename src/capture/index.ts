// Order capture: turns a raw storefront cart into an Order (src/contracts/order.ts).
// Rules, in order: a negative or fractional qty is an error (INVALID_QTY); quantity-0 lines are cart leftovers and
// are dropped; repeated SKUs are merged; nothing left is an error (EMPTY_CART). Then the contract validates.
import { normaliseLines, Order } from '../contracts/order.js';

export interface RawCart {
  cartId: string;
  customer: { id: string; name: string };
  lines: { sku: string; qty: number; unitPricePaise: number }[];
  placedAt: string;
}

export type CaptureResult = { ok: true; order: Order } | { ok: false; code: 'EMPTY_CART' | 'INVALID_QTY' | 'INVALID_ORDER'; detail: string };

export function captureOrder(cart: RawCart): CaptureResult {
  const bad = cart.lines.find((l) => !Number.isInteger(l.qty) || l.qty < 0);
  if (bad) return { ok: false, code: 'INVALID_QTY', detail: `${bad.sku} has qty ${bad.qty}` };
  const lines = normaliseLines(cart.lines.map((l) => ({ sku: l.sku, quantity: l.qty, unitPricePaise: l.unitPricePaise })));
  if (lines.length === 0) return { ok: false, code: 'EMPTY_CART', detail: 'no lines with a quantity' };
  const parsed = Order.safeParse({
    orderRef: cart.cartId,
    customerId: cart.customer.id,
    customerName: cart.customer.name,
    lines,
    totalPaise: lines.reduce((sum, l) => sum + l.quantity * l.unitPricePaise, 0),
  });
  if (!parsed.success) return { ok: false, code: 'INVALID_ORDER', detail: parsed.error.issues[0]?.message ?? 'invalid order' };
  return { ok: true, order: parsed.data };
}
