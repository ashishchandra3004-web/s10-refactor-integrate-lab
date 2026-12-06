# CLAUDE.md

Lab repo for "Refactor & Integrate" (Studio S6): Kartly checkout, three separately generated modules (capture,
inventory, notify) integrated behind one Order contract before Mega Saver Days. Node 22, TypeScript run with `tsx`,
zod (`src/contracts/order.ts`), vitest. No server, no network, no keys.

- Work on one task card at a time. Run `npm run task -- <id>` first; change only the files in its `scope:`.
- One seam per change. After every change: `npm run baseline:compare`. A changed outcome is a regression until
  someone explains it, and the fix goes in the code, never in the baseline.
- Never edit or regenerate `baseline/`, `data/s10/`, `scripts/baseline.ts`, `scripts/generate-replay.ts` or
  `src/checkout/outcome.ts`. Never run `npm run baseline:capture -- --force`.
- Money is integer paise everywhere inside; format it only in the customer's message.
- Normalise before you validate: a quantity-0 line is a cart leftover, never a reason to reject an order.
- Keep each module's error codes as they are (EMPTY_CART, INVALID_QTY, OUT_OF_STOCK, UNKNOWN_SKU): customers see
  their messages.
- Before you finish: `npm run check`, `npm run scope` and `npm run baseline:compare`.
- Imports use `.js` suffixes.
