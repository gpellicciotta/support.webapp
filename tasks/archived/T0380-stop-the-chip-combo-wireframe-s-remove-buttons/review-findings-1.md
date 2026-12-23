---
task: T0380
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T17:49:28Z
reviewed_commit: "ce7a738"
base_commit: "aca9e92"
branch: task/T0380-stop-the-chip-combo-wireframe-s-remove-buttons
session: claude-20261223-0ad6a2
session_agent: claude-code
session_created_at: 2026-12-23T17:43:39Z
---
# Review Findings: Task T0380 (Round 1)

## Summary
**Approved (0 blocking defects).** Commit `ce7a738` meets every requirement of T0380.

- **Containment assertion:** `tests/e2e/ui-wireframes.spec.js` now asserts every `.chip__remove` and `.chip-combo__move` button is visible and stays inside its chip and the viewport.
  It runs at 1280, 390, and 320 px with 200% text, in all four projects (light and dark).
  Non-zero count guards stop the check from passing on an empty match.
- **Leftover overflow fixed:** `#wf-chip-combo .wireframe-log { overflow-wrap: break-word; }` wraps the status line that echoes `support.webapp#T0367` after a remove click.
  This matches the existing `#wf-actions-menu .wf-actions-menu-log` rule.
  The resulting mid-token break is allowed: `midWordBreaks` lets path- and ID-like tokens wider than their line break.
- **Escape exclusion:** `wf-chip-combo` no longer appears in any exclusion list; the `screens` array includes it, so T0388 had already handled this.
- **CHANGELOG.md:** one concise `Docs:` entry under `v0.7.0-pre`.

### Independent verification at `ce7a738`
- `npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/chip-combo.spec.js`: 242 passed, 2 skipped, exit 0.
- `npx vitest run tests/unit/ui-wireframes.test.js`: 14 passed.
- `npx eslint tests/e2e/ui-wireframes.spec.js`: clean.
- My own measurement script, run after a remove click at 200% text, compared the status line with and without the fix.
  To neutralize the fix, it injected `overflow-wrap: normal !important`.
  - 320 px without the fix: log `scrollWidth` 298 > `clientWidth` 256; document `scrollWidth` 330 > 320. This confirms the red phase.
  - 320 px with the fix: log 256 = 256; document 320. Fixed.
  - 390 and 1280 px: no overflow either way, which is why the 390 px before and after PNGs are byte-identical.
- Button containment, light and dark at every width: 0 of 15 wireframe buttons escaped, and 0 of 18 gallery buttons escaped.
  No console errors, page errors, or HTTP >= 400 responses.
- I did not rerun the full `python scripts/devops.py check`, which takes about 20 minutes.
  The diff only touches one wireframe CSS rule, one e2e spec, and the changelog, and every check covering those files passed.

### Side-by-side wireframe vs. running app captures
Left: wireframe `docs/design/ui-wireframes.html#wf-chip-combo` in its default start state.
Right: the running component in `src/demo/visual-style-gallery.html#chip-combo`.
Both are at 200% text, at 1280, 390, and 320 px, in light and dark.

Chip surface, padding, and label typography match, and so do the remove and move button glyphs, sizes, and disabled states.
Buttons sit end-aligned beside short labels and wrap below labels they would squeeze.
Every button stays inside its chip in both pages.
The remaining differences are example content and section prose, which predate this task and are not structural or styling deviations.

![UI pair: chip combo 1280 light](round-1-chip-combo-1280-light.png)

![UI pair: chip combo 1280 dark](round-1-chip-combo-1280-dark.png)

![UI pair: chip combo 390 light](round-1-chip-combo-390-light.png)

![UI pair: chip combo 390 dark](round-1-chip-combo-390-dark.png)

![UI pair: chip combo 320 light](round-1-chip-combo-320-light.png)

![UI pair: chip combo 320 dark](round-1-chip-combo-320-dark.png)

## Defects
None.

## Process Gaps
- Non-blocking: the Execution Log's "390 px light/dark" bullet links only the light before and after PNGs.
  The dark ones exist in the companion directory and are linked from `validation-proof.md`.
- Non-blocking: the red-phase proof only shows failures from the status-line assertion.
  The new button-containment assertion passed on its first run because T0384 had already fixed the buttons.
  The log states this, but the proof does not show the containment check failing against a broken layout.

## Required Rework
None.
