// Order capture: turns a raw storefront cart into an Order (src/contracts/order.ts).
// Parse at the edge: the raw cart is validated against the shared contract first, so nothing invalid gets past
// capture. Then lines are normalised (quantity-0 leftovers dropped, repeated SKUs merged).
import { normaliseLines, Order } from '../contracts/order.js';

export interface RawCart {
  cartId: string;
  customer: { id: string; name: string };
  lines: { sku: string; qty: number; unitPricePaise: number }[];
  placedAt: string;
}

export type CaptureResult = { ok: true; order: Order } | { ok: false; code: 'EMPTY_CART' | 'INVALID_QTY' | 'INVALID_ORDER'; detail: string };

export function captureOrder(cart: RawCart): CaptureResult {
  const candidate = {
    orderRef: cart.cartId,
    customerId: cart.customer.id,
    customerName: cart.customer.name,
    lines: cart.lines.map((l) => ({ sku: l.sku, quantity: l.qty, unitPricePaise: l.unitPricePaise })),
    totalPaise: cart.lines.reduce((sum, l) => sum + l.qty * l.unitPricePaise, 0),
  };
  const parsed = Order.safeParse(candidate);
  if (!parsed.success) return { ok: false, code: 'INVALID_ORDER', detail: parsed.error.issues[0]?.message ?? 'invalid order' };
  const lines = normaliseLines(parsed.data.lines);
  if (lines.length === 0) return { ok: false, code: 'EMPTY_CART', detail: 'no lines with a quantity' };
  return { ok: true, order: { ...parsed.data, lines } };
}
