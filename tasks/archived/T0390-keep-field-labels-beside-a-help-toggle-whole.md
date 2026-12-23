---
id: T0390
owner: "@gemini"
session: antigravity-20261223-d7e878
needs: []
branch: task/T0390-keep-field-labels-beside-a-help-toggle-whole
worktree: .plan/work/T0390-keep-field-labels-beside-a-help-toggle-whole
status: completed
started_at: "2026-12-23T16:13:28Z"
ended_at: "2026-12-23T16:33:13Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 724.8, input: 252675, output: 54178, cache_read: 7556830}
  review: {turns: 1, duration_s: 442.0, input: 183374, output: 29852, cache_read: 3092817}
work_duration: 1184.4
review_status: approved
review_round: 1
review_requested_at: "2026-12-23T16:25:46Z"
reviewed_by: "@gemini"
review_session: antigravity-20261223-fdbb56
completion-commit: 20a62f04f315cf18afd575343119beb29266a9df
---
# T0390: Keep field labels beside a help toggle whole at 320 px with 200% text and text spacing

## Goals
Keep a field label beside its help toggle whole at 320 px with 200% text and WCAG 1.4.12 text spacing.
`.field:has(> .field__help-toggle)` leaves the label 156 px, so `Copybook` (177 px) breaks mid-word.
Found as X6 in T0368's round 6 wireframe review; it reproduces on main 6f3b062.
Fix it in `src/css/components/field.css`, for example by moving the toggle below a container threshold.
Then drop the `Copybook libraries` exemption in `tests/e2e/ui-wireframes.spec.js`.
Completion check: `npx playwright test tests/e2e/ui-wireframes.spec.js tests/e2e/gallery*.spec.js`.

### Declared Files
- src/css/components/field.css
- tests/e2e/ui-wireframes.spec.js

### Tests
- Unit: none (a layout change; the browser checks measure it)
- Integration: the gallery and wireframe midWordBreaks checks at 320 px with 200% text and text spacing.

Size estimate: 3 files, 60 lines

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0390.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-23] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-23] **[Implement]**
  Stacked field help toggle below its label under 12em in field.css, and added 320 px text-spacing checks.
  - Undeclared files touched: tests/e2e/word-wrap.spec.js, docs/specs/visual-style-guide.md.
  - No Copybook libraries exemption existed on main; extended wireframe midWordBreaks with text spacing.

- [2026-12-23] **[Verify]**
  Recorded verification results and task outcomes.
  - ESLint, markdown lint, 2864 Vitest, and 352 Playwright tests passed.
  - Files touched: 4.
  - Lines touched: 59.
  - Reopenings: 0.

- [2026-12-23] **[Visual]**
  Verified before and after UI captures at 320 px 200% text with text spacing.
  - Before: [before-field-help-toggle-320-200-spacing.png](T0390-keep-field-labels-beside-a-help-toggle-whole/before-field-help-toggle-320-200-spacing.png).
  - After: [after-field-help-toggle-320-200-spacing.png](T0390-keep-field-labels-beside-a-help-toggle-whole/after-field-help-toggle-320-200-spacing.png).

- [2026-12-23] **[Verify]**
  Completion validation found 1 errors; pending fix turn 1 of 2.
  - TF018.

- [2026-12-23] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-23] **[Review]**
  Round 1 approved by @gemini: TL;DR: Approved.
  - Findings: [review-findings-1.md](T0390-keep-field-labels-beside-a-help-toggle-whole/review-findings-1.md).

- [2026-12-23] **[Complete]**
  Task completed successfully.

