# Session 10 · Refactor and integrate (learner guide)

**The case: "Three Modules, One Checkout."** Kartly's order capture, inventory check and notification were each
generated and tested by a different squad. They ship as one release before **Mega Saver Days** (four days, about
three times the usual orders). Last year, two modules disagreed about a zero-quantity cart line and about **400
orders** were lost on the opening afternoon.

Read first: [`docs/s10/case.md`](docs/s10/case.md), [`docs/s10/modules.md`](docs/s10/modules.md) and
[`docs/s10/ai-errata.md`](docs/s10/ai-errata.md) (entry 1 is from the demo).

Guided lab 55 min: setup 5 · Part 1 plan 10 · Part 2 integrate seam 2, 25 · Part 3 compare and review 15.
Independent build 40 min.

**Commit after each task card.** Each card's scope check measures from the commit where you set it.

**Done means:** `npm run baseline:compare` ends with `✓ NO REGRESSIONS`, and `npm run evidence` says "Ready to
merge". Checkpoint: no regression against baseline tests.

---

## Setup (5 min)

You start where Priya's demo ended (`origin/s10/demo-3-seam1-green`): the baseline is captured, seam 1 is integrated and fixed.

```bash
git clone https://github.com/vaibhavvashishtha/s10-refactor-integrate-lab.git
cd s10-refactor-integrate-lab
npm ci
npm run pin-sonnet
npm run doctor                  # ALL GOOD
git switch -c build/$(whoami) origin/s10/demo-3-seam1-green
npm run baseline:compare
```

New VM? First `git config --global user.name "Your Name"` and `git config --global user.email "you@example.com"`.

Expected, the last lines:

```
Unchanged: 1,000
Changed:   0

✓ NO REGRESSIONS: every outcome matches the baseline
```

That's your starting line: 942 accepted, 58 rejected, exactly as last year's checkout did. Type **READY** in chat.

---

## Part 1 · Plan seam 2 (10 min)

```bash
npm run task -- T-1001
claude
```

```
Read tasks/T-1001.md, docs/s10/modules.md, docs/s10/ai-errata.md, src/notify/index.ts and src/checkout/glue.ts.
Draft row 2 of docs/s10/refactoring-plan.md and at least three risks for seam 2, each with how the compare or a
test would show it. Don't change any code.
```

Read it before you accept it. Does it say what each side assumes about **money**? Fix the plan, add your name.
Commit: `git add -A && git commit -m "T-1001: plan for seam 2"`

## Part 2 · Integrate seam 2 (25 min)

```bash
npm run task -- T-1002
```

```
Read tasks/T-1002.md and docs/s10/refactoring-plan.md. Make notify's confirmationMessage take the Order from
src/contracts/order.ts and remove the last conversion from src/checkout/glue.ts. Update tests/s10/notify.test.ts.
Run npm run check and npm run scope, but don't run the compare: I will.
```

Review the diff before you run anything: where does the total get turned into rupees now?

## Part 3 · Compare and review (15 min)

```bash
npm run baseline:compare
```

Any changed outcome is a regression until you can explain it. If your compare is red, find the cause, fix it in
the code (never in `baseline/`), compare again. Then commit:
`git add -A && git commit -m "T-1002: seam 2 on the Order contract"`

Clean on the first try? Good. Now see what the assistant produced when we recorded this session:

```bash
git diff origin/s10/demo-3-seam1-green origin/s10/sample-ai-draft -- src/
```

and the compare it gave when we recorded it:

```
Changed:   942
  customer message changed: 942
    CART-0001:
      before: Hi Vikram, your Kartly order CART-0001 is confirmed: 9 items, ₹2,674.00. …
      after:  Hi Vikram, your Kartly order CART-0001 is confirmed: 9 items, ₹2,67,400.00. …
```

---

## Independent build (40 min)

1. **T-1003 · contract tests at both seams.** `npm run task -- T-1003`. Each module's expectations of its
   neighbour, over all 1,000 replayed carts. Commit, then prove the seam 2 test bites by borrowing the sample
   draft's code for a moment:

```bash
git restore --source=origin/s10/sample-ai-draft -- src/
npx vitest run tests/s10/seams.test.ts      # seam 2 should fail: ₹2,67,400.00
git restore --source=HEAD -- src/
```

2. **T-1004 · errata and evidence.** `npm run task -- T-1004`. Write entry 2 (your seam 2: what the assistant got
   wrong, or what you checked if it got it right), then:

```bash
npm run evidence
```

Done when it shows:

```
| Baseline compare (1,000 recorded carts) | ✓ 0 outcomes changed |
```

and `docs/s10/evidence.md` ends with "Ready to merge". Commit.

**Stretch:** promo load. `npm run baseline:compare -- --times 3` replays the afternoon three times and times it.
What would you measure next before the event, and what does this replay not tell you (real stock decrements,
concurrent carts, the SMS gateway)?

Behind? `git diff origin/s10/demo-3-seam1-green origin/s10/solution -- src/ tests/` shows a finished build.

## Evidence check (pairs, in the debrief)

Run your partner's `npm run baseline:compare` and read their errata entry 2. Could you avoid the mistake next time
from what it says?

## Troubleshooting

| You see | Do this |
| --- | --- |
| `Blocked by task boundary` | `npm run task -- <the task you're on>`; each card names its files |
| `baseline … already exists` | Good: the baseline is captured once. Use `npm run baseline:compare` |
| You changed something in `baseline/` or `data/s10/` | `git checkout -- baseline data/s10`. Those are the evidence |
| `customer message changed` on every order | Units or formatting at seam 2: compare a before and after line character by character |
| `accepted → rejected` with INVALID_ORDER | Validation is running before normalising (see errata entry 1) |
| `Model blocked by guardrail` | `npm run pin-sonnet`, then restart `claude` |
| `No test files found` | You're in a subfolder. `cd` to the repo root and run `npm test` there; don't run `npx vitest` from `docs/` |
| `tsx: not found` or `vitest: not found` | `npm ci` in the repo root, then try again |
| `fatal: invalid reference: s10/...` | The course branches are under `origin/` in your clone: type `origin/s10/...`, not `s10/...` |
