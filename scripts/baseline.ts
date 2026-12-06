// The baseline: what today's checkout does with last year's opening afternoon, right or wrong.
//   npm run baseline:capture   replays data/s10/replay/opening-afternoon.jsonl through checkout() and writes
//                              baseline/opening-afternoon.json (one outcome per cart). Do this BEFORE changing code.
//   npm run baseline:compare   replays again and lists every cart whose outcome changed.
//                              Options: --show N (examples per kind, default 3), --times N (replay N times, timed)
// The baseline is a characterization record, not a spec: if it says something odd, raise it; don't "fix" it here.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { RawCart } from '../src/capture/index.js';
import { checkout } from '../src/checkout/glue.js';
import type { Outcome } from '../src/checkout/outcome.js';
import { loadStock } from '../src/inventory/index.js';

const root = resolve(import.meta.dirname, '..');
const BASE = resolve(root, 'baseline/opening-afternoon.json');
const args = process.argv.slice(2);
const mode = args[0];
const opt = (name: string, d: number) => (args.includes(name) ? Number(args[args.indexOf(name) + 1]) : d);

function replay(): Outcome[] {
  const stock = loadStock();
  const carts = readFileSync(resolve(root, 'data/s10/replay/opening-afternoon.jsonl'), 'utf8').trim().split('\n').map((l) => JSON.parse(l) as RawCart);
  return carts.map((c) => {
    try { return checkout(c, stock); } catch (e) {
      return { orderRef: c.cartId, status: 'rejected', reason: `THREW: ${(e as Error).message.split('\n')[0]}`, reserved: [], message: '' };
    }
  });
}

const n = (x: number) => x.toLocaleString('en-US');
function summary(outcomes: Outcome[]) {
  const acc = outcomes.filter((o) => o.status === 'accepted').length;
  const reasons = new Map<string, number>();
  for (const o of outcomes) if (o.reason) reasons.set(o.reason, (reasons.get(o.reason) ?? 0) + 1);
  return `${n(acc)} accepted, ${n(outcomes.length - acc)} rejected (${[...reasons].map(([r, c]) => `${r} ${c}`).join(', ')})`;
}

if (mode === 'capture') {
  if (existsSync(BASE) && !args.includes('--force')) {
    console.error('✗ baseline/opening-afternoon.json already exists. A baseline is captured once, before any change.\n  (Instructors re-capturing on purpose: --force)');
    process.exit(1);
  }
  const outcomes = replay();
  mkdirSync(resolve(root, 'baseline'), { recursive: true });
  writeFileSync(BASE, JSON.stringify(outcomes, null, 1) + '\n');
  console.log(`Captured ${n(outcomes.length)} outcomes: ${summary(outcomes)}`);
  console.log('Wrote baseline/opening-afternoon.json. Commit it before you change any code.');
} else if (mode === 'compare') {
  if (!existsSync(BASE)) { console.error('✗ No baseline yet. Run: npm run baseline:capture'); process.exit(1); }
  const base = new Map((JSON.parse(readFileSync(BASE, 'utf8')) as Outcome[]).map((o) => [o.orderRef, o]));
  const times = opt('--times', 1);
  const t0 = performance.now();
  let now: Outcome[] = [];
  for (let i = 0; i < times; i++) now = replay();
  const ms = performance.now() - t0;
  const kinds: [string, (b: Outcome, a: Outcome) => boolean][] = [
    ['accepted → rejected', (b, a) => b.status === 'accepted' && a.status === 'rejected'],
    ['rejected → accepted', (b, a) => b.status === 'rejected' && a.status === 'accepted'],
    ['rejection reason changed', (b, a) => b.reason !== a.reason],
    ['reserved stock changed', (b, a) => JSON.stringify(b.reserved) !== JSON.stringify(a.reserved)],
    ['customer message changed', (b, a) => b.message !== a.message],
  ];
  const buckets = new Map<string, { b: Outcome; a: Outcome }[]>(kinds.map(([k]) => [k, []]));
  for (const a of now) {
    const b = base.get(a.orderRef);
    if (!b) continue;
    const kind = kinds.find(([, f]) => f(b, a));
    if (kind) buckets.get(kind[0])!.push({ b, a });
  }
  const changed = [...buckets.values()].reduce((s, x) => s + x.length, 0);
  console.log(`Replayed ${n(now.length)} carts against baseline/opening-afternoon.json${times > 1 ? ` ${times} times in ${n(Math.round(ms))} ms (${Math.round((now.length * times) / (ms / 1000)).toLocaleString('en-US')} carts/s)` : ''}`);
  console.log(`Baseline: ${summary([...base.values()])}`);
  console.log(`Now:      ${summary(now)}\n`);
  console.log(`Unchanged: ${n(now.length - changed)}`);
  console.log(`Changed:   ${n(changed)}`);
  const show = opt('--show', 3);
  for (const [k, list] of buckets) {
    if (!list.length) continue;
    console.log(`  ${k}: ${n(list.length)}`);
    for (const { b, a } of list.slice(0, show)) {
      const what = k === 'customer message changed' ? `\n      before: ${b.message}\n      after:  ${a.message}` : ` ${b.status}${b.reason ? ` ${b.reason}` : ''} → ${a.status}${a.reason ? ` ${a.reason}` : ''}`;
      console.log(`    ${a.orderRef}:${what}`);
    }
  }
  console.log(changed === 0 ? '\n✓ NO REGRESSIONS: every outcome matches the baseline' : `\n✗ ${n(changed)} OUTCOMES CHANGED against the baseline`);
  process.exit(changed === 0 ? 0 : 1);
} else {
  console.error('Usage: tsx scripts/baseline.ts capture | compare [--show N] [--times N]');
  process.exit(1);
}
