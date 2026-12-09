# s10-refactor-integrate-lab

Session 10 lab for the AI-Native Full-Stack Engineering course: **Refactor & Integrate** (Studio S6).
Kartly checkout: three separately generated modules (order capture, inventory check, notification) integrated
behind one Order contract, verified against a baseline captured from last year's opening afternoon (1,000 carts).

- Learner guide: [LAB-S10.md](LAB-S10.md)
- Case: [docs/s10/case.md](docs/s10/case.md) · the modules' assumptions: [docs/s10/modules.md](docs/s10/modules.md)

| Command | What it does |
| --- | --- |
| `npm run baseline:capture` | Replays the 1,000 carts through today's checkout and records every outcome (once, before any change) |
| `npm run baseline:compare` | Replays again and lists every outcome that changed |
| `npm run evidence` | Writes `docs/s10/evidence.md`: compare, tests, type check, errata count |
| `npm run check` | Unit tests and the type check |
| `npm run task -- T-1001` / `npm run scope` | Set the current task card / check the change stays inside it |

Branches: `main` (before the baseline), `origin/s10/demo-0-start`, `origin/s10/demo-1-baseline`, `origin/s10/demo-2-seam1-red`,
`origin/s10/demo-3-seam1-green` (learners start here), `origin/s10/sample-ai-draft`, `origin/s10/solution`.
In a fresh clone they exist only under `origin/`, so type the prefix: `git switch -c mine origin/s10/solution`.

All data is synthetic. No server, no network, no keys.
