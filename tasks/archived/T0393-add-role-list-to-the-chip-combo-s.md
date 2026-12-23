---
id: T0393
owner: "@gemini"
session: antigravity-20261223-d1f9ca
needs: []
branch: task/T0393-add-role-list-to-the-chip-combo-s
worktree: .plan/work/T0393-add-role-list-to-the-chip-combo-s
status: completed
started_at: "2026-12-23T20:30:34Z"
ended_at: "2026-12-23T20:44:22Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 411.1, input: 150694, output: 22361, cache_read: 2660422}
  review: {turns: 1, duration_s: 401.3, input: 66, output: 11122, cache_read: 1718330, cache_write: 69545}
work_duration: 827.2
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T20:37:33Z"
reviewed_by: "@claude"
review_session: claude-20261223-66e925
completion-commit: 22462dddcbb0b3d81aead1d229728ae583b8d0e9
---
# T0393: Add role=list to the chip combo's markerless chosen-chip list in src/js/chip-combo.js

## Goals
Give the chip combo's chosen-chip list `role="list"`, so screen readers still announce it as a list.
Safari drops list semantics from a `ul` with `list-style: none`, and `.chip-combo__chips` has no markers.
T0368's round 10 review found the same gap in the list and map editors (AF1).
Set the role in `src/js/chip-combo.js` and in the static chip lists of the gallery, the wireframes and the component spec.
Completion check: `npx vitest run tests/unit/chip-combo.test.js` and `npx playwright test tests/e2e/chip-combo.spec.js tests/e2e/ui-wireframes.spec.js`.

### Declared Files
- src/js/chip-combo.js
- src/demo/visual-style-gallery.html
- docs/design/ui-wireframes.html
- docs/specs/components.md
- tests/unit/chip-combo.test.js
- tests/e2e/chip-combo.spec.js

Size estimate: 6 files, 40 lines

## Task Execution Steps
- [x] **[Implement]** Add a unit test that the chosen-chip list has role list.
- [x] **[Verify]**    Run the unit test and confirm it fails.
- [x] **[Implement]** Set role list in chip-combo.js and in the static chip lists.
- [x] **[Verify]**    Run the chip combo and wireframe tests and record the evidence.
- [x] **[Doc]**       Update the component spec and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Implement]**
  Added unit and Playwright tests asserting `role="list"` and list semantics on `.chip-combo__chips`.

- [2026-12-23] **[Verify]**
  Confirmed red-phase failure of `tests/unit/chip-combo.test.js` before implementation (`expected null to be 'list'`).

- [2026-12-23] **[Implement]**
  Added `role="list"` to `.chip-combo__chips` in `chip-combo.js`, the gallery, and the wireframes.

- [2026-12-23] **[Verify]**
  Verified 55 unit tests, 258 Playwright checks, ESLint, full Vitest suite, and Markdown lint.
  - Files touched: 6.
  - Lines touched: 36.
  - Reopenings: 0.

- [2026-12-23] **[Doc]**
  Updated the `chip-combo` component spec and recorded the change in `CHANGELOG.md`.

- [2026-12-23] **[Verify]**
  Completion validation found 1 errors; pending fix turn 1 of 2.
  - TF020.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @claude: Approved (0 blocking defects).** Commit `a84e03c6` gives every chosen-chip `ul.chip-combo__chips` `role="list"`, as the goals require.
  - Findings: [review-findings-1.md](T0393-add-role-list-to-the-chip-combo-s/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

