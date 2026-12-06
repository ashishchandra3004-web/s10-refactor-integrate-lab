import { describe, expect, it } from 'vitest';
import type { Order } from '../../src/contracts/order.js';
import { confirmationMessage, formatPaise } from '../../src/notify/index.js';

const order: Order = { orderRef: 'CART-0001', customerId: 'C1', customerName: 'Asha', totalPaise: 149900,
  lines: [{ sku: 'KRT-KETTLE', quantity: 1, unitPricePaise: 149900 }] };

describe('notify on the Order contract', () => {
  it('formats paise at the edge', () => {
    expect(formatPaise(149900)).toBe('₹1,499.00');
    expect(formatPaise(29950)).toBe('₹299.50');
    expect(formatPaise(34990000)).toBe('₹3,49,900.00');
  });

  it('writes the same confirmation the old adapter produced', () => {
    expect(confirmationMessage(order)).toBe("Hi Asha, your Kartly order CART-0001 is confirmed: 1 item, ₹1,499.00. We'll text you when it ships.");
  });

  it('refuses a rupee amount passed by mistake', () => {
    expect(() => formatPaise(1499.5)).toThrow(/integer paise/);
  });
});
