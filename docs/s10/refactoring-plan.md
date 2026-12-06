# Refactoring plan: three modules, one checkout

Rule: one seam per change, compare after each. The baseline (`baseline/opening-afternoon.json`) is captured before
any code changes and is never edited.

| Step | Seam | What changes | Files (at most 3 production) | Check after |
| --- | --- | --- | --- | --- |
| 0 | — | Capture the baseline from last year's 1,000 carts | baseline/ | `npm run baseline:capture` |
| 1 | Capture → inventory | New `src/contracts/order.ts`; capture returns an Order; checkout passes its lines to inventory as they are | contracts/order.ts, capture/index.ts, checkout/glue.ts | `npm run baseline:compare` |
| 2 | | | | |
| 3 | — | Contract tests at each seam, errata, evidence | tests, docs | `npm run evidence` |

## Risks at each seam (what to look for in the assistant's diff)

- Seam 1: the two modules disagree about quantity-0 lines (capture drops them, inventory rejects them). Watch for a
  validator copied from inventory running before capture's normalising: the compare would show accepted → rejected.
  Also watch the error codes: customers see their messages, so a renamed code is a regression.
- Seam 2:
