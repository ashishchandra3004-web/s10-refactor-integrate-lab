# Session 10 demo guide (instructor): Priya on the first seam

Scope: baseline and seam 1 (capture → inventory). Seam 2 is the learners'.
Branches: `origin/s10/demo-0-start` → `origin/s10/demo-1-baseline` → `origin/s10/demo-2-seam1-red` → `origin/s10/demo-3-seam1-green`.
Close the AWS Access Details tab before you share your screen.

## Move 1 · Baseline before anything changes (4 min)

```bash
git switch -f -C live-s10 origin/s10/demo-0-start
npm run baseline:capture
```

Expect:

```
Captured 1,000 outcomes: 942 accepted, 58 rejected (OUT_OF_STOCK 40, INVALID_QTY 4, UNKNOWN_SKU 6, EMPTY_CART 8)
```

Say: "This isn't what checkout should do. It's what it does. Right or wrong, that's the line we can't cross by accident."
Then `git add baseline && git commit -m "Baseline before integration"`. Fallback: `git switch -f -C live-s10 origin/s10/demo-1-baseline`.

## Move 2 · The plan (4 min)

Open `docs/s10/modules.md` and fill row 1 of `docs/s10/refactoring-plan.md` with Claude: one seam, three files, the
compare after. Point at the risk line: "capture drops zero lines, inventory rejects them".

## Move 3 · Integrate seam 1 (7 min)

```bash
npm run task -- T-1051
claude
```

```
Read tasks/T-1051.md, docs/s10/modules.md and docs/s10/refactoring-plan.md. Create the Order contract in
src/contracts/order.ts, make captureOrder return an Order, and pass its lines to inventory in checkout. Parse at
the edge. Update tests/s10/capture.test.ts. Run npm run check and npm run scope.
```

Fallback, and the recorded result: `git switch -f -C live-s10 origin/s10/demo-2-seam1-red`. If Claude's live version compares clean,
say so ("it got it right this time") and switch to the recorded branch to show what it did when we recorded it.

## Move 4 · Compare: red (4 min)

```bash
npm run baseline:compare
```

Expect on `origin/s10/demo-2-seam1-red`:

```
Unchanged: 951
Changed:   49
  accepted → rejected: 37
    CART-0002: accepted → rejected INVALID_ORDER
  rejection reason changed: 12
    CART-0129: rejected INVALID_QTY → rejected INVALID_ORDER
    CART-0259: rejected EMPTY_CART → rejected INVALID_ORDER

✗ 49 OUTCOMES CHANGED against the baseline
```

Open CART-0002 in `data/s10/replay/opening-afternoon.jsonl`: a quantity-0 atta line and two real lines.
Say: "Thirty-seven customers who checked out fine last year would be turned away. That's last year's bug, written fresh."

## Move 5 · Fix and errata (6 min)

```bash
npm run task -- T-1052
```

```
Read tasks/T-1052.md. Write tests/s10/zero-quantity.test.ts first and show me it failing, then fix captureOrder:
reject bad quantities, normalise, then validate. Then write entry 1 in docs/s10/ai-errata.md.
```

`npm run baseline:compare` → `✓ NO REGRESSIONS`. Fallback: `git switch -f -C live-s10 origin/s10/demo-3-seam1-green`.

Bridge: "One seam done, with evidence. The second seam is yours."
