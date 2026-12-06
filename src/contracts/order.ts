// The Order contract: one shape and one set of validity rules for capture, inventory and notify.
// Money is integer paise everywhere inside; it is formatted only at the edge (the customer's message).
import { z } from 'zod';

export const OrderLine = z.object({
  sku: z.string().min(1),
  quantity: z.number().int().min(1), // a valid order line has at least one item
  unitPricePaise: z.number().int().nonnegative(),
});
export type OrderLine = z.infer<typeof OrderLine>;

export const Order = z.object({
  orderRef: z.string().min(1),
  customerId: z.string().min(1),
  customerName: z.string().min(1),
  lines: z.array(OrderLine).min(1),
  totalPaise: z.number().int().nonnegative(),
});
export type Order = z.infer<typeof Order>;

// Cart leftovers are not order lines: drop quantity-0 lines and merge repeated SKUs. Run this BEFORE validating.
export function normaliseLines(lines: { sku: string; quantity: number; unitPricePaise: number }[]): OrderLine[] {
  const merged = new Map<string, OrderLine>();
  for (const l of lines) {
    if (l.quantity === 0) continue;
    const prev = merged.get(l.sku);
    merged.set(l.sku, prev ? { ...prev, quantity: prev.quantity + l.quantity } : { ...l });
  }
  return [...merged.values()];
}
