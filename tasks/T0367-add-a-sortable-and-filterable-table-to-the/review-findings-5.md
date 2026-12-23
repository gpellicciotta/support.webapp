---
task: T0367
round: 5
verdict: approved
blocking: 0
reviewer: "@claude"
reviewed_at: 2026-12-23T22:47:29Z
reviewed_commit: "720a972c"
base_commit: "fe9bd9f"
branch: task/T0367-add-a-sortable-and-filterable-table-to-the
session: claude-20261223-043fa6
session_agent: claude-code
session_created_at: 2026-12-23T22:18:21Z
---
# Review Findings: Task T0367 (Round 5)

## Summary
Approved. The app phase at `720a972c` meets the goals and the approved round 8 wireframe.
- Every column header sorts by keyboard: first direction, opposite, then default; Started toggles two states.
- `aria-sort` follows the active column; numbers, sizes and dates start descending; missing values stay last.
- Filter text, status, sort and client page persist in the URL hash and survive reload.
- Phones get cards with a synchronized Sort by select; sorts are announced.
- Gallery, guide, `components.md` and `CHANGELOG.md` document the component and cite modernize.server `e1f28122`.
- Round 4's rework (viewport-safe menus and tooltips, T0369 menu behavior) went through wireframe rounds 5 to 8; the app reproduces it.

Verification run by this review:
- `python scripts/devops.py check` → exit 1: lint, versions, 68 pytest, 2,910 Vitest passed; Playwright 1,799 passed, 144 skipped, 1 failed.
  The failure is `table-state.spec.js:5` (admin console demo) on `request failed: …/looks/neutral/icons.svg`.
- `npx playwright test tests/e2e/table-state.spec.js --repeat-each 5` → 10 passed, 10 skipped (mobile projects skip it), 0 failed.
  So the failure is a load-dependent flake: an in-flight sprite request was aborted on reload while this review ran captures in parallel.
- `plan tasks validate T0367 --completion` → "All 1 task file passed validation."
- 52 side-by-side pairs (approved wireframe left, app right), Chromium, timezone Europe/Brussels, at 1280 and 390 px in light and dark.
  - 36 gallery pairs: default, row ⋯ menu open, UTC tooltip open, label tooltip open, filter help open, filtered with Clear filters, no match, Session sorted ascending, Log size largest first (header on desktop, Sort by on phones).
  - 16 mode pairs: a `createTable` injected into the gallery page beside `?start=empty|loading|error` and Client pages in the wireframe.
  - Every capture had 0 console errors, 0 failed requests and 0 px horizontal overflow.
  - Layout, toolbar, sort icons, badges, cards, menus (4 px gap, end-aligned, flip), tooltips, empty, loading, error and pager text ("Page 1 of 3 · 1–5 of 12 sessions") match.
  - Remaining differences are outside the component: the wireframe's "Sessions" view title and top bar belong to the shell.
  - Plain cells in the mode pairs come from the probe's default renderer (see Process Gaps), not from the gallery.

![UI pair: default 1280 dark](round-5-default-1280-dark.png)
![UI pair: default 1280 light](round-5-default-1280-light.png)
![UI pair: default 390 dark](round-5-default-390-dark.png)
![UI pair: default 390 light](round-5-default-390-light.png)
![UI pair: filtered 1280 dark](round-5-filtered-1280-dark.png)
![UI pair: filtered 1280 light](round-5-filtered-1280-light.png)
![UI pair: filtered 390 dark](round-5-filtered-390-dark.png)
![UI pair: filtered 390 light](round-5-filtered-390-light.png)
![UI pair: filter help 1280 dark](round-5-filter-help-1280-dark.png)
![UI pair: filter help 1280 light](round-5-filter-help-1280-light.png)
![UI pair: filter help 390 dark](round-5-filter-help-390-dark.png)
![UI pair: filter help 390 light](round-5-filter-help-390-light.png)
![UI pair: label tooltip 1280 dark](round-5-label-tooltip-1280-dark.png)
![UI pair: label tooltip 1280 light](round-5-label-tooltip-1280-light.png)
![UI pair: label tooltip 390 dark](round-5-label-tooltip-390-dark.png)
![UI pair: label tooltip 390 light](round-5-label-tooltip-390-light.png)
![UI pair: mode client 1280 dark](round-5-mode-client-1280-dark.png)
![UI pair: mode client 1280 light](round-5-mode-client-1280-light.png)
![UI pair: mode client 390 dark](round-5-mode-client-390-dark.png)
![UI pair: mode client 390 light](round-5-mode-client-390-light.png)
![UI pair: mode empty 1280 dark](round-5-mode-empty-1280-dark.png)
![UI pair: mode empty 1280 light](round-5-mode-empty-1280-light.png)
![UI pair: mode empty 390 dark](round-5-mode-empty-390-dark.png)
![UI pair: mode empty 390 light](round-5-mode-empty-390-light.png)
![UI pair: mode error 1280 dark](round-5-mode-error-1280-dark.png)
![UI pair: mode error 1280 light](round-5-mode-error-1280-light.png)
![UI pair: mode error 390 dark](round-5-mode-error-390-dark.png)
![UI pair: mode error 390 light](round-5-mode-error-390-light.png)
![UI pair: mode loading 1280 dark](round-5-mode-loading-1280-dark.png)
![UI pair: mode loading 1280 light](round-5-mode-loading-1280-light.png)
![UI pair: mode loading 390 dark](round-5-mode-loading-390-dark.png)
![UI pair: mode loading 390 light](round-5-mode-loading-390-light.png)
![UI pair: no match 1280 dark](round-5-no-match-1280-dark.png)
![UI pair: no match 1280 light](round-5-no-match-1280-light.png)
![UI pair: no match 390 dark](round-5-no-match-390-dark.png)
![UI pair: no match 390 light](round-5-no-match-390-light.png)
![UI pair: row menu 1280 dark](round-5-row-menu-1280-dark.png)
![UI pair: row menu 1280 light](round-5-row-menu-1280-light.png)
![UI pair: row menu 390 dark](round-5-row-menu-390-dark.png)
![UI pair: row menu 390 light](round-5-row-menu-390-light.png)
![UI pair: sort select open value 1280 dark](round-5-sort-select-open-value-1280-dark.png)
![UI pair: sort select open value 1280 light](round-5-sort-select-open-value-1280-light.png)
![UI pair: sort select open value 390 dark](round-5-sort-select-open-value-390-dark.png)
![UI pair: sort select open value 390 light](round-5-sort-select-open-value-390-light.png)
![UI pair: sort session 1280 dark](round-5-sort-session-1280-dark.png)
![UI pair: sort session 1280 light](round-5-sort-session-1280-light.png)
![UI pair: sort session 390 dark](round-5-sort-session-390-dark.png)
![UI pair: sort session 390 light](round-5-sort-session-390-light.png)
![UI pair: utc tooltip 1280 dark](round-5-utc-tooltip-1280-dark.png)
![UI pair: utc tooltip 1280 light](round-5-utc-tooltip-1280-light.png)
![UI pair: utc tooltip 390 dark](round-5-utc-tooltip-390-dark.png)
![UI pair: utc tooltip 390 light](round-5-utc-tooltip-390-light.png)

## Defects
None.

## Process Gaps
- `filterRows` searches the wrong cells for array rows with explicit `filter: true` columns.
  It indexes `row[idx]` by position within the filter columns, not within `columns`.
  Probe: columns `id, name(filter), task(filter)`, rows `[[1,'alpha','T1'],[2,'beta','T2']]`, query `T2` → `[]`; expected the second row.
  `sortRows` indexes correctly. The component and docs use object rows only, so no shipped path hits this.
  Use `columns.indexOf(col)`, as `sortRows` does, and add a unit test. `formatTableCsv` has the same index pattern for array rows.
- `attachTable`'s default cell builder ignores `type: 'date'` and `type: 'bytes'`; it prints raw ISO instants and byte counts.
  The shared Q6 time pattern applies only when a consumer calls `createTimeCell` in `renderRow`, as the gallery does.
  Consider rendering date columns through `createTimeCell` by default.
- The gallery shows only the filled state. Empty, loading, error, paged and read-only states, and a top-bar Actions menu with Download CSV, are reachable only through the API.
  This review injected a probe table to compare them.
- Worker evidence: `app-proof/` holds 4 gallery captures and no side-by-side pairs or open menus and tooltips.
  The requirement asks to compare app and wireframe side by side with every overlay open; this review's pairs cover the gap.
- `table-state.spec.js:5` failed once under load on an aborted `icons.svg` request and passed 10 times in isolation.
  Mark it flaky with a fixing task, or ignore aborted requests during `page.reload`, so `check` stays deterministic.

## Required Rework
None.
