import { describe, expect, it } from 'vitest';
import { confirmationMessage, formatRupees } from '../../src/notify/index.js';

describe('notify (as generated)', () => {
  it('formats rupees, Indian grouping', () => {
    expect(formatRupees(1499)).toBe('₹1,499.00');
    expect(formatRupees(349900)).toBe('₹3,49,900.00');
  });
  it('writes the confirmation', () => {
    expect(confirmationMessage({ name: 'Asha', orderRef: 'CART-1', itemCount: 1, total: 1499 })).toBe("Hi Asha, your Kartly order CART-1 is confirmed: 1 item, ₹1,499.00. We'll text you when it ships.");
  });
});
