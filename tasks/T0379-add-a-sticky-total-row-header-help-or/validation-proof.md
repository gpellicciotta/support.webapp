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

{{final-evidence}}
