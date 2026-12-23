## Walkthrough & Validation

### Key changes
- `table.js`: `total`, `totalLabel`, column `help`, `helpHref` and `href`, `onLoadMore` and `hasMore`, and `urlState: false`.
- `table.js` controller: `loadMore()`, `appendRows(rows, { hasMore })` and `setHasMore(value)`.
- `table.css`: total row look, `.table__head`, `.table__help`, `.table__load-more`, and descendant `aria-sort` indicator rules.
- `shell.css`: the total row sticks below the sticky header through the `[data-table-total]` hook and `--_app-table-head-block-size`.
- Gallery `#table`: an "Example work logs" table shows all three features, with in-memory URL state.

### Red phase (unit)
Command: `npx vitest run tests/unit/table.test.js 2>&1 | grep -E "^ (FAIL|×)|AssertionError|TypeError" | head -20` (vitest exit code 1)

```text
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > renders a static total row in its own tbody that sorting, filtering and CSV skip
AssertionError: expected  to have a length of 1 but got +0
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > recomputes a function total from the filtered rows and hides it with the frame
TypeError: Cannot read properties of null (reading 'children')
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > adds a header help button with a tooltip, a help link, and a label link beside its sort button
AssertionError: expected null not to be null
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > appends rows through Load more, announces them, and marks the last page
AssertionError: expected null not to be null
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > announces a failed Load more and keeps the button usable
TypeError: table.loadMore is not a function
 FAIL  tests/unit/table.test.js > table total row, header help or link, and Load more (T0379) > sticks total cells below the measured header and keeps them static in cards
AssertionError: expected '\n.table__view {\n  min-inline-size: …' to match /\.table tr\.table__total :is\(th, td\…/
```

Test-order notes:
- The `urlState: false` unit test was written right after its implementation, so it has no red run.
- The Playwright gallery test was written after the specimen existed. Its first runs failed only on the test's own geometry probe.

### Final verification
Command: `plan tasks supervise T0379 -- python scripts/devops.py check` (exit code: 0, run `20261223T232442-2103829-2f915f`, 23:24:42 to 23:45:50 UTC)
Paths are shortened to `{{worktree}}` and `{{npm}}`; every other character is verbatim from the supervisor log.

```text
Command: {{worktree}}/.venv/bin/lint-markdown check --offline
Process ID: 2103944
All 29 markdown files passed linting.
Command: {{worktree}}/.venv/bin/python -m ruff check scripts tests
Process ID: 2103997
All checks passed!
Command: {{worktree}}/.venv/bin/python -m ruff format --check scripts tests
Process ID: 2104022
10 files already formatted
[... 20 lines omitted ...]
Process ID: 2104895
> @gpellicciotta/support.webapp@0.7.0-pre test
> vitest run
 RUN  v5.1.0 {{worktree}}
 Test Files  70 passed (70)
      Tests  2917 passed (2917)
   Start at  23:24:48
   Duration  4.72s (environment 41%, tests 34%, import 21%, transform 3%, worker 1%)
```

```text
[... 334 lines omitted ...]
  ✓   326 [desktop-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (3.1s)
[... 546 lines omitted ...]
  ✓   813 [desktop-dark] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (3.1s)
[... 546 lines omitted ...]
  ✓  1300 [mobile-light] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (2.8s)
[... 536 lines omitted ...]
  ✓  1787 [mobile-dark] › tests/e2e/table.spec.js:225:1 › gallery totals table pins its total row, opens header help, and pages with Load more (2.7s)
[... 210 lines omitted ...]
  ✓  1948 [mobile-dark] › tests/e2e/word-wrap.spec.js:393:1 › hidden inbox and release-notes chips stay hidden (878ms)
  144 skipped
  1804 passed (20.5m)
Command: {{npm}} run test:integration
Process ID: 2387504
> @gpellicciotta/support.webapp@0.7.0-pre test:integration
> vitest run --config vitest.integration.config.js
 RUN  v5.1.0 {{worktree}}
 Test Files  3 passed (3)
      Tests  7 passed (7)
   Start at  23:45:22
   Duration  27.21s (tests 100%)
```

The log ends with `npm pack --dry-run` listing 147 files in `gpellicciotta-support.webapp-0.7.0-pre.tgz`; the supervisor recorded exit code 0.

