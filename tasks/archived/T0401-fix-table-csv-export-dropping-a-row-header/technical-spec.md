### Declared Files
- src/js/table.js
- tests/unit/table.test.js
- docs/specs/components.md

### Tests
- Unit: in `table.test.js`, first add failing cases, then fix:
  - `{ key: 'col0', label: 'Col0', sortable: false }` as column 0 stays in the CSV, matching its `<th scope="row">` rendering.
  - `formatTableCsv([{ key: 'a', label: 'A', type: 'text' }, { key: 'act', label: 'Actions', sortable: false }, { key: 'b', label: 'B', type: 'text' }], [['valA', 'Stop', 'valB']])` yields `A,B` and `valA,valB`.
  - Non-sortable columns with only `help`, only `helpHref` or only `href` stay in; `csv: false` drops any column; `csv: true` keeps an Actions column; a `csv` function formats the value.
- Integration: a `table.spec.js` test downloads the gallery's sortable table CSV and checks its header row against the visible column labels, Actions excluded.

Completion check: `npx vitest run tests/unit/table.test.js` and `npx playwright test tests/e2e/table.spec.js`.

### Exact change
- `formatTableCsv()` in `src/js/table.js`: filter with `(col, colIndex)`, keeping `colIndex === 0 && col.rowHeader !== false` as data; keep each kept column's original index and read `row[originalIndex]` for array rows.
- Treat `csvLabel` as a data trait in the CSV filter.
- Update the CSV paragraph in `docs/specs/components.md`.
