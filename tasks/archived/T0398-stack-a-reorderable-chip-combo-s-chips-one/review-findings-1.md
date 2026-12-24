---
task: T0398
round: 1
verdict: approved
blocking: 0
reviewer: "@gemini"
reviewed_at: 2026-12-23T23:53:12Z
reviewed_commit: "690dec90"
base_commit: "25d4c1a"
branch: task/T0398-stack-a-reorderable-chip-combo-s-chips-one
session: antigravity-20261223-92afb8
session_agent: antigravity
session_created_at: 2026-12-23T23:47:38Z
---
# Review Findings: Task T0398 (Round 1)

## Summary
Approved. Reorderable chip combos now stack chips one per full-width row via `chip-combo__chips--stacked` while non-reorderable chip combos remain wrapping side by side. Move buttons use "Move {label} up" and "Move {label} down" with `icon-chevron-up` and `icon-chevron-down` across all look sprites (`_template`, `bright`, `neutral`, `warm`), disable at the list ends with `title` and `aria-description` reasons (omitted when the whole field is disabled), preserve keyboard focus and announcements, and keep vertical mouse dragging intact. Documentation, wireframe, gallery, contract, changelog, and unit/e2e tests are all aligned and pass.

Verification run by reviewer:
- `npx vitest run tests/unit/chip-combo.test.js tests/unit/icon.test.js`: 137 passed (2 files).
- `python scripts/devops.py lint`: all markdown (29 files), Ruff check/format, and ESLint checks passed.
- `python scripts/devops.py tests`: pytest (68 passed) and Vitest (2916 passed across 70 files).
- `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js`: 274 passed, 2 skipped (desktop-only drag test on mobile projects), exit code 0 across all four projects.
- Visual comparison of `#wf-chip-combo` Agents (left) vs running gallery Agents specimen (right) in the same 3-chip state across 1280, 390, and 320 px in light and dark themes (zero console errors, failed requests, or horizontal overflow), plus live look-switching verification across `neutral`, `warm`, and `bright`.

![UI pair: chip-combo agents 1280 light](round-1-chip-combo-agents-1280-light.png)

![UI pair: chip-combo agents 1280 dark](round-1-chip-combo-agents-1280-dark.png)

![UI pair: chip-combo agents 390 light](round-1-chip-combo-agents-390-light.png)

![UI pair: chip-combo agents 390 dark](round-1-chip-combo-agents-390-dark.png)

![UI pair: chip-combo agents 320 light](round-1-chip-combo-agents-320-light.png)

![UI pair: chip-combo agents 320 dark](round-1-chip-combo-agents-320-dark.png)

## Defects
None.

## Process Gaps
None.

## Required Rework
None.
