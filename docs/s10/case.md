# Case: "Three Modules, One Checkout"

**Studio S6 · Refactor & Integrate.** Closes Phase 2.

## The note (Monday, 9:00)

> From: Dev, Checkout Lead, Kartly
> To: Meera (Engineering Lead)
>
> Mega Saver Days starts in nine days. Order capture, inventory check and notification were each generated and
> tested by a different squad, and they have to ship as one release before the event. We expect three times the
> normal order volume. Last year's opening afternoon lost about 400 orders before anyone worked out why. Can Priya
> take the integration? Nobody wants to be on call for that again.

Kartly is the retailer from Session 4 (the orders API contract). A team of eight owns checkout.

## The situation (official)

A retail engineering team of eight must merge three separately generated modules (order capture, inventory check
and notification) into a single release. The release must land ahead of a four-day promotional event expected to
drive triple the normal order volume. Last year's broken checkout flow dropped an estimated 400 orders during the
event's opening afternoon before anyone diagnosed the cause.

| 3 | 1 | 400 |
| --- | --- | --- |
| separately generated modules | release window before the event | orders estimated lost last year |

## The complication (official)

Each module was built and validated in isolation, so their assumptions about data shape and error handling were
never tested against each other. Last year checkout broke when two modules disagreed about what counted as a valid
order: one treated a zero-quantity cart item as an error, the other silently dropped it. Nobody caught that mismatch
until customers were already checking out.

## What "done" means (official expected outcome)

- An integrated release that passes every baseline test with zero regressions.
- The same class of cross-module mismatch caught and fixed before merge.
- A documented record of what the assistant got wrong.
- A release shipped with before/after evidence, two days ahead of the event.

Checkpoint: **no regression against baseline tests** (`npm run baseline:compare` ends with `✓ NO REGRESSIONS`).
