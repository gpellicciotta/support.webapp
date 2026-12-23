---
task: T0393
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T20:44:20Z
reviewed_commit: "a84e03c6"
base_commit: "7b84626"
branch: task/T0393-add-role-list-to-the-chip-combo-s
session: claude-20261223-66e925
session_agent: claude-code
session_created_at: 2026-12-23T20:37:34Z
---
# Review Findings: Task T0393 (Round 1)

## Summary
**Approved (0 blocking defects).** Commit `a84e03c6` gives every chosen-chip `ul.chip-combo__chips` `role="list"`, as the goals require.

- `src/js/chip-combo.js` sets `role="list"` before `aria-label` on the live component's chip list.
- The static lists also carry `role="list"`: the gallery's refused-choice specimen, the wireframe builder in `docs/design/ui-wireframes.html`, and the example in `docs/specs/components.md`.
- A repository-wide search finds no other `chip-combo__chips` markup without the role.
- `docs/specs/components.md` adds a rule bullet, and `CHANGELOG.md` has one `Components:` entry under `v0.7.0-pre`.
- The new unit test checks the attribute. The red-phase proof shows it failing with `expected null to be 'list'`.
- The new Playwright test checks all 8 gallery chip lists for the role. Each non-empty list must also be reachable by `getByRole('list', { name })`, with one `listitem` per chip.

### Independent verification at `a84e03c6`
- `npx vitest run tests/unit/chip-combo.test.js`: 55 passed, exit 0.
- `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js`: 258 passed, 2 skipped, exit 0 (3.3 min, all four projects).
- `npx eslint` on the three changed JavaScript files: clean.
- `lint-markdown check --offline`: all 29 files passed.
- `plan tasks validate T0393 --completion`: passed.
- My own capture script read every `.chip-combo__chips` at each width and theme.
  - All 5 wireframe lists and all 8 gallery lists returned `role="list"`, each with its `aria-label`.
  - No console errors, page errors, failed requests, or HTTP >= 400 responses.
  - No horizontal page overflow.

### Side-by-side wireframe vs. running app captures
- Left: `docs/design/ui-wireframes.html#wf-chip-combo` in its default `filled` start state, themed by `?theme=`.
- Right: the running component in `src/demo/visual-style-gallery.html#chip-combo`, themed by the emulated color scheme.
- Captures cover 1280, 390, and 320 px, in light and dark, matching the chip combo's tested widths.

The role adds no visual change, as expected.
Chips keep their surface, padding, and typography, with no list markers or bullet indentation.
Remove and move buttons, disabled and read-only chips, popups, and refusal lines match across both pages.
The remaining differences are example content and section prose, which predate this task.

![UI pair: chip combo 1280 light](round-1-chip-combo-1280-light.png)

![UI pair: chip combo 1280 dark](round-1-chip-combo-1280-dark.png)

![UI pair: chip combo 390 light](round-1-chip-combo-390-light.png)

![UI pair: chip combo 390 dark](round-1-chip-combo-390-dark.png)

![UI pair: chip combo 320 light](round-1-chip-combo-320-light.png)

![UI pair: chip combo 320 dark](round-1-chip-combo-320-dark.png)

## Defects
None.

## Process Gaps
- Non-blocking: no automated test checks the wireframe's `role="list"`.
  The new Playwright test covers only the gallery, and `tests/e2e/ui-wireframes.spec.js` is unchanged.
  My capture script confirmed the role on all 5 wireframe lists.
- Non-blocking: the accessibility-tree assertion runs only in Chromium.
  Chromium keeps list semantics on markerless lists anyway.
  So the check would not fail on the Safari behavior that motivated the task; the attribute assertion is the real guard.
- Non-blocking: the Execution Log reports "Files touched: 6" and "Lines touched: 36".
  The commit touches 7 files with 37 changed lines; `CHANGELOG.md` seems to be left out of the count.

## Required Rework
None.
