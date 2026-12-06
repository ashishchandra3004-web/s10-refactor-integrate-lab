# AI errata: what the assistant got wrong

One entry per mistake the assistant made during the integration, including ones you caught before running anything.
The point is the next integration: what to check first.

Template:

```
## Entry N · <one-line title>

- Seam / card:
- What the assistant did:
- Why it looked right:
- How it was caught: (command and the number it showed)
- The fix:
- The check that now guards it: (test name or compare)
- For the next integration: (one line for the team checklist)
```

## Entry 1 · Validated before normalising: last year's zero-quantity bug, again

- Seam / card: seam 1, capture → inventory (T-1051).
- What the assistant did: "parse at the edge": it ran the raw cart through the new `Order` schema first, with the
  rule `quantity ≥ 1` taken from inventory, and only then dropped quantity-0 lines. A cart with a leftover line
  failed the schema and was rejected as INVALID_ORDER.
- Why it looked right: parsing at the edge is good advice, the schema rule is right for real order lines, and the
  normaliser was there, two lines below. Every unit test passed.
- How it was caught: `npm run baseline:compare`: 37 accepted → rejected (CART-0002, CART-0003, CART-0010, …) and
  12 rejection reasons changed (8 EMPTY_CART and 4 INVALID_QTY became INVALID_ORDER).
- The fix: in `captureOrder()`, reject bad quantities first, then normalise, then validate the contract.
- The check that now guards it: `tests/s10/zero-quantity.test.ts` (CART-0002 accepted; leftovers-only is
  EMPTY_CART; negative is INVALID_QTY), and the compare.
- For the next integration: normalise before you validate, and keep each module's error codes.
