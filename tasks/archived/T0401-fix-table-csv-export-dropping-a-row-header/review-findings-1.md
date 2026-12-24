---
task: T0401
round: 1
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-24T12:45:11Z
reviewed_commit: "0d671ca8"
base_commit: "1dff735"
branch: task/T0401-fix-table-csv-export-dropping-a-row-header
session: claude-20261224-39993c
session_agent: claude-code
session_created_at: 2026-12-24T12:43:34Z
---
# Review Findings: Task T0401 (Round 1)

## Summary
Approved: `formatTableCsv()` now keeps a row-header column 0 and `csvLabel` columns, and reads array rows by original index.
- The filter mirrors `defaultBuildRow()` (`colIndex === 0 && col.rowHeader !== false`), resolving R7-01.
- Array rows read `row[colIndex]`, so an omitted middle Actions column no longer shifts values (R7-02).
- Unit tests cover `help`-, `helpHref`-, `href`-, and `csvLabel`-only columns plus `csv: false`, `csv: true`, and `csv` functions (R7-03).
- The Playwright test downloads the gallery sortable table CSV and checks its header against visible labels, Actions excluded.
- Reviewer reruns at `0d671ca8`:
  - `npx vitest run tests/unit/table.test.js`: 30 passed.
  - `npx playwright test tests/e2e/table.spec.js`: 50 passed, 10 skipped.
  - `npx eslint .`: exit 0.
  - `lint-markdown check --offline`: 29 files passed.
  - `plan tasks validate T0401 --completion`: passed.
- The red-phase evidence in `validation-proof.md` matches the pre-fix code paths.

## Defects
None.

## Process Gaps
- Non-blocking: the `csv` function's second argument changed from the kept-column index to the original column index.
  - Neither the JSDoc nor `docs/specs/components.md` names that argument.
  - The only sibling `csv` function found (modernize.server `environments.js`) ignores it, so nothing breaks.
- Non-blocking: `tests/e2e/table.spec.js` and `CHANGELOG.md` are outside the declared files; the Execution Log records the e2e file.
- Non-blocking: the gallery part of the e2e test rebuilds column descriptors from the DOM rather than the gallery's own descriptors.
  - The gallery has no CSV control, so this is the closest real-page check; the regression part uses `createTable().toCsv()`.

## Required Rework
None.
