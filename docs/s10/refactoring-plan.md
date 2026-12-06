# Refactoring plan: three modules, one checkout

Rule: one seam per change, compare after each. The baseline (`baseline/opening-afternoon.json`) is captured before
any code changes and is never edited.

| Step | Seam | What changes | Files (at most 3 production) | Check after |
| --- | --- | --- | --- | --- |
| 0 | — | Capture the baseline from last year's 1,000 carts | baseline/ | `npm run baseline:capture` |
| 1 | | | | |
| 2 | | | | |
| 3 | — | Contract tests at each seam, errata, evidence | tests, docs | `npm run evidence` |

## Risks at each seam (what to look for in the assistant's diff)

- Seam 1:
- Seam 2:
