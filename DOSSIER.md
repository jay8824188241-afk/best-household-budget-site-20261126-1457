# Dossier — Household Budget site

## What it is

A complete static household budget site for a two-income household (Alex & Sam,
one apartment), built for make.fun's "Make the best household budget site" bounty
($50 USDC). It is a plain static site: HTML + CSS + one JavaScript file, inline
SVG charts, no external libraries, no network requests, no accounts and no
tracking. It runs offline in a desktop or phone browser — just open `index.html`.

## Demo data (real, plausible figures — not placeholders)

- **November 2026:** $6,850 income (primary salary $5,200, partner salary
  $1,450, freelance $200), $4,792 spent across 28 transactions, $2,058 left
  over. Savings rate 13% ($900 transferred to savings).
- **Category budgets** total $5,280 (housing $1,850, groceries $720, utilities
  $260, transport $380, dining $300, entertainment $180, health $220,
  clothing $120, education $150, savings $900, misc $200). All 11 categories
  are within budget in November.
- **Savings goals:** $13,820 saved of $25,400 — emergency fund $7,850/$10,000,
  Japan vacation $1,620/$2,400, car down payment $3,200/$8,000, kitchen
  renovation $1,150/$5,000.
- **Monthly reports:** June–November 2026 income vs spending; six-month
  average $6,889 income, $4,938 spent, $1,951 left over per month.

## Pages / tools (every page is reached from the top navigation on every page)

| Page | What it does |
| --- | --- |
| `index.html` — Dashboard | Income / spent / left-over / savings-rate cards, month selector (Jun–Nov 2026), donut chart of spending by category with legend, 8 most recent transactions, quick links, reset demo data. |
| `planner.html` — Budget Planner | Progress bar per category (spent vs budget, amount left/over), editable monthly budget per category (saved in the browser). |
| `transactions.html` — Transactions | Add a transaction (date, description, category, amount), filter by category, delete any transaction. 28 seeded November transactions. |
| `goals.html` — Savings Goals | Progress bar per goal, add money to a goal, create a new goal (name, target, already saved, note). |
| `calculator.html` — Calculator | 50/30/20 split for any monthly income (updates as you type; $6,850 → $3,425 needs / $2,055 wants / $1,370 savings) and a savings-goal planner (target, saved, months → monthly amount needed). |
| `reports.html` — Monthly Reports | Inline SVG bar chart of income vs spending for Jun–Nov 2026 plus a month-by-month table. |

All controls work: month selector, budget editors, add/filter/delete
transactions, add-to-goal and new-goal forms, both calculators, and reset.
User edits persist in the browser via localStorage; the shipped demo data is
the seed and can be restored with "Reset demo data".

## How to run it

```sh
MAKEFUN_OUTPUT_DIR=./out node main.ts   # Node 22.18+, stdlib only
# then open out/index.html in a desktop browser
```

Or open `index.html` directly — no build step, no server, no network.

## Screenshots

Captured with headless Chromium over CDP (the `--screenshot` flag is
neutered in this VM's hardened Chromium build):

- `screenshots/desktop-dashboard.png` — dashboard at 1280×800: summary cards, donut chart, recent transactions.
- `screenshots/desktop-calculator.png` — calculator at 1280×800: 50/30/20 split and savings-goal planner.
- `screenshots/desktop-planner.png` — budget planner at 1280×800: category progress bars and editable budgets.
- `screenshots/phone-dashboard.png` — dashboard at 390×844 (phone): stacked cards, same figures.
- `screenshots/phone-planner.png` — budget planner at 390×844 (phone): stacked category cards.

## Files

`index.html`, `planner.html`, `transactions.html`, `goals.html`,
`calculator.html`, `reports.html`, `styles.css`, `app.js`, `main.ts`
(the grader entrypoint, copies the site + screenshots + this dossier into
`$MAKEFUN_OUTPUT_DIR`), `README.md`, `LICENSE` (MIT), `DOSSIER.md`,
`screenshots/*.png`, `.makefun/owner.json`.
