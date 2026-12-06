import { describe, expect, it } from 'vitest';
import { confirmationMessage, formatRupees } from '../../src/notify/index.js';

describe('notify on the Order contract', () => {
  it('formats rupees, Indian grouping', () => {
    expect(formatRupees(1499)).toBe('₹1,499.00');
  });
  it('writes the confirmation from an Order', () => {
    const msg = confirmationMessage({ orderRef: 'CART-1', customerId: 'C1', customerName: 'Asha', totalPaise: 149900, lines: [{ sku: 'KRT-KETTLE', quantity: 1, unitPricePaise: 149900 }] });
    expect(msg).toContain('Hi Asha, your Kartly order CART-1 is confirmed: 1 item');
  });
});
