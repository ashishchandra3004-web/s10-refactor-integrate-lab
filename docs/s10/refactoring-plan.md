# Refactoring plan: three modules, one checkout

Rule: one seam per change, compare after each. The baseline (`baseline/opening-afternoon.json`) is captured before
any code changes and is never edited.

| Step | Seam | What changes | Files (at most 3 production) | Check after |
| --- | --- | --- | --- | --- |
| 0 | — | Capture the baseline from last year's 1,000 carts | baseline/ | `npm run baseline:capture` |
| 1 | Capture → inventory | New `src/contracts/order.ts`; capture returns an Order; checkout passes its lines to inventory as they are | contracts/order.ts, capture/index.ts, checkout/glue.ts | `npm run baseline:compare` |
| 2 | Inventory → notify | notify takes the Order; money stays in paise and is formatted in notify; the last conversion leaves checkout | notify/index.ts, checkout/glue.ts | `npm run baseline:compare` (every message identical) |
| 3 | — | Contract tests at each seam, errata, evidence | tests, docs | `npm run evidence` |

## Risks at each seam (what to look for in the assistant's diff)

- Seam 1: the two modules disagree about quantity-0 lines (capture drops them, inventory rejects them). Watch for a
  validator copied from inventory running before capture's normalising: the compare would show accepted → rejected.
  Also watch the error codes: customers see their messages, so a renamed code is a regression.
- Seam 2:
  1. **Units.** Notify's `total` is rupees; the Order's is paise. Passing `totalPaise` through gives ₹1,49,900.00 for
     ₹1,499.00. The compare shows it as "customer message changed" on every accepted order.
  2. **Item count.** Notify was given a count; from the Order it must sum quantities, not count lines. The compare
     shows a changed message on every order with a quantity above 1.
  3. **Formatting.** A different `Intl` locale or decimals setting changes "₹1,499.00" to "₹1499" or "INR 1,499.00".
     Message changed, every order.
  4. **Fractions.** A rupee amount passed where paise are expected (1499.5) should fail loudly, not format.

Reviewed by: Priya (seam 1), [your name] (seam 2). The assistant's first draft of risk 1 said "convert to rupees in
checkout"; we kept paise inside and format in notify instead.
