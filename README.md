# Advent of Code 2024 — 50 ⭐

My solutions for [Advent of Code 2024](https://adventofcode.com/2024), one day at a time,
plus a static star tracker published to GitHub Pages.

**Goal: 50 stars — 25 days.** (Days 1–24 have two parts each, worth two stars per day;
day 25, the finale, has a single puzzle that completes the calendar and awards the last
two stars — its `meta.json` carries `"bonusStars": 1` so the dashboard counts both.)

| what | where |
| --- | --- |
| solutions | [`solutions/dayNN/`](./solutions) → `solution.ts` + `solution.test.ts` |
| progress dashboard | [`web/`](./web) → React + Vite, data from `web/public/progress.json` |
| daily scaffolding | `npm run new -- <day>` |

## Why TypeScript on bare Node

Node 22.18+ (this repo pins **Node 26** via `.nvmrc`) runs `.ts` files directly through
built-in type stripping, so there is no build step, no `tsc`, no `ts-node`:

```bash
node solutions/day01/solution.ts   # works
```

Tests use the built-in `node:test` runner. The only `package.json` dependencies in the
repo belong to the dashboard in `web/`.

## Daily workflow

```bash
# 1. scaffold the day (skips if the folder already exists)
npm run new -- 2

# 2. paste the puzzle sample into solutions/day02/input.example.txt,
#    then implement part1() and make the test pass
npm test

# 3. paste *your personal* input into solutions/day02/input.txt
#    (from https://adventofcode.com/2024/day/2 — gitignored, never committed)
npm run day 2

# 4. submit the printed answer on adventofcode.com, then record it
npm run day 2 -- --record

# 5. publish: this also regenerates the dashboard data
npm run progress
git commit -am "day 2"
git push            # the Deploy dashboard workflow rebuilds GitHub Pages
```

Handy variants:

```bash
npm run day 2 -- --example   # run against the sample instead of your input
npm run day 2 -- --record    # write the answers into meta.json (stars go up)
npm run web:dev              # local dashboard at http://localhost:5173
```

## How the dashboard works

`solutions/dayNN/meta.json` is the single source of truth for progress:

```json
{
  "day": 1,
  "title": "Historian Hysteria",
  "url": "https://adventofcode.com/2024/day/1",
  "parts": {
    "1": { "solved": false, "answer": null, "at": null },
    "2": { "solved": false, "answer": null, "at": null }
  }
}
```

A day's meta may also carry `"bonusStars": 1` for a star the site awards outside the
regular parts. Day 25 uses it: its single puzzle completes the calendar and awards the
final star, so the day counts as two stars (capped there by `scripts/build-progress.ts`).

`node scripts/build-progress.ts` scans the day folders and writes
`web/public/progress.json`, which the React app fetches at runtime. Stars, the progress
bar, "code ✓ / input ✓" badges and the per-day links all come from that file — no manual
editing of the site is ever needed.

## Repo conventions

- One folder per day: `solutions/dayNN/{solution.ts, solution.test.ts, input.example.txt, meta.json}`.
- Every solution exports `meta` and `part1(input)`, plus `part2(input)` when the day has a
  second part (day 25 does not).
- Commit the puzzle **sample**, never your personal `input.txt` (AoC asks that inputs are
  not republished — it is in `.gitignore`).
- Keep `node:` built-ins only; add a dependency only if a day genuinely needs one.

## Local requirements

- Node 26 (`nvm use` reads `.nvmrc`)
- no `npm install` needed at the repo root; `npm run web:install` for the dashboard

## Editor setup

`.vscode/settings.json` is committed and turns on **auto save** (`afterDelay`, 1s), LF
line endings and trims trailing whitespace on save. The same auto save is enabled in the
VS Code user settings, so it applies to every project.

`tsconfig.json` at the root is type-check only (`noEmit`) and reuses the TypeScript that
already lives in `web/node_modules`, which keeps `lib/`, `scripts/` and `solutions/`
squiggle-free in the editor without adding a single root dependency:

```bash
npm run typecheck     # root solutions + dashboard
```
