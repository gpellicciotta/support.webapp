---
id: T0401
owner: "@gemini"
session: antigravity-20261224-dfce1b
needs: []
branch: task/T0401-fix-table-csv-export-dropping-a-row-header
worktree: .plan/work/T0401-fix-table-csv-export-dropping-a-row-header
status: completed
started_at: "2026-12-24T12:07:53Z"
ended_at: "2026-12-24T12:45:14Z"
review: agent
preview: none
protocol: standard
usage:
  worker: {turns: 2, duration_s: 435.0, input: 274215, output: 37607, cache_read: 4432568}
  review: {turns: 1, duration_s: 93.3, input: 20, output: 4533, cache_read: 401560, cache_write: 36399}
review_status: approved
review_round: 1
review_requested_at: "2026-12-24T12:43:34Z"
reviewed_by: "@claude"
review_session: claude-20261224-39993c
completion-commit: df6acebaf93dca0b6300fb3fb4f8348214e83a16
---
# T0401: Fix table CSV export dropping a row-header column and shifting array-row values after omitted columns

## Goals
Make `formatTableCsv()` export exactly the data columns the table shows, as found in T0379's round 7 review (R7-01 to R7-03).
- A row-header column 0 is never treated as an Actions column, matching `defaultBuildRow()`.
- Array rows read each kept column by its original column index, so omitting a column never shifts later values.
- Unit tests cover help-, helpHref- and href-only non-sortable columns and the `csv: false`, `csv: true` and `csv` function overrides.
Completion check: `npx vitest run tests/unit/table.test.js` and `npx playwright test tests/e2e/table.spec.js`.

## Task Execution Steps
- [x] **[Implement]** Implement required changes for T0401.
- [x] **[Verify]**    Verify implementation with automated test suites.
- [x] **[Doc]**       Update documentation and CHANGELOG.md.
- [x] **[Review]**    Obtain review approval of the finished work before completion.

## Execution Log
- [2026-12-24] **[Doc]**
  Companion task file scaffolded at task creation.

- [2026-12-24] **[Read]**
  Suspended T0401 because prerequisite T0379 is not integrated into main yet. Branch base 7d556e6b lacks T0379's isActionsColumn, help traits, and docs.
  - T0379 remains on branch task/T0379-add-a-sticky-total-row-header-help-or at 2cce262b.
  - Added T0379 to needs; rebase or recreate T0401 branch after T0379 merges.

- [2026-12-24] **[Decide]**
  T0379 merged as 1dff7359; fast-forwarded the unchanged T0401 branch onto main so work starts on the merged table.js.

- [2026-12-24] **[Implement]**
  Kept row-header column 0 and csvLabel columns in formatTableCsv and indexed array rows by original column index.
  - Touched undeclared tests/e2e/table.spec.js per spec; 4 counted files, 171 lines.

- [2026-12-24] **[Verify]**
  Verified TDD red and green phases across unit, Playwright, ESLint, and Markdown lint.
  - Files touched: 4.
  - Lines touched: 171.
  - Reopenings: 0.

- [2026-12-24] **[Review]**
  Round 1 requested (mode: agent).

- [2026-12-24] **[Review]**
  Round 1 approved by @claude: Approved: `formatTableCsv()` now keeps a row-header column 0 and `csvLabel` columns, and reads array rows by original index.
  - Findings: [review-findings-1.md](T0401-fix-table-csv-export-dropping-a-row-header/review-findings-1.md).

- [2026-12-24] **[Complete]**
  Task completed successfully.

- [2026-12-24] **[Review]**
  Final check by @gpellicciotta on main df6aceba: 30 table unit and 50 table browser tests pass; formatTableCsv keeps row-header and csvLabel columns and reads array rows by original index.

