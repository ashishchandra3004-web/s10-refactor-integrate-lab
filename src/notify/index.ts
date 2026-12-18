// Notification: writes the SMS a customer gets, from the Order contract.
// Money arrives as integer paise (like everywhere inside checkout) and is formatted here, at the edge.
import type { Order } from '../contracts/order.js';

const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: 2 });

export function formatPaise(paise: number): string {
  if (!Number.isInteger(paise)) throw new Error(`formatPaise expects integer paise, got ${paise}`);
  return inr.format(paise / 100);
}

export function confirmationMessage(order: Order): string {
  const count = order.lines.reduce((n, l) => n + l.quantity, 0);
  const items = count === 1 ? '1 item' : `${count} items`;
  return `Hi ${order.customerName}, your Kartly order ${order.orderRef} is confirmed: ${items}, ${formatPaise(order.totalPaise)}. We'll text you when it ships.`;
}

export function rejectionMessage(name: string, orderRef: string, reason: string): string {
  return `Sorry ${name}, we couldn't place order ${orderRef}: ${reason}. You have not been charged.`;
}
