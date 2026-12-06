// Generates data/s10/stock.json and data/s10/replay/opening-afternoon.jsonl: 1,000 carts shaped like last year's
// opening afternoon of Mega Saver Days. Synthetic and deterministic (mulberry32, fixed seed). Instructors only:
// the committed files are the evidence, don't regenerate them during the lab.
import { mkdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

function mulberry32(a: number) {
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const rnd = mulberry32(20261206);
const pick = <T,>(xs: readonly T[]) => xs[Math.floor(rnd() * xs.length)]!;
const int = (a: number, b: number) => a + Math.floor(rnd() * (b - a + 1));

const catalog = [
  ['KRT-TEA-500', 'Assam tea 500 g', 24900], ['KRT-ATTA-5K', 'Whole wheat atta 5 kg', 28900], ['KRT-OIL-1L', 'Sunflower oil 1 L', 16900],
  ['KRT-RICE-5K', 'Basmati rice 5 kg', 64900], ['KRT-DAL-1K', 'Toor dal 1 kg', 15900], ['KRT-SOAP-4', 'Bath soap, pack of 4', 19900],
  ['KRT-DET-2K', 'Detergent 2 kg', 39900], ['KRT-BISC-6', 'Biscuits, pack of 6', 12000], ['KRT-COFFEE-200', 'Filter coffee 200 g', 29950],
  ['KRT-GHEE-1L', 'Ghee 1 L', 64500], ['KRT-KETTLE', 'Electric kettle 1.5 L', 149900], ['KRT-MIXER', 'Mixer grinder 750 W', 349900],
  ['KRT-BOTTLE', 'Steel bottle 1 L', 59900], ['KRT-TOWEL-2', 'Bath towels, pair', 79900], ['KRT-LAMP', 'LED desk lamp', 129900],
] as const;
const scarce = [['KRT-AIRFRY', 'Air fryer 4 L (promo)', 499900, 0], ['KRT-PHONE-STD', 'Phone stand (promo)', 29900, 2], ['KRT-IRON', 'Steam iron (promo)', 189900, 1]] as const;
const stock = [
  ...catalog.map(([sku, name, pricePaise]) => ({ sku, name, pricePaise, available: 999 })),
  ...scarce.map(([sku, name, pricePaise, available]) => ({ sku, name, pricePaise, available })),
];
const price = new Map<string, number>(stock.map((s) => [s.sku, s.pricePaise]));
const names = ['Asha', 'Rahul', 'Fatima', 'Arjun', 'Lakshmi', 'Imran', 'Sneha', 'Vikram', 'Neha', 'Karan', 'Divya', 'Rohit', 'Meenal', 'Sanjay', 'Ayesha', 'Pranav', 'Kavya', 'Nikhil', 'Zoya', 'Harpreet'];

// Exact counts per kind, shuffled across the afternoon.
const kinds: string[] = [
  ...Array(37).fill('zero-mixed'), ...Array(8).fill('zero-only'), ...Array(40).fill('out-of-stock'),
  ...Array(6).fill('unknown-sku'), ...Array(4).fill('negative'), ...Array(60).fill('duplicate'),
];
while (kinds.length < 1000) kinds.push('normal');
for (let i = kinds.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kinds[i], kinds[j]] = [kinds[j]!, kinds[i]!]; }

const line = (sku: string, qty: number) => ({ sku, qty, unitPricePaise: price.get(sku) ?? 9900 });
const normalLines = () => {
  const skus = new Set<string>();
  const n = int(1, 4);
  while (skus.size < n) skus.add(pick(catalog)[0]);
  return [...skus].map((s) => line(s, int(1, 3)));
};
const start = Date.parse('2025-12-12T12:00:00+05:30');
const carts = kinds.map((kind, i) => {
  let lines = normalLines();
  if (kind === 'zero-mixed') lines.splice(int(0, lines.length), 0, line(pick(catalog)[0], 0));
  if (kind === 'zero-only') lines = [line(pick(catalog)[0], 0)];
  if (kind === 'out-of-stock') { const [sku, , , avail] = pick(scarce); lines.push(line(sku, avail + int(1, 2))); }
  if (kind === 'unknown-sku') lines.push(line('KRT-DISCONTINUED-' + int(1, 9), 1));
  if (kind === 'negative') lines[0] = { ...lines[0]!, qty: -1 };
  if (kind === 'duplicate') lines.push({ ...lines[0]! });
  return {
    cartId: `CART-${String(i + 1).padStart(4, '0')}`,
    customer: { id: `C${100000 + int(0, 89999)}`, name: pick(names) },
    lines,
    placedAt: new Date(start + i * 14_400 + int(0, 9_000)).toISOString(), // 1,000 carts over four hours
  };
});

const dir = resolve(import.meta.dirname, '../data/s10');
mkdirSync(resolve(dir, 'replay'), { recursive: true });
writeFileSync(resolve(dir, 'stock.json'), JSON.stringify(stock, null, 2) + '\n');
writeFileSync(resolve(dir, 'replay/opening-afternoon.jsonl'), carts.map((c) => JSON.stringify(c)).join('\n') + '\n');
console.log(`Wrote ${carts.length} carts and ${stock.length} stock items.`);
