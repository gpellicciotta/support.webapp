---
task: T0379
round: 7
verdict: approved
reviewer: '@gpellicciotta'
reviewed_at: 2026-12-24T12:08:06Z
---
# T0379 Review Round 7

TL;DR: Approved (0 High, 0 Medium, 3 Low). Commit `11850f15` resolves R6-01 by reusing `isActionsColumn()` in `formatTableCsv()`, all unit and browser tests pass, and docs match the documented data-column contract; three Low edge-case and coverage items are logged below.

## Checks Summary
- Check 1 (`formatTableCsv()`, `isActionsColumn()`, and callers):
  In [table.js](../../../../src/js/table.js), `formatTableCsv()` now filters with `col && col.csv !== false && (!isActionsColumn(col) || col.csv === true || typeof col.csv === 'function')`.
  Non-sortable columns declaring any of `type`, `numeric`, `help`, `helpHref`, or `href` all export to CSV (`ByType,ByNumeric,ByHelp,ByHelpHref,ByHref` -> `T1,42,H1,HH1,HR1`), while Actions columns (`{ key: 'actions', label: 'Actions', sortable: false }`) are omitted.
  Overrides work in every tested combination: `csv: false` excludes a sortable or non-sortable data column, `csv: true` includes an Actions column, and `csv: fn` runs on both sortable and Actions columns (`A,C,D\r\nHI,keep,d=val\r\n`).
  Non-sortable columns omitting all five documented data traits are classified as Actions by `isActionsColumn()` and dropped (including column 0 row headers and `filter`/`csvLabel`-only columns; see R7-01).
  All callers of `formatTableCsv()` and `downloadAction()` were inspected: `table.toCsv()` in [table.js](../../../../src/js/table.js), unit tests in [table.test.js](../../../../tests/unit/table.test.js), the non-CSV log download in [gallery.js](../../../../src/demo/gallery.js), and the non-CSV summary download in [shell-demo.js](../../../../src/demo/shell-demo.js).
  In [ui-wireframes.html](../../../../docs/design/ui-wireframes.html), `#wf-table` keeps its own standalone wireframe `buildCsv()` filtering `column.sortable !== false`, where `actions` is the only non-sortable column.

- Check 2 (Automated tests):
  `npx vitest run tests/unit/table.test.js` exited `0`: `1 passed (1)`, `27 passed (27)` in `1.26s` (including the new R6-01 unit test in [table.test.js](../../../../tests/unit/table.test.js)).
  `npx playwright test tests/e2e/table.spec.js tests/e2e/table-state.spec.js` exited `0`: `48 passed, 12 skipped, 0 failed` in `40.8s`.

- Check 3 (Real-browser CSV download):
  Served `src/` with `node scripts/serve.mjs --port 54419` (HTTP `200`, `0` console errors, `0` page errors, `0` failed requests; stopped afterwards via `processes kill 2347550 --yes`).
  Neither `[data-gallery-sortable-table]` nor `[data-gallery-totals-table]` in [visual-style-gallery.html](../../../../src/demo/visual-style-gallery.html) renders a Download CSV button or Actions menu item (`0` matching controls in `#table`).
  In Chromium on the served gallery page, running `createTable().toCsv()` through `downloadAction()` with the gallery sortable table's visible columns (`Session, Status, Started, Log size, Task, Actions`) downloaded `sessions.csv` with header `Session,Status,Started,Log size (bytes),Task` and first row `iris-comet,Running,2026-12-22T09:05:00Z,262144,T0098` (matching all five visible data columns and omitting `Actions`); adding a non-sortable `Note` data column exported `Note` (`active run`) while omitting `Actions`, and the totals table exported `Task,Status,Turns,Minutes,Tokens` without the `Total` row.
  Clicking the real `Download CSV` item in `#wf-table` of [ui-wireframes.html](../../../../docs/design/ui-wireframes.html) downloaded header `Session,Status,Started,Log size (bytes),Task` and first row `iris-comet,Running,2026-12-22T09:05Z,262144,T0098`, matching its five visible data columns and omitting `Actions`.

- Check 4 (Docs and changelog):
  [components.md](../../../../docs/specs/components.md) states that `formatTableCsv(columns, rows)` omits only Actions columns so non-sortable data columns stay, and immediately defines non-sortable data columns (`type`, `numeric`, `help`, `helpHref`, or `href`) versus Actions columns.
  [CHANGELOG.md](../../../../CHANGELOG.md) adds `- Components: Kept non-sortable data columns in table CSV export, omitting only Actions columns.`, matching the implemented behavior.

## Findings

### R7-01 (Low): `formatTableCsv()` drops a non-sortable row-header column 0 and `csvLabel`/`filter`-only columns without the five data traits
- Observation: In [table.js](../../../../src/js/table.js), `defaultBuildRow()` exempts column 0 from Actions classification (`const isRowHeader = colIndex === 0 && column.rowHeader !== false; const isActions = !isRowHeader && isActionsColumn(column);`), rendering `{ key: 'col0', label: 'Col0', sortable: false }` as `<th scope="row">R1</th>` rather than `.table__actions`. However, `formatTableCsv()` checks `!isActionsColumn(col)` without that row-header guard, so `table.toCsv()` silently omits column 0 (`Col0`) unless it also sets `type`, `numeric`, `help`, `helpHref`, `href`, or `csv: true`. Likewise, a non-sortable column declaring `csvLabel` or `filter: true` without any of those five traits is classified as Actions by `isActionsColumn()` and dropped. Marked Low because [components.md](../../../../docs/specs/components.md) explicitly defines non-sortable data columns via the five traits and Round 6 requested reusing `isActionsColumn()` directly.
- Proposed change: Pass `(col, colIndex)` in `formatTableCsv()` in [table.js](../../../../src/js/table.js) so a row-header column 0 (`colIndex === 0 && col.rowHeader !== false`) is never treated as Actions, and treat `col.csvLabel` (or `col.filter` in `isActionsColumn()`) as a data trait.

### R7-02 (Low): Pre-existing array-row index shift in `formatTableCsv()` when an omitted column precedes a kept column
- Observation: In [table.js](../../../../src/js/table.js), `formatTableCsv()` documents `@param {Array<object|Array>} rows` and reads array rows via `Array.isArray(row) ? row[idx] : row?.[col.key]`, where `idx` is the index inside the filtered `dataCols` array rather than the original `columns` index. Verified in Chromium: `formatTableCsv([{ key: 'a', label: 'A', type: 'text' }, { key: 'act', label: 'Actions', sortable: false }, { key: 'b', label: 'B', type: 'text' }], [['valA', 'Stop', 'valB']])` outputs `A,B\r\nvalA,Stop\r\n`, exporting the omitted Actions value under column `B` and dropping `valB`. Marked Low because it pre-dates T0379 (introduced in `25d4c1af`) and `attachTable()` passes object rows.
- Proposed change: Retain each kept column's original index from `columns` when filtering `dataCols` in `formatTableCsv()` in [table.js](../../../../src/js/table.js), and read `row[colIndex]` for array rows.

### R7-03 (Low): Unit tests for `formatTableCsv()` omit `help`/`helpHref`/`href`-only non-sortable columns and `csv` override branches
- Observation: The new test in [table.test.js](../../../../tests/unit/table.test.js) covers non-sortable columns with `type` and `numeric` plus an Actions column, leaving `help`, `helpHref`, and `href`-only non-sortable columns and the `csv: false`, `csv: true`, and `csv: fn` overrides untested in unit tests (all verified working in Chromium).
- Proposed change: Add assertions in [table.test.js](../../../../tests/unit/table.test.js) covering `help`/`helpHref`/`href`-only non-sortable columns alongside `csv: false`, `csv: true`, and a `csv` formatter function.
