---
task: T0394
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T20:27:22Z
reviewed_commit: "155a4318"
base_commit: "9097fab"
branch: task/T0394-remove-refresh-from-the-actions-menu-wireframe-s
session: claude-20261223-db8e63
session_agent: claude-code
session_created_at: 2026-12-23T20:24:11Z
---
# Review Findings: Task T0394 (Round 1)

## Summary
Approved: the Sessions place's Actions menu now offers only Download CSV, and a regression test guards every Actions menu.
All goals are met, and every check I ran passed.

- `docs/design/ui-wireframes.html`: drops the `Refresh` item and its trailing separator from `screenItems()` for `sessions`.
  It also updates the stale comment. No other Refresh item remains in the wireframe.
- `tests/e2e/ui-wireframes.spec.js`: the new test opens every visible `actions` menu button.
  It covers the Sessions, Log, and Task places, plus Portal's Sample and Notes views.
  It asserts no `refresh` item and no leading or trailing separator.
- `CHANGELOG.md`: adds one entry under `v0.7.0-pre`.

Checks I ran myself:

- Completion check `npx playwright test tests/e2e/ui-wireframes.spec.js`: 76 passed, exit 0.
- Red phase: I ran the branch's spec against a `git archive main` export in a temp directory, using `--project desktop-light`.
  The new test failed with `Error: sessions: Actions`, and the received items included `"Refresh"`.
  This confirms the worker's red-phase evidence.
- `npm test`: 70 files and 2895 tests passed.
- `npm run lint` (ESLint): exit 0.
- `lint-markdown check --offline`: all 29 files passed.
- `plan tasks validate T0394 --completion`: passed.

UI comparison:

- This change touches only the wireframe. No running app in this repository renders the Sessions Actions menu.
- In each pair, the approved wireframe from `main` (`9097fab`) is on the left. The branch wireframe (`155a4318`) is on the right.
- Captures cover widths 1440, 1280, 390, and 320, each in light and dark.
- The DOM read-out was the same at every width and theme.
  - Main: `["Refresh", "---", "Download CSV"]`.
  - Branch: `["Download CSV"]`.
- The menu stays anchored under its button and keeps its styling. Nothing else on the screen changed.

![UI pair: sessions actions 1440 light](round-1-review-sessions-actions-1440-light.png)

![UI pair: sessions actions 1440 dark](round-1-review-sessions-actions-1440-dark.png)

![UI pair: sessions actions 1280 light](round-1-review-sessions-actions-1280-light.png)

![UI pair: sessions actions 1280 dark](round-1-review-sessions-actions-1280-dark.png)

![UI pair: sessions actions 390 light](round-1-review-sessions-actions-390-light.png)

![UI pair: sessions actions 390 dark](round-1-review-sessions-actions-390-dark.png)

![UI pair: sessions actions 320 light](round-1-review-sessions-actions-320-light.png)

![UI pair: sessions actions 320 dark](round-1-review-sessions-actions-320-dark.png)

## Defects
None.

## Process Gaps
- The companion directory already held eight `round-1-sessions-actions-*.png` files, timestamped 20:23, before this review ran.
  No findings file or log entry references them.
  They look like leftovers from an earlier review attempt. I left them in place and used the `round-1-review-` prefix instead.
- The Execution Log records "Lines touched: 41". `git diff --stat` shows 39 insertions and 3 deletions.
  This is cosmetic.

## Required Rework
None.
